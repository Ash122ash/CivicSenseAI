import { apiRequest } from './apiClient';
import { AnalyticsOverview } from '../types/analytics';

const FALLBACK_ANALYTICS: AnalyticsOverview = {
  totalIssues: 1420,
  criticalIssues: 34,
  pendingResolution: 88,
  resolvedThisMonth: 312,
  highRiskAreasCount: 4,
  averageResolutionTimeHours: 38.4,
  categoryDistribution: [
    { category: 'Potholes', count: 542 },
    { category: 'Waterlogging', count: 298 },
    { category: 'Garbage Accumulation', count: 240 },
    { category: 'Broken Streetlights', count: 182 },
    { category: 'Damaged Sidewalks', count: 158 },
  ],
  severityDistribution: [
    { severity: 'CRITICAL', count: 128 },
    { severity: 'HIGH', count: 384 },
    { severity: 'MEDIUM', count: 560 },
    { severity: 'LOW', count: 348 },
  ],
  wardRiskRankings: [
    { ward: 'Ward 12 - Tech Corridor', riskIndex: 88.4, openIncidents: 42 },
    { ward: 'Ward 01 - Central CBD', riskIndex: 76.2, openIncidents: 31 },
    { ward: 'Ward 04 - Riverside Boulevard', riskIndex: 69.1, openIncidents: 26 },
    { ward: 'Ward 02 - Metro Hub', riskIndex: 58.7, openIncidents: 19 },
    { ward: 'Ward 03 - Greenwood Zone', riskIndex: 44.2, openIncidents: 12 },
  ],
  aiInsights: [
    {
      id: 'INS-01',
      ward: 'Ward 12',
      trend: '+27% increase in waterlogging reports over the last 14 days',
      recommendation: 'Inspect drainage infrastructure along 4th Cross before upcoming precipitation event.',
      urgency: 'HIGH',
    },
    {
      id: 'INS-02',
      ward: 'Ward 01',
      trend: 'Pothole clustering along arterial corridor 4th Cross',
      recommendation: 'Deploy thermal patcher truck during low-traffic window (02:00 - 05:00).',
      urgency: 'CRITICAL',
    },
    {
      id: 'INS-03',
      ward: 'Ward 04',
      trend: 'Solid waste disposal delays exceeding SLA by 18 hours',
      recommendation: 'Re-route secondary compactor truck from Depot #2 to alleviate container overflow.',
      urgency: 'MEDIUM',
    },
  ],
};

export const analyticsApi = {
  getOverview: async (): Promise<AnalyticsOverview> => {
    try {
      return await apiRequest<AnalyticsOverview>('/analytics/overview');
    } catch {
      return FALLBACK_ANALYTICS;
    }
  },
};
