import React, { useState, useEffect } from 'react';
import { taskApi } from '../api/taskApi';
import { MaintenanceTask } from '../types/task';
import { useAuth } from '../context/AuthContext';
import { LoadingState } from '../components/common/EmptyState';
import { SeverityBadge } from '../components/common/SeverityBadge';
import {
  HardHat,
  MapPin,
  Camera,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  Upload,
} from 'lucide-react';

export const WorkerViewPage: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [loading, setLoading] = useState(true);

  // Completion modal state
  const [selectedTask, setSelectedTask] = useState<MaintenanceTask | null>(null);
  const [proofPhotoUrl, setProofPhotoUrl] = useState(
    'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?w=800'
  );
  const [notes, setNotes] = useState('Pothole filled with cold asphalt mix and compacted. Area cured.');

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

  const handleCompleteSubmit = async () => {
    if (!selectedTask) return;
    try {
      const updated = await taskApi.updateTaskStatus(
        selectedTask.id,
        'COMPLETED',
        proofPhotoUrl,
        notes
      );
      setTasks(tasks.map((t) => (t.id === selectedTask.id ? updated : t)));
      setSelectedTask(null);
    } catch (err) {
      console.error(err);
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
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
                  >
                    Start Task
                  </button>
                )}

                {task.status === 'IN_PROGRESS' && (
                  <button
                    onClick={() => setSelectedTask(task)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Upload Proof & Mark Complete</span>
                  </button>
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
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-elevated space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Submit Resolution Evidence
              </h3>
              <p className="text-xs text-slate-500">
                Upload after-photo to close work order ticket {selectedTask.id}
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  After-Repair Photo URL
                </label>
                <input
                  type="text"
                  value={proofPhotoUrl}
                  onChange={(e) => setProofPhotoUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              {/* Preview */}
              <div className="aspect-video w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                <img
                  src={proofPhotoUrl}
                  alt="Repair proof"
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Field Engineering Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedTask(null)}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleCompleteSubmit}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-xs font-bold"
              >
                Submit & Close Task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
