# CivicSense AI - ML Intelligence Pipeline Specification

## 1. Pipeline Architecture

```text
[ Citizen Image ] ---> [ YOLOv8 Object Detection ] ---> [ Physical Severity Scorer ]
                                                                 |
                                                                 v
[ Geospatial Context ] ------------> [ Multi-Factor Risk Engine (XGBoost) ]
(Traffic, Road Type, History)                                    |
                                                                 v
                                                     [ SHAP Explainability ]
                                                                 |
                                                                 v
                                                     [ Priority & SLA Dispatched ]
```

---

## 2. Model 1: Computer Vision Defect Segmentation (YOLOv8)
- **Input:** RGB image stream (JPEG/PNG/WebP), resolution resized to `640x640`.
- **Target Classes:**
  1. `POTHOLE`: Asphalt surface cavity.
  2. `ROAD_CRACK`: Longitudinal and alligator fatigue fractures.
  3. `GARBAGE_ACCUMULATION`: Solid waste dump spilling across roadway.
  4. `OVERFLOWING_BIN`: Solid waste bin overflow.
  5. `WATERLOGGING`: Submerged road surface / retention ponding.
  6. `DAMAGED_ROAD`: Structural sub-base collapse.
  7. `BROKEN_STREETLIGHT`: Bent pole or defective luminaire.
  8. `DAMAGED_SIDEWALK`: Paver subsidence or fractured curb.
- **Output:** Bounding box coordinates `[x, y, w, h]`, confidence score (0.0 to 1.0), and segmented polygon area.

---

## 3. Model 2: Physical Severity Calculator
- **Surface Cavity Area:** Estimated using camera pinhole geometry or ground-plane perspective projection ($\text{Area} = \frac{w \cdot h}{k_{\text{pixels\_per\_meter}}}$).
- **Depth Estimation:** Optical shadow disparity estimation ($D_{\text{cm}}$).
- **Severity Scoring:**
  $$\text{Severity} = w_1 \cdot \text{Area} + w_2 \cdot \text{Depth} + w_3 \cdot \text{SubBaseDisplacement}$$
  Normalized to 0.0 – 100.0 and mapped to categorical tiers:
  - `CRITICAL`: $\ge 85$
  - `HIGH`: $70 - 84$
  - `MEDIUM`: $45 - 69$
  - `LOW`: $< 45$

---

## 4. Model 3: Multi-Factor Risk & Priority Engine (XGBoost)
The physical severity alone does not dictate dispatch urgency. A 10cm pothole on a deserted alley is lower risk than a 5cm pothole on an arterial corridor next to a school.

### Risk Input Vector:
$$X = [\text{SeverityScore}, \text{CorridorTrafficDensity}, \text{SchoolZoneProximity}, \text{HistoricalRecurrence}, \text{LightingDeficit}, \text{PrecipitationForecast}]$$

### Priority & SLA Mapping:
- **Score $\ge 85$ (Critical):** SLA = 24 Hours. Emergency dispatch of rapid cold-mix patching crew and reflective barrier staging.
- **Score $70 - 84$ (High):** SLA = 48 Hours. Assigned to ward dispatch maintenance crew.
- **Score $45 - 69$ (Medium):** SLA = 72 Hours. Scheduled in regular weekly maintenance cycle.
- **Score $< 45$ (Low):** SLA = 120 Hours. Monitored and bundled with routine route.

---

## 5. Model 4: Explainable AI (SHAP Shapley Values)
CivicSense calculates exact feature contributions for every prediction:
$$\phi_i(v) = \sum_{S \subseteq N \setminus \{i\}} \frac{|S|!(|N|-|S|-1)!}{|N|!} (v(S \cup \{i\}) - v(S))$$

In the UI, this is translated into transparent percentage impacts:
- **Traffic Density:** $+28\%$
- **Defect Cavity Depth:** $+24\%$
- **Proximity to School Zone:** $+19\%$
- **Historical Recurrence:** $+15\%$
- **Illumination Deficit:** $+14\%$

---

## 6. Model 5: Predictive Infrastructure Maintenance
- **Model Type:** Time-series gradient boosting (XGBoost / Prophet).
- **Features:** Historical defect cluster density, drainage slope elevation, seasonal precipitation forecasts, freight traffic routing.
- **Output:** Predicted risk probability (7, 30, and 90 day horizons) with proactive preventative desilting & maintenance recommendations.
