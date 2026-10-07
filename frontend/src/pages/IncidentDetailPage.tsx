import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { incidentApi } from '../api/incidentApi';
import { taskApi } from '../api/taskApi';
import { Incident, IncidentStatus } from '../types/incident';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ShapExplanationPanel } from '../components/ai/ShapExplanationPanel';
import { RiskScoreGauge } from '../components/ai/RiskScoreGauge';
import { LoadingState, ErrorState } from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  Sparkles,
  ShieldCheck,
  HardHat,
  CheckCircle2,
  AlertTriangle,
  Send,
} from 'lucide-react';

export const IncidentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { role } = useAuth();
  const isAdmin = role === 'MUNICIPAL_ADMIN' || role === 'SUPER_ADMIN';

  const [incident, setIncident] = useState<Incident | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDispatchModal, setShowDispatchModal] = useState(false);
  const [dispatchWorker, setDispatchWorker] = useState('Rahul Kumar (Crew Alpha)');
  const [dispatchInstructions, setDispatchInstructions] = useState(
    'Deploy cold-mix asphalt patch, level sub-base, and place safety reflective cones.'
  );

  useEffect(() => {
    async function fetchIncident() {
      if (!id) return;
      try {
        const data = await incidentApi.getIncidentById(id);
        setIncident(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchIncident();
  }, [id]);

  const handleStatusChange = async (newStatus: IncidentStatus) => {
    if (!incident) return;
    try {
      const updated = await incidentApi.updateStatus(incident.id, newStatus);
      setIncident(updated);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDispatchTask = async () => {
    if (!incident) return;
    try {
      await taskApi.assignTask(
        incident.id,
        dispatchWorker,
        dispatchWorker.includes('Rahul') ? 'worker.rahul@civicsense.gov' : 'worker.priya@civicsense.gov',
        dispatchInstructions,
        new Date(Date.now() + 48 * 3600 * 1000).toISOString()
      );
      await handleStatusChange('ASSIGNED');
      setShowDispatchModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <LoadingState message="Fetching deep diagnostic telemetry..." />;
  }

  if (!incident) {
    return <ErrorState message="Incident not found in municipal records." />;
  }

  const shapFactors = incident.mlPrediction?.risk.shapFactors || [
    { factor: 'Traffic Corridor Throughput', impact: '+28%', weight: 0.28, description: 'Corridor experiences >12,000 PCU diurnal flow.' },
    { factor: 'Physical Cavity Volume', impact: '+24%', weight: 0.24, description: 'Depth exceeds 12cm threshold with acute subgrade failure.' },
    { factor: 'Proximity to Public School', impact: '+19%', weight: 0.19, description: 'Located within 200m of pedestrian transit crossing.' },
    { factor: 'Historical Water Ingress', impact: '+15%', weight: 0.15, description: 'Recurring complaints logged in same GPS perimeter.' },
    { factor: 'Nighttime Illumination Deficit', impact: '+14%', weight: 0.14, description: 'Light sensor metrics reflect sub-optimal lux values.' },
  ];

  const timelineSteps: { status: IncidentStatus; label: string; date: string; actor: string }[] = [
    { status: 'REPORTED', label: 'Reported by Citizen', date: 'Oct 07, 14:32', actor: 'Citizen Alex Mercer' },
    { status: 'VERIFIED', label: 'AI Analyzed & Verified', date: 'Oct 07, 14:32', actor: 'CivicSense YOLOv8 Engine' },
    { status: 'ASSIGNED', label: 'Work Order Dispatched', date: 'Oct 07, 14:40', actor: 'Dr. Sarah Jenkins' },
    { status: 'IN_PROGRESS', label: 'Field Crew On-Site', date: 'Oct 07, 16:10', actor: 'Rahul Kumar (Crew Alpha)' },
    { status: 'RESOLVED', label: 'Inspection & Closure', date: 'Oct 08, 11:00', actor: 'Verified via Photo Proof' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Navigation & Status Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/incidents"
            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-sm text-civic-navy-900 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200">
                {incident.id}
              </span>
              <SeverityBadge level={incident.severity} size="sm" />
              <StatusBadge status={incident.status} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-950 mt-1">
              {incident.title}
            </h1>
          </div>
        </div>

        {/* Admin Quick Action Controls */}
        {isAdmin && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowDispatchModal(true)}
              className="px-4 py-2 bg-civic-navy-800 hover:bg-civic-navy-900 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
            >
              <HardHat className="w-4 h-4 text-amber-400" />
              <span>Dispatch Crew</span>
            </button>
            <button
              onClick={() => handleStatusChange('RESOLVED')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Mark Resolved</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Grid: Media & Diagnostic Specs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Media & Detailed Diagnostics */}
        <div className="lg:col-span-2 space-y-6">
          {/* Defect Photo & Bounding Box */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-subtle overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Defect Photographic Telemetry</h3>
                <p className="text-xs text-slate-500">Captured at {incident.location.address}</p>
              </div>
              <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-semibold">
                YOLOv8 Detection Confidence: 96.2%
              </span>
            </div>

            <div className="relative aspect-video w-full bg-slate-950 flex items-center justify-center">
              <img
                src={incident.imageUrl}
                alt={incident.title}
                className="w-full h-full object-cover"
              />
              {/* Simulated YOLO Bounding Box Overlay */}
              <div
                className="absolute border-2 border-red-500 bg-red-500/10 rounded pointer-events-none"
                style={{ top: '25%', left: '30%', width: '40%', height: '45%' }}
              >
                <div className="absolute -top-6 left-0 bg-red-600 text-white text-[10px] font-mono font-bold px-1.5 py-0.5 rounded shadow">
                  {incident.category} 0.96
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-slate-600">
                Estimated Dimensions: <strong>1.45 m² surface area</strong> • <strong>14.2 cm depth</strong>
              </span>
              <span className="font-mono text-slate-500 text-[11px]">
                Model: YOLOv8x-CivicInfrastructure-v1.2
              </span>
            </div>
          </div>

          {/* Explainable AI Component (Section 29) */}
          <ShapExplanationPanel
            factors={shapFactors}
            summary={`CivicSense calculated a Critical Risk Index (${incident.riskScore}/100) due to heavy arterial vehicle momentum combined with proximity to pedestrian school zone.`}
          />
        </div>

        {/* Right 1 Col: Metrics, SLAs & Timeline */}
        <div className="space-y-6">
          {/* Risk & Priority Score Gauges */}
          <div className="grid grid-cols-2 gap-3">
            <RiskScoreGauge
              score={incident.riskScore}
              title="Multi-Factor Risk"
              subtitle="Hazard probability index"
            />
            <RiskScoreGauge
              score={incident.priorityScore}
              title="Action Priority"
              subtitle="Mandated dispatch urgency"
            />
          </div>

          {/* SLA & Action Plan */}
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle space-y-3">
            <h4 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Action Plan & Municipal SLA
            </h4>
            <div className="text-xs space-y-2">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Mandated SLA Window</span>
                <span className="text-sm font-bold text-civic-navy-800">24 - 48 Hours</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Recommended Engineering Action</span>
                <p className="text-slate-700 font-medium mt-0.5 leading-relaxed">
                  Emergency cold-mix asphalt patch application, aggregate compaction, and placement of reflective perimeter barricades.
                </p>
              </div>
            </div>
          </div>

          {/* Location Card */}
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle space-y-3">
            <h4 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Geographic Location
            </h4>
            <div className="text-xs space-y-2">
              <p className="font-semibold text-slate-800">{incident.location.address}</p>
              <p className="text-slate-500">{incident.location.landmark}</p>
              <div className="pt-2 flex items-center justify-between text-slate-600 font-mono text-[11px]">
                <span>{incident.location.latitude.toFixed(4)}° N</span>
                <span>{incident.location.longitude.toFixed(4)}° E</span>
              </div>
            </div>
          </div>

          {/* Incident Timeline */}
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle space-y-4">
            <h4 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Status Progression Timeline
            </h4>
            <div className="space-y-4 text-xs">
              {timelineSteps.map((s, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-civic-navy-700" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{s.label}</p>
                    <p className="text-[11px] text-slate-500">{s.actor}</p>
                    <span className="text-[10px] text-slate-400 block font-mono">{s.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Crew Dispatch Modal */}
      {showDispatchModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-elevated space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Dispatch Field Maintenance Crew
            </h3>
            <p className="text-xs text-slate-500">
              Assign work order ticket for incident {incident.id}
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Assignee Field Crew
                </label>
                <select
                  value={dispatchWorker}
                  onChange={(e) => setDispatchWorker(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Rahul Kumar (Crew Alpha)">Rahul Kumar (Crew Alpha - Ward 12)</option>
                  <option value="Priya Sharma (Crew Beta)">Priya Sharma (Crew Beta - Ward 04)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Specific Technical Instructions
                </label>
                <textarea
                  rows={3}
                  value={dispatchInstructions}
                  onChange={(e) => setDispatchInstructions(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowDispatchModal(false)}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleDispatchTask}
                className="px-4 py-2 bg-civic-navy-800 text-white rounded-lg hover:bg-civic-navy-900 text-xs font-bold"
              >
                Confirm Dispatch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
