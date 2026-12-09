import base64
import io
import os
import time
from datetime import datetime, timezone
from typing import Optional
import requests
from PIL import Image
from fastapi import APIRouter, HTTPException

from app.schemas.ml_schemas import (
    BoundingBox,
    DetectionRequest,
    DetectionResponse,
    FullMLAnalysisResponse,
    ImageQualityInfo,
    PredictionForecastRequest,
    PredictionForecastResponse,
    QualityCheckRequest,
)
from app.ai.service import UnifiedAiService
from app.ai.decision_engine import analyze_image_quality
from app.ai.model_registry import MODEL_REGISTRY, get_full_registry_summary
from app.services.risk_engine import RiskEngine

router = APIRouter()
ai_service = UnifiedAiService()


def _load_pil_image(
    image_base64: Optional[str],
    image_path: Optional[str],
    image_url: Optional[str],
) -> Image.Image:
    """Resolve image payload from base64, local disk path, or HTTP(S) URL."""
    if image_base64:
        raw_b64 = image_base64.split(",", 1)[-1]
        data = base64.b64decode(raw_b64)
        with Image.open(io.BytesIO(data)) as img:
            return img.convert("RGB")

    if image_path and os.path.exists(image_path):
        with Image.open(image_path) as img:
            return img.convert("RGB")

    if image_url:
        if image_url.startswith("data:image") and "," in image_url:
            raw_b64 = image_url.split(",", 1)[-1]
            data = base64.b64decode(raw_b64)
            with Image.open(io.BytesIO(data)) as img:
                return img.convert("RGB")

        if image_url.startswith("/uploads/") or image_url.startswith("uploads/"):
            rel = image_url.lstrip("/")
            candidate = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "backend", rel))
            if os.path.exists(candidate):
                with Image.open(candidate) as img:
                    return img.convert("RGB")

        if image_url.startswith("http://") or image_url.startswith("https://"):
            resp = requests.get(image_url, timeout=8)
            resp.raise_for_status()
            with Image.open(io.BytesIO(resp.content)) as img:
                return img.convert("RGB")

    raise ValueError("No valid image source (image_base64, image_path, or reachable image_url) provided.")


@router.post("/analyze", response_model=FullMLAnalysisResponse)
async def analyze_incident(req: DetectionRequest):
    t_start = time.perf_counter()
    category = (req.category_hint or "POTHOLE").upper().strip()

    try:
        pil_img = _load_pil_image(req.image_base64, req.image_path, req.image_url)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Unable to load image for AI analysis: {exc}")

    ai_res = ai_service.verify_pil_image(image=pil_img, category=category)
    pred = ai_res["prediction"]
    quality = ImageQualityInfo(**ai_res["image_quality"])

    boxes = [
        BoundingBox(
            x=d.bbox.x1,
            y=d.bbox.y1,
            width=round(max(0.0, d.bbox.x2 - d.bbox.x1), 1),
            height=round(max(0.0, d.bbox.y2 - d.bbox.y1), 1),
            rel_x1=d.relative_bbox.rel_x1,
            rel_y1=d.relative_bbox.rel_y1,
            rel_x2=d.relative_bbox.rel_x2,
            rel_y2=d.relative_bbox.rel_y2,
            confidence=d.confidence,
            confidence_level=d.confidence_level,
            label=d.class_name,
            display_name=d.display_name,
        )
        for d in pred.detections
    ]

    peak_conf = pred.max_confidence if pred.max_confidence is not None else 0.0
    detection_resp = DetectionResponse(
        category=category,
        confidence=round(peak_conf, 4),
        bounding_boxes=boxes,
    )

    severity = RiskEngine.calculate_severity(
        category=category,
        confidence=peak_conf,
        detections=boxes,
        orig_width=pred.original_width,
        orig_height=pred.original_height,
    )

    risk = RiskEngine.calculate_risk(
        category=category,
        severity_score=severity.numerical_score,
        road_classification=req.road_classification or "ARTERIAL",
        historical_count=req.historical_count or 3,
        detection_count=len(boxes),
    )

    priority = RiskEngine.calculate_priority(risk.score, ai_res["assessment"])
    total_ms = round((time.perf_counter() - t_start) * 1000.0, 2)

    return FullMLAnalysisResponse(
        model_id=ai_res["model_id"],
        model_name=ai_res["model_name"],
        model_version=ai_res["model_version"],
        processing_status=ai_res["processing_status"],
        assessment=ai_res["assessment"],
        explanation=ai_res["explanation"],
        detection=detection_resp,
        severity=severity,
        risk=risk,
        priority=priority,
        image_quality=quality,
        annotated_image_base64=ai_res["annotated_image_base64"],
        preprocess_ms=pred.preprocess_ms,
        inference_ms=pred.inference_ms,
        postprocess_ms=pred.postprocess_ms,
        inference_time_ms=total_ms,
        timestamp=datetime.now(timezone.utc).isoformat(),
    )


@router.post("/quality-check", response_model=ImageQualityInfo)
async def quality_check(req: QualityCheckRequest):
    """Run Laplacian sharpness and resolution suitability check on repair/evidence photos."""
    try:
        pil_img = _load_pil_image(req.image_base64, req.image_path, req.image_url)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Unable to load image: {exc}")
    return ImageQualityInfo(**analyze_image_quality(pil_img))


@router.get("/models")
async def list_models():
    return get_full_registry_summary()


@router.get("/models/health")
async def models_health():
    models = []
    for entry in MODEL_REGISTRY.values():
        chk_path = os.path.join(ai_service.weights_dir, entry.checkpoint_filename)
        exists = os.path.exists(chk_path)
        models.append(
            {
                "model_id": entry.model_id,
                "model_name": entry.model_name,
                "categories": entry.categories,
                "architecture": entry.architecture,
                "checkpoint_filename": entry.checkpoint_filename,
                "checkpoint_exists": exists,
                "checkpoint_bytes": os.path.getsize(chk_path) if exists else 0,
                "licence": entry.licence,
            }
        )
    return {
        "status": "operational",
        "device": ai_service.device,
        "weights_directory": ai_service.weights_dir,
        "models": models,
    }


@router.post("/predict-risk", response_model=PredictionForecastResponse)
async def predict_ward_risk(req: PredictionForecastRequest):
    ward_risk_base = {
        "WARD-01": 0.65,
        "WARD-02": 0.58,
        "WARD-03": 0.42,
        "WARD-04": 0.73,
        "WARD-05": 0.68,
        "WARD-12": 0.84,
    }
    base = ward_risk_base.get(req.ward_code, 0.55)
    horizon_factor = 1.0 if req.horizon_days == 7 else (1.15 if req.horizon_days == 30 else 1.25)
    probability = round(min(0.96, base * horizon_factor), 2)
    level = "HIGH" if probability >= 0.70 else ("MEDIUM" if probability >= 0.45 else "LOW")

    contributing = [
        {"factor": "Projected Monsoon Inundation (Rainfall > 45mm)", "risk_delta": "+32%", "confidence": "High"},
        {"factor": "Stormwater Drainage Sediment Blockage", "risk_delta": "+28%", "confidence": "High"},
        {"factor": "Historical 90-Day Pothole Cluster Density", "risk_delta": "+21%", "confidence": "Medium"},
        {"factor": "Heavy Axle Freight Routing", "risk_delta": "+14%", "confidence": "Medium"},
    ]
    recommendations = [
        f"Conduct preventative desilting across major culverts in {req.ward_code}.",
        "Deploy mobile rapid-response patching trucks ahead of anticipated rainfall.",
        "Inspect high-vulnerability road segments along arterial junctions.",
    ]
    return PredictionForecastResponse(
        ward_code=req.ward_code,
        issue_type=req.issue_type,
        horizon_days=req.horizon_days,
        risk_probability=probability,
        risk_level=level,
        contributing_factors=contributing,
        preventive_recommendations=recommendations,
    )
