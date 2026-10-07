-- CivicSense AI: PostGIS Database Initialization & Comprehensive Seed Data

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Wards Table
CREATE TABLE IF NOT EXISTS wards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(32) UNIQUE NOT NULL,
    name VARCHAR(128) NOT NULL,
    population INT DEFAULT 0,
    boundary GEOMETRY(Polygon, 4326),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Roads Table
CREATE TABLE IF NOT EXISTS roads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    classification VARCHAR(64) NOT NULL,
    speed_limit INT DEFAULT 40,
    average_daily_traffic INT DEFAULT 5000,
    ward_id UUID REFERENCES wards(id) ON DELETE SET NULL,
    geom GEOMETRY(LineString, 4326),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(128) NOT NULL,
    phone_number VARCHAR(32),
    role VARCHAR(32) NOT NULL,
    ward_id UUID REFERENCES wards(id) ON DELETE SET NULL,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Locations Table
CREATE TABLE IF NOT EXISTS locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    latitude NUMERIC(10, 8) NOT NULL,
    longitude NUMERIC(11, 8) NOT NULL,
    address TEXT,
    landmark VARCHAR(255),
    ward_id UUID REFERENCES wards(id) ON DELETE SET NULL,
    coordinates GEOMETRY(Point, 4326),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Incidents Table
CREATE TABLE IF NOT EXISTS incidents (
    id VARCHAR(32) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(64) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'REPORTED',
    reporter_id UUID REFERENCES users(id) ON DELETE SET NULL,
    location_id UUID REFERENCES locations(id) ON DELETE CASCADE,
    road_id UUID REFERENCES roads(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Incident Images
CREATE TABLE IF NOT EXISTS incident_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id VARCHAR(32) REFERENCES incidents(id) ON DELETE CASCADE,
    storage_key VARCHAR(512) NOT NULL,
    media_url TEXT NOT NULL,
    mime_type VARCHAR(64) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. ML Predictions
CREATE TABLE IF NOT EXISTS ml_predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id VARCHAR(32) REFERENCES incidents(id) ON DELETE CASCADE,
    model_version VARCHAR(64) NOT NULL,
    detected_category VARCHAR(64) NOT NULL,
    detection_confidence NUMERIC(5, 4) NOT NULL,
    bounding_box JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Severity Scores
CREATE TABLE IF NOT EXISTS severity_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prediction_id UUID REFERENCES ml_predictions(id) ON DELETE CASCADE,
    severity_level VARCHAR(32) NOT NULL,
    numerical_score NUMERIC(5, 2) NOT NULL,
    surface_area_sq_meters NUMERIC(8, 2),
    depth_estimate_cm NUMERIC(6, 2),
    features JSONB
);

-- 9. Risk Scores
CREATE TABLE IF NOT EXISTS risk_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id VARCHAR(32) REFERENCES incidents(id) ON DELETE CASCADE,
    risk_level VARCHAR(32) NOT NULL,
    score NUMERIC(5, 2) NOT NULL,
    traffic_density_weight NUMERIC(5, 2),
    pedestrian_safety_weight NUMERIC(5, 2),
    weather_vulnerability_weight NUMERIC(5, 2),
    historical_recurrence_weight NUMERIC(5, 2),
    explanation_shap JSONB,
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. Priority Scores
CREATE TABLE IF NOT EXISTS priority_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id VARCHAR(32) REFERENCES incidents(id) ON DELETE CASCADE,
    score INT NOT NULL,
    sla_hours INT NOT NULL,
    target_resolution_date TIMESTAMP WITH TIME ZONE NOT NULL,
    rationale TEXT
);

-- 11. Maintenance Tasks
CREATE TABLE IF NOT EXISTS maintenance_tasks (
    id VARCHAR(32) PRIMARY KEY,
    incident_id VARCHAR(32) REFERENCES incidents(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    priority VARCHAR(32) NOT NULL,
    instructions TEXT,
    deadline TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- 12. Assignments
CREATE TABLE IF NOT EXISTS assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id VARCHAR(32) REFERENCES maintenance_tasks(id) ON DELETE CASCADE,
    worker_id UUID REFERENCES users(id) ON DELETE CASCADE,
    assigned_by UUID REFERENCES users(id) ON DELETE SET NULL,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- 13. Task Evidence
CREATE TABLE IF NOT EXISTS task_evidence (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id VARCHAR(32) REFERENCES maintenance_tasks(id) ON DELETE CASCADE,
    photo_url TEXT NOT NULL,
    notes TEXT,
    submitted_by UUID REFERENCES users(id),
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 14. Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(64) NOT NULL,
    reference_id VARCHAR(64),
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 15. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    user_email VARCHAR(255),
    action VARCHAR(64) NOT NULL,
    resource_type VARCHAR(64) NOT NULL,
    resource_id VARCHAR(64) NOT NULL,
    details JSONB,
    ip_address VARCHAR(64),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- SEED WARDS
INSERT INTO wards (id, code, name, population) VALUES
('a0000000-0000-0000-0000-000000000001', 'WARD-01', 'Central Business District', 84000),
('a0000000-0000-0000-0000-000000000002', 'WARD-02', 'Metro Commercial Hub', 112000),
('a0000000-0000-0000-0000-000000000003', 'WARD-03', 'Greenwood Residential Zone', 67000),
('a0000000-0000-0000-0000-000000000004', 'WARD-04', 'Riverside Boulevard', 53000),
('a0000000-0000-0000-0000-000000000005', 'WARD-05', 'Industrial Estate North', 39000),
('a0000000-0000-0000-0000-000000000012', 'WARD-12', 'Tech Corridor West', 145000)
ON CONFLICT (code) DO NOTHING;

-- SEED USERS (Password is Password123! hashed with BCrypt)
-- Hash: $2a$10$wT8K8U1e2S...
INSERT INTO users (id, email, password_hash, full_name, role, active) VALUES
('u0000000-0000-0000-0000-000000000001', 'admin@civicsense.gov', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8y0R6tqj/V.lJmE20f2bK/Q9sP3jti', 'Dr. Sarah Jenkins', 'MUNICIPAL_ADMIN', true),
('u0000000-0000-0000-0000-000000000002', 'superadmin@civicsense.gov', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8y0R6tqj/V.lJmE20f2bK/Q9sP3jti', 'Chief Commissioner V. Nair', 'SUPER_ADMIN', true),
('u0000000-0000-0000-0000-000000000003', 'worker.rahul@civicsense.gov', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8y0R6tqj/V.lJmE20f2bK/Q9sP3jti', 'Rahul Kumar (Crew Alpha)', 'FIELD_WORKER', true),
('u0000000-0000-0000-0000-000000000004', 'worker.priya@civicsense.gov', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8y0R6tqj/V.lJmE20f2bK/Q9sP3jti', 'Priya Sharma (Crew Beta)', 'FIELD_WORKER', true),
('u0000000-0000-0000-0000-000000000005', 'citizen@example.com', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8y0R6tqj/V.lJmE20f2bK/Q9sP3jti', 'Alex Mercer', 'CITIZEN', true)
ON CONFLICT (email) DO NOTHING;
