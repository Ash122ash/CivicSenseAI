import React, { useState, useEffect } from 'react';
import { analyticsApi } from '../api/analyticsApi';
import { AnalyticsOverview } from '../types/analytics';
import { LoadingState } from '../components/common/EmptyState';
import { MetricCard } from '../components/common/MetricCard';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  BarChart3,
  Clock,
  Layers,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await analyticsApi.getOverview();
        setData(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading || !data) {
    return <LoadingState message="Crunching historical civic analytics..." />;
  }

  const categoryBarData = data.categoryDistribution.map((c) => ({
    name: c.category,
    count: c.count,
  }));

  const wardBarData = data.wardRiskRankings.map((w) => ({
    ward: w.ward.split(' - ')[0],
    riskIndex: w.riskIndex,
    open: w.openIncidents,
  }));

  const resolutionTimeSeries = [
    { month: 'May', avgHours: 48, resolved: 180 },
    { month: 'Jun', avgHours: 44, resolved: 210 },
    { month: 'Jul', avgHours: 42, resolved: 260 },
    { month: 'Aug', avgHours: 39, resolved: 290 },
    { month: 'Sep', avgHours: 36, resolved: 310 },
    { month: 'Oct', avgHours: 34, resolved: 340 },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">
          Citywide Infrastructure Analytics Engine
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Historical trends, municipal SLA compliance, defect category distributions, and ward risk metrics.
        </p>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <MetricCard
          title="Total Resolved (YTD)"
          value="1,842"
          subtitle="92.4% SLA adherence"
          icon={<ShieldCheck className="w-4 h-4 text-emerald-600" />}
          highlightColor="teal"
        />
        <MetricCard
          title="Average Turnaround"
          value={`${data.averageResolutionTimeHours}h`}
          subtitle="Down from 48h (30d ago)"
          icon={<Clock className="w-4 h-4 text-blue-600" />}
          trend={{ value: '-22%', isPositive: true }}
        />
        <MetricCard
          title="Recurring Defect Clusters"
          value="14"
          subtitle="Sub-base fatigue prone"
          icon={<AlertTriangle className="w-4 h-4 text-amber-600" />}
          highlightColor="warning"
        />
        <MetricCard
          title="Active Field Crews"
          value="8"
          subtitle="Dispatched across 6 wards"
          icon={<Layers className="w-4 h-4 text-slate-700" />}
        />
      </div>

      {/* Charts Row 1: Category Breakdown & Resolution Turnaround */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown (Bar Chart) */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle">
          <div className="pb-3 border-b border-slate-100 mb-4">
            <h3 className="text-sm font-bold text-slate-900">Issues by Category</h3>
            <p className="text-xs text-slate-500">Distribution of defects reported across municipal territory</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryBarData} layout="vertical" margin={{ left: 30 }}>
                <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} tickLine={false} width={120} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F2744',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#2563EB" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resolution Speed Progression */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle">
          <div className="pb-3 border-b border-slate-100 mb-4">
            <h3 className="text-sm font-bold text-slate-900">Resolution SLA Acceleration</h3>
            <p className="text-xs text-slate-500">Average hours required to resolve critical & high incidents</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={resolutionTimeSeries}>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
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
                  dataKey="avgHours"
                  name="Avg Hours to Fix"
                  stroke="#EA580C"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Ward Risk Comparison */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle">
        <div className="pb-3 border-b border-slate-100 mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Ward Vulnerability & Open Incident Volume</h3>
            <p className="text-xs text-slate-500">PostGIS spatial aggregation by municipal administrative sector</p>
          </div>
          <span className="text-[11px] font-mono font-semibold px-2 py-0.5 bg-slate-100 text-slate-700 rounded">
            Ranked by Vulnerability Index
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={wardBarData}>
              <XAxis dataKey="ward" stroke="#94a3b8" fontSize={11} tickLine={false} />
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
              <Bar dataKey="riskIndex" name="Vulnerability Index (/100)" fill="#DC2626" radius={[4, 4, 0, 0]} />
              <Bar dataKey="open" name="Open Tickets" fill="#0D9488" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
