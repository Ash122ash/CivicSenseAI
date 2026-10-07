# CivicSense AI - Database Schema Specification (PostgreSQL + PostGIS)

## 1. Overview
CivicSense AI leverages **PostgreSQL 16** with the **PostGIS 3.4** spatial extension to deliver high-performance geospatial indexing, reverse geocoding lookups, spatial clustering, and ward-level proximity analysis.

---

## 2. Entity Relationship Model

```text
       +---------------+ 1        * +-----------------+
       |     Ward      |<-----------|    Location     |
       +---------------+            +-----------------+
               | 1                          ^ 1
               |                            |
               | *                          | 1
       +---------------+ 1        * +-----------------+
       |     Road      |<-----------|    Incident     |
       +---------------+            +-----------------+
                                      | 1         | 1
                                      |           |
                                      | *         | 1
                      +-------------------+     +-------------------+
                      |   IncidentImage   |     |    MLPrediction   |
                      +-------------------+     +-------------------+
                                                          |
                                           +--------------+--------------+
                                           |              |              |
                                           v 1            v 1            v 1
                                    +--------------+ +--------------+ +--------------+
                                    |SeverityScore | |  RiskScore   | |PriorityScore |
                                    +--------------+ +--------------+ +--------------+

       +---------------+ 1        * +-----------------+ 1         * +----------------+
       |     User      |<-----------|   Assignment    |----------->|MaintenanceTask |
       +---------------+            +-----------------+             +----------------+
               | 1                          | 1                             | 1
               |                            |                               |
               | *                          v *                             v *
       +---------------+            +-----------------+             +----------------+
       |   AuditLog    |            |  WorkerStatus   |             | TaskEvidence   |
       +---------------+            +-----------------+             +----------------+
```

---

## 3. Core Tables & DDL Schema

```sql
-- Enable PostGIS spatial extensions
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Wards / Administrative Zones
CREATE TABLE wards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(32) UNIQUE NOT NULL,
    name VARCHAR(128) NOT NULL,
    population INT DEFAULT 0,
    boundary GEOMETRY(Polygon, 4326),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Roads & Arterial Networks
CREATE TABLE roads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    classification VARCHAR(64) NOT NULL, -- ARTERIAL, HIGHWAY, RESIDENTIAL, LOCAL
    speed_limit INT DEFAULT 40,
    average_daily_traffic INT DEFAULT 5000,
    ward_id UUID REFERENCES wards(id) ON DELETE SET NULL,
    geom GEOMETRY(LineString, 4326),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Users & Authentication
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(128) NOT NULL,
    phone_number VARCHAR(32),
    role VARCHAR(32) NOT NULL, -- CITIZEN, FIELD_WORKER, MUNICIPAL_ADMIN, SUPER_ADMIN
    ward_id UUID REFERENCES wards(id) ON DELETE SET NULL,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Locations
CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    latitude NUMERIC(10, 8) NOT NULL,
    longitude NUMERIC(11, 8) NOT NULL,
    address TEXT,
    landmark VARCHAR(255),
    ward_id UUID REFERENCES wards(id) ON DELETE SET NULL,
    coordinates GEOMETRY(Point, 4326) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Incidents
CREATE TABLE incidents (
    id VARCHAR(32) PRIMARY KEY, -- e.g. CS-2026-00182
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(64) NOT NULL, -- POTHOLE, ROAD_CRACK, GARBAGE_ACCUMULATION, OVERFLOWING_BIN, WATERLOGGING, DAMAGED_ROAD, BROKEN_STREETLIGHT, DAMAGED_SIDEWALK, OTHER
    status VARCHAR(32) NOT NULL DEFAULT 'REPORTED', -- REPORTED, ANALYZING, VERIFIED, ASSIGNED, IN_PROGRESS, RESOLVED, REJECTED
    reporter_id UUID REFERENCES users(id) ON DELETE SET NULL,
    location_id UUID REFERENCES locations(id) ON DELETE CASCADE,
    road_id UUID REFERENCES roads(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Incident Media / Images
CREATE TABLE incident_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id VARCHAR(32) REFERENCES incidents(id) ON DELETE CASCADE,
    storage_key VARCHAR(512) NOT NULL,
    media_url TEXT NOT NULL,
    mime_type VARCHAR(64) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ML Predictions & Telemetry
CREATE TABLE ml_predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id VARCHAR(32) REFERENCES incidents(id) ON DELETE CASCADE,
    model_version VARCHAR(64) NOT NULL,
    detected_category VARCHAR(64) NOT NULL,
    detection_confidence NUMERIC(5, 4) NOT NULL,
    bounding_box JSONB, -- Coordinates of detected anomalies [x, y, w, h]
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Severity Scores
CREATE TABLE severity_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prediction_id UUID REFERENCES ml_predictions(id) ON DELETE CASCADE,
    severity_level VARCHAR(32) NOT NULL, -- LOW, MEDIUM, HIGH, CRITICAL
    numerical_score NUMERIC(5, 2) NOT NULL, -- 0.0 to 100.0
    surface_area_sq_meters NUMERIC(8, 2),
    depth_estimate_cm NUMERIC(6, 2),
    features JSONB
);

-- Multi-factor Risk Scores
CREATE TABLE risk_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id VARCHAR(32) REFERENCES incidents(id) ON DELETE CASCADE,
    risk_level VARCHAR(32) NOT NULL, -- LOW, MEDIUM, HIGH, CRITICAL
    score NUMERIC(5, 2) NOT NULL, -- 0.0 to 100.0
    traffic_density_weight NUMERIC(5, 2),
    pedestrian_safety_weight NUMERIC(5, 2),
    weather_vulnerability_weight NUMERIC(5, 2),
    historical_recurrence_weight NUMERIC(5, 2),
    explanation_shap JSONB,
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Priority Scores (Final Actionable Metric)
CREATE TABLE priority_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id VARCHAR(32) REFERENCES incidents(id) ON DELETE CASCADE,
    score INT NOT NULL, -- 0 to 100
    sla_hours INT NOT NULL, -- e.g. 24, 48, 72
    target_resolution_date TIMESTAMP WITH TIME ZONE NOT NULL,
    rationale TEXT
);

-- Maintenance Tasks & Dispatch
CREATE TABLE maintenance_tasks (
    id VARCHAR(32) PRIMARY KEY, -- e.g. TASK-2026-4821
    incident_id VARCHAR(32) REFERENCES incidents(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING', -- PENDING, ASSIGNED, IN_PROGRESS, REVIEW_REQUESTED, COMPLETED, CANCELLED
    priority VARCHAR(32) NOT NULL,
    instructions TEXT,
    deadline TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- Task Assignments
CREATE TABLE assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id VARCHAR(32) REFERENCES maintenance_tasks(id) ON DELETE CASCADE,
    worker_id UUID REFERENCES users(id) ON DELETE CASCADE,
    assigned_by UUID REFERENCES users(id) ON DELETE SET NULL,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Work Completion Evidence
CREATE TABLE task_evidence (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id VARCHAR(32) REFERENCES maintenance_tasks(id) ON DELETE CASCADE,
    photo_url TEXT NOT NULL,
    notes TEXT,
    submitted_by UUID REFERENCES users(id),
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(64) NOT NULL, -- INCIDENT_UPDATE, ASSIGNMENT, HIGH_RISK_ALERT, SYSTEM
    reference_id VARCHAR(64),
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Audit Ledger
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    user_email VARCHAR(255),
    action VARCHAR(64) NOT NULL, -- CREATE_INCIDENT, STATUS_CHANGE, DISPATCH_TASK, MODEL_UPDATE
    resource_type VARCHAR(64) NOT NULL,
    resource_id VARCHAR(64) NOT NULL,
    details JSONB,
    ip_address VARCHAR(64),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

---

## 4. Geospatial & Query Optimization Indexes

```sql
-- PostGIS Spatial GIST Indexes
CREATE INDEX idx_locations_coordinates ON locations USING GIST(coordinates);
CREATE INDEX idx_wards_boundary ON wards USING GIST(boundary);
CREATE INDEX idx_roads_geom ON roads USING GIST(geom);

-- Performance Indexes for Filtering and Sorting
CREATE INDEX idx_incidents_status ON incidents(status);
CREATE INDEX idx_incidents_category ON incidents(category);
CREATE INDEX idx_incidents_created_at ON incidents(created_at DESC);
CREATE INDEX idx_incidents_location_id ON incidents(location_id);
CREATE INDEX idx_maintenance_tasks_status ON maintenance_tasks(status);
CREATE INDEX idx_assignments_worker ON assignments(worker_id);
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, read);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
```
