import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { analyticsApi } from '../api/analyticsApi';
import { incidentApi } from '../api/incidentApi';
import { AnalyticsOverview } from '../types/analytics';
import { Incident } from '../types/incident';
import { MetricCard } from '../components/common/MetricCard';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingState } from '../components/common/EmptyState';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
  TrendingUp,
  MapPin,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Flame,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export const DashboardPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [recentIncidents, setRecentIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [overviewData, incidentsData] = await Promise.all([
          analyticsApi.getOverview(),
          incidentApi.getIncidents(0, 5),
        ]);
        setAnalytics(overviewData);
        setRecentIncidents(incidentsData.content);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading || !analytics) {
    return <LoadingState message="Aggregating citywide infrastructure telemetry..." />;
  }

  // Trend chart data
  const trendData = [
    { date: 'Oct 01', reports: 38, resolved: 32 },
    { date: 'Oct 02', reports: 45, resolved: 40 },
    { date: 'Oct 03', reports: 52, resolved: 48 },
    { date: 'Oct 04', reports: 61, resolved: 50 },
    { date: 'Oct 05', reports: 74, resolved: 65 },
    { date: 'Oct 06', reports: 82, resolved: 70 },
    { date: 'Oct 07', reports: 94, resolved: 84 },
  ];

  const SEVERITY_COLORS: Record<string, string> = {
    CRITICAL: '#DC2626',
    HIGH: '#EA580C',
    MEDIUM: '#D97706',
    LOW: '#16A34A',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            Municipal Operations Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time infrastructure health & predictive maintenance telemetry for Central Urban Zone
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/report"
            className="px-3.5 py-2 bg-civic-teal-600 hover:bg-civic-teal-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Report New Issue</span>
          </Link>
          <Link
            to="/map"
            className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <MapPin className="w-3.5 h-3.5 text-civic-navy-700" />
            <span>Open GIS Map</span>
          </Link>
        </div>
      </div>

      {/* 6 Key Performance Metrics (Section 19) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <MetricCard
          title="Total Issues"
          value={analytics.totalIssues}
          subtitle="Citywide registered"
          icon={<Layers className="w-4 h-4 text-slate-700" />}
          trend={{ value: '+8.2%', isNeutral: true }}
        />
        <MetricCard
          title="Critical Issues"
          value={analytics.criticalIssues}
          subtitle="Immediate dispatch SLA"
          icon={<ShieldAlert className="w-4 h-4 text-red-600" />}
          highlightColor="critical"
          trend={{ value: '-4.1%', isPositive: true }}
        />
        <MetricCard
          title="Pending Action"
          value={analytics.pendingResolution}
          subtitle="In triage or queue"
          icon={<AlertTriangle className="w-4 h-4 text-amber-600" />}
          highlightColor="warning"
        />
        <MetricCard
          title="Resolved (Month)"
          value={analytics.resolvedThisMonth}
          subtitle="Verified closures"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          highlightColor="teal"
          trend={{ value: '+14.6%', isPositive: true }}
        />
        <MetricCard
          title="High-Risk Wards"
          value={analytics.highRiskAreasCount}
          subtitle="Vulnerability > 75%"
          icon={<Flame className="w-4 h-4 text-orange-600" />}
          highlightColor="high"
        />
        <MetricCard
          title="Avg SLA Time"
          value={`${analytics.averageResolutionTimeHours}h`}
          subtitle="Detection to fix"
          icon={<Clock className="w-4 h-4 text-blue-600" />}
        />
      </div>

      {/* Middle Row: Trend Chart & Severity Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Incident Trend Chart (Line Chart) */}
        <div className="lg:col-span-2 bg-white rounded-xl p-5 border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Incident Intake & Resolution Velocity</h3>
              <p className="text-xs text-slate-500">7-day trend comparing incoming citizen reports vs closed tasks</p>
            </div>
            <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded">
              Last 7 Days
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F2744',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="reports"
                  name="Reports Ingested"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="resolved"
                  name="Repairs Completed"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution Donut */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle flex flex-col justify-between">
          <div className="pb-3 border-b border-slate-100 mb-2">
            <h3 className="text-sm font-bold text-slate-900">Severity Distribution</h3>
            <p className="text-xs text-slate-500">Breakdown of active civic defects</p>
          </div>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.severityDistribution}
                  dataKey="count"
                  nameKey="severity"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                >
                  {analytics.severityDistribution.map((entry) => (
                    <Cell key={entry.severity} fill={SEVERITY_COLORS[entry.severity] || '#64748B'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
            {analytics.severityDistribution.map((s) => (
              <div key={s.severity} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: SEVERITY_COLORS[s.severity] || '#64748B' }}
                />
                <span className="text-slate-600">{s.severity}:</span>
                <span className="font-bold text-slate-900">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Insights Banner (Section 20) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {analytics.aiInsights.map((insight) => (
          <div
            key={insight.id}
            className="bg-civic-navy-950 text-white rounded-xl p-5 border border-civic-navy-900 relative overflow-hidden shadow-subtle"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-civic-teal-500/20 text-civic-teal-300 border border-civic-teal-500/30">
                AI PREDICTIVE INSIGHT • {insight.ward}
              </span>
              <span className="text-[10px] font-mono text-slate-400">Model: XGB-Forecast-v1.2</span>
            </div>
            <p className="text-sm font-semibold text-slate-100 mt-2">{insight.trend}</p>
            <p className="text-xs text-slate-300 mt-2 bg-civic-navy-900/80 p-2.5 rounded-lg border border-civic-navy-800 leading-relaxed">
              <strong className="text-civic-teal-300">Action Recommended:</strong> {insight.recommendation}
            </p>
          </div>
        ))}
      </div>

      {/* Recent Critical Incidents Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-subtle overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Recent Critical & High Incidents</h3>
            <p className="text-xs text-slate-500">Prioritized by multi-factor hazard scoring</p>
          </div>
          <Link
            to="/incidents"
            className="text-xs font-semibold text-civic-navy-700 hover:text-civic-navy-900 flex items-center gap-1"
          >
            <span>View Full Registry</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
              <tr>
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">Defect Description</th>
                <th className="px-5 py-3">Ward / Location</th>
                <th className="px-5 py-3">Severity</th>
                <th className="px-5 py-3">Risk</th>
                <th className="px-5 py-3">Priority</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentIncidents.map((incident) => (
                <tr key={incident.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-5 py-3 font-mono font-bold text-civic-navy-800">
                    {incident.id}
                  </td>
                  <td className="px-5 py-3">
                    <p className="font-semibold text-slate-900 line-clamp-1">{incident.title}</p>
                    <p className="text-[11px] text-slate-400 capitalize">{incident.category.toLowerCase().replace('_', ' ')}</p>
                  </td>
                  <td className="px-5 py-3 text-slate-600 line-clamp-1">
                    {incident.location.address}
                  </td>
                  <td className="px-5 py-3">
                    <SeverityBadge level={incident.severity} size="sm" />
                  </td>
                  <td className="px-5 py-3 font-mono font-bold text-slate-800">
                    {incident.riskScore}/100
                  </td>
                  <td className="px-5 py-3 font-mono font-bold text-civic-navy-700">
                    {incident.priorityScore}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={incident.status} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      to={`/incidents/${incident.id}`}
                      className="text-xs font-semibold text-civic-teal-700 hover:text-civic-teal-900 hover:underline"
                    >
                      Details →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
