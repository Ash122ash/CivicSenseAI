import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { incidentApi } from '../api/incidentApi';
import { Incident } from '../types/incident';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingState } from '../components/common/EmptyState';
import {
  MapPin,
  Layers,
  Filter,
  Eye,
  Navigation,
  List,
  Map as MapIcon,
  RefreshCw,
  Sparkles,
  Info,
  ArrowRight,
  Crosshair,
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Custom Pin Icon for Civic Map
const createCivicPin = (category: string) => {
  let color = '#2563EB';
  if (category === 'POTHOLE' || category === 'DAMAGED_ROAD') color = '#DC2626';
  else if (category === 'WATERLOGGING') color = '#0284C7';
  else if (category === 'OVERFLOWING_BIN') color = '#D97706';
  else if (category === 'BROKEN_STREETLIGHT') color = '#7C3AED';
  else if (category === 'WATER_PIPELINE_LEAKAGE') color = '#0891B2';

  return L.divIcon({
    html: `
      <div style="transform: translate(-14px, -28px);">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28" fill="${color}" stroke="#FFFFFF" stroke-width="1.5">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/>
        </svg>
      </div>
    `,
    className: 'custom-civic-marker',
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });
};

const createUserLocationPin = () => {
  return L.divIcon({
    html: `
      <div style="transform: translate(-10px, -10px);">
        <div style="width: 20px; height: 20px; border-radius: 50%; background: #0EA5E9; border: 3px solid #FFFFFF; box-shadow: 0 0 10px rgba(14,165,233,0.8);"></div>
      </div>
    `,
    className: 'custom-user-marker',
    iconSize: [20, 20],
  });
};

function MapViewSetter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export const CivicMapPage: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [showListAlternative, setShowListAlternative] = useState<boolean>(false);

  // User Device GPS Pin (with explicit permission)
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await incidentApi.getIncidents(0, 60);
        setIncidents(res.content);
      } catch (err) {
        console.error('Failed to load civic map incidents', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleRequestUserLocation = () => {
    if (!navigator.geolocation) {
      setLocationMessage('Geolocation is not supported by your browser.');
      return;
    }
    setIsLocating(true);
    setLocationMessage('Acquiring your location...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserLocation(coords);
        setIsLocating(false);
        setLocationMessage('Your location is marked on the map.');
        setTimeout(() => setLocationMessage(null), 3500);
      },
      () => {
        setIsLocating(false);
        setLocationMessage('Location permission was denied or unavailable.');
        setTimeout(() => setLocationMessage(null), 4000);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const filtered = useMemo(() => {
    return incidents.filter((i) => {
      const matchCat = categoryFilter === 'ALL' || i.category === categoryFilter;
      const matchStat = statusFilter === 'ALL' || i.status === statusFilter;
      return matchCat && matchStat;
    });
  }, [incidents, categoryFilter, statusFilter]);

  if (loading) {
    return <LoadingState message="Rendering interactive civic infrastructure map..." />;
  }

  const defaultCenter: [number, number] = userLocation || [
    filtered[0]?.location.latitude || 23.2599,
    filtered[0]?.location.longitude || 77.4126,
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">Civic Infrastructure Map</h1>
          <p className="text-xs text-slate-500 mt-1">
            Geographic overview of verified road hazards, monsoon waterlogging zones, and municipal repairs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRequestUserLocation}
            disabled={isLocating}
            className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors"
          >
            <Crosshair className={`w-3.5 h-3.5 text-civic-teal-600 ${isLocating ? 'animate-spin' : ''}`} />
            <span>Find My Location</span>
          </button>

          <button
            onClick={() => setShowListAlternative(!showListAlternative)}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
          >
            {showListAlternative ? <MapIcon className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
            <span>{showListAlternative ? 'Back to Map' : 'Accessible List'}</span>
          </button>
        </div>
      </div>

      {locationMessage && (
        <div className="p-2.5 bg-sky-50 border border-sky-200 rounded-lg text-sky-800 text-xs flex items-center gap-2">
          <Navigation className="w-4 h-4 text-sky-600 shrink-0" />
          <span>{locationMessage}</span>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-subtle flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap text-xs">
          <span className="font-bold text-slate-700 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Category:</span>
          </span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-slate-800 bg-white"
          >
            <option value="ALL">All Defect Types</option>
            <option value="POTHOLE">Potholes</option>
            <option value="DAMAGED_ROAD">Broken Roads</option>
            <option value="WATERLOGGING">Waterlogging</option>
            <option value="OVERFLOWING_BIN">Garbage Bins</option>
            <option value="BROKEN_STREETLIGHT">Streetlights</option>
            <option value="WATER_PIPELINE_LEAKAGE">Water Leakage</option>
          </select>

          <span className="font-bold text-slate-700 ml-2">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-slate-800 bg-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="VERIFIED">Verified</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>

        <div className="text-[11px] text-slate-500 font-medium">
          Plotting <strong>{filtered.length}</strong> public community incidents
        </div>
      </div>

      {/* Map or Accessible List */}
      {!showListAlternative ? (
        <div className="h-[580px] rounded-xl overflow-hidden border border-slate-200 shadow-subtle relative z-0">
          <MapContainer center={defaultCenter} zoom={13} scrollWheelZoom={true} className="h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapViewSetter center={defaultCenter} />

            {/* User GPS Pin if permitted */}
            {userLocation && (
              <Marker position={userLocation} icon={createUserLocationPin()}>
                <Popup>
                  <div className="text-xs font-bold text-sky-800 p-1">Your Current Location</div>
                </Popup>
              </Marker>
            )}

            {/* Public Incidents */}
            {filtered.map((item) => (
              <Marker
                key={item.id}
                position={[item.location.latitude, item.location.longitude]}
                icon={createCivicPin(item.category)}
              >
                <Popup>
                  <div className="p-1 space-y-1.5 text-xs max-w-[240px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{item.category.replace(/_/g, ' ')}</span>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="text-[11px] text-slate-600 font-medium">{item.location.address}</p>
                    <p className="text-[11px] text-slate-500 line-clamp-2">{item.description}</p>
                    <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-[10px]">
                      <span className="text-slate-400">{new Date(item.createdAt).toLocaleDateString()}</span>
                      <Link to={`/incidents/${item.id}`} className="font-bold text-civic-navy-800 hover:underline">
                        Details →
                      </Link>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      ) : (
        /* Accessible List Alternative for Screen Readers & Tabular Navigation */
        <div className="bg-white rounded-xl border border-slate-200 shadow-subtle divide-y divide-slate-100">
          <div className="p-4 bg-slate-50 rounded-t-xl font-bold text-xs text-slate-700">
            Accessible Civic Incidents Registry (Text List)
          </div>
          {filtered.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">{item.category.replace(/_/g, ' ')}</span>
                  <StatusBadge status={item.status} />
                  <SeverityBadge level={item.severity} size="sm" />
                </div>
                <p className="text-slate-600">{item.location.address}</p>
                <p className="text-[11px] text-slate-400 font-mono">
                  Coordinates: {item.location.latitude.toFixed(4)}, {item.location.longitude.toFixed(4)}
                </p>
              </div>

              <Link
                to={`/incidents/${item.id}`}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-lg"
              >
                View
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
