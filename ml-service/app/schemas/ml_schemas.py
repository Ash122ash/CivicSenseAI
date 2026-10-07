from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class DetectionRequest(BaseModel):
    image_url: Optional[str] = None
    category_hint: Optional[str] = None
    latitude: float = Field(..., description="WGS84 Latitude")
    longitude: float = Field(..., description="WGS84 Longitude")
    road_classification: Optional[str] = "ARTERIAL"
    historical_count: Optional[int] = 5
    weather_condition: Optional[str] = "CLEAR"

class BoundingBox(BaseModel):
    x: float
    y: float
    width: float
    height: float
    confidence: float
    label: str

class DetectionResponse(BaseModel):
    category: str
    confidence: float
    bounding_boxes: List[BoundingBox] = []

class SeverityEstimate(BaseModel):
    level: str # LOW, MEDIUM, HIGH, CRITICAL
    numerical_score: float # 0.0 to 100.0
    surface_area_sq_meters: float
    depth_estimate_cm: float
    impact_factors: List[str]

class ShapFactor(BaseModel):
    factor: str
    impact: str # e.g. "+28%"
    weight: float # normalized value 0.0 - 1.0
    description: str

class RiskAnalysis(BaseModel):
    level: str # LOW, MEDIUM, HIGH, CRITICAL
    score: float # 0.0 to 100.0
    shap_factors: List[ShapFactor]
    summary: str

class PriorityAssessment(BaseModel):
    score: int # 1 to 100
    sla_hours: int
    recommended_action: str

class FullMLAnalysisResponse(BaseModel):
    model_version: str
    detection: DetectionResponse
    severity: SeverityEstimate
    risk: RiskAnalysis
    priority: PriorityAssessment
    inference_time_ms: float
    timestamp: str

class PredictionForecastRequest(BaseModel):
    ward_code: str
    issue_type: str
    horizon_days: int # 7, 30, 90

class PredictionForecastResponse(BaseModel):
    ward_code: str
    issue_type: str
    horizon_days: int
    risk_probability: float
    risk_level: str
    contributing_factors: List[Dict[str, Any]]
    preventive_recommendations: List[str]
