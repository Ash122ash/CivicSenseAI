export type IncidentCategory =
  | 'POTHOLE'
  | 'ROAD_CRACK'
  | 'GARBAGE_ACCUMULATION'
  | 'OVERFLOWING_BIN'
  | 'WATERLOGGING'
  | 'DAMAGED_ROAD'
  | 'BROKEN_STREETLIGHT'
  | 'DAMAGED_SIDEWALK'
  | 'OTHER';

export type IncidentStatus =
  | 'REPORTED'
  | 'ANALYZING'
  | 'VERIFIED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'REJECTED';

export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface LocationData {
  latitude: number;
  longitude: number;
  address: string;
  landmark?: string;
  wardCode?: string;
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
  location: LocationData;
  imageUrl: string;
  reporterEmail?: string;
  mlPrediction?: MLPredictionData;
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
}
