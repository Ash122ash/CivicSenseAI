import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { incidentApi } from '../api/incidentApi';
import { taskApi } from '../api/taskApi';
import {
  AiDetectionBox,
  ImageQualityMetadata,
  Incident,
  IncidentStatus,
  ShapContribution,
} from '../types/incident';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ShapExplanationPanel } from '../components/ai/ShapExplanationPanel';
import { RiskScoreGauge } from '../components/ai/RiskScoreGauge';
import { LoadingState, ErrorState } from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft,
  HardHat,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

function safeJsonParse<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const IncidentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { role } = useAuth();
  const isAdmin = role === 'MUNICIPAL_ADMIN';

  const [incident, setIncident] = useState<Incident | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageView, setImageView] = useState<'annotated' | 'original'>('annotated');
  const [showTechDetails, setShowTechDetails] = useState(false);
  const [isReanalyzing, setIsReanalyzing] = useState(false);

  const [showDispatchModal, setShowDispatchModal] = useState(false);
  const [dispatchWorker, setDispatchWorker] = useState('Rahul Kumar (Crew Alpha)');
  const [dispatchInstructions, setDispatchInstructions] = useState(
    'Deploy cold-mix asphalt patch, level sub-base, and place safety reflective cones.'
  );

  const fetchIncident = async () => {
    if (!id) return;
    try {
      const data = await incidentApi.getIncidentById(id);
      setIncident(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncident();
  }, [id]);

  // Auto-refresh if still analyzing
  useEffect(() => {
    if (!incident) return;
    if (incident.aiProcessingStatus === 'QUEUED' || incident.aiProcessingStatus === 'PROCESSING') {
      const timer = setInterval(() => {
        fetchIncident();
      }, 2000);
      return () => clearInterval(timer);
    }
  }, [incident?.aiProcessingStatus]);

  const detections = useMemo(
    () => safeJsonParse<AiDetectionBox[]>(incident?.detectionsJson, []),
    [incident?.detectionsJson]
  );

  const imageQuality = useMemo(
    () => safeJsonParse<ImageQualityMetadata | null>(incident?.imageQualityJson, null),
    [incident?.imageQualityJson]
  );

  const parsedShapFactors = useMemo(() => {
    const raw = safeJsonParse<ShapContribution[]>(incident?.shapFactorsJson, []);
    if (raw.length > 0) return raw;
    if (incident?.mlPrediction?.risk.shapFactors) return incident.mlPrediction.risk.shapFactors;
    return [
      {
        factor: 'Physical Severity & Category Profile',
        impact: '+35%',
        weight: 0.35,
        description: 'Baseline physical hazard severity derived from category and inspection cues.',
      },
      {
        factor: 'Road Corridor Exposure',
        impact: '+25%',
        weight: 0.25,
        description: 'Traffic volume and pedestrian proximity along reported segment.',
      },
      {
        factor: 'Historical Recurrence',
        impact: '+20%',
        weight: 0.2,
        description: 'Prior civic maintenance frequency in the same sector.',
      },
      {
        factor: 'Environmental Susceptibility',
        impact: '+20%',
        weight: 0.2,
        description: 'Weather and drainage vulnerability index.',
      },
    ];
  }, [incident]);

  const handleStatusChange = async (newStatus: IncidentStatus) => {
    if (!incident) return;
    try {
      const updated = await incidentApi.updateStatus(incident.id, newStatus);
      setIncident(updated);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReanalyze = async () => {
    if (!incident) return;
    setIsReanalyzing(true);
    await incidentApi.reanalyzeIncident(incident.id);
    setTimeout(async () => {
      await fetchIncident();
      setIsReanalyzing(false);
    }, 1500);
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
    return <LoadingState message="Fetching incident diagnostics..." />;
  }

  if (!incident) {
    return <ErrorState message="Incident not found in municipal records." />;
  }

  const displayImage =
    imageView === 'annotated' && incident.annotatedImageUrl
      ? incident.annotatedImageUrl
      : incident.imageUrl;

  const assessmentBadgeStyle =
    incident.aiAssessment === 'EVIDENCE_FOUND'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : incident.aiAssessment === 'NOT_DETECTED'
      ? 'bg-slate-100 text-slate-700 border-slate-200'
      : 'bg-amber-50 text-amber-800 border-amber-200';

  return (
    <div className="space-y-6">
      {/* Top Navigation & Status Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to={isAdmin ? '/admin/complaints' : '/my-reports'}
            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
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

        {isAdmin && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleReanalyze}
              disabled={isReanalyzing}
              className="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isReanalyzing ? 'animate-spin' : ''}`} />
              <span>Re-run AI</span>
            </button>
            <button
              onClick={() => setShowDispatchModal(true)}
              className="px-4 py-2 bg-civic-navy-800 hover:bg-civic-navy-900 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <HardHat className="w-4 h-4 text-amber-400" />
              <span>Dispatch Crew</span>
            </button>
            <button
              onClick={() => handleStatusChange('RESOLVED')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Mark Resolved</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols */}
        <div className="lg:col-span-2 space-y-6">
          {/* AI Verification Verdict Banner */}
          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-subtle space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-civic-teal-600" />
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  AI Vision Verdict
                </span>
                <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${assessmentBadgeStyle}`}>
                  {(incident.aiAssessment || 'INCONCLUSIVE').replace(/_/g, ' ')}
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                {incident.aiModelName || 'CivicSense AI Engine'}
              </span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {incident.aiExplanation || incident.description}
            </p>
          </div>

          {/* Photographic Evidence & Annotated vs Original Toggle */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-subtle overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-civic-navy-700" />
                  <span>Photographic Evidence</span>
                </h3>
                <p className="text-xs text-slate-500">{incident.location.address}</p>
              </div>

              <div className="flex items-center gap-2">
                {incident.annotatedImageUrl && (
                  <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setImageView('annotated')}
                      className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                        imageView === 'annotated' ? 'bg-white text-civic-navy-900 shadow-2xs' : 'text-slate-500'
                      }`}
                    >
                      AI Annotated
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageView('original')}
                      className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                        imageView === 'original' ? 'bg-white text-civic-navy-900 shadow-2xs' : 'text-slate-500'
                      }`}
                    >
                      Original
                    </button>
                  </div>
                )}

                <span className="text-[11px] font-mono text-slate-700 bg-slate-100 px-2 py-1 rounded border border-slate-200 font-semibold">
                  {detections.length} Detection{detections.length !== 1 ? 's' : ''}{' '}
                  {incident.confidence && incident.confidence > 0
                    ? `(${(incident.confidence * 100).toFixed(1)}% max)`
                    : ''}
                </span>
              </div>
            </div>

            <div className="relative aspect-video w-full bg-slate-950 flex items-center justify-center">
              {displayImage ? (
                <img
                  src={displayImage}
                  alt={incident.title}
                  className="w-full h-full object-contain"
                />
              ) : (
                <span className="text-xs text-slate-400">No photograph attached</span>
              )}

              {/* Draw exact relative SVG boxes only if showing original image or no annotated image exists */}
              {imageView === 'original' &&
                detections.length > 0 &&
                detections.some((d) => d.rel_x2 !== undefined && d.rel_x2 > 0) && (
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                  >
                    {detections.map((d, idx) => {
                      const x = (d.rel_x1 || 0) * 100;
                      const y = (d.rel_y1 || 0) * 100;
                      const w = Math.max(0, ((d.rel_x2 || 0) - (d.rel_x1 || 0)) * 100);
                      const h = Math.max(0, ((d.rel_y2 || 0) - (d.rel_y1 || 0)) * 100);
                      return (
                        <rect
                          key={idx}
                          x={x}
                          y={y}
                          width={w}
                          height={h}
                          fill="rgba(220, 38, 38, 0.12)"
                          stroke="#DC2626"
                          strokeWidth="0.6"
                        />
                      );
                    })}
                  </svg>
                )}
            </div>

            {/* Image Quality Strip */}
            {imageQuality && (
              <div className="p-3.5 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span>
                  Resolution: <strong>{imageQuality.width}×{imageQuality.height}</strong> ({imageQuality.megapixels} MP)
                </span>
                <span>
                  Sharpness: <strong>{imageQuality.sharpness_rating}</strong> (Var {imageQuality.sharpness_score})
                </span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200">
                  Suitability: {imageQuality.suitability}
                </span>
              </div>
            )}

            {/* Collapsible Technical Diagnostics (keeps main UI simple) */}
            <div className="border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowTechDetails(!showTechDetails)}
                className="w-full px-4 py-2.5 bg-slate-50/60 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>Technical AI Diagnostics &amp; Bounding Box Table</span>
                {showTechDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showTechDetails && (
                <div className="p-4 space-y-3 bg-white text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
                    <div className="p-2 rounded bg-slate-50 border border-slate-200">
                      <span className="text-slate-400 block">Model ID</span>
                      <span className="font-bold text-slate-800">{incident.aiModelId || 'N/A'}</span>
                    </div>
                    <div className="p-2 rounded bg-slate-50 border border-slate-200">
                      <span className="text-slate-400 block">Processing Status</span>
                      <span className="font-bold text-slate-800">{incident.aiProcessingStatus || 'COMPLETED'}</span>
                    </div>
                    <div className="p-2 rounded bg-slate-50 border border-slate-200">
                      <span className="text-slate-400 block">Inference Latency</span>
                      <span className="font-bold text-slate-800">
                        {incident.inferenceTimeMs ? `${incident.inferenceTimeMs} ms` : '—'}
                      </span>
                    </div>
                  </div>

                  {detections.length > 0 ? (
                    <div className="overflow-x-auto rounded-lg border border-slate-200">
                      <table className="w-full text-left text-[11px] font-mono">
                        <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                          <tr>
                            <th className="py-2 px-3">Detected Class</th>
                            <th className="py-2 px-3">Confidence</th>
                            <th className="py-2 px-3">Band</th>
                            <th className="py-2 px-3">Box [x, y, w, h]</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {detections.map((d, idx) => (
                            <tr key={idx}>
                              <td className="py-2 px-3 font-semibold text-slate-900">
                                {d.display_name || d.label}
                              </td>
                              <td className="py-2 px-3 text-civic-navy-800 font-bold">
                                {(d.confidence * 100).toFixed(1)}%
                              </td>
                              <td className="py-2 px-3">{d.confidence_level || 'MODERATE'}</td>
                              <td className="py-2 px-3 text-slate-500">
                                [{Math.round(d.x)}, {Math.round(d.y)}, {Math.round(d.width)}, {Math.round(d.height)}]
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>No bounding boxes extracted at active threshold.</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Risk Attribution Breakdown */}
          <ShapExplanationPanel
            factors={parsedShapFactors}
            summary={`Risk Index ${incident.riskScore}/100 calculated from physical severity, road corridor exposure, and recurrence context.`}
          />
        </div>

        {/* Right 1 Col */}
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3">
            <RiskScoreGauge
              score={incident.riskScore}
              title="Multi-Factor Risk"
              subtitle="Hazard probability index"
            />
            <RiskScoreGauge
              score={incident.priorityScore}
              title="Action Priority"
              subtitle="Dispatch urgency"
            />
          </div>

          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle space-y-3">
            <h4 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Action Plan &amp; Municipal SLA
            </h4>
            <div className="text-xs space-y-2">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Mandated SLA Window</span>
                <span className="text-sm font-bold text-civic-navy-800">
                  {incident.slaHours ? `${incident.slaHours} Hours` : '24 - 48 Hours'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Recommended Action</span>
                <p className="text-slate-700 font-medium mt-0.5 leading-relaxed">
                  {incident.recommendedAction || 'Inspect defect site and schedule crew remediation.'}
                </p>
              </div>
            </div>
          </div>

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
              {incident.location.isDifferentLocation && (
                <div className="mt-2 text-[10px] text-amber-800 bg-amber-50 p-2 rounded border border-amber-200">
                  <span className="font-bold">Alternative Location:</span> Separate from device GPS (
                  {incident.location.deviceLatitude?.toFixed(4)}, {incident.location.deviceLongitude?.toFixed(4)}).
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Crew Dispatch Modal */}
      {showDispatchModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-elevated space-y-4">
            <h3 className="text-base font-bold text-slate-900">Dispatch Field Maintenance Crew</h3>
            <p className="text-xs text-slate-500">Assign work order ticket for incident {incident.id}</p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assignee Field Crew</label>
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
                <label className="block font-semibold text-slate-700 mb-1">Technical Instructions</label>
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
