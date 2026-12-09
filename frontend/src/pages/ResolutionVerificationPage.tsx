import React, { useState, useEffect } from 'react';
import { taskApi } from '../api/taskApi';
import { incidentApi } from '../api/incidentApi';
import { MaintenanceTask } from '../types/task';
import { Incident } from '../types/incident';
import { LoadingState, EmptyState } from '../components/common/EmptyState';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  MapPin,
  Camera,
  FileCheck,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  ArrowRight,
  HardHat,
  Calendar,
  Check,
  X,
  Eye,
  ZoomIn,
} from 'lucide-react';

export const ResolutionVerificationPage: React.FC = () => {
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [incidents, setIncidents] = useState<Record<string, Incident>>({});
  const [loading, setLoading] = useState(true);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  // Review state
  const [activeTab, setActiveTab] = useState<'pending' | 'audited'>('pending');
  const [verificationNotes, setVerificationNotes] = useState('Remediation verified: surface is level and cured according to city standards.');
  const [reworkReason, setReworkReason] = useState('');
  const [showReworkModal, setShowReworkModal] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  // Checklist states
  const [chkStructural, setChkStructural] = useState(true);
  const [chkSafety, setChkSafety] = useState(true);
  const [chkLevel, setChkLevel] = useState(true);
  const [chkPhotoValid, setChkPhotoValid] = useState(true);

  const loadData = async () => {
    try {
      const [allTasks, allIncidents] = await Promise.all([
        taskApi.getTasks(),
        incidentApi.getIncidents(0, 50),
      ]);
      setTasks(allTasks);

      const incidentMap: Record<string, Incident> = {};
      allIncidents.content.forEach((i) => {
        incidentMap[i.id] = i;
      });
      setIncidents(incidentMap);

      // Select first pending verification item by default
      const firstPending = allTasks.find((t) => t.status === 'REVIEW_REQUESTED');
      if (firstPending) {
        setSelectedTaskId(firstPending.id);
      } else if (allTasks.length > 0) {
        setSelectedTaskId(allTasks[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const pendingQueue = tasks.filter((t) => t.status === 'REVIEW_REQUESTED');
  const auditedList = tasks.filter((t) => t.status === 'COMPLETED' || t.status === 'REWORK_REQUIRED');

  const selectedTask = tasks.find((t) => t.id === selectedTaskId);
  const selectedIncident = selectedTask ? incidents[selectedTask.incidentId] : null;

  const allChecklistChecked = chkStructural && chkSafety && chkLevel && chkPhotoValid;

  const handleApprove = async () => {
    if (!selectedTask) return;
    if (!allChecklistChecked) {
      alert('All quality and safety checklist criteria must be satisfied prior to approving closure.');
      return;
    }
    try {
      await taskApi.verifyResolution(
        selectedTask.id,
        true,
        verificationNotes,
        'Dr. Sarah Jenkins (Municipal Admin)'
      );
      await loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleExecuteRework = async () => {
    if (!selectedTask || !reworkReason.trim()) return;
    try {
      await taskApi.verifyResolution(
        selectedTask.id,
        false,
        reworkReason,
        'Dr. Sarah Jenkins (Municipal Admin)'
      );
      setShowReworkModal(false);
      setReworkReason('');
      await loadData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <LoadingState message="Loading resolution verification audit queue..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-civic-teal-500/20 text-civic-teal-700 border border-civic-teal-400/30 rounded">
              Quality Assurance & Compliance
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {pendingQueue.length} Awaiting Audit Sign-off
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            Resolution Verification Center
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit field-worker completion evidence against original citizen defect photographs before closing complaints.
          </p>
        </div>

        {/* Tab Toggle: Pending vs Audited History */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'pending'
                ? 'bg-white text-civic-navy-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>Pending Review ({pendingQueue.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('audited')}
            className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'audited'
                ? 'bg-white text-civic-navy-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <FileCheck className="w-3.5 h-3.5 text-teal-600" />
            <span>Audit History ({auditedList.length})</span>
          </button>
        </div>
      </div>

      {/* Main Layout: Left Queue Selector & Right Detailed Verification Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Task Queue List */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-subtle p-4 space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100">
              {activeTab === 'pending' ? 'Verification Queue' : 'Audited Archive'}
            </h3>

            <div className="divide-y divide-slate-100 mt-2 max-h-[580px] overflow-y-auto space-y-1">
              {(activeTab === 'pending' ? pendingQueue : auditedList).length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
                  <p className="font-bold text-slate-700">No Items In This View</p>
                  <p className="text-[11px] mt-0.5">All submitted completion orders have been audited.</p>
                </div>
              ) : (
                (activeTab === 'pending' ? pendingQueue : auditedList).map((task) => (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTaskId(task.id)}
                    className={`p-3 rounded-xl transition-all cursor-pointer text-xs ${
                      selectedTaskId === task.id
                        ? 'bg-civic-navy-50/80 border border-civic-navy-200 shadow-xs'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-[10px] text-civic-navy-900">
                        {task.id}
                      </span>
                      <StatusBadge status={task.status as any} />
                    </div>
                    <p className="font-bold text-slate-900 line-clamp-1 mt-1">{task.title}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                      <span>{task.assignedWorkerName || 'Crew Lead'}</span>
                      <span className="font-mono">{task.incidentId}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-[10px] text-slate-400">
            Audit standard: ISO 37120 Municipal Infrastructure Compliance
          </div>
        </div>

        {/* Right 2 Columns: Detailed Photographic Comparison & Decision Workbench */}
        <div className="lg:col-span-2 space-y-6">
          {selectedTask ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-subtle p-6 space-y-6">
              {/* Task Header Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
                      {selectedTask.id}
                    </span>
                    <span className="text-slate-400">→</span>
                    <span className="font-mono font-bold text-xs text-civic-navy-800">
                      Ticket {selectedTask.incidentId}
                    </span>
                    <StatusBadge status={selectedTask.status as any} />
                  </div>
                  <h2 className="text-base font-bold text-slate-900 mt-1.5">{selectedTask.title}</h2>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{selectedIncident?.location.address || 'Central Transit Zone, Ward 12'}</span>
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[11px] font-semibold text-slate-500 block">Assigned Crew:</span>
                  <span className="text-xs font-bold text-slate-900">{selectedTask.assignedWorkerName}</span>
                </div>
              </div>

              {/* Side-by-Side Before vs After Visual Evidence */}
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-civic-teal-600" />
                  <span>Before & After Photographic Evidence</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* BEFORE: Citizen Complaint Photo */}
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                        1. Original Incident Photo
                      </span>
                      <span className="text-[10px] text-slate-400">Reported Evidence</span>
                    </div>

                    <div
                      onClick={() => selectedIncident?.imageUrl && setPreviewPhoto(selectedIncident.imageUrl)}
                      className="relative h-56 rounded-lg overflow-hidden bg-slate-200 cursor-pointer group"
                    >
                      {selectedIncident?.imageUrl ? (
                        <>
                          <img
                            src={selectedIncident.imageUrl}
                            alt="Original Defect"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs font-bold gap-1">
                            <ZoomIn className="w-4 h-4" /> Expand
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                          Photo Pending
                        </div>
                      )}
                    </div>

                    <div className="text-[11px] text-slate-600 space-y-0.5 pt-1">
                      <p>
                        <strong>Defect Category:</strong> {selectedIncident?.category.replace(/_/g, ' ')}
                      </p>
                      <p className="line-clamp-2 text-slate-500">{selectedIncident?.description}</p>
                    </div>
                  </div>

                  {/* AFTER: Field Worker Completion Photo */}
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        2. Repaired Field Evidence
                      </span>
                      <div className="flex items-center gap-1.5">
                        {(() => {
                          if (!selectedTask.evidenceQualityJson) return null;
                          try {
                            const q = JSON.parse(selectedTask.evidenceQualityJson);
                            return (
                              <span
                                className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                                  q.suitability === 'POOR'
                                    ? 'bg-red-50 text-red-700 border-red-200'
                                    : 'bg-white text-slate-600 border-slate-200'
                                }`}
                              >
                                {q.sharpness_rating || 'Sharp'} ({q.width}×{q.height})
                              </span>
                            );
                          } catch {
                            return null;
                          }
                        })()}
                        <span className="text-[10px] text-emerald-700 font-semibold">Worker Upload</span>
                      </div>
                    </div>

                    <div
                      onClick={() => selectedTask.evidencePhotoUrl && setPreviewPhoto(selectedTask.evidencePhotoUrl)}
                      className="relative h-56 rounded-lg overflow-hidden bg-slate-200 cursor-pointer group"
                    >
                      {selectedTask.evidencePhotoUrl ? (
                        <>
                          <img
                            src={selectedTask.evidencePhotoUrl}
                            alt="Repaired Evidence"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs font-bold gap-1">
                            <ZoomIn className="w-4 h-4" /> Expand
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                          No Completion Photo Uploaded
                        </div>
                      )}
                    </div>

                    <div className="text-[11px] text-slate-600 space-y-0.5 pt-1">
                      <p>
                        <strong>Worker Completion Notes:</strong>
                      </p>
                      <p className="line-clamp-2 text-slate-600 italic">
                        "{selectedTask.evidenceNotes || 'Pothole patch leveled and compacted with asphalt.'}"
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Work Order Lifecycle History */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                <span className="font-bold text-slate-800 uppercase text-[10px] tracking-wider block">
                  Work Order Audit History
                </span>
                <div className="space-y-1.5 divide-y divide-slate-100 text-[11px]">
                  {selectedTask.statusHistory?.map((hist, idx) => (
                    <div key={idx} className="flex items-start justify-between pt-1.5 first:pt-0">
                      <div>
                        <span className="font-bold text-slate-800">{hist.status}</span>
                        <span className="text-slate-500"> by {hist.actor}</span>
                        {hist.note && <p className="text-slate-500 italic mt-0.5">"{hist.note}"</p>}
                      </div>
                      <span className="text-slate-400 font-mono text-[10px]">
                        {new Date(hist.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verification Checklist (Interactive) */}
              {selectedTask.status === 'REVIEW_REQUESTED' && (
                <div className="p-4 bg-civic-teal-50/40 rounded-xl border border-civic-teal-200/60 space-y-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-civic-teal-700" />
                    <h4 className="text-xs font-bold text-slate-900">
                      Inspector Verification Checklist (Mandatory Prior to Approval)
                    </h4>
                  </div>

                  <div className="space-y-2 text-xs">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={chkStructural}
                        onChange={(e) => setChkStructural(e.target.checked)}
                        className="w-4 h-4 text-civic-teal-600 rounded"
                      />
                      <span className="text-slate-800">
                        Structural hazard is fully remediated according to municipal road/water specs.
                      </span>
                    </label>

                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={chkSafety}
                        onChange={(e) => setChkSafety(e.target.checked)}
                        className="w-4 h-4 text-civic-teal-600 rounded"
                      />
                      <span className="text-slate-800">
                        Zero safety cones or construction equipment remaining in traffic lanes.
                      </span>
                    </label>

                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={chkLevel}
                        onChange={(e) => setChkLevel(e.target.checked)}
                        className="w-4 h-4 text-civic-teal-600 rounded"
                      />
                      <span className="text-slate-800">
                        Surface is grade-level with smooth transition to adjacent asphalt.
                      </span>
                    </label>

                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={chkPhotoValid}
                        onChange={(e) => setChkPhotoValid(e.target.checked)}
                        className="w-4 h-4 text-civic-teal-600 rounded"
                      />
                      <span className="text-slate-800">
                        Submitted photo evidence confirms visual repair at identical GPS coordinates.
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {/* Action Decision Controls */}
              {selectedTask.status === 'REVIEW_REQUESTED' ? (
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Inspector Verification Sign-off Notes
                    </label>
                    <input
                      type="text"
                      value={verificationNotes}
                      onChange={(e) => setVerificationNotes(e.target.value)}
                      placeholder="e.g. Remediation verified on-site: quality asphalt mix confirmed."
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setShowReworkModal(true)}
                      className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold rounded-xl text-xs flex items-center gap-1.5 border border-red-200 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Return for Rework</span>
                    </button>

                    <button
                      type="button"
                      disabled={!allChecklistChecked}
                      onClick={handleApprove}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve & Close Complaint</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">
                      Audit State: {selectedTask.status}
                    </span>
                    <p className="text-[11px] text-slate-500">
                      {selectedTask.verifiedBy ? `Verified by ${selectedTask.verifiedBy}` : 'Resolved'}
                    </p>
                  </div>
                  {selectedTask.verificationNotes && (
                    <p className="text-slate-600 italic text-[11px]">
                      "{selectedTask.verificationNotes}"
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 text-xs">
              Select a work order from the left column to inspect evidence.
            </div>
          )}
        </div>
      </div>

      {/* Rework Reason Modal */}
      {showReworkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-2 text-red-700">
              <RotateCcw className="w-5 h-5" />
              <h3 className="text-sm font-bold text-slate-900">Return Work Order for Rework</h3>
            </div>

            <p className="text-xs text-slate-600">
              Provide mandatory engineering instructions explaining why the completion evidence failed inspection.
            </p>

            <textarea
              rows={4}
              required
              value={reworkReason}
              onChange={(e) => setReworkReason(e.target.value)}
              placeholder="e.g. Patch surface has 15mm dip below road grade; compaction incomplete. Requires second layer and tamper."
              className="w-full p-3 text-xs border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-600"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowReworkModal(false)}
                className="px-3 py-1.5 text-xs text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!reworkReason.trim()}
                onClick={handleExecuteRework}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Send Rework Directive
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Photo Preview Modal */}
      {previewPhoto && (
        <div
          onClick={() => setPreviewPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs cursor-pointer animate-in fade-in"
        >
          <div className="max-w-3xl max-h-[85vh] overflow-hidden rounded-2xl shadow-2xl relative" onClick={(e) => e.stopPropagation()}>
            <img src={previewPhoto} alt="Photo Evidence" className="w-full h-auto object-contain max-h-[80vh]" />
            <button
              onClick={() => setPreviewPhoto(null)}
              className="absolute top-3 right-3 p-2 bg-black/60 hover:bg-black text-white rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
