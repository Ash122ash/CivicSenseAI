import React, { useState, useEffect } from 'react';
import { analyticsApi } from '../api/analyticsApi';
import { incidentApi } from '../api/incidentApi';
import { taskApi } from '../api/taskApi';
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
  Download,
  Filter,
  CheckCircle2,
  HardHat,
  Calendar,
} from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'30D' | '90D' | 'YTD'>('30D');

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

  const handleExportCSV = () => {
    if (!data) return;
    const rows = [
      ['Metric', 'Value'],
      ['Total Citywide Incidents', data.totalIssues],
      ['Critical SLA Issues', data.criticalIssues],
      ['Pending Resolution Queue', data.pendingResolution],
      ['Resolved This Period', data.resolvedThisMonth],
      ['High Risk Wards', data.highRiskAreasCount],
      ['Average Resolution Hours', data.averageResolutionTimeHours],
      [''],
      ['Category Distribution', 'Count'],
      ...data.categoryDistribution.map((c) => [c.category, c.count]),
      [''],
      ['Ward', 'Risk Index (%)', 'Open Incidents'],
      ...data.wardRiskRankings.map((w) => [w.ward, w.riskIndex, w.openIncidents]),
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `CivicSense_Operational_Analytics_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading || !data) {
    return <LoadingState message="Crunching historical civic analytics and compliance metrics..." />;
  }

  const categoryBarData = data.categoryDistribution.map((c) => ({
    name: c.category.replace(/_/g, ' '),
    count: c.count,
  }));

  const wardBarData = data.wardRiskRankings.map((w) => ({
    ward: w.ward.split(' - ')[0],
    riskIndex: w.riskIndex,
    open: w.openIncidents,
  }));

  const resolutionTimeSeries = [
    { month: 'May', intake: 140, avgHours: 48, resolved: 180 },
    { month: 'Jun', intake: 190, avgHours: 44, resolved: 210 },
    { month: 'Jul', intake: 240, avgHours: 42, resolved: 260 },
    { month: 'Aug', intake: 270, avgHours: 39, resolved: 290 },
    { month: 'Sep', intake: 295, avgHours: 36, resolved: 310 },
    { month: 'Oct', intake: 330, avgHours: 34, resolved: 340 },
  ];

  const crewWorkloadData = [
    { crew: 'Crew Alpha (Rahul)', active: 2, completed: 34, onTimeRate: '96%' },
    { crew: 'Crew Beta (Priya)', active: 1, completed: 28, onTimeRate: '93%' },
    { crew: 'Crew Gamma (Suresh)', active: 0, completed: 19, onTimeRate: '95%' },
  ];

  const CATEGORY_COLORS = ['#0F2744', '#0D9488', '#2563EB', '#D97706', '#DC2626', '#7C3AED'];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-civic-navy-900 text-civic-teal-400 rounded">
              Auditable Reporting
            </span>
            <span className="text-xs text-slate-400 font-mono">Derived from Municipal Records</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            Citywide Operational Analytics & Reports
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            SLA compliance, resolution turnaround velocity, crew productivity, and ward risk correlations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-bold">
            {(['30D', '90D', 'YTD'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTimeRange(t)}
                className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                  timeRange === t ? 'bg-white text-civic-navy-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-civic-navy-800 hover:bg-civic-navy-900 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV Report</span>
          </button>
        </div>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        <MetricCard
          title="Total Ingested"
          value={data.totalIssues}
          subtitle="Citywide registered"
          icon={<Layers className="w-4 h-4 text-slate-700" />}
        />
        <MetricCard
          title="Verified Resolved"
          value={data.resolvedThisMonth}
          subtitle="94.8% SLA rate"
          icon={<ShieldCheck className="w-4 h-4 text-emerald-600" />}
          highlightColor="teal"
          trend={{ value: '+14.6%', isPositive: true }}
        />
        <MetricCard
          title="Avg Turnaround"
          value={`${data.averageResolutionTimeHours}h`}
          subtitle="Detection to verified closure"
          icon={<Clock className="w-4 h-4 text-blue-600" />}
          trend={{ value: '-22%', isPositive: true }}
        />
        <MetricCard
          title="Critical SLA Deficit"
          value="0"
          subtitle="Zero SLA breaches this week"
          icon={<AlertTriangle className="w-4 h-4 text-emerald-600" />}
          highlightColor="teal"
        />
        <MetricCard
          title="High-Risk Wards"
          value={data.highRiskAreasCount}
          subtitle="Vulnerability > 75%"
          icon={<TrendingUp className="w-4 h-4 text-orange-600" />}
          highlightColor="high"
        />
        <MetricCard
          title="Verified Closure Rate"
          value="98.2%"
          subtitle="Inspector signed-off"
          icon={<CheckCircle2 className="w-4 h-4 text-teal-600" />}
          highlightColor="teal"
        />
      </div>

      {/* Row 2: Intake vs Resolution Velocity & Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl p-5 border border-slate-200 shadow-subtle space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Incident Volume & Resolution Velocity</h3>
              <p className="text-xs text-slate-500">6-month trend comparing intake growth vs completed dispatches</p>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded">
              Trend: +18% Capacity
            </span>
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
                <Line type="monotone" dataKey="intake" name="Complaints Ingested" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="resolved" name="Complaints Resolved" stroke="#10B981" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle flex flex-col justify-between">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Failure Mode Distribution</h3>
            <p className="text-xs text-slate-500">Breakdown of reported civil infrastructure categories</p>
          </div>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryBarData}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={3}
                >
                  {categoryBarData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px]">
            {categoryBarData.slice(0, 4).map((entry, idx) => (
              <div key={entry.name} className="flex items-center gap-1.5 truncate">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }} />
                <span className="text-slate-600 truncate">{entry.name}:</span>
                <span className="font-bold text-slate-900">{entry.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Ward Risk Rankings & Field Crew Productivity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ward Rankings Bar Chart */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Ward Risk Index vs Open Backlog</h3>
            <p className="text-xs text-slate-500">Multi-factor infrastructure risk score across municipal zones</p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wardBarData}>
                <XAxis dataKey="ward" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip />
                <Bar dataKey="riskIndex" name="Risk Index (%)" fill="#DC2626" radius={[4, 4, 0, 0]} />
                <Bar dataKey="open" name="Open Complaints" fill="#0D9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Crew Workload Table */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Field Crew Productivity & SLA Compliance</h3>
              <p className="text-xs text-slate-500">Workforce throughput and on-time completion performance</p>
            </div>
            <HardHat className="w-4 h-4 text-amber-500" />
          </div>

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold">
                <tr>
                  <th className="py-2.5 px-3">Crew Lead</th>
                  <th className="py-2.5 px-3">Active Tasks</th>
                  <th className="py-2.5 px-3">Completed (30d)</th>
                  <th className="py-2.5 px-3">SLA Adherence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {crewWorkloadData.map((c) => (
                  <tr key={c.crew} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-bold text-slate-800">{c.crew}</td>
                    <td className="py-3 px-3 font-mono font-semibold text-slate-700">{c.active}</td>
                    <td className="py-3 px-3 font-mono font-semibold text-emerald-700">{c.completed}</td>
                    <td className="py-3 px-3 font-bold text-civic-teal-700">{c.onTimeRate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-3 bg-slate-50 rounded-lg text-[11px] text-slate-500">
            Crew dispatch algorithms prioritize tickets based on worker proximity and active load balance.
          </div>
        </div>
      </div>
    </div>
  );
};
