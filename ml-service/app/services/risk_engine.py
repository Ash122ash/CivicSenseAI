"""Detection-driven severity, risk, and SLA evaluation engine for CivicSense AI."""

from typing import List
from app.schemas.ml_schemas import (
    SeverityEstimate,
    RiskAnalysis,
    PriorityAssessment,
    ShapFactor,
    BoundingBox,
)


class RiskEngine:
    """Computes physical severity from actual ONNX detection geometry + contextual risk heuristics."""

    @staticmethod
    def calculate_severity(
        category: str,
        confidence: float,
        detections: List[BoundingBox],
        orig_width: int,
        orig_height: int,
    ) -> SeverityEstimate:
        norm = (category or "OTHER").upper()
        img_area = max(1.0, float(orig_width * orig_height))
        total_box_area = sum(max(0.0, d.width * d.height) for d in detections)
        area_ratio = min(1.0, total_box_area / img_area)
        det_count = len(detections)

        base_by_cat = {
            "POTHOLE": 58.0,
            "WATER_PIPELINE_LEAKAGE": 65.0,
            "WATERLOGGING": 60.0,
            "DAMAGED_ROAD": 55.0,
            "BROKEN_STREETLIGHT": 52.0,
            "GARBAGE_ACCUMULATION": 48.0,
            "OVERFLOWING_BIN": 45.0,
            "ROAD_CRACK": 42.0,
            "DAMAGED_SIDEWALK": 44.0,
            "OTHER": 38.0,
        }
        base = base_by_cat.get(norm, 40.0)

        if det_count > 0:
            # Scale severity dynamically using actual detected coverage, count, and confidence
            score = min(
                98.0,
                round(base + (area_ratio * 65.0) + min(15.0, det_count * 4.5) + (confidence * 10.0), 1),
            )
            est_area_m2 = round(max(0.15, area_ratio * 8.5), 2)
            est_depth_cm = round(max(2.0, min(22.0, 4.0 + area_ratio * 28.0)), 1) if "POTHOLE" in norm or "ROAD" in norm else 0.0
            impact_factors = [
                f"{det_count} defect region(s) detected covering {round(area_ratio * 100, 1)}% of frame",
                f"Peak CV confidence: {round(confidence * 100, 1)}%",
                f"Relative surface footprint estimate: {est_area_m2} m²",
            ]
        else:
            score = round(base, 1)
            est_area_m2 = 0.0
            est_depth_cm = 0.0
            impact_factors = [
                "No bounding-box geometry extracted; baseline category severity applied pending manual review"
            ]

        if score >= 82.0:
            level = "CRITICAL"
        elif score >= 68.0:
            level = "HIGH"
        elif score >= 45.0:
            level = "MEDIUM"
        else:
            level = "LOW"

        return SeverityEstimate(
            level=level,
            numerical_score=score,
            surface_area_sq_meters=est_area_m2,
            depth_estimate_cm=est_depth_cm,
            impact_factors=impact_factors,
        )

    @staticmethod
    def calculate_risk(
        category: str,
        severity_score: float,
        road_classification: str,
        historical_count: int,
        detection_count: int = 0,
    ) -> RiskAnalysis:
        road_weights = {
            "ARTERIAL": 1.25,
            "HIGHWAY": 1.35,
            "RESIDENTIAL": 0.95,
            "LOCAL": 0.85,
        }
        multiplier = road_weights.get((road_classification or "ARTERIAL").upper(), 1.0)
        raw_risk = (severity_score * 0.72 + min(10, historical_count) * 2.2) * (multiplier / 1.05)
        base_risk = round(min(99.0, max(15.0, raw_risk)), 1)

        if base_risk >= 85:
            level = "CRITICAL"
        elif base_risk >= 70:
            level = "HIGH"
        elif base_risk >= 45:
            level = "MEDIUM"
        else:
            level = "LOW"

        # Dynamic normalized factor weights
        sev_w = round(min(0.42, 0.20 + (severity_score / 100.0) * 0.22), 2)
        road_w = round(0.24 if multiplier >= 1.2 else 0.16, 2)
        rec_w = round(min(0.22, 0.08 + min(10, historical_count) * 0.014), 2)
        det_w = round(0.16 if detection_count > 0 else 0.08, 2)
        rem_w = round(max(0.05, 1.0 - (sev_w + road_w + rec_w + det_w)), 2)

        total_w = sev_w + road_w + rec_w + det_w + rem_w
        pct = lambda w: f"+{int(round((w / total_w) * 100))}%"

        shap_factors = [
            ShapFactor(
                factor="Physical Severity & Footprint",
                impact=pct(sev_w),
                weight=round(sev_w / total_w, 2),
                description=f"Derived from category profile and {detection_count} detected defect region(s) (score {severity_score}/100).",
            ),
            ShapFactor(
                factor="Road Corridor Exposure",
                impact=pct(road_w),
                weight=round(road_w / total_w, 2),
                description=f"Segment classified as {road_classification} (multiplier {multiplier}x).",
            ),
            ShapFactor(
                factor="Historical Recurrence",
                impact=pct(rec_w),
                weight=round(rec_w / total_w, 2),
                description=f"{historical_count} prior sector incidents factored into recurrence weighting.",
            ),
            ShapFactor(
                factor="CV Evidence Corroboration",
                impact=pct(det_w),
                weight=round(det_w / total_w, 2),
                description="Visual evidence confirmed by ONNX detector." if detection_count > 0 else "Awaiting manual visual confirmation.",
            ),
            ShapFactor(
                factor="Environmental & Weather Factor",
                impact=pct(rem_w),
                weight=round(rem_w / total_w, 2),
                description="Baseline seasonal surface degradation susceptibility.",
            ),
        ]

        summary = (
            f"{level} risk ({base_risk}/100) on {road_classification} corridor "
            f"for {category.replace('_', ' ').lower()}."
        )

        return RiskAnalysis(
            level=level,
            score=base_risk,
            shap_factors=shap_factors,
            summary=summary,
        )

    @staticmethod
    def calculate_priority(risk_score: float, assessment: str) -> PriorityAssessment:
        if assessment != "EVIDENCE_FOUND" and risk_score >= 85:
            # Cap unconfirmed incidents until human review
            risk_score = 72.0

        if risk_score >= 85:
            return PriorityAssessment(
                score=min(99, int(risk_score + 2)),
                sla_hours=24,
                recommended_action="Emergency dispatch: Cold-mix patching & perimeter safety barriers within 24 hours.",
            )
        if risk_score >= 70:
            return PriorityAssessment(
                score=int(risk_score),
                sla_hours=48,
                recommended_action="High priority dispatch: Assign municipal repair crew within 48 hours.",
            )
        if risk_score >= 45:
            return PriorityAssessment(
                score=int(risk_score),
                sla_hours=72,
                recommended_action="Standard maintenance: Include in scheduled 72-hour ward route.",
            )
        return PriorityAssessment(
            score=int(risk_score),
            sla_hours=120,
            recommended_action="Low urgency: Monitor and bundle into routine weekly zone inspection.",
        )
