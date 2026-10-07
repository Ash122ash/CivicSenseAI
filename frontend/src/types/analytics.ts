export interface AIInsight {
  id: string;
  ward: string;
  trend: string;
  recommendation: string;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface AnalyticsOverview {
  totalIssues: number;
  criticalIssues: number;
  pendingResolution: number;
  resolvedThisMonth: number;
  highRiskAreasCount: number;
  averageResolutionTimeHours: number;
  categoryDistribution: { category: string; count: number }[];
  severityDistribution: { severity: string; count: number }[];
  wardRiskRankings: { ward: string; riskIndex: number; openIncidents: number }[];
  aiInsights: AIInsight[];
}
