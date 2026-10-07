import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { incidentApi } from '../api/incidentApi';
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
} from 'lucide-react';

export const IncidentListPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  // Filters
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'risk' | 'priority' | 'date'>('priority');

  useEffect(() => {
    async function loadIncidents() {
      try {
        const data = await incidentApi.getIncidents(0, 50);
        setIncidents(data.content);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadIncidents();
  }, []);

  const filteredIncidents = incidents
    .filter((inc) => {
      if (searchParams.get('view') === 'mine') {
        // filter by reporter
        return true;
      }
      return true;
    })
    .filter((inc) => {
      const matchSearch =
        inc.id.toLowerCase().includes(search.toLowerCase()) ||
        inc.title.toLowerCase().includes(search.toLowerCase()) ||
        inc.location.address.toLowerCase().includes(search.toLowerCase());
      const matchCat = filterCategory === 'ALL' || inc.category === filterCategory;
      const matchSev = filterSeverity === 'ALL' || inc.severity === filterSeverity;
      const matchStat = filterStatus === 'ALL' || inc.status === filterStatus;
      return matchSearch && matchCat && matchSev && matchStat;
    })
    .sort((a, b) => {
      if (sortBy === 'risk') return b.riskScore - a.riskScore;
      if (sortBy === 'priority') return b.priorityScore - a.priorityScore;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  if (loading) {
    return <LoadingState message="Loading incident registry..." />;
  }

  return (
    <div className="space-y-6">
      {/* Title & Top Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            Civic Incident Registry
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Browse, filter, and track verified infrastructure complaints across all municipal wards.
          </p>
        </div>

        <Link
          to="/report"
          className="px-4 py-2 bg-civic-teal-600 hover:bg-civic-teal-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 self-start sm:self-auto transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Report New Incident</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-subtle space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by ID, keyword, road or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700 bg-slate-50 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg border text-xs transition-colors ${
                viewMode === 'table'
                  ? 'bg-civic-navy-800 text-white border-civic-navy-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
              title="Table view"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`p-2 rounded-lg border text-xs transition-colors ${
                viewMode === 'cards'
                  ? 'bg-civic-navy-800 text-white border-civic-navy-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
              title="Cards view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filters Selectors */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-1.5 text-slate-500 font-semibold">
            <Filter className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            <option value="POTHOLE">Potholes</option>
            <option value="WATERLOGGING">Waterlogging</option>
            <option value="OVERFLOWING_BIN">Overflowing Bins</option>
            <option value="BROKEN_STREETLIGHT">Broken Streetlights</option>
            <option value="ROAD_CRACK">Road Cracks</option>
          </select>

          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-none"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="REPORTED">Reported</option>
            <option value="VERIFIED">Verified</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>

          <div className="ml-auto flex items-center gap-1.5">
            <span className="text-slate-400">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-none"
            >
              <option value="priority">Priority Score (Highest)</option>
              <option value="risk">Risk Score (Highest)</option>
              <option value="date">Most Recent</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content Rendering: Empty or Incidents */}
      {filteredIncidents.length === 0 ? (
        <EmptyState
          title="No incidents matched your criteria"
          description="Try broadening your filter criteria or search query to view matching city tickets."
          actionText="Reset Filters"
          onAction={() => {
            setSearch('');
            setFilterCategory('ALL');
            setFilterSeverity('ALL');
            setFilterStatus('ALL');
          }}
        />
      ) : viewMode === 'table' ? (
        /* TABLE VIEW (Section 23) */
        <div className="bg-white rounded-xl border border-slate-200 shadow-subtle overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Issue Title</th>
                  <th className="px-5 py-3">Location / Ward</th>
                  <th className="px-5 py-3">Severity</th>
                  <th className="px-5 py-3">Risk</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Reported</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredIncidents.map((inc) => (
                  <tr key={inc.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5 font-mono font-bold text-civic-navy-800">
                      {inc.id}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900 line-clamp-1">{inc.title}</p>
                      <p className="text-[11px] text-slate-500 capitalize">{inc.category.toLowerCase().replace('_', ' ')}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      <p className="line-clamp-1">{inc.location.address}</p>
                      <span className="text-[10px] text-slate-400 font-mono">{inc.location.wardCode || 'WARD-12'}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <SeverityBadge level={inc.severity} size="sm" />
                    </td>
                    <td className="px-5 py-3.5 font-mono font-bold text-slate-800">
                      {inc.riskScore}
                    </td>
                    <td className="px-5 py-3.5 font-mono font-bold text-civic-navy-700">
                      {inc.priorityScore}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={inc.status} />
                    </td>
                    <td className="px-5 py-3.5 text-slate-400 text-[11px]">
                      {new Date(inc.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/incidents/${inc.id}`}
                        className="text-xs font-semibold text-civic-teal-700 hover:text-civic-teal-900 hover:underline"
                      >
                        Inspect →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* CARDS VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredIncidents.map((inc) => (
            <div
              key={inc.id}
              className="bg-white rounded-xl border border-slate-200 shadow-subtle overflow-hidden hover:shadow-elevated transition-shadow flex flex-col"
            >
              <div className="aspect-video w-full bg-slate-100 relative">
                <img
                  src={inc.imageUrl}
                  alt={inc.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2.5 left-2.5">
                  <span className="px-2 py-1 rounded bg-black/70 text-white font-mono text-[10px] font-bold">
                    {inc.id}
                  </span>
                </div>
                <div className="absolute top-2.5 right-2.5">
                  <SeverityBadge level={inc.severity} size="sm" />
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-[11px] font-semibold text-civic-teal-700 uppercase">
                      {inc.category.replace('_', ' ')}
                    </span>
                    <StatusBadge status={inc.status} />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{inc.title}</h4>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">{inc.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Priority / Risk</span>
                    <span className="font-mono font-bold text-civic-navy-800">
                      P:{inc.priorityScore} • R:{inc.riskScore}
                    </span>
                  </div>

                  <Link
                    to={`/incidents/${inc.id}`}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
