"""Unified YOLOv8 / YOLO11 ONNX Runtime adapter for CivicSense AI."""

import gc
import os
import time
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from PIL import Image

from app.ai.adapters.base import (
    BaseModelAdapter,
    BoundingBox,
    DetectionObject,
    PredictionResult,
    RelativeBoundingBox,
    compute_confidence_level,
    create_ort_session,
    letterbox_preprocess,
    nms,
)
from app.ai.model_registry import ModelRegistryEntry


class YoloOnnxAdapter(BaseModelAdapter):
    """Shared ONNX adapter supporting single-class and multi-class YOLO models."""

    def __init__(self, entry: ModelRegistryEntry, checkpoint_path: str, device: str = "cpu"):
        super().__init__(entry, checkpoint_path, device)
        self.session = None

    def load_model(self) -> bool:
        if self.is_loaded and self.session is not None:
            return True
        if not os.path.exists(self.checkpoint_path):
            raise FileNotFoundError(f"ONNX checkpoint not found: {self.checkpoint_path}")

        self.session = create_ort_session(self.checkpoint_path, self.device)
        self.is_loaded = True
        return True

    def unload_model(self) -> None:
        self.session = None
        self.is_loaded = False
        gc.collect()

    def validate_model(self) -> bool:
        if not self.is_loaded:
            self.load_model()
        return self.session is not None

    def _postprocess(
        self,
        raw_output: Any,
        original_size: Tuple[int, int],
        meta: Dict[str, float],
        confidence_threshold: float,
    ) -> List[DetectionObject]:
        orig_w, orig_h = original_size
        scale = meta["scale"]
        pad_x = meta["pad_x"]
        pad_y = meta["pad_y"]

        output = np.squeeze(raw_output[0], axis=0).T  # (8400, 4 + num_classes)
        num_classes = len(self.entry.classes)

        boxes_xyxy: List[List[float]] = []
        confidences: List[float] = []
        class_ids: List[int] = []

        for row in output:
            scores = row[4 : 4 + num_classes]
            if num_classes == 1:
                best_cls = 0
                max_conf = float(scores[0])
            else:
                best_cls = int(np.argmax(scores))
                max_conf = float(scores[best_cls])

            if max_conf < confidence_threshold:
                continue

            cx, cy, bw, bh = row[0], row[1], row[2], row[3]
            x1 = max(0.0, min(float(orig_w), (cx - bw / 2.0 - pad_x) / scale))
            y1 = max(0.0, min(float(orig_h), (cy - bh / 2.0 - pad_y) / scale))
            x2 = max(0.0, min(float(orig_w), (cx + bw / 2.0 - pad_x) / scale))
            y2 = max(0.0, min(float(orig_h), (cy + bh / 2.0 - pad_y) / scale))

            if x2 > x1 and y2 > y1:
                boxes_xyxy.append([x1, y1, x2, y2])
                confidences.append(max_conf)
                class_ids.append(best_cls)

        if not boxes_xyxy:
            return []

        keep_indices = nms(
            np.array(boxes_xyxy, dtype=np.float32),
            np.array(confidences, dtype=np.float32),
            iou_threshold=0.45,
        )

        detections: List[DetectionObject] = []
        for idx in keep_indices:
            cls_id = class_ids[idx]
            conf = confidences[idx]
            x1, y1, x2, y2 = boxes_xyxy[idx]
            class_name = self.entry.classes.get(cls_id, f"class_{cls_id}")
            display_name = self.entry.class_display_names.get(cls_id, class_name)

            rel_x1 = max(0.0, min(1.0, x1 / orig_w)) if orig_w > 0 else 0.0
            rel_y1 = max(0.0, min(1.0, y1 / orig_h)) if orig_h > 0 else 0.0
            rel_x2 = max(0.0, min(1.0, x2 / orig_w)) if orig_w > 0 else 0.0
            rel_y2 = max(0.0, min(1.0, y2 / orig_h)) if orig_h > 0 else 0.0

            detections.append(
                DetectionObject(
                    class_id=cls_id,
                    class_name=class_name,
                    display_name=display_name,
                    confidence=round(float(conf), 4),
                    confidence_level=compute_confidence_level(float(conf)),
                    bbox=BoundingBox(x1=round(x1, 1), y1=round(y1, 1), x2=round(x2, 1), y2=round(y2, 1)),
                    relative_bbox=RelativeBoundingBox(
                        rel_x1=round(rel_x1, 4),
                        rel_y1=round(rel_y1, 4),
                        rel_x2=round(rel_x2, 4),
                        rel_y2=round(rel_y2, 4),
                    ),
                )
            )
        return detections

    def predict(
        self,
        image: Image.Image,
        category: str,
        confidence_threshold: Optional[float] = None,
    ) -> PredictionResult:
        if not self.is_loaded:
            self.load_model()

        threshold = confidence_threshold if confidence_threshold is not None else self.entry.confidence_threshold
        orig_w, orig_h = image.size
        target_size = self.entry.input_resolution[0]

        t0 = time.perf_counter()
        tensor, meta = letterbox_preprocess(image, target_size)
        t1 = time.perf_counter()

        input_name = self.session.get_inputs()[0].name
        raw_outputs = self.session.run(None, {input_name: tensor})
        t2 = time.perf_counter()

        detections = self._postprocess(raw_outputs, (orig_w, orig_h), meta, threshold)
        t3 = time.perf_counter()

        confs = [d.confidence for d in detections]
        class_dist: Dict[str, int] = {}
        for d in detections:
            class_dist[d.display_name] = class_dist.get(d.display_name, 0) + 1

        return PredictionResult(
            model_id=self.entry.model_id,
            model_name=self.entry.model_name,
            model_version=self.entry.model_version,
            category=category,
            device=self.device,
            input_resolution=self.entry.input_resolution,
            original_width=orig_w,
            original_height=orig_h,
            detections=detections,
            detection_count=len(detections),
            max_confidence=max(confs) if confs else None,
            avg_confidence=round(sum(confs) / len(confs), 4) if confs else None,
            class_distribution=class_dist,
            preprocess_ms=round((t1 - t0) * 1000.0, 2),
            inference_ms=round((t2 - t1) * 1000.0, 2),
            postprocess_ms=round((t3 - t2) * 1000.0, 2),
            total_ms=round((t3 - t0) * 1000.0, 2),
            raw_output_meta={"raw_candidates": 8400},
        )
