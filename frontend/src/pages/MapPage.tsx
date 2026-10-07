import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { incidentApi } from '../api/incidentApi';
import { Incident, SeverityLevel } from '../types/incident';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingState } from '../components/common/EmptyState';
import {
  Layers,
  Filter,
  Eye,
  MapPin,
  Flame,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';

// Create custom pin icons for Leaflet without broken default asset paths
const createMarkerIcon = (severity: SeverityLevel) => {
  const colorMap: Record<SeverityLevel, string> = {
    CRITICAL: '#DC2626',
    HIGH: '#EA580C',
    MEDIUM: '#D97706',
    LOW: '#16A34A',
  };

  const color = colorMap[severity] || '#2563EB';

  const svgHtml = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32">
      <circle cx="12" cy="12" r="10" fill="${color}" stroke="#FFFFFF" stroke-width="2.5" />
      <circle cx="12" cy="12" r="4" fill="#FFFFFF" />
    </svg>
  `;

  return L.divIcon({
    html: svgHtml,
    className: 'custom-marker-pin',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
};

export const MapPage: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [showHeatCircles, setShowHeatCircles] = useState(true);
  const [showWards, setShowWards] = useState(true);

  // Default Center (Bangalore Urban Zone)
  const defaultPosition: [number, number] = [12.9716, 77.5946];

  useEffect(() => {
    async function loadData() {
      try {
        const data = await incidentApi.getIncidents(0, 100);
        setIncidents(data.content);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredIncidents = incidents.filter((i) => {
    const matchCat = selectedCategory === 'ALL' || i.category === selectedCategory;
    const matchSev = selectedSeverity === 'ALL' || i.severity === selectedSeverity;
    return matchCat && matchSev;
  });

  if (loading) {
    return <LoadingState message="Initializing geospatial GIS engine..." />;
  }

  return (
    <div className="space-y-4">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            GIS Citywide Infrastructure Map
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time geospatial visualization with PostGIS spatial telemetry & density analysis.
          </p>
        </div>

        {/* Layer Controls */}
        <div className="flex items-center gap-2 bg-white p-1.5 rounded-lg border border-slate-200 text-xs">
          <span className="text-[11px] font-bold text-slate-400 px-2 uppercase">Layers:</span>
          <button
            onClick={() => setShowHeatCircles(!showHeatCircles)}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
              showHeatCircles
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            🔥 Risk Radius
          </button>
          <button
            onClick={() => setShowWards(!showWards)}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
              showWards
                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            🗺️ Ward Zones
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-subtle flex flex-wrap items-center gap-3 text-xs">
        <div className="flex items-center gap-1.5 font-bold text-slate-700">
          <Filter className="w-3.5 h-3.5" />
          <span>Filter Map:</span>
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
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
          value={selectedSeverity}
          onChange={(e) => setSelectedSeverity(e.target.value)}
          className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-none"
        >
          <option value="ALL">All Severities</option>
          <option value="CRITICAL">🔴 Critical Only</option>
          <option value="HIGH">🟠 High</option>
          <option value="MEDIUM">🟡 Medium</option>
          <option value="LOW">🟢 Low</option>
        </select>

        <span className="ml-auto text-xs font-semibold text-slate-500">
          Displaying <strong>{filteredIncidents.length}</strong> geocoded incidents
        </span>
      </div>

      {/* Map Canvas */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-subtle overflow-hidden h-[620px] relative">
        <MapContainer
          center={defaultPosition}
          zoom={13}
          scrollWheelZoom={true}
          style={{ width: '100%', height: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Incident Pins & Risk Radii */}
          {filteredIncidents.map((incident) => {
            const pos: [number, number] = [
              incident.location.latitude,
              incident.location.longitude,
            ];

            return (
              <React.Fragment key={incident.id}>
                {showHeatCircles && incident.severity === 'CRITICAL' && (
                  <Circle
                    center={pos}
                    radius={350}
                    pathOptions={{
                      color: '#DC2626',
                      fillColor: '#DC2626',
                      fillOpacity: 0.15,
                      weight: 1,
                    }}
                  />
                )}
                {showHeatCircles && incident.severity === 'HIGH' && (
                  <Circle
                    center={pos}
                    radius={250}
                    pathOptions={{
                      color: '#EA580C',
                      fillColor: '#EA580C',
                      fillOpacity: 0.12,
                      weight: 1,
                    }}
                  />
                )}

                <Marker position={pos} icon={createMarkerIcon(incident.severity)}>
                  <Popup>
                    <div className="p-1 max-w-xs space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1">
                        <span className="font-mono font-bold text-civic-navy-900">
                          {incident.id}
                        </span>
                        <SeverityBadge level={incident.severity} size="sm" />
                      </div>
                      <p className="font-bold text-slate-900 line-clamp-2">
                        {incident.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {incident.location.address}
                      </p>
                      <div className="pt-1 flex items-center justify-between text-[11px] font-mono">
                        <span className="text-red-700 font-bold">
                          Risk: {incident.riskScore}%
                        </span>
                        <span className="text-civic-navy-800 font-bold">
                          Priority: {incident.priorityScore}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-slate-100 text-right">
                        <Link
                          to={`/incidents/${incident.id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-civic-teal-700 hover:text-civic-teal-900 hover:underline"
                        >
                          <span>View Full Telemetry</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              </React.Fragment>
            );
          })}
        </MapContainer>

        {/* Map Legend Overlay */}
        <div className="absolute bottom-6 right-6 z-[1000] bg-white/95 backdrop-blur-sm p-3 rounded-xl border border-slate-200 shadow-elevated text-xs space-y-1.5 pointer-events-auto">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Severity Legend
          </p>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-600" />
            <span className="text-slate-700">Critical (&gt;85 Risk)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-orange-500" />
            <span className="text-slate-700">High (70 - 85 Risk)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-500" />
            <span className="text-slate-700">Medium (45 - 70 Risk)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-600" />
            <span className="text-slate-700">Low (&lt;45 Risk)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
