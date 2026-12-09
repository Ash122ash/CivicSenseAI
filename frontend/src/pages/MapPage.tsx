import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MarkerClusterGroup } from 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import 'leaflet.heat';

import { incidentApi } from '../api/incidentApi';
import { Incident, SeverityLevel } from '../types/incident';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingState } from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import {
  Filter,
  ArrowRight,
  Search,
  Crosshair,
  Flame,
  Layers,
  List,
  Map as MapIcon,
  MapPin,
  Target,
  Loader2,
  X,
} from 'lucide-react';

const createMarkerIcon = (severity: SeverityLevel) => {
  const colorMap: Record<SeverityLevel, string> = {
    CRITICAL: '#DC2626',
    HIGH: '#EA580C',
    MEDIUM: '#D97706',
    LOW: '#16A34A',
  };
  const color = colorMap[severity] || '#2563EB';
  const svgHtml = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28">
      <circle cx="12" cy="12" r="10" fill="${color}" stroke="#FFFFFF" stroke-width="2.5" />
      <circle cx="12" cy="12" r="3.8" fill="#FFFFFF" />
    </svg>
  `;
  return L.divIcon({
    html: svgHtml,
    className: 'custom-marker-pin',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
};

const createUserIcon = () =>
  L.divIcon({
    html: `<div style="width:18px;height:18px;border-radius:50%;background:#0284C7;border:3px solid #fff;box-shadow:0 0 10px rgba(2,132,199,0.75);"></div>`,
    className: 'custom-user-pin',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function FlyToController({ target }: { target: { lat: number; lon: number; zoom?: number } | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) {
      map.flyTo([target.lat, target.lon], target.zoom || 15, { duration: 1.0 });
    }
  }, [target, map]);
  return null;
}

function ClusteredIncidentsLayer({
  incidents,
  enabled,
}: {
  incidents: Incident[];
  enabled: boolean;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map || !enabled) return;

    const cg = new MarkerClusterGroup({
      chunkedLoading: true,
      maxClusterRadius: 48,
      iconCreateFunction: (cluster: any) => {
        const count = cluster.getChildCount();
        const bg = count > 10 ? '#DC2626' : count > 4 ? '#EA580C' : '#1E3A8A';
        return L.divIcon({
          html: `<div style="width:36px;height:36px;border-radius:50%;background:${bg};color:#fff;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,0.25);">${count}</div>`,
          className: 'civicsense-cluster',
          iconSize: L.point(36, 36),
        });
      },
    });

    incidents.forEach((inc) => {
      const marker = L.marker([inc.location.latitude, inc.location.longitude], {
        icon: createMarkerIcon(inc.severity),
      });

      const popupHtml = `
        <div style="min-width:210px;font-family:system-ui,sans-serif;font-size:12px;line-height:1.4;">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin-bottom:6px;">
            <strong style="font-family:monospace;color:#0f172a;">${inc.id}</strong>
            <span style="font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;background:#f1f5f9;color:#334155;">${inc.severity}</span>
          </div>
          <div style="font-weight:700;color:#0f172a;margin-bottom:3px;">${inc.title}</div>
          <div style="font-size:11px;color:#64748b;margin-bottom:6px;">${inc.location.address || ''}</div>
          <div style="display:flex;justify-content:space-between;font-size:11px;font-family:monospace;margin-bottom:6px;">
            <span style="color:#b91c1c;font-weight:700;">Risk: ${inc.riskScore}%</span>
            <span style="color:#1e3a8a;font-weight:700;">Pri: ${inc.priorityScore}</span>
          </div>
          <a href="/incidents/${inc.id}" style="display:inline-block;font-weight:700;color:#0d9488;text-decoration:none;">
            View Full Telemetry →
          </a>
        </div>
      `;
      marker.bindPopup(popupHtml);
      cg.addLayer(marker);
    });

    map.addLayer(cg as unknown as L.Layer);
    return () => {
      map.removeLayer(cg as unknown as L.Layer);
    };
  }, [map, incidents, enabled]);

  return null;
}

function HeatmapOverlayLayer({
  incidents,
  enabled,
}: {
  incidents: Incident[];
  enabled: boolean;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map || !enabled) return;

    const points = incidents.map((inc) => {
      const intensity =
        inc.severity === 'CRITICAL'
          ? 1.0
          : inc.severity === 'HIGH'
          ? 0.78
          : inc.severity === 'MEDIUM'
          ? 0.5
          : 0.25;
      return [inc.location.latitude, inc.location.longitude, intensity] as [number, number, number];
    });

    // @ts-ignore - leaflet.heat extends L
    const layer = L.heatLayer(points, {
      radius: 26,
      blur: 16,
      maxZoom: 16,
    }).addTo(map);

    return () => {
      map.removeLayer(layer);
    };
  }, [map, incidents, enabled]);

  return null;
}

export const MapPage: React.FC = () => {
  const { role } = useAuth();
  const isCitizen = role === 'CITIZEN';

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showClusters, setShowClusters] = useState(true);
  const [useSatellite, setUseSatellite] = useState(false);
  const [showListView, setShowListView] = useState(false);

  // Geocoding search & Near-Me GPS
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ place_id: string; display_name: string; lat: string; lon: string }[]>([]);
  const [searching, setSearching] = useState(false);
  const [flyTarget, setFlyTarget] = useState<{ lat: number; lon: number; zoom?: number } | null>(null);
  const [userLoc, setUserLoc] = useState<{ lat: number; lon: number; accuracy: number } | null>(null);
  const [nearMeRadius, setNearMeRadius] = useState<number | null>(null);
  const searchTimeout = useRef<number | null>(null);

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

  useEffect(() => {
    if (searchQuery.trim().length < 3) {
      setSearchResults([]);
      return;
    }
    if (searchTimeout.current) window.clearTimeout(searchTimeout.current);
    searchTimeout.current = window.setTimeout(async () => {
      setSearching(true);
      try {
        const resp = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery)}&format=json&limit=5`,
          { headers: { 'Accept-Language': 'en' } }
        );
        if (resp.ok) {
          setSearchResults(await resp.json());
        }
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 450);

    return () => {
      if (searchTimeout.current) window.clearTimeout(searchTimeout.current);
    };
  }, [searchQuery]);

  const handleFindMe = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        };
        setUserLoc(coords);
        setFlyTarget({ lat: coords.lat, lon: coords.lon, zoom: 15 });
      },
      () => {},
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const validIncidents = useMemo(
    () =>
      incidents.filter(
        (i) =>
          i.location &&
          typeof i.location.latitude === 'number' &&
          typeof i.location.longitude === 'number' &&
          !isNaN(i.location.latitude) &&
          !isNaN(i.location.longitude)
      ),
    [incidents]
  );

  const filteredIncidents = useMemo(
    () =>
      validIncidents.filter((i) => {
        if (selectedCategory !== 'ALL' && i.category !== selectedCategory) return false;
        if (selectedSeverity !== 'ALL' && i.severity !== selectedSeverity) return false;
        if (nearMeRadius && userLoc) {
          const dist = haversineMeters(
            userLoc.lat,
            userLoc.lon,
            i.location.latitude,
            i.location.longitude
          );
          if (dist > nearMeRadius) return false;
        }
        return true;
      }),
    [validIncidents, selectedCategory, selectedSeverity, nearMeRadius, userLoc]
  );

  const defaultPosition: [number, number] = useMemo(() => {
    if (userLoc) return [userLoc.lat, userLoc.lon];
    if (filteredIncidents.length > 0) {
      return [filteredIncidents[0].location.latitude, filteredIncidents[0].location.longitude];
    }
    return [12.9716, 77.5946];
  }, [userLoc, filteredIncidents]);

  if (loading) {
    return <LoadingState message="Initializing 2D geospatial GIS engine..." />;
  }

  return (
    <div className="space-y-4">
      {/* Header & Layer Toggles */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            {isCitizen ? 'Civic Infrastructure Map' : 'GIS Citywide Infrastructure Map'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            2D geospatial visualization with pin clustering, density heatmap, and radius filtering.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleFindMe}
            className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Crosshair className="w-3.5 h-3.5 text-civic-teal-600" />
            <span>My Location</span>
          </button>

          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 cursor-pointer ${
              showHeatmap
                ? 'bg-red-50 text-red-700 border-red-200'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Heatmap</span>
          </button>

          <button
            onClick={() => setUseSatellite(!useSatellite)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 cursor-pointer ${
              useSatellite
                ? 'bg-civic-navy-800 text-white border-civic-navy-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{useSatellite ? 'Satellite' : 'Street Map'}</span>
          </button>

          <button
            onClick={() => setShowListView(!showListView)}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            {showListView ? <MapIcon className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
            <span>{showListView ? 'Map View' : 'List View'}</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-subtle flex flex-wrap items-center gap-3 text-xs">
        {/* Nominatim Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search street or landmark..."
            className="w-full pl-8 pr-7 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:bg-white"
          />
          {searching ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          ) : (
            searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults([]);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )
          )}

          {searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-elevated z-[1200] overflow-hidden">
              {searchResults.map((r) => (
                <button
                  key={r.place_id}
                  type="button"
                  onClick={() => {
                    setFlyTarget({ lat: parseFloat(r.lat), lon: parseFloat(r.lon), zoom: 15 });
                    setSearchResults([]);
                    setSearchQuery('');
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-50 border-b border-slate-100 last:border-0 flex items-start gap-2 text-[11px] text-slate-700"
                >
                  <MapPin className="w-3.5 h-3.5 text-civic-teal-600 mt-0.5 shrink-0" />
                  <span className="line-clamp-2">{r.display_name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 font-bold text-slate-700">
          <Filter className="w-3.5 h-3.5" />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-none"
        >
          <option value="ALL">All Categories</option>
          <option value="POTHOLE">Potholes</option>
          <option value="ROAD_CRACK">Road Cracks</option>
          <option value="DAMAGED_ROAD">Damaged Road</option>
          <option value="WATERLOGGING">Waterlogging</option>
          <option value="OVERFLOWING_BIN">Overflowing Bins</option>
          <option value="GARBAGE_ACCUMULATION">Garbage Accumulation</option>
          <option value="BROKEN_STREETLIGHT">Broken Streetlights</option>
        </select>

        <select
          value={selectedSeverity}
          onChange={(e) => setSelectedSeverity(e.target.value)}
          className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-none"
        >
          <option value="ALL">All Severities</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>

        <div className="flex items-center gap-1.5">
          <Target className="w-3.5 h-3.5 text-slate-500" />
          <select
            value={nearMeRadius ?? ''}
            disabled={!userLoc}
            onChange={(e) => setNearMeRadius(e.target.value ? Number(e.target.value) : null)}
            title={!userLoc ? 'Click My Location first to filter by radius' : 'Near Me Radius'}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-none disabled:opacity-50"
          >
            <option value="">Near Me: Off</option>
            <option value="500">Within 500 m</option>
            <option value="1000">Within 1 km</option>
            <option value="5000">Within 5 km</option>
            <option value="10000">Within 10 km</option>
          </select>
        </div>

        <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={showClusters}
            onChange={(e) => setShowClusters(e.target.checked)}
            className="accent-civic-navy-800"
          />
          <span>Cluster Pins</span>
        </label>

        <span className="ml-auto text-xs font-semibold text-slate-500">
          <strong>{filteredIncidents.length}</strong> incidents
        </span>
      </div>

      {/* 2D Map or Accessible List */}
      {!showListView ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-subtle overflow-hidden h-[600px] relative">
          <MapContainer
            center={defaultPosition}
            zoom={13}
            scrollWheelZoom={true}
            style={{ width: '100%', height: '100%' }}
          >
            <TileLayer
              attribution={
                useSatellite
                  ? 'Esri, Maxar, Earthstar Geographics'
                  : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              }
              url={
                useSatellite
                  ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
                  : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
              }
            />

            <FlyToController target={flyTarget} />

            {userLoc && (
              <>
                <Marker position={[userLoc.lat, userLoc.lon]} icon={createUserIcon()}>
                  <Popup>
                    <div className="text-xs font-bold text-sky-800 p-1">Your Location</div>
                  </Popup>
                </Marker>
                <Circle
                  center={[userLoc.lat, userLoc.lon]}
                  radius={nearMeRadius || userLoc.accuracy}
                  pathOptions={{ color: '#0284C7', fillColor: '#0284C7', fillOpacity: 0.08, weight: 1.5 }}
                />
              </>
            )}

            <HeatmapOverlayLayer incidents={filteredIncidents} enabled={showHeatmap} />

            {showClusters ? (
              <ClusteredIncidentsLayer incidents={filteredIncidents} enabled={true} />
            ) : (
              filteredIncidents.map((incident) => (
                <Marker
                  key={incident.id}
                  position={[incident.location.latitude, incident.location.longitude]}
                  icon={createMarkerIcon(incident.severity)}
                >
                  <Popup>
                    <div className="p-1 max-w-xs space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1">
                        <span className="font-mono font-bold text-civic-navy-900">{incident.id}</span>
                        <SeverityBadge level={incident.severity} size="sm" />
                      </div>
                      <p className="font-bold text-slate-900 line-clamp-2">{incident.title}</p>
                      <p className="text-[11px] text-slate-500">{incident.location.address}</p>
                      <div className="pt-1 flex items-center justify-between text-[11px] font-mono">
                        <span className="text-red-700 font-bold">Risk: {incident.riskScore}%</span>
                        <span className="text-civic-navy-800 font-bold">Priority: {incident.priorityScore}</span>
                      </div>
                      <div className="pt-2 border-t border-slate-100 text-right">
                        <Link
                          to={`/incidents/${incident.id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-civic-teal-700 hover:underline"
                        >
                          <span>View Full Telemetry</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))
            )}
          </MapContainer>

          <div className="absolute bottom-5 right-5 z-[1000] bg-white/95 backdrop-blur-sm p-3 rounded-xl border border-slate-200 shadow-elevated text-xs space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Severity Legend
            </p>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-600" />
              <span className="text-slate-700">Critical (&gt;85 Risk)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-orange-500" />
              <span className="text-slate-700">High (70–85 Risk)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="text-slate-700">Medium (45–70 Risk)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-600" />
              <span className="text-slate-700">Low (&lt;45 Risk)</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-subtle divide-y divide-slate-100">
          {filteredIncidents.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-civic-navy-900">{item.id}</span>
                  <StatusBadge status={item.status} />
                  <SeverityBadge level={item.severity} size="sm" />
                </div>
                <p className="font-semibold text-slate-900">{item.title}</p>
                <p className="text-slate-500">{item.location.address}</p>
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
