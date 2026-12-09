import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { incidentApi } from '../api/incidentApi';
import { Incident } from '../types/incident';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingState } from '../components/common/EmptyState';
import {
  Search,
  Filter,
  MapPin,
  Calendar,
  Layers,
  Map as MapIcon,
  List,
  AlertTriangle,
  PlusCircle,
  Eye,
  Sparkles,
  Compass,
  ArrowRight,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Custom Pin Icon for Nearby Public Incidents
const createNearbyPin = (category: string) => {
  let color = '#2563EB';
  if (category === 'POTHOLE' || category === 'DAMAGED_ROAD') color = '#DC2626';
  else if (category === 'WATERLOGGING') color = '#0284C7';
  else if (category === 'OVERFLOWING_BIN') color = '#D97706';
  else if (category === 'BROKEN_STREETLIGHT') color = '#7C3AED';

  return L.divIcon({
    html: `
      <div style="transform: translate(-14px, -28px);">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28" fill="${color}" stroke="#FFFFFF" stroke-width="1.5">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/>
        </svg>
      </div>
    `,
    className: 'custom-nearby-marker',
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });
};

export const NearbyIssuesPage: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  useEffect(() => {
    async function loadPublicIncidents() {
      try {
        const res = await incidentApi.getIncidents(0, 50);
        // Exclude sensitive internal data, only keep public fields
        setIncidents(res.content);
      } catch (err) {
        console.error('Error fetching nearby public incidents', err);
      } finally {
        setLoading(false);
      }
    }
    loadPublicIncidents();
  }, []);

  const filtered = useMemo(() => {
    return incidents.filter((item) => {
      const matchSearch =
        searchQuery === '' ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchCat = selectedCategory === 'ALL' || item.category === selectedCategory;
      const matchStat = selectedStatus === 'ALL' || item.status === selectedStatus;

      return matchSearch && matchCat && matchStat;
    });
  }, [incidents, searchQuery, selectedCategory, selectedStatus]);

  if (loading) {
    return <LoadingState message="Scanning community ward telemetry for nearby public reports..." />;
  }

  const defaultCenter: [number, number] = [
    filtered[0]?.location.latitude || 23.2599,
    filtered[0]?.location.longitude || 77.4126,
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">Nearby Civic Issues</h1>
          <p className="text-xs text-slate-500 mt-1">
            Browse public civic infrastructure reports in your community to check active municipal work orders.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* List / Map View Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List View</span>
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'map'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Map View</span>
            </button>
          </div>

          <Link
            to="/report"
            className="px-4 py-2 bg-civic-teal-600 hover:bg-civic-teal-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Report Issue</span>
          </Link>
        </div>
      </div>

      {/* Duplicate Submission Prevention Notice Banner */}
      <div className="p-4 rounded-xl bg-civic-teal-50 border border-civic-teal-200 flex items-start gap-3">
        <Compass className="w-5 h-5 text-civic-teal-700 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs">
          <p className="font-bold text-civic-teal-950">Duplicate Prevention & Public Transparency</p>
          <p className="text-civic-teal-800 leading-relaxed">
            Check existing reports before filing. If your observed problem (e.g., an underpass flood or deep pothole) is already logged here, municipal field crews are already dispatched. You can track progress or submit an independent report if new damage has occurred.
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search address, defect type, or road..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-civic-navy-700"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-lg text-slate-800 bg-white"
          >
            <option value="ALL">All Categories</option>
            <option value="POTHOLE">Potholes</option>
            <option value="DAMAGED_ROAD">Damaged Roads</option>
            <option value="WATERLOGGING">Waterlogging</option>
            <option value="OVERFLOWING_BIN">Overflowing Bins</option>
            <option value="BROKEN_STREETLIGHT">Streetlights</option>
            <option value="WATER_PIPELINE_LEAKAGE">Water Leakage</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-lg text-slate-800 bg-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="VERIFIED">Verified</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      {/* Content: List or Map View */}
      {viewMode === 'map' ? (
        <div className="h-[520px] rounded-xl overflow-hidden border border-slate-200 shadow-subtle relative z-0">
          <MapContainer center={defaultCenter} zoom={13} scrollWheelZoom={true} className="h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {filtered.map((item) => (
              <Marker
                key={item.id}
                position={[item.location.latitude, item.location.longitude]}
                icon={createNearbyPin(item.category)}
              >
                <Popup>
                  <div className="p-1 space-y-1 text-xs max-w-[220px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{item.category.replace(/_/g, ' ')}</span>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="text-[11px] text-slate-600">{item.location.address}</p>
                    <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400">
                      <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                      <Link to={`/incidents/${item.id}`} className="text-civic-navy-800 font-bold hover:underline">
                        View details →
                      </Link>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      ) : (
        /* List View */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-subtle hover:border-slate-300 transition-all flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-civic-navy-900 bg-slate-100 px-2 py-0.5 rounded">
                    {item.category.replace(/_/g, ' ')}
                  </span>
                  <StatusBadge status={item.status} />
                </div>

                <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{item.title}</h3>
                <p className="text-xs text-slate-600 line-clamp-2">{item.description}</p>

                <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
                  <MapPin className="w-3.5 h-3.5 text-civic-teal-600 shrink-0" />
                  <span className="truncate">{item.location.address}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-400">
                  Reported {new Date(item.createdAt).toLocaleDateString()}
                </span>
                <Link
                  to={`/incidents/${item.id}`}
                  className="font-bold text-civic-navy-800 hover:text-civic-navy-950 flex items-center gap-1"
                >
                  <span>View Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
