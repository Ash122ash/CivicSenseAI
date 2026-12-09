import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { taskApi } from '../api/taskApi';
import { MaintenanceTask, TaskStatus } from '../types/task';
import { LoadingState, EmptyState } from '../components/common/EmptyState';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  ClipboardList,
  HardHat,
  Clock,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Filter,
  UserCheck,
  RotateCcw,
  FileCheck,
  Send,
  X,
  History,
} from 'lucide-react';

export const TasksPage: React.FC = () => {
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Reassignment modal
  const [reassigningTask, setReassigningTask] = useState<MaintenanceTask | null>(null);
  const [newWorkerName, setNewWorkerName] = useState('Priya Sharma (Crew Beta)');
  const [reassignReason, setReassignReason] = useState('Workload balancing: original crew dispatched to critical emergency.');

  const loadTasks = async () => {
    try {
      const data = await taskApi.getTasks();
      setTasks(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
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

  const handleExecuteReassign = async () => {
    if (!reassigningTask || !reassignReason.trim()) return;
    try {
      const updated = await taskApi.reassignTask(
        reassigningTask.id,
        newWorkerName,
        newWorkerName.includes('Rahul')
          ? 'worker.rahul@civicsense.gov'
          : newWorkerName.includes('Priya')
          ? 'worker.priya@civicsense.gov'
          : 'worker.suresh@civicsense.gov',
        reassignReason
      );
      setTasks(tasks.map((t) => (t.id === updated.id ? updated : t)));
      setReassigningTask(null);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredTasks = tasks.filter(
    (t) => filterStatus === 'ALL' || t.status === filterStatus
  );

  const pendingVerificationCount = tasks.filter((t) => t.status === 'REVIEW_REQUESTED').length;

  if (loading) {
    return <LoadingState message="Loading work orders & dispatch queues..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-civic-navy-900 text-civic-teal-400 rounded">
              Workforce Operations
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {tasks.length} Active Work Orders
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            Work Order & Task Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Administer work orders, reassign crew assignments with auditable reasons, and monitor SLA deadlines.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {pendingVerificationCount > 0 && (
            <Link
              to="/verification"
              className="px-3 py-1.5 bg-civic-teal-50 border border-civic-teal-300 text-civic-teal-800 rounded-lg text-xs font-bold flex items-center gap-1.5 hover:bg-civic-teal-100 transition-colors"
            >
              <FileCheck className="w-4 h-4 text-civic-teal-600" />
              <span>{pendingVerificationCount} Pending Verification →</span>
            </Link>
          )}

          <div className="flex items-center gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 shadow-xs focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="ASSIGNED">ASSIGNED (Dispatched)</option>
              <option value="IN_PROGRESS">IN PROGRESS (Crew On-Site)</option>
              <option value="REVIEW_REQUESTED">REVIEW REQUESTED (Pending Audit)</option>
              <option value="REWORK_REQUIRED">REWORK REQUIRED</option>
              <option value="COMPLETED">COMPLETED (Verified)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task Cards List */}
      <div className="space-y-4">
        {filteredTasks.length === 0 ? (
          <EmptyState
            title="No Work Orders Match Filter"
            description="No maintenance tasks match the specified filter criterion."
          />
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle hover:border-slate-300 transition-all text-xs"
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
                    <StatusBadge status={task.status as any} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1.5">{task.title}</h3>
                </div>

                {/* Status Action Buttons */}
                <div className="flex items-center gap-2 self-start md:self-auto">
                  {/* Reassign Button */}
                  <button
                    onClick={() => setReassigningTask(task)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Reassign Crew
                  </button>

                  {task.status === 'ASSIGNED' && (
                    <button
                      onClick={() => handleUpdateStatus(task.id, 'IN_PROGRESS')}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold transition-colors shadow-xs cursor-pointer"
                    >
                      Start Task
                    </button>
                  )}

                  {task.status === 'REVIEW_REQUESTED' && (
                    <Link
                      to="/verification"
                      className="px-3.5 py-1.5 bg-civic-teal-600 hover:bg-civic-teal-700 text-white rounded-lg text-xs font-bold transition-colors shadow-xs flex items-center gap-1"
                    >
                      <FileCheck className="w-3.5 h-3.5" />
                      <span>Audit Verification</span>
                    </Link>
                  )}
                </div>
              </div>

              {/* Rework Alert if any */}
              {task.status === 'REWORK_REQUIRED' && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 flex items-start gap-2">
                  <RotateCcw className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Inspector Rework Directive:</span>
                    <p className="text-[11px] text-red-700 mt-0.5">
                      "{task.reworkReason || 'Patch requires compaction leveling and debris clearance.'}"
                    </p>
                  </div>
                </div>
              )}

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
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Resolution SLA Deadline</span>
                  <p className="font-semibold text-slate-800 mt-0.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-red-600" />
                    <span>{new Date(task.deadline).toLocaleString()}</span>
                  </p>
                </div>

                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Technical Directives</span>
                  <p className="text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">
                    {task.instructions}
                  </p>
                </div>
              </div>

              {/* Status History */}
              {task.statusHistory && task.statusHistory.length > 0 && (
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500 overflow-x-auto">
                  <History className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-semibold text-slate-700 shrink-0">Audit Log:</span>
                  {task.statusHistory.map((h, i) => (
                    <span key={i} className="inline-flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded border border-slate-100 shrink-0">
                      <strong>{h.status}</strong> by {h.actor.split(' ')[0]}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Reassignment Modal */}
      {reassigningTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Reassign Work Order</h3>
              <button onClick={() => setReassigningTask(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-slate-600">
              Reassign work order <strong>{reassigningTask.id}</strong> (currently assigned to {reassigningTask.assignedWorkerName}).
            </p>

            <div>
              <label className="block font-bold text-slate-700 mb-1">New Crew Lead</label>
              <select
                value={newWorkerName}
                onChange={(e) => setNewWorkerName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 bg-white"
              >
                <option value="Rahul Kumar (Crew Alpha)">Rahul Kumar (Crew Alpha) - Rapid Asphalt</option>
                <option value="Priya Sharma (Crew Beta)">Priya Sharma (Crew Beta) - Electrical</option>
                <option value="Suresh Menon (Crew Gamma)">Suresh Menon (Crew Gamma) - Drainage Culverts</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Mandatory Reassignment Reason</label>
              <textarea
                rows={3}
                required
                value={reassignReason}
                onChange={(e) => setReassignReason(e.target.value)}
                placeholder="State operational reason for shifting work order responsibility..."
                className="w-full p-2.5 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setReassigningTask(null)}
                className="px-3 py-1.5 text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteReassign}
                className="px-4 py-2 bg-civic-navy-800 text-white font-bold rounded-lg"
              >
                Confirm Reassignment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
