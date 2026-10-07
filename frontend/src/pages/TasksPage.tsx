import React, { useState, useEffect } from 'react';
import { taskApi } from '../api/taskApi';
import { MaintenanceTask, TaskStatus } from '../types/task';
import { LoadingState } from '../components/common/EmptyState';
import { SeverityBadge } from '../components/common/SeverityBadge';
import {
  ClipboardList,
  HardHat,
  Clock,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Filter,
} from 'lucide-react';

export const TasksPage: React.FC = () => {
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  useEffect(() => {
    async function loadTasks() {
      try {
        const data = await taskApi.getTasks();
        setTasks(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadTasks();
  }, []);

  const handleUpdateStatus = async (taskId: string, newStatus: TaskStatus) => {
    try {
      const updated = await taskApi.updateTaskStatus(taskId, newStatus);
      setTasks(tasks.map((t) => (t.id === taskId ? updated : t)));
    } catch (err) {
      console.error(err);
    }
  };

  const filteredTasks = tasks.filter(
    (t) => filterStatus === 'ALL' || t.status === filterStatus
  );

  if (loading) {
    return <LoadingState message="Loading work orders & dispatch queues..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            Work Order & Task Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Dispatch, track SLA deadlines, and verify field completion evidence for municipal repair crews.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 shadow-xs focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
      </div>

      {/* Task Cards List */}
      <div className="space-y-4">
        {filteredTasks.map((task) => (
          <div
            key={task.id}
            className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle hover:border-slate-300 transition-colors"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono font-bold text-xs text-civic-navy-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                    {task.id}
                  </span>
                  <span className="text-xs font-mono text-slate-500">
                    Ref: {task.incidentId}
                  </span>
                  <SeverityBadge level={task.priority} size="sm" />
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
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
                <h3 className="text-base font-bold text-slate-900 mt-1.5">{task.title}</h3>
              </div>

              {/* Status Action Buttons */}
              <div className="flex items-center gap-2 self-start md:self-auto">
                {task.status === 'ASSIGNED' && (
                  <button
                    onClick={() => handleUpdateStatus(task.id, 'IN_PROGRESS')}
                    className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold transition-colors shadow-xs"
                  >
                    Start Task
                  </button>
                )}
                {task.status === 'IN_PROGRESS' && (
                  <button
                    onClick={() => handleUpdateStatus(task.id, 'COMPLETED')}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors shadow-xs"
                  >
                    Verify & Complete
                  </button>
                )}
              </div>
            </div>

            {/* Task Body */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Assigned Field Crew</span>
                <p className="font-semibold text-slate-800 mt-0.5 flex items-center gap-1.5">
                  <HardHat className="w-3.5 h-3.5 text-civic-navy-700" />
                  <span>{task.assignedWorkerName || 'Unassigned'}</span>
                </p>
                <span className="text-[11px] text-slate-500 font-mono">{task.assignedWorkerEmail}</span>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Mandated Resolution SLA</span>
                <p className="font-semibold text-slate-800 mt-0.5 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-red-600" />
                  <span>Due: {new Date(task.deadline).toLocaleString()}</span>
                </p>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Technical Instructions</span>
                <p className="text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">
                  {task.instructions}
                </p>
              </div>
            </div>

            {/* Evidence if completed */}
            {task.evidencePhotoUrl && (
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-3 text-xs bg-slate-50 p-2.5 rounded-lg">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span className="text-slate-700 font-medium">
                  Completion Proof Submitted: {task.evidenceNotes}
                </span>
                <a
                  href={task.evidencePhotoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ml-auto text-civic-teal-700 font-semibold underline text-[11px]"
                >
                  View Photo Proof →
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
