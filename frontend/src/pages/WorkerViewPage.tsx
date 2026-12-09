import React, { useState, useEffect, useRef } from 'react';
import { taskApi } from '../api/taskApi';
import { MaintenanceTask } from '../types/task';
import { useAuth } from '../context/AuthContext';
import { LoadingState } from '../components/common/EmptyState';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { LiveCameraModal } from '../components/common/LiveCameraModal';
import { uploadMediaFile, validateImageFile } from '../api/mediaApi';
import {
  HardHat,
  MapPin,
  Camera,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  Upload,
  Image as ImageIcon,
  Trash2,
  AlertCircle,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react';

export const WorkerViewPage: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [loading, setLoading] = useState(true);

  // Completion modal state
  const [selectedTask, setSelectedTask] = useState<MaintenanceTask | null>(null);
  const [proofPhotoUrl, setProofPhotoUrl] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [notes, setNotes] = useState('Pothole filled with cold asphalt mix and compacted. Area cured.');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function loadWorkerTasks() {
      try {
        const data = await taskApi.getTasksForWorker(user?.email || 'worker.rahul@civicsense.gov');
        setTasks(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadWorkerTasks();
  }, [user]);

  const handleStart = async (task: MaintenanceTask) => {
    try {
      const updated = await taskApi.updateTaskStatus(task.id, 'IN_PROGRESS');
      setTasks(tasks.map((t) => (t.id === task.id ? updated : t)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenCompletionModal = (task: MaintenanceTask) => {
    setSelectedTask(task);
    setProofPhotoUrl(task.evidencePhotoUrl || '');
    setPreviewUrl(task.evidencePhotoUrl || null);
    setSelectedFile(null);
    setUploadError(null);
    setNotes(task.evidenceNotes || 'Pothole filled with cold asphalt mix and compacted. Area cured.');
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const processPhotoFile = async (file: File) => {
    setUploadError(null);
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setUploadError(validation.error || 'Invalid image file.');
      return;
    }

    setSelectedFile(file);
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);

    setIsUploading(true);
    try {
      const serverUrl = await uploadMediaFile(file);
      setProofPhotoUrl(serverUrl);
    } catch (err: any) {
      console.warn('Backend image upload error, using local base64 fallback:', err);
      try {
        const base64 = await convertFileToBase64(file);
        setProofPhotoUrl(base64);
      } catch {
        setProofPhotoUrl(localUrl);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processPhotoFile(file);
    }
    if (e.target) e.target.value = '';
  };

  const handleLiveCameraCapture = async (file: File) => {
    setIsCameraOpen(false);
    await processPhotoFile(file);
  };

  const handleRemovePhoto = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setProofPhotoUrl('');
    setUploadError(null);
  };

  const handleCompleteSubmit = async () => {
    if (!selectedTask) return;
    if (!proofPhotoUrl && !previewUrl) {
      setUploadError('Please take a photo or upload an after-repair photo before submitting.');
      return;
    }

    setIsSubmitting(true);
    try {
      const photoToSubmit = proofPhotoUrl || previewUrl || '';
      const updated = await taskApi.updateTaskStatus(
        selectedTask.id,
        'REVIEW_REQUESTED',
        photoToSubmit,
        notes
      );
      setTasks(tasks.map((t) => (t.id === selectedTask.id ? updated : t)));
      setSelectedTask(null);
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || 'Failed to submit task evidence.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading field assignments..." />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Worker Greeting */}
      <div className="bg-civic-navy-900 text-white rounded-xl p-6 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-civic-navy-800 text-civic-teal-300 text-[11px] font-bold mb-2 border border-civic-navy-700">
            <HardHat className="w-3.5 h-3.5" />
            <span>Field Maintenance Portal</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight">
            Welcome, {user?.fullName || 'Field Engineer'}
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Assigned to Ward 12 & Rapid Deployment Zone. Clear tickets according to SLA urgency.
          </p>
        </div>

        <div className="bg-civic-navy-950 p-3 rounded-lg border border-civic-navy-800 text-right">
          <span className="text-[10px] text-slate-400 block font-mono">Assigned Tasks</span>
          <span className="text-2xl font-bold font-mono text-civic-teal-400">
            {tasks.filter((t) => t.status !== 'COMPLETED').length}
          </span>
        </div>
      </div>

      {/* Task Cards */}
      <div className="space-y-4">
        {tasks.map((task, idx) => (
          <div
            key={task.id}
            className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-civic-navy-900 bg-slate-100 px-2 py-0.5 rounded">
                  #{idx + 1} • {task.id}
                </span>
                <SeverityBadge level={task.priority} size="sm" />
              </div>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase self-start sm:self-auto ${
                  task.status === 'COMPLETED'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : task.status === 'IN_PROGRESS'
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                }`}
              >
                {task.status.replace('_', ' ')}
              </span>
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">{task.title}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                <strong className="text-slate-800">Field Instructions:</strong> {task.instructions}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
              <span className="text-slate-500 flex items-center gap-1 font-medium">
                <Clock className="w-3.5 h-3.5 text-red-500" />
                <span>Deadline: {new Date(task.deadline).toLocaleDateString()}</span>
              </span>

              {/* Worker Execution Buttons */}
              <div className="flex items-center gap-2">
                {task.status === 'ASSIGNED' && (
                  <button
                    onClick={() => handleStart(task)}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    Start Task
                  </button>
                )}

                {task.status === 'IN_PROGRESS' && (
                  <button
                    onClick={() => handleOpenCompletionModal(task)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Upload Proof & Submit for Review</span>
                  </button>
                )}

                {task.status === 'REWORK_REQUIRED' && (
                  <button
                    onClick={() => handleOpenCompletionModal(task)}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Re-upload Rework Proof</span>
                  </button>
                )}

                {task.status === 'REVIEW_REQUESTED' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-bold">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Awaiting Inspector Audit</span>
                  </span>
                )}

                {task.status === 'COMPLETED' && (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verified Completed</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Completion Evidence Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="border-b border-slate-100 pb-3 flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Camera className="w-5 h-5 text-emerald-600" />
                  Submit Resolution Evidence
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Provide after-repair photo evidence to close ticket{' '}
                  <span className="font-mono font-bold text-slate-700">{selectedTask.id}</span>
                </p>
              </div>
              <button
                onClick={() => setSelectedTask(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {uploadError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <div className="space-y-4 text-xs">
              {/* Hidden File Input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileInputChange}
                className="hidden"
              />

              {/* Photo Area */}
              <div>
                <label className="block font-bold text-slate-800 mb-2">
                  After-Repair Photo <span className="text-red-500">*</span>
                </label>

                {previewUrl || proofPhotoUrl ? (
                  /* Photo Preview Frame */
                  <div className="relative rounded-xl overflow-hidden border-2 border-emerald-500/30 bg-slate-950 group">
                    <div className="aspect-video w-full flex items-center justify-center bg-slate-900">
                      <img
                        src={previewUrl || proofPhotoUrl}
                        alt="Repair proof"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Uploading Status Overlay */}
                    {isUploading && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center gap-2 text-white text-xs font-semibold">
                        <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
                        <span>Uploading evidence to server...</span>
                      </div>
                    )}

                    {/* Status Pill */}
                    <div className="absolute top-2 left-2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-600/90 text-white text-[11px] font-bold backdrop-blur-xs shadow-sm">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Photo Attached</span>
                    </div>

                    {/* Action Bar on Preview */}
                    <div className="absolute bottom-0 inset-x-0 p-2.5 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsCameraOpen(true)}
                        className="px-3 py-1.5 bg-white/90 hover:bg-white text-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Retake</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 bg-white/90 hover:bg-white text-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-blue-600" />
                        <span>Replace</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors cursor-pointer shadow-sm"
                        title="Remove photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Capture / Upload Options Container */
                  <div className="border-2 border-dashed border-slate-300 hover:border-emerald-400 bg-slate-50/80 hover:bg-emerald-50/30 rounded-xl p-6 text-center transition-all duration-200">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3 shadow-inner">
                      <Camera className="w-6 h-6" />
                    </div>

                    <h4 className="text-sm font-bold text-slate-800 mb-1">
                      Capture or Upload Completion Proof
                    </h4>
                    <p className="text-slate-500 text-xs mb-4 max-w-xs mx-auto">
                      Photograph the repaired area directly using your device camera or choose an image file from your device.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                      {/* Option 1: Live Camera */}
                      <button
                        type="button"
                        onClick={() => setIsCameraOpen(true)}
                        className="w-full sm:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer hover:shadow"
                      >
                        <Camera className="w-4 h-4" />
                        <span>Click Photo (Live Camera)</span>
                      </button>

                      {/* Option 2: Upload File */}
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full sm:w-auto px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-xl border border-slate-300 shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <Upload className="w-4 h-4 text-slate-600" />
                        <span>Upload Photo File</span>
                      </button>
                    </div>

                    <p className="text-[11px] text-slate-400 mt-3">
                      Supports JPG, PNG, WEBP up to 10MB
                    </p>
                  </div>
                )}
              </div>

              {/* Field Engineering Notes */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Field Engineering Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Detail work done, materials used, curing time, compaction, etc..."
                  className="w-full px-3 py-2 border border-slate-300 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl text-slate-900 bg-white placeholder:text-slate-400 transition-all text-xs"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedTask(null)}
                disabled={isSubmitting}
                className="px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCompleteSubmit}
                disabled={isSubmitting || isUploading || (!proofPhotoUrl && !previewUrl)}
                className={`px-5 py-2.5 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer ${
                  isSubmitting || isUploading || (!proofPhotoUrl && !previewUrl)
                    ? 'bg-slate-300 cursor-not-allowed opacity-70'
                    : 'bg-emerald-600 hover:bg-emerald-700 hover:shadow'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting Evidence...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Submit & Close Task</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Camera Viewfinder Modal */}
      <LiveCameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleLiveCameraCapture}
        onFallbackToFilePicker={() => {
          setIsCameraOpen(false);
          fileInputRef.current?.click();
        }}
      />
    </div>
  );
};

