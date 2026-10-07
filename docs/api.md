# CivicSense AI - API Contract Specification

## Base URL
- Core API (Spring Boot): `/api/v1`
- ML Service (FastAPI): `/api/v1/ml`

---

## 1. Authentication & User Management

### `POST /api/v1/auth/login`
**Request Body:**
```json
{
  "email": "admin@civicsense.gov",
  "password": "Password123!"
}
```
**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
  "tokenType": "Bearer",
  "expiresIn": 86400,
  "user": {
    "id": "c8d0e417-6401-4475-8e89-66c30f0f3531",
    "email": "admin@civicsense.gov",
    "fullName": "Sarah Jenkins",
    "role": "MUNICIPAL_ADMIN",
    "wardId": "w12-central"
  }
}
```

### `GET /api/v1/auth/me`
**Headers:** `Authorization: Bearer <token>`
**Response (200 OK):** User profile and current session privileges.

---

## 2. Incidents API

### `POST /api/v1/incidents`
Multipart form upload or JSON with pre-uploaded storage key.
**Request Body:**
```json
{
  "title": "Severe road cavity near public school",
  "description": "Deep pothole causing vehicles to swerve into pedestrian lane",
  "latitude": 12.9716,
  "longitude": 77.5946,
  "address": "4th Cross, MG Road, Ward 12",
  "category": "POTHOLE",
  "imageUrl": "https://storage.civicsense.gov/uploads/pothole-img-01.jpg"
}
```
**Response (201 Created):**
```json
{
  "id": "CS-2026-00182",
  "status": "PROCESSING",
  "category": "POTHOLE",
  "location": {
    "latitude": 12.9716,
    "longitude": 77.5946,
    "address": "4th Cross, MG Road, Ward 12",
    "wardName": "Ward 12 - Central CBD"
  },
  "createdAt": "2026-10-07T14:32:00Z"
}
```

### `GET /api/v1/incidents`
**Query Parameters:**
`status`, `category`, `severity`, `wardId`, `page` (default 0), `size` (default 20), `sort` (default `createdAt,desc`).
**Response (200 OK):**
```json
{
  "content": [
    {
      "id": "CS-2026-00182",
      "title": "Severe road cavity near public school",
      "category": "POTHOLE",
      "severity": "CRITICAL",
      "riskScore": 91,
      "priorityScore": 94,
      "status": "VERIFIED",
      "location": {
        "address": "4th Cross, MG Road, Ward 12",
        "latitude": 12.9716,
        "longitude": 77.5946,
        "wardName": "Ward 12"
      },
      "imageUrl": "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800",
      "createdAt": "2026-10-07T14:32:00Z"
    }
  ],
  "totalPages": 5,
  "totalElements": 94,
  "pageNumber": 0,
  "pageSize": 20
}
```

### `GET /api/v1/incidents/{id}`
Returns incident details with full ML diagnostic telemetry, risk decomposition, and lifecycle history.
**Response (200 OK):**
```json
{
  "id": "CS-2026-00182",
  "title": "Severe road cavity near public school",
  "description": "Deep pothole causing vehicles to swerve into pedestrian lane",
  "category": "POTHOLE",
  "status": "VERIFIED",
  "imageUrl": "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800",
  "reporter": {
    "name": "Citizen User",
    "email": "citizen@example.com"
  },
  "location": {
    "latitude": 12.9716,
    "longitude": 77.5946,
    "address": "4th Cross, MG Road, Ward 12",
    "wardName": "Ward 12"
  },
  "mlPrediction": {
    "modelVersion": "YOLO-Civic-v1.2",
    "detectedCategory": "POTHOLE",
    "confidence": 0.962,
    "severity": {
      "level": "CRITICAL",
      "score": 92.4,
      "estimatedAreaSqMeters": 1.45,
      "estimatedDepthCm": 14.2
    },
    "risk": {
      "level": "CRITICAL",
      "score": 91.0,
      "shapContributions": [
        { "factor": "Traffic Density", "impact": "+28%", "value": 0.28 },
        { "factor": "Issue Severity / Depth", "impact": "+24%", "value": 0.24 },
        { "factor": "Proximity to School Zone", "impact": "+19%", "value": 0.19 },
        { "factor": "Historical Drainage Issues", "impact": "+15%", "value": 0.15 },
        { "factor": "Street Lighting Deficit", "impact": "+14%", "value": 0.14 }
      ]
    },
    "priority": {
      "score": 94,
      "recommendedAction": "Dispatch emergency patching crew within 24-48 hours",
      "slaHours": 48
    }
  },
  "timeline": [
    { "status": "REPORTED", "timestamp": "2026-10-07T14:32:00Z", "actor": "Citizen (Mobile Web)" },
    { "status": "ANALYZED", "timestamp": "2026-10-07T14:32:04Z", "actor": "AI Engine (YOLOv8 + XGB)" },
    { "status": "VERIFIED", "timestamp": "2026-10-07T14:35:12Z", "actor": "Admin (Auto-approved SLA)" }
  ]
}
```

---

## 3. Operations & Task Management

### `POST /api/v1/tasks/assign`
**Request Body:**
```json
{
  "incidentId": "CS-2026-00182",
  "workerId": "w-worker-01",
  "instructions": "Asphalt patch compaction required. Inspect adjacent culvert.",
  "deadline": "2026-10-09T18:00:00Z"
}
```
**Response (200 OK):**
```json
{
  "taskId": "TASK-2026-4821",
  "incidentId": "CS-2026-00182",
  "assignedWorker": "Rahul Kumar",
  "status": "ASSIGNED",
  "deadline": "2026-10-09T18:00:00Z"
}
```

### `POST /api/v1/tasks/{taskId}/complete`
**Request Body:**
```json
{
  "completionPhotoUrl": "https://storage.civicsense.gov/proof/task-4821-done.jpg",
  "notes": "Pothole filled with cold mix asphalt and leveled. Curing barrier placed."
}
```

---

## 4. Analytics & Predictive Intelligence

### `GET /api/v1/analytics/overview`
**Response (200 OK):**
```json
{
  "totalIssues": 1420,
  "criticalIssues": 34,
  "pendingResolution": 88,
  "resolvedThisMonth": 312,
  "highRiskAreasCount": 4,
  "averageResolutionTimeHours": 38.4,
  "categoryDistribution": [
    { "category": "Potholes", "count": 542 },
    { "category": "Waterlogging", "count": 298 },
    { "category": "Garbage Accumulation", "count": 240 },
    { "category": "Broken Streetlights", "count": 182 },
    { "category": "Damaged Sidewalks", "count": 158 }
  ],
  "severityDistribution": [
    { "severity": "CRITICAL", "count": 128 },
    { "severity": "HIGH", "count": 384 },
    { "severity": "MEDIUM", "count": 560 },
    { "severity": "LOW", "count": 348 }
  ],
  "wardRiskRankings": [
    { "ward": "Ward 12 - Central CBD", "riskIndex": 84.5, "openIncidents": 42 },
    { "ward": "Ward 4 - East Industrial", "riskIndex": 76.2, "openIncidents": 31 },
    { "ward": "Ward 7 - West Market", "riskIndex": 69.1, "openIncidents": 26 }
  ],
  "aiInsights": [
    {
      "id": "INS-01",
      "ward": "Ward 12",
      "trend": "+27% increase in waterlogging reports over the last 14 days",
      "recommendation": "Inspect drainage infrastructure along 4th Cross before upcoming precipitation event.",
      "urgency": "HIGH"
    }
  ]
}
```

---

## 5. ML Microservice API (FastAPI)

### `POST /api/v1/ml/analyze`
**Request Body:**
```json
{
  "imageUrl": "https://...",
  "latitude": 12.9716,
  "longitude": 77.5946,
  "roadType": "ARTERIAL",
  "historicalReports": 6
}
```
**Response (200 OK):**
```json
{
  "detection": {
    "category": "POTHOLE",
    "confidence": 0.962,
    "boundingBox": [120, 85, 340, 220]
  },
  "severity": {
    "level": "CRITICAL",
    "score": 92.4,
    "dimensions": { "areaSqM": 1.45, "depthCm": 14.2 }
  },
  "risk": {
    "level": "CRITICAL",
    "score": 91.0,
    "shapFactors": [
      { "feature": "traffic_density", "shap_value": 0.28 },
      { "feature": "surface_depth", "shap_value": 0.24 },
      { "feature": "school_proximity", "shap_value": 0.19 },
      { "feature": "drainage_recurrence", "shap_value": 0.15 },
      { "feature": "lighting_index", "shap_value": 0.14 }
    ]
  },
  "priority": {
    "score": 94,
    "slaHours": 48
  },
  "metadata": {
    "modelCV": "YOLOv8x-Civic-v1.2",
    "modelRisk": "XGBoost-Risk-v1.1",
    "inferenceTimeMs": 142
  }
}
```
