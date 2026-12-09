"""Unified AI Computer Vision Service for CivicSense AI."""

import os
import threading
import logging
from typing import Dict, Any, Optional
from PIL import Image

from app.ai.model_registry import get_model_entry, get_primary_model_for_category
from app.ai.adapters.base import BaseModelAdapter, PredictionResult
from app.ai.adapters.yolo_onnx_adapter import YoloOnnxAdapter
from app.ai.adapters.powerline_adapter import PowerLineGuardAdapter
from app.ai.decision_engine import analyze_image_quality, evaluate_verification
from app.ai.annotator import draw_bounding_boxes_base64
from app.ai.memory_guard import release_system_memory

logger = logging.getLogger("civicsense.ai_service")

DEFAULT_WEIGHTS_DIR = os.path.abspath(
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "weights")
)


class UnifiedAiService:
    """Singleton orchestrating ONNX model caching, quality analysis, inference, and annotation."""

    _instance = None
    _lock = threading.Lock()

    def __new__(cls, *args, **kwargs):
        with cls._lock:
            if cls._instance is None:
                cls._instance = super().__new__(cls)
                cls._instance._initialized = False
            return cls._instance

    def __init__(self, weights_dir: Optional[str] = None):
        if getattr(self, "_initialized", False):
            return
        self.weights_dir = os.path.abspath(weights_dir) if weights_dir else DEFAULT_WEIGHTS_DIR
        os.makedirs(self.weights_dir, exist_ok=True)
        self.device = os.getenv("AI_DEVICE", "cpu").lower()
        self.model_cache: Dict[str, BaseModelAdapter] = {}
        self.inference_lock = threading.Lock()
        self._initialized = True
        logger.info("CivicSense AI Service ready. Device=%s, Weights=%s", self.device, self.weights_dir)

    def get_adapter(self, model_id: str) -> BaseModelAdapter:
        with self.inference_lock:
            if model_id in self.model_cache:
                return self.model_cache[model_id]

            # Evict prior cached models to stay memory-light
            for cached_id, cached_adapter in list(self.model_cache.items()):
                try:
                    cached_adapter.unload_model()
                except Exception:
                    pass
                del self.model_cache[cached_id]
            release_system_memory("pre_model_load")

            entry = get_model_entry(model_id)
            if not entry:
                raise ValueError(f"Model ID '{model_id}' not found in registry.")

            checkpoint_path = os.path.join(self.weights_dir, entry.checkpoint_filename)
            if entry.model_id == "powerline_benel_mtyolo":
                adapter: BaseModelAdapter = PowerLineGuardAdapter(entry, checkpoint_path, self.device)
            else:
                adapter = YoloOnnxAdapter(entry, checkpoint_path, self.device)

            adapter.load_model()
            self.model_cache[model_id] = adapter
            return adapter

    def verify_pil_image(
        self,
        image: Image.Image,
        category: str,
        model_id: Optional[str] = None,
        confidence_threshold: Optional[float] = None,
    ) -> Dict[str, Any]:
        """Run image quality check + ONNX CV inference (when available) + decision rules."""
        norm_cat = (category or "OTHER").upper().strip()
        rgb_img = image.convert("RGB")
        if max(rgb_img.size) > 1280:
            rgb_img.thumbnail((1280, 1280), Image.Resampling.LANCZOS)

        quality = analyze_image_quality(rgb_img)

        entry = get_model_entry(model_id) if model_id else get_primary_model_for_category(norm_cat)
        if not entry:
            # Category has no trained CV checkpoint (e.g., WATERLOGGING, WATER_PIPELINE_LEAKAGE)
            orig_w, orig_h = rgb_img.size
            prediction = PredictionResult(
                model_id="quality_triage_only",
                model_name="CivicSense Image Quality & Triage Guard",
                model_version="1.0.0",
                category=norm_cat,
                device=self.device,
                input_resolution=[orig_w, orig_h],
                original_width=orig_w,
                original_height=orig_h,
                detections=[],
                detection_count=0,
                preprocess_ms=0.0,
                inference_ms=0.0,
                postprocess_ms=0.0,
                total_ms=0.0,
            )
            status, assessment, explanation = evaluate_verification(norm_cat, prediction, quality)
            return {
                "model_id": prediction.model_id,
                "model_name": prediction.model_name,
                "model_version": prediction.model_version,
                "processing_status": status,
                "assessment": assessment,
                "explanation": explanation,
                "prediction": prediction,
                "image_quality": quality,
                "annotated_image_base64": None,
            }

        adapter = self.get_adapter(entry.model_id)
        with self.inference_lock:
            prediction = adapter.predict(
                image=rgb_img,
                category=norm_cat,
                confidence_threshold=confidence_threshold,
            )

        status, assessment, explanation = evaluate_verification(norm_cat, prediction, quality)

        annotated_b64 = None
        if prediction.detections:
            annotated_b64 = draw_bounding_boxes_base64(rgb_img, prediction.detections)

        if os.environ.get("LOW_MEMORY_MODE", "false").lower() == "true":
            adapter.unload_model()
            with self.inference_lock:
                self.model_cache.clear()
            release_system_memory("post_verification")

        return {
            "model_id": entry.model_id,
            "model_name": entry.model_name,
            "model_version": entry.model_version,
            "processing_status": status,
            "assessment": assessment,
            "explanation": explanation,
            "prediction": prediction,
            "image_quality": quality,
            "annotated_image_base64": annotated_b64,
        }
