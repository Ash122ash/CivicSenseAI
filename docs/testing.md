# CivicSense AI - Verification & Testing Guide

## 1. Quick Verification Matrix

| Component | Target Port | Status Check Command | Expected Result |
| :--- | :--- | :--- | :--- |
| **Frontend Web App** | `5173` | Browser to `http://localhost:5173` | Full SaaS application shell & landing page |
| **Spring Boot Core** | `8085` | `curl -s http://localhost:8085/api/v1/incidents` | JSON array of seeded verified incidents |
| **FastAPI ML Service**| `8000` | `curl -s http://localhost:8000/health` | `{"status":"healthy","version":"1.3.0"}` |

---

## 2. API Verification Commands

### 2.1 Authenticate as Municipal Admin
```bash
curl -X POST http://localhost:8085/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@civicsense.gov","password":"Password123!"}'
```
**Expected Response:** Contains `token` (JWT Bearer) and user profile with `role: "MUNICIPAL_ADMIN"`.

### 2.2 List Seeded Incidents
```bash
curl -X GET "http://localhost:8085/api/v1/incidents?page=0&size=5"
```
**Expected Response:** Returns paginated list of incidents with coordinates, severity, and scores.

### 2.3 Citizen Incident Creation
```bash
curl -X POST http://localhost:8085/api/v1/incidents \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Severe Pothole on 4th Cross",
    "description": "Deep asphalt crater causing traffic swerving",
    "category": "POTHOLE",
    "latitude": 12.9716,
    "longitude": 77.5946,
    "address": "4th Cross, MG Road",
    "wardCode": "WARD-12"
  }'
```
**Expected Response:** HTTP 201 Created with generated ticket ID (e.g., `CS-2026-xxxxx`), severity `CRITICAL`, and risk score `91.0`.

### 2.4 FastAPI ML Computer Vision & Multi-Factor Inference
```bash
curl -X POST http://localhost:8000/api/v1/ml/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "latitude": 12.9716,
    "longitude": 77.5946,
    "category_hint": "POTHOLE",
    "road_classification": "ARTERIAL",
    "historical_count": 6
  }'
```
**Expected Response:** Full diagnostic payload containing YOLO detection bounding boxes, severity dimension estimates, risk score, SHAP factor decomposition array, and priority SLA.

---

## 3. End-to-End User Flow Testing Checklist
1. **Public Portal:** Open `http://localhost:5173/`, verify hero banner and click "Report an Urban Issue".
2. **Citizen Reporting Wizard:**
   - Select defect photo sample (e.g. Critical Pothole).
   - Verify GPS coordinates for Ward 12.
   - Enter descriptive observations and click "Run AI Diagnostics & Submit".
   - Watch the 5-stage real-time progress bar complete.
   - Confirm generated ticket ID and SLA.
3. **Deep Diagnostic Telemetry:** Click "View Deep Incident Telemetry", inspect YOLO bounding box overlay, SHAP attribution bars, and status timeline.
4. **GIS City Map:** Navigate to `/map`, inspect Leaflet markers, severity color codes (🔴 Critical, 🟠 High, 🟡 Medium, 🟢 Low), and risk radius circles.
5. **Predictive Intelligence:** Navigate to `/predictions`, test 7, 30, and 90-day horizon forecasts, inspect precipitation contributing factors and preventative maintenance work orders.
6. **Task Dispatch & Field Worker:** Navigate to `/tasks`, dispatch a task to Rahul Kumar, then switch role in Topbar to "Worker" and complete the task with photo proof.
