export type IncidentCategory =
  | 'POTHOLE'
  | 'ROAD_CRACK'
  | 'GARBAGE_ACCUMULATION'
  | 'OVERFLOWING_BIN'
  | 'WATERLOGGING'
  | 'DAMAGED_ROAD'
  | 'BROKEN_STREETLIGHT'
  | 'DAMAGED_SIDEWALK'
  | 'WATER_PIPELINE_LEAKAGE'
  | 'OTHER';

export type IncidentStatus =
  | 'REPORTED'
  | 'ANALYZING'
  | 'NEEDS_REVIEW'
  | 'VERIFIED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'SUBMITTED_FOR_VERIFICATION'
  | 'REVIEW_REQUESTED'
  | 'REWORK_REQUIRED'
  | 'RESOLVED'
  | 'REJECTED'
  | 'DUPLICATE';

export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface AiDetectionBox {
  x: number;
  y: number;
  width: number;
  height: number;
  rel_x1?: number;
  rel_y1?: number;
  rel_x2?: number;
  rel_y2?: number;
  confidence: number;
  confidence_level?: string;
  label: string;
  display_name?: string;
}

export interface ImageQualityMetadata {
  width: number;
  height: number;
  megapixels: number;
  sharpness_score: number;
  sharpness_rating: string;
  suitability: string;
  warnings?: string[];
}

export interface LocationData {
  latitude: number;
  longitude: number;
  address: string;
  landmark?: string;
  wardCode?: string;
  deviceLatitude?: number;
  deviceLongitude?: number;
  isDifferentLocation?: boolean;
}

export interface ShapContribution {
  factor: string;
  impact: string;
  weight: number;
  description: string;
}

export interface MLPredictionData {
  modelVersion: string;
  detectedCategory: IncidentCategory;
  confidence: number;
  boundingBox?: [number, number, number, number];
  severity: {
    level: SeverityLevel;
    score: number;
    surfaceAreaSqMeters?: number;
    depthEstimateCm?: number;
    impactFactors?: string[];
  };
  risk: {
    level: SeverityLevel;
    score: number;
    shapFactors: ShapContribution[];
    summary: string;
  };
  priority: {
    score: number;
    slaHours: number;
    recommendedAction: string;
  };
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  category: IncidentCategory;
  status: IncidentStatus;
  severity: SeverityLevel;
  riskScore: number;
  priorityScore: number;
  confidence?: number;
  slaHours?: number;
  recommendedAction?: string;
  department?: string;
  location: LocationData;
  imageUrl: string;
  reporterEmail?: string;
  mlPrediction?: MLPredictionData;
  aiProcessingStatus?: string;
  aiAssessment?: 'EVIDENCE_FOUND' | 'NOT_DETECTED' | 'INCONCLUSIVE' | string;
  aiExplanation?: string;
  aiModelId?: string;
  aiModelName?: string;
  annotatedImageUrl?: string;
  detectionsJson?: string;
  imageQualityJson?: string;
  shapFactorsJson?: string;
  inferenceTimeMs?: number;
  reviewNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  duplicateOfId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IncidentCreatePayload {
  title: string;
  description: string;
  category: IncidentCategory;
  latitude: number;
  longitude: number;
  address: string;
  landmark?: string;
  wardCode?: string;
  imageUrl?: string;
  reporterEmail?: string;
  deviceLatitude?: number;
  deviceLongitude?: number;
  isDifferentLocation?: boolean;
}
