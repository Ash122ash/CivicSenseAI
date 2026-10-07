# CivicSense AI

## AI-Powered Urban Problem Detection, Risk Analysis & Predictive Maintenance Platform

**CivicSense AI** is an enterprise-grade civic infrastructure intelligence platform designed for municipal administrators, field maintenance crews, and citizens. It transforms unstructured citizen defect reports (photographs, geolocation, and natural language descriptions) into structured, prioritized maintenance tasks using computer vision (CV), multi-factor risk scoring, explainable AI (XAI / SHAP), GIS spatial mapping, and predictive degradation forecasting.

---

## 1. System Architecture

```text
                    CIVICSENSE AI
                         |
        +----------------+----------------+
        |                                 |
   CITIZEN WEB                       ADMIN / WORKER WEB
   (React + TS)                      (React + TS)
        |                                 |
        +---------------+-----------------+
                        |  REST API / JWT
                        v
                 CORE BACKEND (Spring Boot 3)
                 - Spring Security & JWT Auth
                 - Incident Lifecycle & Task Engine
                 - PostGIS Spatial Queries & Seed Data
                        |
        +---------------+----------------+
        | Synchronous / | Asynchronous
        v Message Bus   v (RabbitMQ)
   ML MICROSERVICE (FastAPI)
   - YOLOv8 Computer Vision (Defect Detection & Segmentation)
   - Physical Severity Scoring (Area m², Depth cm)
   - Multi-Factor Risk Engine (Traffic Density, Schools, Recurrence)
   - Explainable AI (SHAP Shapley Values)
   - Predictive Maintenance (Time-Series Weather Degradation)
        |
        v
   PostgreSQL 16 + PostGIS 3.4
   Redis 7 Caching & MinIO Object Storage
```

---

## 2. Technology Stack

### Frontend
- **Framework:** React 19, TypeScript, Vite
- **Styling & Design System:** Tailwind CSS, custom Civic Navy/Teal palette, WCAG-compliant contrast tokens
- **GIS Mapping:** Leaflet & React-Leaflet with custom severity markers & risk radii
- **Data Visualization:** Recharts (Incident intake trends, severity donuts, ward vulnerability bars)
- **Icons & Polish:** Lucide React

### Core Backend
- **Framework:** Java 17/21, Spring Boot 3.3.4
- **Security:** Spring Security 6, JWT Bearer authentication, Role-Based Access Control (RBAC)
- **Data Access:** Spring Data JPA, Hibernate, PostgreSQL & H2 dev profile
- **Validation:** Jakarta Bean Validation

### ML Intelligence Service
- **Framework:** Python 3.11, FastAPI, Uvicorn, Pydantic
- **Computer Vision:** Ultralytics YOLOv8 segmentation & detection
- **Risk & Attribution:** XGBoost, Scikit-learn, SHAP (Shapley Additive exPlanations)
- **Predictive Maintenance:** Time-series degradation forecasting (7, 30, and 90-day horizons)

---

## 3. Pre-Seeded Demonstration Accounts

For effortless evaluation, the platform includes one-click role switching in the Topbar and the following pre-configured credentials:

| Role | Email | Password | Typical View & Responsibilities |
| :--- | :--- | :--- | :--- |
| **Municipal Admin** | `admin@civicsense.gov` | `Password123!` | Full citywide dashboard, dispatch tasks, audit log, predictive intelligence |
| **Field Worker** | `worker.rahul@civicsense.gov` | `Password123!` | Task-focused execution portal, upload photo proof, mark completed |
| **Citizen** | `citizen@example.com` | `Password123!` | Step-by-step reporting wizard with real-time 5-stage AI progress |
| **Super Admin** | `superadmin@civicsense.gov` | `Password123!` | City Commissioner oversight & ward management |

---

## 4. Quick Start & Running Locally

### Prerequisites
- Node.js (v18+) & npm
- Java JDK (17 or 21) & Apache Maven (3.9+)
- Python (3.10+)

### 1. Start ML Microservice (FastAPI)
```bash
cd ml-service
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --port 8000 --host 0.0.0.0
```
*Health endpoint live at:* `http://localhost:8000/health`

### 2. Start Core Backend (Spring Boot)
```bash
cd backend
mvn spring-boot:run
```
*REST API live at:* `http://localhost:8085/api/v1/incidents`
*H2 Developer Console live at:* `http://localhost:8085/h2-console`

### 3. Start Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
*Web Application live at:* `http://localhost:5173/`

---

## 5. Dockerized Deployment

To launch the complete containerized stack (PostgreSQL + PostGIS, Redis, MinIO, RabbitMQ, Spring Boot, FastAPI, Vite) in a single command:

```bash
docker-compose up --build
```

---

## 6. Major Application Modules & Flows

1. **Public Landing Page (`/`):** Highlights core vision, architectural pillars, and direct citizen reporting portal.
2. **Operations Dashboard (`/dashboard`):** 6 key metrics (Total issues, Critical issues, Pending resolution, Resolved this month, High-risk wards, Average SLA turnaround), incident intake velocity trend chart, severity distribution donut, and AI predictive insights.
3. **5-Stage AI Reporting Wizard (`/report`):**
   - Step 1: Defect photography with sample selectors (Pothole, Waterlogging, Dumpster, Streetlight).
   - Step 2: Geolocation & ward selector with GPS acquisition.
   - Step 3: Contextual observations & AI auto-detect toggle.
   - Step 4: Real-time 5-stage progress indicator (Upload $\to$ Defect segmentation $\to$ Severity $\to$ Risk $\to$ Priority).
   - Step 5: Verified ticket confirmation with generated ID (e.g. `CS-2026-00182`).
4. **Deep Incident Telemetry (`/incidents/:id`):**
   - Photographic analysis with simulated YOLOv8 bounding box overlay.
   - **Explainable AI (XAI / SHAP):** Transparent breakdown explaining why CivicSense assigned this risk (Traffic density $+28\%$, Cavity depth $+24\%$, School zone proximity $+19\%$, History $+15\%$, Lighting deficit $+14\%$).
   - Multi-factor risk gauge and priority score gauge.
   - Status progression timeline.
   - Municipal work order crew dispatch modal.
5. **GIS Interactive City Map (`/map`):** Leaflet canvas with custom severity pins, risk radius heat circles, ward boundary layers, and interactive incident popups.
6. **Predictive Risk Center (`/predictions`):** Select ward, issue type, and horizon (7, 30, 90 days) to anticipate failures and generate preventative work orders.
7. **Task Management & Field Crew Portal (`/tasks` & `/workers`):** Admin task dispatch and mobile-friendly worker execution portal with photo proof upload.
8. **Settings & Accessibility (`/settings`):** WCAG high contrast modes, push notification rules, and role profile inspection.

---

## 7. Documentation Index

- [docs/architecture.md](docs/architecture.md) - System architecture, sequence diagrams, RBAC matrix, and message queues.
- [docs/database.md](docs/database.md) - PostgreSQL + PostGIS spatial schema, tables, DDL, and GIST indexes.
- [docs/api.md](docs/api.md) - Spring Boot & FastAPI REST API contracts and request/response schemas.
- [docs/design-system.md](docs/design-system.md) - Calm civic/urban design tokens, typography, and accessibility guidelines.
- [docs/ml-pipeline.md](docs/ml-pipeline.md) - Computer vision, physical severity estimation, XGBoost risk engine, and SHAP explainability.
- [docs/testing.md](docs/testing.md) - API testing commands, curl payloads, and verification checklist.
