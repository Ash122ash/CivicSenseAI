"""Domain-guarded adapter for PowerLine-MTYOLO / street-level electrical & streetlight photos."""

import gc
import os
import time
from typing import Optional
from PIL import Image

from app.ai.adapters.base import BaseModelAdapter, PredictionResult
from app.ai.model_registry import ModelRegistryEntry


class PowerLineGuardAdapter(BaseModelAdapter):
    """Safely routes street-level electrical/pole imagery to NEEDS_REVIEW without unsafe guesses."""

    def load_model(self) -> bool:
        self.is_loaded = True
        return True

    def unload_model(self) -> None:
        self.is_loaded = False
        gc.collect()

    def validate_model(self) -> bool:
        return os.path.exists(self.checkpoint_path)

    def predict(
        self,
        image: Image.Image,
        category: str,
        confidence_threshold: Optional[float] = None,
    ) -> PredictionResult:
        if not self.is_loaded:
            self.load_model()

        orig_w, orig_h = image.size
        t0 = time.perf_counter()
        _ = image.convert("RGB")
        total_ms = round((time.perf_counter() - t0) * 1000.0, 2)

        return PredictionResult(
            model_id=self.entry.model_id,
            model_name=self.entry.model_name,
            model_version=self.entry.model_version,
            category=category,
            device=self.device,
            input_resolution=self.entry.input_resolution,
            original_width=orig_w,
            original_height=orig_h,
            detections=[],
            detection_count=0,
            max_confidence=None,
            avg_confidence=None,
            class_distribution={},
            preprocess_ms=total_ms,
            inference_ms=0.0,
            postprocess_ms=0.0,
            total_ms=total_ms,
            raw_output_meta={
                "domain_restriction": "OVERHEAD_UAV_ONLY",
                "domain_guard_triggered": True,
            },
        )
