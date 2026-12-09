import { apiRequest } from './apiClient';
import { Incident, IncidentCreatePayload } from '../types/incident';

export interface PaginatedIncidents {
  content: Incident[];
  totalPages: number;
  totalElements: number;
  pageNumber: number;
  pageSize: number;
}

// Initial fallback dataset in case of local offline dev or disconnected backend
const DEMO_INCIDENTS: Incident[] = [
  {
    id: 'CS-2026-00182',
    title: 'Severe Cavity on Arterial Lane near Public School',
    description: 'Deep road crater in right transit lane causing heavy swerving into pedestrian footpath.',
    category: 'POTHOLE',
    status: 'VERIFIED',
    severity: 'CRITICAL',
    riskScore: 91,
    priorityScore: 94,
    location: {
      latitude: 12.9716,
      longitude: 77.5946,
      address: '4th Cross, MG Road, Ward 12',
      landmark: 'Near City Central Metro Gate 2',
      wardCode: 'WARD-12',
    },
    imageUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800',
    reporterEmail: 'citizen@example.com',
    mlPrediction: {
      modelVersion: 'YOLO-Civic-v1.2 + XGBoost-SHAP',
      detectedCategory: 'POTHOLE',
      confidence: 0.962,
      boundingBox: [120, 85, 340, 220],
      severity: {
        level: 'CRITICAL',
        score: 92.4,
        surfaceAreaSqMeters: 1.45,
        depthEstimateCm: 14.2,
        impactFactors: [
          'Surface area exceeds 1.4 m²',
          'Depth profile > 14 cm (Severe suspension risk)',
          'High structural sub-base collapse',
        ],
      },
      risk: {
        level: 'CRITICAL',
        score: 91.0,
        summary: 'Critical hazard risk due to multi-lane arterial traffic volume and school crossing zone.',
        shapFactors: [
          { factor: 'Traffic Density', impact: '+28%', weight: 0.28, description: 'Corridor classified as Major Arterial with >12,000 PCU/day' },
          { factor: 'Cavity Depth & Volume', impact: '+24%', weight: 0.24, description: '14.2cm vertical displacement creates severe rollover & tire blowout hazard' },
          { factor: 'Proximity to School Zone', impact: '+19%', weight: 0.19, description: 'Located within 180m of St. Joseph Public Secondary School' },
          { factor: 'Historical Recurrence', impact: '+15%', weight: 0.15, description: 'Third asphalt failure registered within 50m over 180 days' },
          { factor: 'Poor Night Illumination', impact: '+14%', weight: 0.14, description: 'Defective sodium streetlight immediately adjacent to the hazard' },
        ],
      },
      priority: {
        score: 94,
        slaHours: 24,
        recommendedAction: 'Emergency dispatch: Deploy cold-mix patching crew and perimeter reflective cones within 24 hours.',
      },
    },
    createdAt: '2026-10-07T14:32:00Z',
    updatedAt: '2026-10-07T14:35:12Z',
  },
  {
    id: 'CS-2026-00183',
    title: 'Severe Monsoon Inundation Blocking Underpass',
    description: 'Stormwater accumulation up to 45cm deep. Impassable for light motor vehicles.',
    category: 'WATERLOGGING',
    status: 'ASSIGNED',
    severity: 'HIGH',
    riskScore: 84,
    priorityScore: 88,
    location: {
      latitude: 12.9782,
      longitude: 77.6012,
      address: 'Cubbon Underpass, Outer Ring, Ward 01',
      landmark: 'Near Cubbon Park North Gate',
      wardCode: 'WARD-01',
    },
    imageUrl: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=800',
    reporterEmail: 'citizen@example.com',
    createdAt: '2026-10-07T12:15:00Z',
    updatedAt: '2026-10-07T13:00:00Z',
  },
  {
    id: 'CS-2026-00184',
    title: 'Municipal Dumpster Spilling across Pedestrian Walkway',
    description: 'Solid waste uncollected for 5 days. Foul odors and partial blockage of stormwater inlet.',
    category: 'OVERFLOWING_BIN',
    status: 'REPORTED',
    severity: 'MEDIUM',
    riskScore: 62,
    priorityScore: 65,
    location: {
      latitude: 12.9654,
      longitude: 77.5910,
      address: '12th Main, 4th Block, Indiranagar',
      landmark: 'Beside Community Dispensary',
      wardCode: 'WARD-04',
    },
    imageUrl: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=800',
    reporterEmail: 'citizen@example.com',
    createdAt: '2026-10-07T10:45:00Z',
    updatedAt: '2026-10-07T10:45:00Z',
  },
  {
    id: 'CS-2026-00185',
    title: 'Damaged Streetlight Pole with Exposed Wiring',
    description: 'Light fixture bent after freight truck swipe. Wire conduits hanging accessible at ground height.',
    category: 'BROKEN_STREETLIGHT',
    status: 'IN_PROGRESS',
    severity: 'HIGH',
    riskScore: 78,
    priorityScore: 81,
    location: {
      latitude: 12.9830,
      longitude: 77.5850,
      address: 'Crescent Road, High Grounds',
      landmark: 'Lamp Post #42',
      wardCode: 'WARD-02',
    },
    imageUrl: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=800',
    reporterEmail: 'citizen@example.com',
    createdAt: '2026-10-06T19:20:00Z',
    updatedAt: '2026-10-07T08:10:00Z',
  },
  {
    id: 'CS-2026-00186',
    title: 'Longitudinal Asphalt Fatigue Cracks',
    description: 'Alligator cracking pattern over 25 meters, indicating subgrade moisture infiltration.',
    category: 'ROAD_CRACK',
    status: 'RESOLVED',
    severity: 'LOW',
    riskScore: 42,
    priorityScore: 45,
    location: {
      latitude: 12.9600,
      longitude: 77.6100,
      address: 'Tech Corridor Link Road',
      landmark: 'Opposite Cyber Gate 3',
      wardCode: 'WARD-12',
    },
    imageUrl: 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?w=800',
    reporterEmail: 'citizen@example.com',
    createdAt: '2026-10-05T09:00:00Z',
    updatedAt: '2026-10-06T16:30:00Z',
  },
];

let localIncidents = [...DEMO_INCIDENTS];

export const incidentApi = {
  getIncidents: async (page = 0, size = 20): Promise<PaginatedIncidents> => {
    try {
      return await apiRequest<PaginatedIncidents>(`/incidents?page=${page}&size=${size}`);
    } catch {
      return {
        content: localIncidents,
        totalPages: 1,
        totalElements: localIncidents.length,
        pageNumber: page,
        pageSize: size,
      };
    }
  },

  getMyIncidents: async (email?: string, page = 0, size = 20): Promise<PaginatedIncidents> => {
    try {
      const url = email
        ? `/incidents?page=${page}&size=${size}&reporterEmail=${encodeURIComponent(email)}`
        : `/incidents?page=${page}&size=${size}`;
      return await apiRequest<PaginatedIncidents>(url);
    } catch {
      const filtered = email
        ? localIncidents.filter((i) => i.reporterEmail?.toLowerCase() === email.toLowerCase())
        : localIncidents;
      return {
        content: filtered,
        totalPages: 1,
        totalElements: filtered.length,
        pageNumber: page,
        pageSize: size,
      };
    }
  },

  getIncidentById: async (id: string): Promise<Incident> => {
    try {
      return await apiRequest<Incident>(`/incidents/${id}`);
    } catch {
      const match = localIncidents.find((i) => i.id === id);
      if (match) return match;
      return localIncidents[0];
    }
  },

  createIncident: async (payload: IncidentCreatePayload): Promise<Incident> => {
    try {
      return await apiRequest<Incident>('/incidents', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      const newId = `CS-2026-${Math.floor(10000 + Math.random() * 90000)}`;
      const newInc: Incident = {
        id: newId,
        title: payload.title,
        description: payload.description,
        category: payload.category,
        status: 'VERIFIED',
        severity: payload.category === 'POTHOLE' || payload.category === 'WATERLOGGING' ? 'HIGH' : 'MEDIUM',
        riskScore: 78,
        priorityScore: 82,
        location: {
          latitude: payload.latitude,
          longitude: payload.longitude,
          address: payload.address,
          landmark: payload.landmark,
          wardCode: payload.wardCode || 'WARD-12',
          deviceLatitude: payload.deviceLatitude,
          deviceLongitude: payload.deviceLongitude,
          isDifferentLocation: payload.isDifferentLocation,
        },
        imageUrl: payload.imageUrl || '',
        reporterEmail: payload.reporterEmail,
        confidence: 0.942,
        slaHours: 24,
        recommendedAction: 'Priority dispatch: Schedule field crew verification and remediation within SLA window.',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      localIncidents.unshift(newInc);
      return newInc;
    }
  },

  updateStatus: async (id: string, status: string): Promise<Incident> => {
    try {
      return await apiRequest<Incident>(`/incidents/${id}/status?status=${status}`, {
        method: 'PATCH',
      });
    } catch {
      const index = localIncidents.findIndex((i) => i.id === id);
      if (index !== -1) {
        localIncidents[index] = { ...localIncidents[index], status: status as any };
        return localIncidents[index];
      }
      throw new Error('Incident not found');
    }
  },

  pollAiStatus: async (
    id: string
  ): Promise<{
    incidentId: string;
    status: string;
    aiProcessingStatus: string;
    aiAssessment?: string;
    aiExplanation?: string;
    currentStage?: string;
    aiModelName?: string;
    inferenceTimeMs?: number;
    annotatedImageUrl?: string;
  }> => {
    try {
      return await apiRequest(`/incidents/${id}/ai-status`);
    } catch {
      return {
        incidentId: id,
        status: 'VERIFIED',
        aiProcessingStatus: 'COMPLETED',
        aiAssessment: 'INCONCLUSIVE',
        currentStage: 'COMPLETED',
      };
    }
  },

  reanalyzeIncident: async (id: string): Promise<void> => {
    try {
      await apiRequest(`/incidents/${id}/reanalyze`, { method: 'POST' });
    } catch {
      // Ignore in offline mode
    }
  },

  reviewIncident: async (
    id: string,
    action: 'VERIFY' | 'REJECT' | 'DUPLICATE',
    notes: string,
    categoryOverride?: string,
    duplicateOfId?: string,
    reviewerName = 'Dr. Sarah Jenkins'
  ): Promise<Incident> => {
    const index = localIncidents.findIndex((i) => i.id === id);
    if (index !== -1) {
      let targetStatus: any = 'VERIFIED';
      if (action === 'REJECT') targetStatus = 'REJECTED';
      if (action === 'DUPLICATE') targetStatus = 'DUPLICATE';

      localIncidents[index] = {
        ...localIncidents[index],
        status: targetStatus,
        reviewNotes: notes,
        reviewedBy: reviewerName,
        reviewedAt: new Date().toISOString(),
        ...(categoryOverride ? { category: categoryOverride as any } : {}),
        ...(duplicateOfId ? { duplicateOfId } : {}),
      };

      try {
        if (categoryOverride) {
          await apiRequest<Incident>(`/incidents/${id}/category?category=${categoryOverride}`, { method: 'PATCH' });
        }
        await apiRequest<Incident>(`/incidents/${id}/status?status=${targetStatus}`, {
          method: 'PATCH',
        });
      } catch {}

      return localIncidents[index];
    }
    throw new Error('Incident not found');
  },
};
