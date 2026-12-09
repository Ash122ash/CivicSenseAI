"""Base model adapter contract and shared ONNX/NMS utilities."""

from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional, Tuple
import numpy as np
from PIL import Image
from pydantic import BaseModel, Field

from app.ai.model_registry import ModelRegistryEntry


class BoundingBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float


class RelativeBoundingBox(BaseModel):
    rel_x1: float
    rel_y1: float
    rel_x2: float
    rel_y2: float


class DetectionObject(BaseModel):
    class_id: int
    class_name: str
    display_name: str
    confidence: float
    confidence_level: str
    bbox: BoundingBox
    relative_bbox: RelativeBoundingBox


class PredictionResult(BaseModel):
    model_id: str
    model_name: str
    model_version: str
    category: str
    device: str
    input_resolution: List[int]
    original_width: int
    original_height: int
    detections: List[DetectionObject]
    detection_count: int
    max_confidence: Optional[float] = None
    avg_confidence: Optional[float] = None
    class_distribution: Dict[str, int] = Field(default_factory=dict)
    preprocess_ms: float
    inference_ms: float
    postprocess_ms: float
    total_ms: float
    raw_output_meta: Dict[str, Any] = Field(default_factory=dict)


def compute_confidence_level(conf: float) -> str:
    if conf >= 0.70:
        return "HIGH"
    if conf >= 0.40:
        return "MODERATE"
    return "LOW"


def nms(boxes: np.ndarray, scores: np.ndarray, iou_threshold: float = 0.45) -> List[int]:
    """NumPy non-maximum suppression for [x1, y1, x2, y2] boxes."""
    if len(boxes) == 0:
        return []

    x1, y1, x2, y2 = boxes[:, 0], boxes[:, 1], boxes[:, 2], boxes[:, 3]
    areas = (x2 - x1) * (y2 - y1)
    order = scores.argsort()[::-1]

    keep: List[int] = []
    while order.size > 0:
        i = int(order[0])
        keep.append(i)
        xx1 = np.maximum(x1[i], x1[order[1:]])
        yy1 = np.maximum(y1[i], y1[order[1:]])
        xx2 = np.minimum(x2[i], x2[order[1:]])
        yy2 = np.minimum(y2[i], y2[order[1:]])

        w = np.maximum(0.0, xx2 - xx1)
        h = np.maximum(0.0, yy2 - yy1)
        inter = w * h
        denom = np.maximum(1e-6, areas[i] + areas[order[1:]] - inter)
        ovr = inter / denom

        inds = np.where(ovr <= iou_threshold)[0]
        order = order[inds + 1]

    return keep


def letterbox_preprocess(image: Image.Image, target_size: int) -> Tuple[np.ndarray, Dict[str, float]]:
    """Letterbox resize to square target_size keeping aspect ratio and normalize to NCHW float32."""
    orig_w, orig_h = image.size
    scale = min(target_size / orig_w, target_size / orig_h)
    nw = int(round(orig_w * scale))
    nh = int(round(orig_h * scale))
    pad_x = (target_size - nw) // 2
    pad_y = (target_size - nh) // 2

    resized = image.convert("RGB").resize((nw, nh), Image.BILINEAR)
    letterboxed = Image.new("RGB", (target_size, target_size), (114, 114, 114))
    letterboxed.paste(resized, (pad_x, pad_y))

    img_array = np.array(letterboxed, dtype=np.float32) / 255.0
    img_array = np.transpose(img_array, (2, 0, 1))
    img_tensor = np.expand_dims(img_array, axis=0)

    meta = {"scale": scale, "pad_x": pad_x, "pad_y": pad_y, "orig_w": orig_w, "orig_h": orig_h}
    return img_tensor, meta


def create_ort_session(onnx_path: str, device: str = "cpu"):
    """Create a memory-conscious ONNX Runtime InferenceSession."""
    import onnxruntime as ort

    providers = ["CPUExecutionProvider"]
    if device != "cpu" and "CUDAExecutionProvider" in ort.get_available_providers():
        providers.insert(0, "CUDAExecutionProvider")

    sess_options = ort.SessionOptions()
    sess_options.enable_cpu_mem_arena = False
    sess_options.intra_op_num_threads = 1
    sess_options.inter_op_num_threads = 1
    sess_options.execution_mode = ort.ExecutionMode.ORT_SEQUENTIAL
    sess_options.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_BASIC
    return ort.InferenceSession(onnx_path, sess_options=sess_options, providers=providers)


class BaseModelAdapter(ABC):
    """Abstract adapter implemented by all CivicSense CV models."""

    def __init__(self, entry: ModelRegistryEntry, checkpoint_path: str, device: str = "cpu"):
        self.entry = entry
        self.checkpoint_path = checkpoint_path
        self.device = device
        self.is_loaded = False

    @abstractmethod
    def load_model(self) -> bool:
        pass

    def unload_model(self) -> None:
        self.is_loaded = False

    @abstractmethod
    def validate_model(self) -> bool:
        pass

    @abstractmethod
    def predict(
        self,
        image: Image.Image,
        category: str,
        confidence_threshold: Optional[float] = None,
    ) -> PredictionResult:
        pass
