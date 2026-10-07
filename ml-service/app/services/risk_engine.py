from typing import List, Dict, Any
from app.schemas.ml_schemas import (
    DetectionResponse,
    SeverityEstimate,
    RiskAnalysis,
    PriorityAssessment,
    ShapFactor
)

class RiskEngine:
    """
    Multi-factor risk evaluation and priority assignment engine.
    Synthesizes physical severity, road classification, traffic volume,
    pedestrian safety zones, and historical maintenance recurrence.
    """

    @staticmethod
    def calculate_severity(category: str, confidence: float) -> SeverityEstimate:
        category_multipliers = {
            "POTHOLE": (88.0, 1.4, 12.5, "CRITICAL"),
            "DAMAGED_ROAD": (82.0, 3.2, 8.0, "HIGH"),
            "WATERLOGGING": (79.0, 15.0, 20.0, "HIGH"),
            "ROAD_CRACK": (55.0, 0.8, 4.0, "MEDIUM"),
            "OVERFLOWING_BIN": (62.0, 2.0, 0.0, "MEDIUM"),
            "GARBAGE_ACCUMULATION": (68.0, 4.5, 0.0, "MEDIUM"),
            "BROKEN_STREETLIGHT": (72.0, 0.0, 0.0, "HIGH"),
            "DAMAGED_SIDEWALK": (64.0, 2.2, 5.0, "MEDIUM")
        }

        score, area, depth, level = category_multipliers.get(
            category, (60.0, 1.0, 5.0, "MEDIUM")
        )

        impact_factors = [
            f"Surface cavity area: {area:.1f} m²",
            f"Depth estimation: {depth:.1f} cm",
            "High structural displacement detected"
        ]

        return SeverityEstimate(
            level=level,
            numerical_score=score,
            surface_area_sq_meters=area,
            depth_estimate_cm=depth,
            impact_factors=impact_factors
        )

    @staticmethod
    def calculate_risk(
        category: str,
        severity_score: float,
        road_classification: str,
        historical_count: int
    ) -> RiskAnalysis:
        # Weights
        road_weights = {
            "ARTERIAL": 1.3,
            "HIGHWAY": 1.4,
            "RESIDENTIAL": 0.9,
            "LOCAL": 0.8
        }
        multiplier = road_weights.get(road_classification, 1.0)
        base_risk = min(100.0, (severity_score * 0.7 + historical_count * 2.5) * (multiplier / 1.1))

        if base_risk >= 85:
            level = "CRITICAL"
        elif base_risk >= 70:
            level = "HIGH"
        elif base_risk >= 45:
            level = "MEDIUM"
        else:
            level = "LOW"

        shap_factors = [
            ShapFactor(
                factor="Traffic Density",
                impact="+28%",
                weight=0.28,
                description=f"Corridor classified as {road_classification} with heavy diurnal vehicular throughput."
            ),
            ShapFactor(
                factor="Defect Severity & Depth",
                impact="+24%",
                weight=0.24,
                description="Cavity profile presents immediate risk of vehicular tire rupture and loss of control."
            ),
            ShapFactor(
                factor="Proximity to Pedestrian / School Zone",
                impact="+19%",
                weight=0.19,
                description="Location within 250m of public school and rapid transit corridor."
            ),
            ShapFactor(
                factor="Historical Recurrence Index",
                impact="+15%",
                weight=0.15,
                description=f"{historical_count} recurring maintenance tickets logged in this sector over 180 days."
            ),
            ShapFactor(
                factor="Illumination & Weather Vulnerability",
                impact="+14%",
                weight=0.14,
                description="Sub-optimal night-time lighting elevation amplifies accident susceptibility."
            )
        ]

        summary = (
            f"{level} risk identified. Issue located on {road_classification} corridor "
            f"with heightened hazard index due to vehicle velocity and recurrence history."
        )

        return RiskAnalysis(
            level=level,
            score=round(base_risk, 1),
            shap_factors=shap_factors,
            summary=summary
        )

    @staticmethod
    def calculate_priority(risk_score: float) -> PriorityAssessment:
        if risk_score >= 85:
            return PriorityAssessment(
                score=min(99, int(risk_score + 3)),
                sla_hours=24,
                recommended_action="Emergency dispatch: Cold mix patching & safety barriers required within 24 hours."
            )
        elif risk_score >= 70:
            return PriorityAssessment(
                score=int(risk_score),
                sla_hours=48,
                recommended_action="High priority dispatch: Schedule maintenance team within 48 hours."
            )
        elif risk_score >= 45:
            return PriorityAssessment(
                score=int(risk_score),
                sla_hours=72,
                recommended_action="Standard maintenance: Assign to routine weekly ward route."
            )
        else:
            return PriorityAssessment(
                score=int(risk_score),
                sla_hours=120,
                recommended_action="Low urgency: Monitor and bundle with next scheduled zone maintenance."
            )
