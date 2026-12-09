import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { incidentApi } from '../api/incidentApi';
import { Incident, IncidentCategory, IncidentStatus } from '../types/incident';
import { useAuth } from '../context/AuthContext';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingState } from '../components/common/EmptyState';
import {
  Search,
  Filter,
  FileText,
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  PlusCircle,
  Eye,
  Sparkles,
  Layers,
  ChevronRight,
  ShieldCheck,
  RefreshCw,
  Image as ImageIcon,
} from 'lucide-react';

export const MyReportsPage: React.FC = () => {
  const { user } = useAuth();
  const citizenEmail = user?.email || 'citizen@example.com';

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(0);
  const pageSize = 10;

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await incidentApi.getMyIncidents(citizenEmail, 0, 50);
      setIncidents(res.content);
    } catch (err) {
      console.error('Failed to fetch citizen reports', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [citizenEmail]);

  // Filtered reports
  const filteredReports = useMemo(() => {
    return incidents.filter((item) => {
      const matchesSearch =
        searchQuery === '' ||
        item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.address.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === 'ALL' || item.category === selectedCategory;

      const matchesStatus =
        selectedStatus === 'ALL' || item.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [incidents, searchQuery, selectedCategory, selectedStatus]);

  // Paginated slice
  const paginatedReports = useMemo(() => {
    const start = currentPage * pageSize;
    return filteredReports.slice(start, start + pageSize);
  }, [filteredReports, currentPage]);

  const totalPages = Math.ceil(filteredReports.length / pageSize) || 1;

  if (loading && incidents.length === 0) {
    return <LoadingState message="Retrieving your submitted civic reports..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            My Incident Reports
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Tracking your reported civic hazards, AI diagnostic results, and municipal work crew repair timelines.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchReports}
            className="p-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-slate-900 transition-colors shadow-2xs"
            title="Refresh reports"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link
            to="/report"
            className="px-4 py-2 bg-civic-teal-600 hover:bg-civic-teal-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Report New Issue</span>
          </Link>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(0);
              }}
              placeholder="Search by ticket ID (e.g. CS-2026-00182), road name, or description..."
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700 bg-white"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(0);
              }}
              className="px-3 py-2 text-xs border border-slate-200 rounded-lg text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
            >
              <option value="ALL">All Categories</option>
              <option value="POTHOLE">Road Potholes</option>
              <option value="DAMAGED_ROAD">Broken Roads & Footpaths</option>
              <option value="WATERLOGGING">Waterlogging</option>
              <option value="OVERFLOWING_BIN">Overflowing Bins</option>
              <option value="BROKEN_STREETLIGHT">Damaged Streetlights</option>
              <option value="WATER_PIPELINE_LEAKAGE">Pipeline Leakage</option>
              <option value="OTHER">Other Issues</option>
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(0);
              }}
              className="px-3 py-2 text-xs border border-slate-200 rounded-lg text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
            >
              <option value="ALL">All Statuses</option>
              <option value="REPORTED">Reported</option>
              <option value="ANALYZING">Analyzing</option>
              <option value="VERIFIED">Verified</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
          <span>
            Showing <strong>{filteredReports.length}</strong> reports for citizen account <strong>{citizenEmail}</strong>
          </span>
          {(searchQuery || selectedCategory !== 'ALL' || selectedStatus !== 'ALL') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('ALL');
                setSelectedStatus('ALL');
                setCurrentPage(0);
              }}
              className="text-civic-teal-700 hover:underline font-semibold"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Reports List */}
      {filteredReports.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3 shadow-subtle">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">No matching reports found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search query or filters, or capture a new civic infrastructure issue.
          </p>
          <div className="pt-2">
            <Link
              to="/report"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-civic-navy-800 text-white rounded-lg text-xs font-bold shadow-sm"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Report an Issue</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {paginatedReports.map((incident) => {
            // Milestone progression calculation
            const statusOrder: IncidentStatus[] = [
              'REPORTED',
              'VERIFIED',
              'ASSIGNED',
              'IN_PROGRESS',
              'RESOLVED',
            ];
            const currentIndex = statusOrder.indexOf(incident.status as IncidentStatus);

            return (
              <div
                key={incident.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-subtle hover:border-slate-300 transition-all space-y-4"
              >
                {/* Top Row: Meta info */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-civic-navy-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {incident.id}
                    </span>
                    <StatusBadge status={incident.status} />
                    <SeverityBadge level={incident.severity} size="sm" />
                    <span className="text-[11px] font-semibold text-slate-600 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                      {incident.category.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>Submitted: {new Date(incident.createdAt).toLocaleDateString()}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <RefreshCw className="w-3 h-3 text-slate-400" />
                      <span>Updated: {new Date(incident.updatedAt || incident.createdAt).toLocaleDateString()}</span>
                    </span>
                  </div>
                </div>

                {/* Middle Content */}
                <div className="flex flex-col md:flex-row gap-4 items-start">
                  {/* Photo Thumbnail */}
                  {incident.imageUrl && (
                    <div className="w-full md:w-44 h-32 rounded-lg overflow-hidden bg-slate-950 shrink-0 border border-slate-200 relative group">
                      <img
                        src={incident.imageUrl}
                        alt={incident.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-[11px] text-white font-semibold flex items-center gap-1">
                          <ImageIcon className="w-3 h-3" />
                          <span>View Evidence</span>
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex-1 space-y-2">
                    <h3 className="text-sm font-bold text-slate-900">{incident.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{incident.description}</p>

                    <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
                      <MapPin className="w-3.5 h-3.5 text-civic-teal-600 shrink-0" />
                      <span className="font-medium text-slate-700 truncate">
                        {incident.location.address}
                      </span>
                      {incident.location.landmark && (
                        <span className="text-slate-400 truncate">
                          ({incident.location.landmark})
                        </span>
                      )}
                    </div>

                    {/* AI Classification Info Banner */}
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2 mt-2">
                      <span className="text-slate-600 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-civic-teal-600" />
                        <span>
                          AI Vision Confidence: <strong>{((incident.confidence || 0.94) * 100).toFixed(1)}%</strong>
                        </span>
                      </span>
                      <span className="text-slate-600 font-mono text-[11px]">
                        Target Dispatch SLA: <strong>{incident.slaHours || 24} Hours</strong>
                      </span>
                    </div>

                    {/* Municipal Response or Resolution Notes */}
                    {incident.recommendedAction && (
                      <div className="p-2.5 rounded-lg bg-civic-navy-50/60 border border-civic-navy-100 text-xs text-civic-navy-950">
                        <span className="font-bold block text-[10px] uppercase text-civic-navy-700">
                          Municipal Action Note:
                        </span>
                        <p className="mt-0.5 text-slate-700">{incident.recommendedAction}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Status Progression Timeline Tracker */}
                <div className="pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Live Lifecycle Timeline
                    </span>
                    <Link
                      to={`/incidents/${incident.id}`}
                      className="text-xs font-bold text-civic-navy-800 hover:text-civic-navy-950 flex items-center gap-1"
                    >
                      <span>Deep Incident Telemetry</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-5 gap-1.5 text-center text-[10px]">
                    {[
                      { step: 'REPORTED', label: '1. Logged' },
                      { step: 'VERIFIED', label: '2. AI Verified' },
                      { step: 'ASSIGNED', label: '3. Assigned' },
                      { step: 'IN_PROGRESS', label: '4. In Progress' },
                      { step: 'RESOLVED', label: '5. Resolved' },
                    ].map((st, idx) => {
                      const isComplete = currentIndex >= idx;
                      const isCurrent = currentIndex === idx;

                      return (
                        <div
                          key={idx}
                          className={`py-1.5 px-1 rounded-md border font-semibold transition-all ${
                            isCurrent
                              ? 'bg-civic-navy-800 text-white border-civic-navy-900 shadow-2xs'
                              : isComplete
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-slate-50 text-slate-400 border-slate-200'
                          }`}
                        >
                          {st.label}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between bg-white px-4 py-3 border border-slate-200 rounded-xl">
              <button
                disabled={currentPage === 0}
                onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-xs text-slate-500">
                Page {currentPage + 1} of {totalPages}
              </span>
              <button
                disabled={currentPage >= totalPages - 1}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
