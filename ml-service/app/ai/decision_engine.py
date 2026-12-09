"""CivicSense AI Decision Engine & Image Quality Heuristics."""

from typing import Dict, Any, List, Tuple
from PIL import Image
import numpy as np
import cv2

from app.ai.adapters.base import PredictionResult


def analyze_image_quality(image: Image.Image) -> Dict[str, Any]:
    """Measure Laplacian sharpness, resolution, and suitability for inspection."""
    width, height = image.size
    megapixels = round((width * height) / 1_000_000.0, 2)

    img_cv = np.array(image.convert("RGB"))
    gray = cv2.cvtColor(img_cv, cv2.COLOR_RGB2GRAY)
    laplacian_var = float(cv2.Laplacian(gray, cv2.CV_64F).var())

    warnings: List[str] = []
    if laplacian_var < 30.0:
        sharpness_rating = "Blurry / Motion Degraded"
        warnings.append("Low image sharpness detected; fine surface fissures may be obscured.")
    elif laplacian_var < 100.0:
        sharpness_rating = "Moderate Sharpness"
    else:
        sharpness_rating = "High Sharpness"

    if width < 320 or height < 320:
        suitability = "POOR"
        warnings.append("Image resolution is below optimal inspection threshold (320x320).")
    elif width < 640 or height < 640:
        suitability = "ACCEPTABLE"
    else:
        suitability = "OPTIMAL"

    return {
        "width": width,
        "height": height,
        "megapixels": megapixels,
        "sharpness_score": round(laplacian_var, 2),
        "sharpness_rating": sharpness_rating,
        "suitability": suitability,
        "warnings": warnings,
    }


def evaluate_verification(
    category: str,
    prediction: PredictionResult,
    quality: Dict[str, Any],
) -> Tuple[str, str, str]:
    """Evaluate predictions using category-specific verification and quality domain rules.

    Returns:
        (processing_status, assessment, explanation)
        processing_status: COMPLETED | NEEDS_REVIEW
        assessment: EVIDENCE_FOUND | NOT_DETECTED | INCONCLUSIVE
    """
    norm = (category or "").upper().strip()

    if norm == "BROKEN_STREETLIGHT":
        return (
            "NEEDS_REVIEW",
            "INCONCLUSIVE",
            "Electrical / streetlight hazard requires manual utility inspection. "
            "PowerLine-MTYOLO is calibrated solely for overhead UAV transmission lines and is not validated for street-level poles or wiring.",
        )

    detections = prediction.detections
    count = len(detections)
    max_c = prediction.max_confidence or 0.0

    if norm == "POTHOLE":
        if count == 0:
            return (
                "COMPLETED",
                "NOT_DETECTED",
                "No road cavities or asphalt depressions meeting confidence thresholds were detected in the photograph.",
            )
        high_conf = [d for d in detections if d.confidence >= 0.50]
        if high_conf:
            plural = "pothole-like road cavities were" if len(high_conf) > 1 else "pothole-like road cavity was"
            return (
                "COMPLETED",
                "EVIDENCE_FOUND",
                f"{len(high_conf)} {plural} detected with peak confidence of {int(max_c * 100)}%.",
            )
        if max_c >= 0.30:
            return (
                "NEEDS_REVIEW",
                "INCONCLUSIVE",
                f"Marginal roadway anomaly detected ({int(max_c * 100)}% confidence). "
                "Shadow, manhole seam, or wet asphalt cannot be ruled out; municipal triage advised.",
            )
        return (
            "COMPLETED",
            "NOT_DETECTED",
            "Only weak low-confidence surface anomalies observed. No definite pothole confirmed.",
        )

    if norm in ("ROAD_CRACK", "DAMAGED_ROAD"):
        if count == 0:
            return (
                "COMPLETED",
                "NOT_DETECTED",
                "No structural road cracks or pavement cavities exceeding confidence thresholds were detected.",
            )
        high_conf = [d for d in detections if d.confidence >= 0.35]
        classes_found = ", ".join(sorted({d.display_name for d in detections})[:3])
        if high_conf:
            return (
                "COMPLETED",
                "EVIDENCE_FOUND",
                f"Detected {count} road surface defect(s) ({classes_found}) with peak confidence {int(max_c * 100)}%.",
            )
        return (
            "NEEDS_REVIEW",
            "INCONCLUSIVE",
            f"Low-confidence pavement pattern ({classes_found}, {int(max_c * 100)}%) detected; human verification advised.",
        )

    if norm in ("GARBAGE_ACCUMULATION", "OVERFLOWING_BIN"):
        if count == 0:
            return (
                "COMPLETED",
                "NOT_DETECTED",
                "No municipal solid waste objects or discarded debris were detected in the photograph.",
            )
        unique_classes = {d.display_name for d in detections}
        high_conf_items = [d for d in detections if d.confidence >= 0.35]

        if count == 1 and detections[0].confidence < 0.60:
            return (
                "NEEDS_REVIEW",
                "INCONCLUSIVE",
                f"A solitary discarded item ({detections[0].display_name}) was detected. "
                "Single loose litter does not confirm an overflowing bin or dump site without manual review.",
            )
        if len(high_conf_items) >= 2 or len(unique_classes) >= 2 or count >= 3:
            class_str = ", ".join(sorted(unique_classes)[:3])
            return (
                "COMPLETED",
                "EVIDENCE_FOUND",
                f"Multiple waste items ({count} detections including {class_str}) detected, providing visual evidence of solid waste accumulation.",
            )
        return (
            "COMPLETED",
            "EVIDENCE_FOUND",
            f"{count} waste item(s) detected with confidence up to {int(max_c * 100)}%.",
        )

    return (
        "NEEDS_REVIEW",
        "INCONCLUSIVE",
        f"Category '{norm}' does not have an active pretrained CV detector on disk. "
        f"Image quality verified ({quality.get('sharpness_rating')}); routed to municipal triage.",
    )
