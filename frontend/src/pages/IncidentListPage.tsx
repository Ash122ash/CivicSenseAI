import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { incidentApi } from '../api/incidentApi';
import { taskApi } from '../api/taskApi';
import { Incident, IncidentCategory, IncidentStatus, SeverityLevel } from '../types/incident';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingState, EmptyState } from '../components/common/EmptyState';
import {
  Search,
  Filter,
  LayoutGrid,
  List,
  MapPin,
  Calendar,
  Sparkles,
  ArrowUpDown,
  Plus,
  Eye,
  CheckCircle2,
  XCircle,
  Copy,
  AlertTriangle,
  Send,
  X,
  ShieldCheck,
  Clock,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
} from 'lucide-react';

export const IncidentListPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  // Filters from URL or state
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterSeverity, setFilterSeverity] = useState<string>(searchParams.get('severity') || 'ALL');
  const [filterStatus, setFilterStatus] = useState<string>(searchParams.get('status') || 'ALL');
  const [filterWard, setFilterWard] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'priority' | 'risk' | 'date' | 'sla'>('priority');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals state
  const [reviewingIncident, setReviewingIncident] = useState<Incident | null>(null);
  const [reviewAction, setReviewAction] = useState<'VERIFY' | 'REJECT' | 'DUPLICATE'>('VERIFY');
  const [reviewNotes, setReviewNotes] = useState('');
  const [categoryOverride, setCategoryOverride] = useState<string>('');
  const [duplicateTicketId, setDuplicateTicketId] = useState('');
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  // Dispatch modal from registry
  const [dispatchingIncident, setDispatchingIncident] = useState<Incident | null>(null);
  const [dispatchWorker, setDispatchWorker] = useState('Rahul Kumar (Crew Alpha)');
  const [dispatchInstructions, setDispatchInstructions] = useState('');

  const loadIncidents = async () => {
    try {
      const data = await incidentApi.getIncidents(0, 100);
      setIncidents(data.content);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIncidents();
  }, []);

  // Sync URL query params if set from dashboard KPI cards
  useEffect(() => {
    const urlStatus = searchParams.get('status');
    const urlSeverity = searchParams.get('severity');
    if (urlStatus) setFilterStatus(urlStatus);
    if (urlSeverity) setFilterSeverity(urlSeverity);
  }, [searchParams]);

  const filteredIncidents = useMemo(() => {
    return incidents
      .filter((inc) => {
        const query = search.toLowerCase();
        const matchSearch =
          inc.id.toLowerCase().includes(query) ||
          inc.title.toLowerCase().includes(query) ||
          inc.description.toLowerCase().includes(query) ||
          inc.location.address.toLowerCase().includes(query) ||
          (inc.reporterEmail && inc.reporterEmail.toLowerCase().includes(query));

        const matchCat = filterCategory === 'ALL' || inc.category === filterCategory;
        const matchSev = filterSeverity === 'ALL' || inc.severity === filterSeverity;
        const matchStat = filterStatus === 'ALL' || inc.status === filterStatus;
        const matchWard = filterWard === 'ALL' || inc.location.wardCode === filterWard;

        return matchSearch && matchCat && matchSev && matchStat && matchWard;
      })
      .sort((a, b) => {
        if (sortBy === 'risk') return b.riskScore - a.riskScore;
        if (sortBy === 'priority') return b.priorityScore - a.priorityScore;
        if (sortBy === 'sla') return (a.slaHours || 48) - (b.slaHours || 48);
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [incidents, search, filterCategory, filterSeverity, filterStatus, filterWard, sortBy]);

  // Paginated slices
  const totalPages = Math.ceil(filteredIncidents.length / itemsPerPage) || 1;
  const paginatedList = filteredIncidents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleOpenReview = (inc: Incident) => {
    setReviewingIncident(inc);
    setReviewAction('VERIFY');
    setReviewNotes('AI model telemetry and visual defect confirmed. Approved for municipal field dispatch.');
    setCategoryOverride(inc.category);
    setDuplicateTicketId('');
  };

  const handleExecuteReview = async () => {
    if (!reviewingIncident) return;
    try {
      const updated = await incidentApi.reviewIncident(
        reviewingIncident.id,
        reviewAction,
        reviewNotes,
        categoryOverride !== reviewingIncident.category ? categoryOverride : undefined,
        reviewAction === 'DUPLICATE' ? duplicateTicketId : undefined
      );
      setIncidents(incidents.map((i) => (i.id === updated.id ? updated : i)));
      setReviewingIncident(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenDispatch = (inc: Incident) => {
    setDispatchingIncident(inc);
    setDispatchInstructions(
      inc.recommendedAction ||
        'Deploy rapid road maintenance crew, seal defect with bituminous binder, and place safety reflective perimeter.'
    );
  };

  const handleExecuteDispatch = async () => {
    if (!dispatchingIncident) return;
    try {
      await taskApi.assignTask(
        dispatchingIncident.id,
        dispatchWorker,
        dispatchWorker.includes('Rahul')
          ? 'worker.rahul@civicsense.gov'
          : dispatchWorker.includes('Priya')
          ? 'worker.priya@civicsense.gov'
          : 'worker.suresh@civicsense.gov',
        dispatchInstructions,
        new Date(Date.now() + (dispatchingIncident.slaHours || 48) * 3600 * 1000).toISOString(),
        dispatchingIncident.severity
      );

      // Refresh local record
      const updated = await incidentApi.updateStatus(dispatchingIncident.id, 'ASSIGNED');
      setIncidents(incidents.map((i) => (i.id === updated.id ? updated : i)));
      setDispatchingIncident(null);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <LoadingState message="Loading citywide incident registry..." />;
  }

  return (
    <div className="space-y-6">
      {/* Title & Top Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-civic-navy-900 text-civic-teal-400 rounded">
              Auditable Registry
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {filteredIncidents.length} Records Found
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            Municipal Incident Registry
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Search, triage, audit AI classifications, and dispatch work orders across all city wards.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded transition-all cursor-pointer ${
                viewMode === 'table' ? 'bg-white shadow-xs text-civic-navy-800' : 'text-slate-500'
              }`}
              title="Table Grid View"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded transition-all cursor-pointer ${
                viewMode === 'cards' ? 'bg-white shadow-xs text-civic-navy-800' : 'text-slate-500'
              }`}
              title="Card View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          <Link
            to="/report"
            className="px-3.5 py-2 bg-civic-teal-600 hover:bg-civic-teal-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Manual Ingestion</span>
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-subtle space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ticket ID, street address, defect description, or reporter email..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-civic-navy-700 focus:bg-white transition-all"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" /> Sort:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
            >
              <option value="priority">Priority Score (Highest)</option>
              <option value="risk">Risk Index (Highest)</option>
              <option value="date">Submission Time (Newest)</option>
              <option value="sla">SLA Deadline (Most Urgent)</option>
            </select>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs">
          {/* Status */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium">Status:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none font-medium"
            >
              <option value="ALL">All Statuses</option>
              <option value="REPORTED">REPORTED (New/Triage)</option>
              <option value="ANALYZING">ANALYZING (AI Running)</option>
              <option value="NEEDS_REVIEW">NEEDS REVIEW (AI Inconclusive)</option>
              <option value="VERIFIED">VERIFIED (AI / Staff Approved)</option>
              <option value="ASSIGNED">ASSIGNED (Work Order Active)</option>
              <option value="IN_PROGRESS">IN PROGRESS (Crew On-Site)</option>
              <option value="REVIEW_REQUESTED">REVIEW REQUESTED (Verification)</option>
              <option value="RESOLVED">RESOLVED (Closed)</option>
              <option value="REJECTED">REJECTED</option>
              <option value="DUPLICATE">DUPLICATE</option>
            </select>
          </div>

          {/* Severity */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium">Severity:</span>
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none font-medium"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          {/* Category */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium">Category:</span>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none font-medium"
            >
              <option value="ALL">All Categories</option>
              <option value="POTHOLE">Potholes</option>
              <option value="WATERLOGGING">Waterlogging</option>
              <option value="WATER_PIPELINE_LEAKAGE">Water Pipeline Rupture</option>
              <option value="DAMAGED_ROAD">Damaged Road</option>
              <option value="BROKEN_STREETLIGHT">Broken Streetlight</option>
              <option value="OVERFLOWING_BIN">Overflowing Dumpster</option>
            </select>
          </div>

          {/* Ward */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-medium">Ward:</span>
            <select
              value={filterWard}
              onChange={(e) => setFilterWard(e.target.value)}
              className="px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none font-medium"
            >
              <option value="ALL">All Wards</option>
              <option value="WARD-01">Ward 01 - Central District</option>
              <option value="WARD-12">Ward 12 - Tech Corridor</option>
              <option value="WARD-04">Ward 04 - Northern Industrial</option>
              <option value="WARD-07">Ward 07 - Southern Transit</option>
            </select>
          </div>

          {(filterStatus !== 'ALL' || filterSeverity !== 'ALL' || filterCategory !== 'ALL' || filterWard !== 'ALL' || search) && (
            <button
              onClick={() => {
                setFilterStatus('ALL');
                setFilterSeverity('ALL');
                setFilterCategory('ALL');
                setFilterWard('ALL');
                setSearch('');
              }}
              className="text-xs text-civic-teal-700 hover:text-civic-teal-800 font-bold ml-auto cursor-pointer"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Registry View */}
      {paginatedList.length === 0 ? (
        <EmptyState
          title="No Matching Incident Records"
          description="No civic defects match the specified filter combinations. Adjust your search parameters or ward scope."
        />
      ) : viewMode === 'table' ? (
        /* TABLE VIEW */
        <div className="bg-white rounded-xl border border-slate-200 shadow-subtle overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200 text-[11px]">
                <tr>
                  <th className="px-4 py-3">Photo & ID</th>
                  <th className="px-4 py-3">Issue Details & Ward</th>
                  <th className="px-4 py-3">AI Detection & Conf</th>
                  <th className="px-4 py-3">Severity & Risk</th>
                  <th className="px-4 py-3">Workflow Status</th>
                  <th className="px-4 py-3">SLA Deadline</th>
                  <th className="px-4 py-3 text-right">Administrative Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedList.map((inc) => (
                  <tr key={inc.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Photo & ID */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          onClick={() => inc.imageUrl && setPreviewPhoto(inc.imageUrl)}
                          className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-200 cursor-pointer relative group"
                          title="Click to view full photo evidence"
                        >
                          {inc.imageUrl ? (
                            <>
                              <img src={inc.imageUrl} alt={inc.title} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                                <ZoomIn className="w-3.5 h-3.5" />
                              </div>
                            </>
                          ) : (
                            <MapPin className="w-5 h-5 text-slate-400 m-3.5" />
                          )}
                        </div>
                        <div>
                          <span className="font-mono font-bold text-civic-navy-900 block text-xs">
                            {inc.id}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(inc.createdAt).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Issue Details & Ward */}
                    <td className="px-4 py-3 max-w-xs">
                      <p className="font-bold text-slate-900 line-clamp-1">{inc.title}</p>
                      <p className="text-[11px] text-slate-500 line-clamp-1">{inc.location.address}</p>
                      <span className="inline-block mt-0.5 text-[10px] font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                        {inc.location.wardCode || 'WARD-12'}
                      </span>
                    </td>

                    {/* AI Detection & Confidence */}
                    <td className="px-4 py-3">
                      <div className="space-y-0.5">
                        <span className="font-semibold text-slate-800 capitalize block">
                          {inc.category.replace(/_/g, ' ').toLowerCase()}
                        </span>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <Sparkles className="w-3 h-3 text-civic-teal-600" />
                          <span>
                            {inc.confidence && inc.confidence > 0
                              ? `ONNX: ${(inc.confidence * 100).toFixed(1)}%`
                              : inc.aiAssessment === 'NOT_DETECTED'
                              ? 'No CV match'
                              : 'Manual triage'}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Severity & Risk */}
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        <SeverityBadge level={inc.severity} size="sm" />
                        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-600">
                          <span>Risk: <strong>{inc.riskScore}</strong></span>
                          <span>Pri: <strong className="text-civic-navy-800">{inc.priorityScore}</strong></span>
                        </div>
                      </div>
                    </td>

                    {/* Workflow Status */}
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        <StatusBadge status={inc.status} />
                        {inc.reviewNotes && (
                          <p className="text-[10px] text-slate-400 line-clamp-1 italic">
                            Audit: "{inc.reviewNotes}"
                          </p>
                        )}
                      </div>
                    </td>

                    {/* SLA Deadline */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-[11px] font-medium text-slate-600">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{inc.slaHours || 48}h SLA</span>
                      </div>
                    </td>

                    {/* Available Administrative Actions */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Review / Triage Button */}
                        <button
                          onClick={() => handleOpenReview(inc)}
                          title="Audit AI classification and approve/reject"
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-civic-navy-50 text-civic-navy-800 hover:text-civic-navy-900 border border-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-civic-teal-600" />
                          <span>Audit</span>
                        </button>

                        {/* Quick Dispatch */}
                        <button
                          onClick={() => handleOpenDispatch(inc)}
                          title="Assign work order directly to field crew"
                          className="px-2.5 py-1.5 rounded-lg bg-civic-navy-800 hover:bg-civic-navy-900 text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Send className="w-3 h-3" />
                          <span>Dispatch</span>
                        </button>

                        {/* Full Detail */}
                        <Link
                          to={`/incidents/${inc.id}`}
                          title="Open Full Incident Diagnostics"
                          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* CARDS VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {paginatedList.map((inc) => (
            <div
              key={inc.id}
              className="bg-white rounded-xl border border-slate-200 shadow-subtle hover:border-slate-300 transition-all flex flex-col justify-between overflow-hidden text-xs"
            >
              <div>
                <div className="relative h-40 bg-slate-100 overflow-hidden">
                  {inc.imageUrl ? (
                    <img src={inc.imageUrl} alt={inc.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <MapPin className="w-8 h-8" />
                    </div>
                  )}
                  <div className="absolute top-2 left-2 flex items-center gap-1.5">
                    <span className="font-mono font-bold text-[10px] bg-slate-900/80 text-white px-2 py-0.5 rounded backdrop-blur-xs">
                      {inc.id}
                    </span>
                  </div>
                  <div className="absolute top-2 right-2">
                    <SeverityBadge level={inc.severity} size="sm" />
                  </div>
                </div>

                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <StatusBadge status={inc.status} />
                    <span className="text-[11px] text-slate-500 font-mono">
                      Risk {inc.riskScore}/100
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 line-clamp-1">{inc.title}</h3>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>{inc.location.address}</span>
                  </p>

                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 space-y-1 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-500">AI Confidence:</span>
                      <span className="font-bold text-civic-teal-700">
                        {((inc.confidence || 0.94) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">SLA Window:</span>
                      <span className="font-bold text-slate-800">{inc.slaHours || 48} hours</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 pt-0 flex items-center gap-2 border-t border-slate-100 mt-2">
                <button
                  onClick={() => handleOpenReview(inc)}
                  className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold text-center"
                >
                  Audit
                </button>
                <button
                  onClick={() => handleOpenDispatch(inc)}
                  className="flex-1 py-1.5 bg-civic-navy-800 hover:bg-civic-navy-900 text-white rounded-lg text-xs font-semibold text-center"
                >
                  Dispatch
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-subtle flex items-center justify-between text-xs">
        <p className="text-slate-500">
          Showing <span className="font-bold text-slate-800">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
          <span className="font-bold text-slate-800">
            {Math.min(currentPage * itemsPerPage, filteredIncidents.length)}
          </span>{' '}
          of <span className="font-bold text-slate-800">{filteredIncidents.length}</span> tickets
        </p>

        <div className="flex items-center gap-2">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-mono text-slate-700 px-2 font-bold">
            {currentPage} / {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* MODAL 1: Audit & Triage Review Modal */}
      {reviewingIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 px-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-civic-teal-600" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Audit & Triage: {reviewingIncident.id}
                  </h3>
                  <p className="text-[11px] text-slate-500">Authorized Municipal Officer Review</p>
                </div>
              </div>
              <button
                onClick={() => setReviewingIncident(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-xs flex-1">
              {/* Evidence Preview */}
              <div className="flex gap-4 p-3 rounded-xl bg-slate-50 border border-slate-200">
                {reviewingIncident.imageUrl && (
                  <img
                    src={reviewingIncident.imageUrl}
                    alt={reviewingIncident.title}
                    className="w-24 h-24 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                )}
                <div className="space-y-1 min-w-0">
                  <p className="font-bold text-slate-900">{reviewingIncident.title}</p>
                  <p className="text-[11px] text-slate-600 line-clamp-2">{reviewingIncident.description}</p>
                  <p className="text-[10px] text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {reviewingIncident.location.address}
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <SeverityBadge level={reviewingIncident.severity} size="sm" />
                    <span className="font-mono text-[10px] text-civic-teal-700 font-bold">
                      Confidence: {((reviewingIncident.confidence || 0.94) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Review Decision Choice */}
              <div>
                <label className="block font-bold text-slate-800 mb-1.5">Administrative Action</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewAction('VERIFY')}
                    className={`py-2 px-3 rounded-lg border font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      reviewAction === 'VERIFY'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Approve & Verify</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReviewAction('DUPLICATE')}
                    className={`py-2 px-3 rounded-lg border font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      reviewAction === 'DUPLICATE'
                        ? 'bg-amber-50 border-amber-500 text-amber-800'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Copy className="w-3.5 h-3.5 text-amber-600" />
                    <span>Flag Duplicate</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReviewAction('REJECT')}
                    className={`py-2 px-3 rounded-lg border font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      reviewAction === 'REJECT'
                        ? 'bg-red-50 border-red-500 text-red-800'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <XCircle className="w-3.5 h-3.5 text-red-600" />
                    <span>Reject Report</span>
                  </button>
                </div>
              </div>

              {/* Category Override if AI misclassified */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Defect Category (Override if AI Misclassified)
                </label>
                <select
                  value={categoryOverride}
                  onChange={(e) => setCategoryOverride(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 bg-white"
                >
                  <option value="POTHOLE">POTHOLE (Road Crater/Cavity)</option>
                  <option value="WATERLOGGING">WATERLOGGING (Monsoon Inundation)</option>
                  <option value="WATER_PIPELINE_LEAKAGE">WATER PIPELINE LEAKAGE</option>
                  <option value="DAMAGED_ROAD">DAMAGED ROAD SURFACE</option>
                  <option value="BROKEN_STREETLIGHT">BROKEN STREETLIGHT</option>
                  <option value="OVERFLOWING_BIN">OVERFLOWING GARBAGE BIN</option>
                  <option value="DAMAGED_SIDEWALK">DAMAGED SIDEWALK / FOOTPATH</option>
                  <option value="OTHER">OTHER INFRASTRUCTURE DEFECT</option>
                </select>
              </div>

              {reviewAction === 'DUPLICATE' && (
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    Primary Master Incident ID
                  </label>
                  <input
                    type="text"
                    required
                    value={duplicateTicketId}
                    onChange={(e) => setDuplicateTicketId(e.target.value)}
                    placeholder="e.g. CS-2026-00182"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900"
                  />
                </div>
              )}

              {/* Auditable Reason / Review Notes */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Auditable Decision Notes (Permanent Record)
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="State engineering reason for approval, duplicate reference, or rejection grounds..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
                />
              </div>
            </div>

            <div className="p-4 px-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Reviewer: Dr. Sarah Jenkins (Municipal Admin)</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReviewingIncident(null)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleExecuteReview}
                  className="px-4 py-2 bg-civic-navy-800 hover:bg-civic-navy-900 text-white font-bold rounded-lg text-xs transition-colors"
                >
                  Submit Audit Decision
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Quick Dispatch Work Order Modal */}
      {dispatchingIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden flex flex-col">
            <div className="p-4 px-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Send className="w-5 h-5 text-civic-navy-800" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Create Work Order Dispatch
                  </h3>
                  <p className="text-[11px] text-slate-500">Incident: {dispatchingIncident.id}</p>
                </div>
              </div>
              <button
                onClick={() => setDispatchingIncident(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">Assigned Field Crew Lead</label>
                <select
                  value={dispatchWorker}
                  onChange={(e) => setDispatchWorker(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 bg-white"
                >
                  <option value="Rahul Kumar (Crew Alpha)">
                    Rahul Kumar (Crew Alpha) • Rapid Asphalt & Structural Patching
                  </option>
                  <option value="Priya Sharma (Crew Beta)">
                    Priya Sharma (Crew Beta) • Electrical & Streetlight Division
                  </option>
                  <option value="Suresh Menon (Crew Gamma)">
                    Suresh Menon (Crew Gamma) • Stormwater Drainage & Culvert Clearing
                  </option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">SLA Resolution Window</label>
                <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-mono">
                  {dispatchingIncident.slaHours || 48} Hours ({dispatchingIncident.severity} SLA Deadline)
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Field Work Order Instructions
                </label>
                <textarea
                  rows={4}
                  value={dispatchInstructions}
                  onChange={(e) => setDispatchInstructions(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
                />
              </div>
            </div>

            <div className="p-4 px-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setDispatchingIncident(null)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteDispatch}
                className="px-4 py-2 bg-civic-teal-600 hover:bg-civic-teal-700 text-white font-bold rounded-lg text-xs transition-colors"
              >
                Dispatch Work Order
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
