from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class DetectionRequest(BaseModel):
    image_url: Optional[str] = None
    image_path: Optional[str] = None
    image_base64: Optional[str] = None
    category_hint: Optional[str] = "POTHOLE"
    latitude: float = Field(default=12.9716, description="WGS84 Latitude")
    longitude: float = Field(default=77.5946, description="WGS84 Longitude")
    road_classification: Optional[str] = "ARTERIAL"
    historical_count: Optional[int] = 3
    weather_condition: Optional[str] = "CLEAR"


class QualityCheckRequest(BaseModel):
    image_url: Optional[str] = None
    image_path: Optional[str] = None
    image_base64: Optional[str] = None


class BoundingBox(BaseModel):
    x: float
    y: float
    width: float
    height: float
    rel_x1: float = 0.0
    rel_y1: float = 0.0
    rel_x2: float = 0.0
    rel_y2: float = 0.0
    confidence: float
    confidence_level: str = "MODERATE"
    label: str
    display_name: str = ""


class DetectionResponse(BaseModel):
    category: str
    confidence: float
    bounding_boxes: List[BoundingBox] = []


class ImageQualityInfo(BaseModel):
    width: int
    height: int
    megapixels: float
    sharpness_score: float
    sharpness_rating: str
    suitability: str
    warnings: List[str] = []


class SeverityEstimate(BaseModel):
    level: str
    numerical_score: float
    surface_area_sq_meters: float
    depth_estimate_cm: float
    impact_factors: List[str]


class ShapFactor(BaseModel):
    factor: str
    impact: str
    weight: float
    description: str


class RiskAnalysis(BaseModel):
    level: str
    score: float
    shap_factors: List[ShapFactor]
    summary: str


class PriorityAssessment(BaseModel):
    score: int
    sla_hours: int
    recommended_action: str


class FullMLAnalysisResponse(BaseModel):
    model_id: str
    model_name: str
    model_version: str
    processing_status: str   # COMPLETED | NEEDS_REVIEW | FAILED
    assessment: str          # EVIDENCE_FOUND | NOT_DETECTED | INCONCLUSIVE
    explanation: str
    detection: DetectionResponse
    severity: SeverityEstimate
    risk: RiskAnalysis
    priority: PriorityAssessment
    image_quality: ImageQualityInfo
    annotated_image_base64: Optional[str] = None
    preprocess_ms: float = 0.0
    inference_ms: float = 0.0
    postprocess_ms: float = 0.0
    inference_time_ms: float = 0.0
    timestamp: str


class PredictionForecastRequest(BaseModel):
    ward_code: str
    issue_type: str
    horizon_days: int


class PredictionForecastResponse(BaseModel):
    ward_code: str
    issue_type: str
    horizon_days: int
    risk_probability: float
    risk_level: str
    contributing_factors: List[Dict[str, Any]]
    preventive_recommendations: List[str]
