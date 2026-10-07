import { IncidentCategory, SeverityLevel, ShapContribution } from '../types/incident';

export interface MLAnalyzeResponse {
  modelVersion: string;
  category: IncidentCategory;
  confidence: number;
  severityLevel: SeverityLevel;
  severityScore: number;
  riskLevel: SeverityLevel;
  riskScore: number;
  priorityScore: number;
  slaHours: number;
  recommendedAction: string;
  shapFactors: ShapContribution[];
}

export interface RiskPredictionForecast {
  wardCode: string;
  issueType: string;
  horizonDays: number;
  riskProbability: number;
  riskLevel: string;
  contributingFactors: { factor: string; risk_delta: string; confidence: string }[];
  preventiveRecommendations: string[];
}

export const mlApi = {
  analyzeImageSimulation: async (
    categoryHint?: IncidentCategory
  ): Promise<MLAnalyzeResponse> => {
    // Realistic simulation simulating the 5 pipeline stages
    await new Promise((res) => setTimeout(res, 600));

    const category = categoryHint || 'POTHOLE';
    const isPothole = category === 'POTHOLE';

    return {
      modelVersion: 'CivicSense-Ensemble-v1.3 (YOLOv8 + XGB-SHAP)',
      category,
      confidence: isPothole ? 0.962 : 0.884,
      severityLevel: isPothole ? 'CRITICAL' : 'HIGH',
      severityScore: isPothole ? 92.4 : 78.5,
      riskLevel: isPothole ? 'CRITICAL' : 'HIGH',
      riskScore: isPothole ? 91.0 : 79.0,
      priorityScore: isPothole ? 94 : 82,
      slaHours: isPothole ? 24 : 48,
      recommendedAction: isPothole
        ? 'Emergency dispatch: Cold mix asphalt patch & reflective warning barriers required within 24 hours.'
        : 'Priority maintenance: Schedule inspection and corrective action within 48 hours.',
      shapFactors: [
        {
          factor: 'Traffic Density Volume',
          impact: '+28%',
          weight: 0.28,
          description: 'Corridor experiences peak commercial and public transit flow exceeding 12,000 PCU/day.',
        },
        {
          factor: 'Cavity Depth & Surface Area',
          impact: '+24%',
          weight: 0.24,
          description: '14.2cm vertical displacement creates severe structural rollover & axle rupture risk.',
        },
        {
          factor: 'Proximity to Vulnerable Zone',
          impact: '+19%',
          weight: 0.19,
          description: 'Defect is situated within 180m of public school pedestrian crossing corridor.',
        },
        {
          factor: 'Historical Failure Recurrence',
          impact: '+15%',
          weight: 0.15,
          description: 'Multiple subgrade water-ingress complaints recorded in this sector over 180 days.',
        },
        {
          factor: 'Inadequate Night Illumination',
          impact: '+14%',
          weight: 0.14,
          description: 'Low lumen level along right-hand curb raises night collision hazard.',
        },
      ],
    };
  },

  predictWardRisk: async (
    wardCode: string,
    issueType: string,
    horizonDays: number
  ): Promise<RiskPredictionForecast> => {
    const wardMap: Record<string, number> = {
      'WARD-01': 0.74,
      'WARD-02': 0.58,
      'WARD-03': 0.44,
      'WARD-04': 0.69,
      'WARD-05': 0.62,
      'WARD-12': 0.86,
    };

    const base = wardMap[wardCode] || 0.65;
    const horizonMultiplier = horizonDays === 7 ? 1.0 : horizonDays === 30 ? 1.12 : 1.22;
    const probability = Math.min(0.96, Number((base * horizonMultiplier).toFixed(2)));
    const riskLevel = probability >= 0.75 ? 'CRITICAL' : probability >= 0.6 ? 'HIGH' : 'MEDIUM';

    return {
      wardCode,
      issueType,
      horizonDays,
      riskProbability: probability,
      riskLevel,
      contributingFactors: [
        {
          factor: 'Precipitation Forecast (>40mm expected in 72h)',
          risk_delta: '+31%',
          confidence: 'High',
        },
        {
          factor: 'Stormwater Drainage Silt & Solid Waste Accumulation',
          risk_delta: '+27%',
          confidence: 'High',
        },
        {
          factor: 'Historical 90-Day Pothole Cluster Density',
          risk_delta: '+22%',
          confidence: 'Medium',
        },
        {
          factor: 'Heavy Commercial Axle Freight Transit Route',
          risk_delta: '+15%',
          confidence: 'Medium',
        },
      ],
      preventiveRecommendations: [
        `Conduct preventative desilting across major culverts in ${wardCode}.`,
        'Pre-stage mobile rapid-patching crews along designated high-vulnerability corridors.',
        'Install high-visibility reflective warning pylons at prone underpass approaches.',
      ],
    };
  },
};
