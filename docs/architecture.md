# CivicSense AI - System Architecture

## 1. Executive Overview
CivicSense AI is an enterprise-grade urban problem detection, risk analysis, and predictive maintenance platform designed for municipal governments, field maintenance crews, and citizens. It transforms unstructured citizen reports (images, descriptions, geospatial telemetry) into structured, prioritized maintenance tasks using computer vision (CV), natural language processing (NLP), explainable AI (XAI / SHAP), and GIS spatial analysis.

---

## 2. System Topology

```text
                              [ CITIZEN WEB APP ]          [ ADMIN / WORKER WEB APP ]
                               (React + TypeScript)          (React + TypeScript)
                                        \                             /
                                         \                           /
                                          v                         v
                                    +-------------------------------------+
                                    |         API Gateway / Reverse Proxy |
                                    |               (Nginx / Traefik)     |
                                    +-------------------------------------+
                                                       |
                                                       v
                                    +-------------------------------------+
                                    |     CORE BACKEND: Spring Boot 3     |
                                    |   - Security & JWT Auth (RBAC)      |
                                    |   - Incident Lifecycle Management   |
                                    |   - Task & Crew Allocation Engine   |
                                    |   - Notifications & Audit Ledger    |
                                    +-------------------------------------+
                                        /              |               \
                       Synchronous/REST |              | Async Events   | Spatial Queries
                                        v              v (RabbitMQ)     v
                   +------------------------+   +-------------+   +-------------------+
                   |   FASTAPI ML SERVICE   |   |  RabbitMQ   |   | PostgreSQL 16     |
                   | - YOLOv8 Defect Detect |   | Message Bus |   | + PostGIS 3.4     |
                   | - Severity Scorer (CV) |   +-------------+   +-------------------+
                   | - Multi-factor Risk Eng|          |                    |
                   | - SHAP Explainability  |          v                    |
                   | - Predictive Maint Mod |   +-------------+   +-------------+
                   +------------------------+   |  ML Worker  |   | Redis 7     |
                                                +-------------+   | (Cache)     |
                                                                  +-------------+
                                                                         |
                                                                  +-------------+
                                                                  | MinIO / S3  |
                                                                  | (Media)     |
                                                                  +-------------+
```

---

## 3. Communication Protocols & Boundaries

### 3.1 Frontend to Backend
- **Format:** RESTful JSON over HTTPS.
- **Authentication:** Bearer token (JWT with claims: `userId`, `role`, `wardId`, `exp`).
- **File Upload:** Multi-part form upload directly to Spring Boot, which validates MIME types, scans metadata, and streams to S3/MinIO before generating secure object paths.
- **Rule:** The frontend **never** connects directly to PostgreSQL, Redis, or the ML Service.

### 3.2 Spring Boot to ML Service
- **Sync/Dev Mode:** `MOCK_ML=true` returns structured, realistic mock telemetry for rapid UI development and resilient offline testing.
- **Production Mode:** `MOCK_ML=false` connects to FastAPI at `/api/v1/ml/` over private internal networking.
- **Payload:** Image stream/URL, geospatial coordinate (lat/long), contextual road/ward metadata, and environmental conditions.

### 3.3 Asynchronous Processing (Message Bus)
- When high citizen ingestion load occurs, Spring Boot marks incident state as `QUEUED_FOR_ANALYSIS` and publishes `incident.created` events to RabbitMQ exchange `civicsense.incidents`.
- Dedicated Python ML workers consume from queue, run inference, and update results via webhook or direct database update.

---

## 4. Role-Based Access Control (RBAC) Matrix

| Resource / Action           | CITIZEN | FIELD_WORKER | MUNICIPAL_ADMIN | SUPER_ADMIN |
|-----------------------------|---------|--------------|-----------------|-------------|
| Public Portal / Landing     | Read    | Read         | Read            | Read        |
| Report Civic Incident       | Create  | Create       | Create          | Create      |
| View Personal Reports       | Read    | Read         | Read            | Read        |
| View Citywide Incident Feed | Partial | Read         | Read/Write      | Read/Write  |
| Full GIS Map & Layers       | Filtered| Assigned     | Full Access     | Full Access |
| Execute Task & Upload Proof | No      | Update       | Read/Write      | Full Access |
| Dispatch / Assign Crews     | No      | No           | Full Access     | Full Access |
| Analytics & Risk Forecasts  | No      | No           | Read            | Full Access |
| Model Retraining / Versions | No      | No           | No              | Full Access |
| Audit Trail Inspection      | No      | No           | Read            | Full Access |

---

## 5. Resilience & Fault Tolerance
- **Graceful ML Degradation:** If the FastAPI ML service is unreachable or errors out, incidents are tagged `PENDING_MANUAL_TRIAGE` with priority assigned via heuristic fallback (e.g., proximity to high-density arterial roads).
- **Idempotency:** Incident creation includes client-generated idempotency keys to prevent duplicate citizen submissions on network hiccups.
- **Audit Logging:** Every administrative action, task reassignment, and model prediction metadata is written synchronously to an immutable audit table.
