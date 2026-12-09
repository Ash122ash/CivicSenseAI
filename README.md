# CivicSense AI

**AI-Powered Urban Infrastructure Defect Verification, Risk Intelligence & Dispatch Platform**

**CivicSense AI** is a full-stack smart-city civic issue management platform connecting **Citizens**, **Field Maintenance Crews**, and **Municipal Administrators** in a verified closed-loop workflow. Citizen incident photographs undergo asynchronous **ONNX computer-vision inspection**, image sharpness diagnostics, domain-safety triage, explainable multi-factor risk scoring, interactive 2D geospatial visualization, crew dispatch with conflict protection, and before/after repair verification.

---

## Key Features

### 1. Real Computer Vision & Honest AI Triage (`ml-service`)
- **ONNX Runtime Vision Pipeline:** Executes trained object-detection weights via ONNX Runtime (`pothole_peterhdd_yolov8s.onnx`, `indian_road_hazard_yolo11n.onnx`, `waste_siyad23_yolo11n.onnx`) paired with memory-guarded sequential execution (`1280px` clamp, single-model LRU cache, forced GC cleanup).
- **Automated Bounding-Box Annotation:** Generates annotated inspection images (`/uploads/annotated/annotated_<id>.jpg`) and bounding-box coordinates for side-by-side verification in the UI.
- **Image Quality & Blurry-Photo Diagnostics:** Computes OpenCV Laplacian sharpness variance (`High Sharpness`, `Moderate Sharpness`, `Blurry / Motion Degraded`) and resolution suitability (`OPTIMAL`, `ACCEPTABLE`, `POOR`).
- **Domain Guards & Honest Fallback Routing:** Categories without trained vision weights (e.g., `WATERLOGGING`, `WATER_PIPELINE_LEAKAGE`, `DAMAGED_SIDEWALK`, `OTHER`) and guarded electrical reports (`BROKEN_STREETLIGHT`) run photo-quality checks and route cleanly to `NEEDS_REVIEW` (`INCONCLUSIVE`) for human triage rather than fabricating confidence scores.
- **Dynamic Multi-Factor Severity & SHAP Explainability:** Combines detection coverage/count/confidence with road-corridor factors, SLA hours, and priority scoring.

### 2. Closed-Loop Citizen $\to$ Admin $\to$ Field Crew Workflow (`backend`)
- **Hardened Media Upload:** Validates magic bytes (`JPEG`, `PNG`, `WEBP`, `GIF`), enforces a `15 MB` upload cap, and clamps oversized images to `1280px` max width/height.
- **Non-Blocking Asynchronous AI Verification:** Submitting an incident saves immediately (`ANALYZING` / `QUEUED`), executes vision verification in a sequential background worker (`@Async`), updates verdicts cleanly without overwriting active crew assignments, and reconciles interrupted jobs on startup.
- **Live Polling & On-Demand Re-analysis:** Exposes `GET /api/v1/incidents/{id}/ai-status` and `POST /api/v1/incidents/{id}/reanalyze`.
- **Municipal Task Governance:** Includes a `409 Conflict` guard against duplicate task assignments, field crew active-task capacity enforcement, before/after photo evidence submission with repair photo sharpness checks (`evidenceQualityJson`), and rework/approval loops (`RESOLVED`).

### 3. Simplified Role-Based Web Interface (`frontend`)
- **Role Portals (JWT + Demo Role Switcher):**
  - **Citizen Portal (`/dashboard`, `/report`, `/my-reports`, `/nearby`, `/notifications`):** Live camera capture or photo upload, GPS selection, step-by-step reporting with real backend AI status polling, and live status tracking.
  - **Field Crew Portal (`/workers`):** Assigned work orders, start work (`IN_PROGRESS`), repair completion photo upload, and quality feedback.
  - **Municipal Admin Console (`/admin/dashboard`, `/admin/complaints`, `/admin/assignments`, `/admin/verification`, `/admin/reports`, `/admin/settings`):** `NEEDS_REVIEW` triage filtering, honest `ONNX` / `Manual triage` badges, Original vs. AI Annotated toggle, collapsible Technical Diagnostics, crew assignment, and before/after repair QA sign-off.
- **Enhanced 2D Geospatial City Map (`/map` & `/civic-map`):** Built with Leaflet, `leaflet.markercluster`, and `leaflet.heat`, featuring cluster pins, hotspot heatmaps, Nominatim location search, live GPS + accuracy circle, Haversine "Near Me" radius filter, Street/Esri Satellite tile switcher, and an accessible List view toggle.

---

## System Architecture

```text
+-------------------------------------------------------------------+
|                  CivicSense AI Frontend (Port 5173)               |
|         React 19 + TypeScript + Tailwind + Leaflet 2D Map         |
|   Citizen Portal   |   Field Worker Portal   |   Admin Console    |
+---------------------------------+---------------------------------+
                                  | REST + JWT (/api/v1)
                                  v
+-------------------------------------------------------------------+
|               Spring Boot Core Backend (Port 8085)                |
|  Spring Security + JPA (H2 Dev / PostgreSQL) + Media Guardrails   |
|  AsyncAiVerificationService (@Async) + Closed-Loop Task Engine    |
+---------------------------------+---------------------------------+
                                  | HTTP (/api/v1/ml/analyze)
                                  v
+-------------------------------------------------------------------+
|              FastAPI ML Intelligence Service (Port 8000)          |
|  ONNX Runtime + OpenCV + Memory Guard + Decision Engine + SHAP    |
|  Endpoints: /health, /api/v1/ml/models/health, /api/v1/ml/analyze |
+-------------------------------------------------------------------+
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS, Leaflet, `leaflet.markercluster`, `leaflet.heat`, Recharts, Lucide React |
| **Backend** | Java 17+, Spring Boot 3.3.4, Spring Security (JWT), Spring Data JPA, H2 (dev) / PostgreSQL + PostGIS (prod), Maven |
| **ML Service** | Python 3.11+, FastAPI, Uvicorn, ONNX Runtime, OpenCV (`opencv-python-headless`), Pillow, NumPy, Pydantic |

---

## Pre-Seeded Demo Accounts

All seeded accounts share the demo password **`Password123!`** (and support instant role switching from the top bar):

| Role | Name | Email |
| :--- | :--- | :--- |
| **Municipal Admin** | Dr. Sarah Jenkins | `admin@civicsense.gov` |
| **Municipal Admin** | A. Patel (Zonal Officer) | `commissioner.patel@civicsense.gov` |
| **Field Worker** | Rahul Kumar (Crew Alpha) | `worker.rahul@civicsense.gov` |
| **Field Worker** | Priya Sharma (Crew Beta) | `worker.priya@civicsense.gov` |
| **Field Worker** | Suresh Menon (Crew Gamma) | `worker.suresh@civicsense.gov` |
| **Citizen** | Alex Mercer | `citizen@example.com` |
| **Citizen** | Ananya Sen | `citizen.ananya@example.com` |

---

## Quick Start (Local Development)

### Prerequisites
- **Java JDK 17+** & **Maven 3.9+**
- **Python 3.10+**
- **Node.js 18+** & **npm**

### 1. Start ML Service (`Port 8000`)
```bash
cd ml-service
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```
Verify readiness at `http://localhost:8000/health` (`"mock_mode": false`, `"version": "2.0.0"`) and `http://localhost:8000/api/v1/ml/models/health`.

### 2. Start Spring Boot Backend (`Port 8085`)
```bash
cd backend
mvn -q package -DskipTests
java -jar target/civicsense-backend-1.0.0.jar
```
API base URL: `http://localhost:8085/api/v1/incidents` (H2 console: `http://localhost:8085/h2-console`).

### 3. Start Frontend (`Port 5173`)
```bash
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## Verification & Tests

```bash
# Backend unit tests
cd backend && mvn -q test

# End-to-end closed-loop workflow integration test (run with backend + ML service active)
python backend/test_integration.py

# Frontend TypeScript check & production build
cd frontend && npm run build
```

---

## Repository Structure

```text
.
├── backend/                  # Spring Boot REST API, async verification, task & media modules
├── frontend/                 # React + TypeScript + Leaflet 2D civic web app
├── ml-service/               # FastAPI service, ONNX inference core, weights & decision engine
│   └── weights/              # YOLOv8s / YOLO11n / powerline model checkpoints
├── database/                 # PostgreSQL / PostGIS initialization schema (init.sql)
├── docs/                     # Architecture, API, DB, design system, ML pipeline & testing docs
└── docker-compose.yml        # Containerized multi-service orchestration blueprint
```
