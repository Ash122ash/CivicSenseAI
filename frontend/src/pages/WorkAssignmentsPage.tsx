import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { taskApi } from '../api/taskApi';
import { incidentApi } from '../api/incidentApi';
import { userApi } from '../api/userApi';
import { MaintenanceTask, TaskStatus } from '../types/task';
import { Incident } from '../types/incident';
import { User } from '../types/user';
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
  Send,
  X,
  History,
  Search,
  MapPin,
  Sparkles,
  PlusCircle,
  Eye,
  Check,
  AlertCircle,
  Users,
} from 'lucide-react';

export const WorkAssignmentsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'unassigned' ? 'unassigned' : 'all';

  const [activeTab, setActiveTab] = useState<'unassigned' | 'all'>(initialTab);
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [workers, setWorkers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters for All Assignments
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>(searchParams.get('status') || 'ALL');
  const [filterWorker, setFilterWorker] = useState<string>('ALL');
  const [filterOverdue, setFilterOverdue] = useState<boolean>(searchParams.get('overdue') === 'true');

  // Assign Worker Modal
  const [assignModalIncident, setAssignModalIncident] = useState<Incident | null>(null);
  const [selectedWorkerEmail, setSelectedWorkerEmail] = useState('');
  const [assignInstructions, setAssignInstructions] = useState('');
  const [assignDeadline, setAssignDeadline] = useState('');
  const [assignPriority, setAssignPriority] = useState<'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'>('HIGH');
  const [assignSubmitting, setAssignSubmitting] = useState(false);
  const [assignError, setAssignError] = useState<string | null>(null);

  // Reassignment Modal
  const [reassigningTask, setReassigningTask] = useState<MaintenanceTask | null>(null);
  const [newWorkerEmail, setNewWorkerEmail] = useState('');
  const [reassignReason, setReassignReason] = useState('Operational load balancing: crew redeployed to critical sector.');
  const [reassignSubmitting, setReassignSubmitting] = useState(false);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [tasksData, incData, usersData] = await Promise.all([
        taskApi.getTasks(),
        incidentApi.getIncidents(0, 100),
        userApi.getUsers(),
      ]);
      setTasks(tasksData);
      setIncidents(incData.content);
      // Filter for field workers
      setWorkers(usersData.filter((u) => u.role === 'FIELD_WORKER'));
    } catch (err) {
      console.error('Failed to load work assignments data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Sync tab with URL
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'unassigned') setActiveTab('unassigned');
    else if (tabParam === 'all') setActiveTab('all');

    const statusParam = searchParams.get('status');
    if (statusParam) setFilterStatus(statusParam);

    const overdueParam = searchParams.get('overdue');
    if (overdueParam === 'true') setFilterOverdue(true);
  }, [searchParams]);

  // Approved complaints without an active assignment
  const unassignedIncidents = useMemo(() => {
    const assignedIncidentIds = new Set(
      tasks
        .filter((t) => t.status !== 'COMPLETED')
        .map((t) => t.incidentId)
    );

    return incidents.filter(
      (inc) =>
        (inc.status === 'VERIFIED' || inc.status === 'REPORTED') &&
        !assignedIncidentIds.has(inc.id)
    );
  }, [incidents, tasks]);

  // Open Assign Worker modal
  const handleOpenAssign = (inc: Incident) => {
    setAssignModalIncident(inc);
    setAssignError(null);
    setAssignPriority(
      inc.severity === 'CRITICAL' ? 'CRITICAL' : inc.severity === 'HIGH' ? 'HIGH' : 'MEDIUM'
    );
    setAssignInstructions(
      inc.recommendedAction ||
        `Deploy field repair crew to ${inc.location.address}. Complete work according to municipal standards.`
    );

    // Default deadline: 48h from now (or 24h for critical)
    const hours = inc.severity === 'CRITICAL' ? 24 : 48;
    const deadlineDate = new Date(Date.now() + hours * 3600 * 1000);
    setAssignDeadline(deadlineDate.toISOString().slice(0, 16));

    // Recommend best worker based on ward and workload
    const matchingWard = workers.find((w) => w.wardId === inc.location.wardCode && (w.activeTasksCount || 0) < 3);
    const available = workers.find((w) => (w.activeTasksCount || 0) < 3);
    setSelectedWorkerEmail(matchingWard?.email || available?.email || workers[0]?.email || '');
  };

  // Submit Assign Worker
  const handleExecuteAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignModalIncident || !selectedWorkerEmail) return;

    const worker = workers.find((w) => w.email === selectedWorkerEmail);
    if (!worker) return;

    setAssignSubmitting(true);
    setAssignError(null);

    try {
      const formattedDeadline = assignDeadline ? new Date(assignDeadline).toISOString() : new Date(Date.now() + 48 * 3600000).toISOString();
      await taskApi.assignTask(
        assignModalIncident.id,
        worker.fullName,
        worker.email,
        assignInstructions,
        formattedDeadline,
        assignPriority
      );

      await loadAllData();
      setAssignModalIncident(null);
      setActiveTab('all');
    } catch (err: any) {
      setAssignError(err.message || 'Failed to commit assignment. Please verify worker capacity.');
    } finally {
      setAssignSubmitting(false);
    }
  };

  // Submit Reassignment
  const handleExecuteReassign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reassigningTask || !newWorkerEmail || !reassignReason.trim()) return;

    const worker = workers.find((w) => w.email === newWorkerEmail);
    if (!worker) return;

    setReassignSubmitting(true);
    try {
      await taskApi.reassignTask(
        reassigningTask.id,
        worker.fullName,
        worker.email,
        reassignReason
      );
      await loadAllData();
      setReassigningTask(null);
    } catch (err) {
      console.error(err);
    } finally {
      setReassignSubmitting(false);
    }
  };

  // Filtered tasks for All Assignments tab
  const filteredTasks = useMemo(() => {
    const now = new Date();
    return tasks.filter((t) => {
      if (filterStatus !== 'ALL' && t.status !== filterStatus) return false;
      if (filterWorker !== 'ALL' && t.assignedWorkerEmail !== filterWorker) return false;
      if (filterOverdue) {
        const isOverdue = t.status !== 'COMPLETED' && new Date(t.deadline) < now;
        if (!isOverdue) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchId = t.id.toLowerCase().includes(q) || t.incidentId.toLowerCase().includes(q);
        const matchTitle = t.title.toLowerCase().includes(q);
        const matchWorker = (t.assignedWorkerName || '').toLowerCase().includes(q);
        if (!matchId && !matchTitle && !matchWorker) return false;
      }
      return true;
    });
  }, [tasks, filterStatus, filterWorker, filterOverdue, searchQuery]);

  if (loading) {
    return <LoadingState message="Loading work assignments, available crews, and task schedules..." />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-civic-navy-900 text-civic-teal-400 rounded">
              Municipal Workforce Operations
            </span>
            <span className="text-xs text-slate-500 font-mono">
              {tasks.length} total assignments • {workers.length} registered field crew leads
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Work Assignments & Field Dispatch
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage unassigned approved work orders, inspect active field progress, and assign available crews with server-validated capacity.
          </p>
        </div>

        {/* Quick Link to Verification Queue */}
        <Link
          to="/admin/verification"
          className="inline-flex items-center gap-2 px-4 py-2 bg-civic-teal-50 hover:bg-civic-teal-100 border border-civic-teal-200 text-civic-teal-900 text-xs font-bold rounded-xl transition-colors shrink-0 shadow-xs"
        >
          <CheckCircle2 className="w-4 h-4 text-civic-teal-700" />
          <span>Verify Completed Repairs ({tasks.filter((t) => t.status === 'REVIEW_REQUESTED').length})</span>
        </Link>
      </div>

      {/* Two Primary Tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-xl px-4 pt-2 shadow-xs">
        <button
          onClick={() => {
            setActiveTab('unassigned');
            setSearchParams({ tab: 'unassigned' });
          }}
          className={`py-3 px-5 text-xs font-bold border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'unassigned'
              ? 'border-civic-navy-900 text-civic-navy-950 bg-slate-50/50 rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <AlertCircle className="w-4 h-4 text-amber-500" />
          <span>Unassigned Work</span>
          <span className="px-2 py-0.5 text-[10px] rounded-full bg-amber-100 text-amber-800 font-mono">
            {unassignedIncidents.length}
          </span>
        </button>

        <button
          onClick={() => {
            setActiveTab('all');
            setSearchParams({ tab: 'all' });
          }}
          className={`py-3 px-5 text-xs font-bold border-b-2 flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'all'
              ? 'border-civic-navy-900 text-civic-navy-950 bg-slate-50/50 rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ClipboardList className="w-4 h-4 text-civic-teal-600" />
          <span>All Assignments</span>
          <span className="px-2 py-0.5 text-[10px] rounded-full bg-slate-100 text-slate-700 font-mono">
            {tasks.length}
          </span>
        </button>
      </div>

      {/* TAB 1: UNASSIGNED WORK */}
      {activeTab === 'unassigned' && (
        <div className="bg-white rounded-b-xl border border-t-0 border-slate-200 p-6 space-y-4 shadow-subtle -mt-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Approved Complaints Awaiting Crew Dispatch</h3>
              <p className="text-xs text-slate-500">
                These incidents have passed municipal triage and require immediate work orders.
              </p>
            </div>
            <span className="text-xs text-slate-500 font-mono">
              {unassignedIncidents.length} Pending
            </span>
          </div>

          {unassignedIncidents.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
              <p className="text-sm font-bold text-slate-800">All reviewed complaints are dispatched</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                There are currently no approved civic complaints waiting for a field crew assignment.
              </p>
              <Link
                to="/admin/complaints"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-civic-navy-900 text-white rounded-lg text-xs font-bold"
              >
                <span>Inspect All Complaints</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-y border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Complaint ID</th>
                    <th className="py-3 px-4">Category & Title</th>
                    <th className="py-3 px-4">Location & Ward</th>
                    <th className="py-3 px-4">Priority / Severity</th>
                    <th className="py-3 px-4">SLA Window</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {unassignedIncidents.map((inc) => (
                    <tr key={inc.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-civic-navy-950">
                        {inc.id}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900">{inc.category.replace(/_/g, ' ')}</p>
                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{inc.title}</p>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-slate-700">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate max-w-[200px]">{inc.location.address}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">{inc.location.wardCode || 'Ward 12'}</span>
                      </td>
                      <td className="py-3 px-4">
                        <SeverityBadge level={inc.severity} size="sm" />
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600">
                        {inc.slaHours ? `${inc.slaHours} hours` : '48 hours'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleOpenAssign(inc)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-civic-navy-900 hover:bg-civic-navy-800 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer"
                        >
                          <HardHat className="w-3.5 h-3.5 text-civic-teal-400" />
                          <span>Assign Worker</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ALL ASSIGNMENTS */}
      {activeTab === 'all' && (
        <div className="bg-white rounded-b-xl border border-t-0 border-slate-200 p-6 space-y-5 shadow-subtle -mt-6">
          {/* Filter Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            {/* Search */}
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search Task ID, Complaint ID, crew..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-civic-navy-800"
              />
            </div>

            {/* Filter Controls */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Status Filter */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 font-semibold focus:outline-none"
              >
                <option value="ALL">All Statuses ({tasks.length})</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="REVIEW_REQUESTED">Submitted for Verification</option>
                <option value="REWORK_REQUIRED">Rework Required</option>
                <option value="COMPLETED">Completed</option>
              </select>

              {/* Worker Filter */}
              <select
                value={filterWorker}
                onChange={(e) => setFilterWorker(e.target.value)}
                className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 font-semibold focus:outline-none"
              >
                <option value="ALL">All Field Workers</option>
                {workers.map((w) => (
                  <option key={w.email} value={w.email}>
                    {w.fullName} ({w.activeTasksCount || 0} active)
                  </option>
                ))}
              </select>

              {/* Overdue Toggle */}
              <button
                type="button"
                onClick={() => setFilterOverdue(!filterOverdue)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors flex items-center gap-1.5 cursor-pointer ${
                  filterOverdue
                    ? 'bg-red-50 text-red-700 border-red-300'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Clock className="w-3.5 h-3.5 text-red-500" />
                <span>Overdue Only</span>
              </button>
            </div>
          </div>

          {/* Assignments Grid */}
          {filteredTasks.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-xs">
              No maintenance assignments match the selected filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTasks.map((task) => {
                const isOverdue =
                  task.status !== 'COMPLETED' && new Date(task.deadline) < new Date();

                return (
                  <div
                    key={task.id}
                    className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs hover:border-slate-300 transition-all space-y-3 relative"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-civic-navy-950 bg-slate-100 px-2 py-0.5 rounded">
                          {task.id}
                        </span>
                        <Link
                          to={`/incidents/${task.incidentId}`}
                          className="font-mono text-[11px] font-semibold text-civic-teal-700 hover:underline"
                        >
                          → {task.incidentId}
                        </Link>
                      </div>

                      <div className="flex items-center gap-2">
                        <SeverityBadge level={task.priority} size="sm" />
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                            task.status === 'COMPLETED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : task.status === 'REVIEW_REQUESTED'
                              ? 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                              : task.status === 'REWORK_REQUIRED'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : task.status === 'IN_PROGRESS'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                          }`}
                        >
                          {task.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>

                    {/* Title & Instructions */}
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{task.title}</h4>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                        {task.instructions}
                      </p>
                    </div>

                    {/* Worker & Deadline */}
                    <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Assigned Crew</span>
                        <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                          <HardHat className="w-3.5 h-3.5 text-civic-teal-600" />
                          <span className="truncate">{task.assignedWorkerName || 'Pending'}</span>
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Deadline</span>
                        <span
                          className={`font-mono text-xs flex items-center gap-1.5 mt-0.5 ${
                            isOverdue ? 'text-red-600 font-bold' : 'text-slate-700'
                          }`}
                        >
                          <Clock className={`w-3.5 h-3.5 ${isOverdue ? 'text-red-600' : 'text-slate-400'}`} />
                          <span>{new Date(task.deadline).toLocaleDateString()}</span>
                          {isOverdue && <span className="text-[10px] bg-red-100 text-red-700 px-1 rounded">OVERDUE</span>}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        {task.status === 'REVIEW_REQUESTED' && (
                          <Link
                            to="/admin/verification"
                            className="px-3 py-1.5 bg-civic-teal-600 hover:bg-civic-teal-700 text-white rounded-lg text-xs font-bold transition-colors shadow-xs"
                          >
                            Verify Work
                          </Link>
                        )}
                        <button
                          onClick={() => {
                            setReassigningTask(task);
                            setNewWorkerEmail(workers[0]?.email || '');
                          }}
                          className="px-2.5 py-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3 text-slate-400" />
                          <span>Reassign Crew</span>
                        </button>
                      </div>

                      <Link
                        to={`/incidents/${task.incidentId}`}
                        className="text-xs font-bold text-civic-navy-800 hover:underline flex items-center gap-1"
                      >
                        <span>Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ASSIGN WORKER MODAL */}
      {assignModalIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Assign Field Worker • {assignModalIncident.id}
                </h3>
                <p className="text-xs text-slate-500">
                  Issue: {assignModalIncident.category.replace(/_/g, ' ')} ({assignModalIncident.location.address})
                </p>
              </div>
              <button
                onClick={() => setAssignModalIncident(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleExecuteAssign} className="p-6 space-y-4 overflow-y-auto text-xs">
              {assignError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{assignError}</span>
                </div>
              )}

              {/* Worker Selection with Real Capacity & Ward Match */}
              <div>
                <label className="block font-bold text-slate-800 mb-1.5">
                  Select Eligible Field Worker / Crew Lead
                </label>
                <div className="space-y-2">
                  {workers.map((w) => {
                    const isSelected = selectedWorkerEmail === w.email;
                    const activeCount = w.activeTasksCount || 0;
                    const isOverCapacity = activeCount >= 3;
                    const isWardMatch = w.wardId === assignModalIncident.location.wardCode;

                    return (
                      <div
                        key={w.email}
                        onClick={() => {
                          if (!isOverCapacity) setSelectedWorkerEmail(w.email);
                        }}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                          isOverCapacity
                            ? 'opacity-50 bg-slate-50 border-slate-200 cursor-not-allowed'
                            : isSelected
                            ? 'border-civic-navy-900 bg-civic-teal-50/40 ring-2 ring-civic-navy-900'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{w.fullName}</span>
                            {isWardMatch && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                                Ward Match
                              </span>
                            )}
                            {activeCount === 0 && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">
                                Available Now
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500">
                            {w.department} • {w.wardId || 'Ward 12'}
                          </p>
                        </div>

                        <div className="text-right">
                          <span
                            className={`text-xs font-mono font-bold block ${
                              isOverCapacity ? 'text-red-600' : 'text-slate-700'
                            }`}
                          >
                            {activeCount}/3 Active Tasks
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {isOverCapacity ? 'Max Capacity' : 'Eligible'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Priority & Deadline */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Work Priority</label>
                  <select
                    value={assignPriority}
                    onChange={(e: any) => setAssignPriority(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="CRITICAL">Critical (24h SLA)</option>
                    <option value="HIGH">High (48h SLA)</option>
                    <option value="MEDIUM">Medium (72h SLA)</option>
                    <option value="LOW">Low (120h SLA)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Completion Deadline</label>
                  <input
                    type="datetime-local"
                    value={assignDeadline}
                    onChange={(e) => setAssignDeadline(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white font-mono"
                  />
                </div>
              </div>

              {/* Field Instructions */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">Engineering Directive / Field Instructions</label>
                <textarea
                  rows={3}
                  value={assignInstructions}
                  onChange={(e) => setAssignInstructions(e.target.value)}
                  className="w-full p-3 border border-slate-200 rounded-lg bg-white text-slate-800"
                  placeholder="Specify equipment, materials, and safety measures..."
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setAssignModalIncident(null)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-800 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assignSubmitting || !selectedWorkerEmail}
                  className="px-5 py-2.5 bg-civic-navy-900 hover:bg-civic-navy-800 text-white font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {assignSubmitting ? 'Committing Work Order...' : 'Confirm & Commit Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REASSIGNMENT MODAL */}
      {reassigningTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                Reassign Task • {reassigningTask.id}
              </h3>
              <button onClick={() => setReassigningTask(null)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleExecuteReassign} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">Select New Crew Lead</label>
                <select
                  value={newWorkerEmail}
                  onChange={(e) => setNewWorkerEmail(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg bg-white text-slate-800"
                >
                  {workers
                    .filter((w) => w.email !== reassigningTask.assignedWorkerEmail)
                    .map((w) => (
                      <option key={w.email} value={w.email}>
                        {w.fullName} ({w.department})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Reassignment Reason (Mandatory Audit Log)</label>
                <textarea
                  rows={3}
                  required
                  value={reassignReason}
                  onChange={(e) => setReassignReason(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-lg bg-white text-slate-800"
                  placeholder="Record justification for transferring work order..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReassigningTask(null)}
                  className="px-3 py-1.5 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reassignSubmitting}
                  className="px-4 py-2 bg-civic-navy-900 text-white font-bold rounded-lg"
                >
                  {reassignSubmitting ? 'Transferring...' : 'Confirm Reassignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
