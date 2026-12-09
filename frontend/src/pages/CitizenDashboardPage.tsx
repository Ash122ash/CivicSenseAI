import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { incidentApi } from '../api/incidentApi';
import { Incident } from '../types/incident';
import { useAuth } from '../context/AuthContext';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingState } from '../components/common/EmptyState';
import {
  PlusCircle,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  MapPin,
  Calendar,
  Sparkles,
  Layers,
  Search,
  ExternalLink,
  ChevronRight,
  Eye,
  ShieldCheck,
  Compass,
} from 'lucide-react';

export const CitizenDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const citizenEmail = user?.email || 'citizen@example.com';

  const [myIncidents, setMyIncidents] = useState<Incident[]>([]);
  const [nearbyIncidents, setNearbyIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadCitizenData() {
      try {
        const [myRes, allRes] = await Promise.all([
          incidentApi.getMyIncidents(citizenEmail, 0, 10),
          incidentApi.getIncidents(0, 6),
        ]);
        setMyIncidents(myRes.content);
        // Exclude internal or draft if any, show public nearby
        setNearbyIncidents(allRes.content.slice(0, 4));
      } catch (err) {
        console.error('Error loading citizen dashboard data', err);
      } finally {
        setLoading(false);
      }
    }
    loadCitizenData();
  }, [citizenEmail]);

  if (loading) {
    return <LoadingState message="Loading your citizen dashboard and local civic telemetry..." />;
  }

  // Calculate metrics exclusively from citizen's reports
  const totalSubmitted = myIncidents.length;
  const underReview = myIncidents.filter(
    (i) => i.status === 'REPORTED' || i.status === 'ANALYZING' || i.status === 'VERIFIED'
  ).length;
  const inProgress = myIncidents.filter(
    (i) => i.status === 'ASSIGNED' || i.status === 'IN_PROGRESS'
  ).length;
  const resolved = myIncidents.filter((i) => i.status === 'RESOLVED').length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner with Prominent Report an Issue Button */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-civic-navy-950 via-civic-navy-900 to-civic-navy-800 text-white p-6 sm:p-8 shadow-md border border-civic-navy-800">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-civic-teal-500/20 border border-civic-teal-400/30 text-civic-teal-300 text-[11px] font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>CivicSense AI Citizen Portal • Ward 12</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.fullName || 'Alex'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Report civic infrastructure hazards like road potholes, waterlogging, or broken streetlights. Our AI vision system classifies severity and routes work orders to municipal field crews.
          </p>

          <div className="pt-3 flex flex-wrap items-center gap-3">
            <Link
              to="/report"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-civic-teal-500 hover:bg-civic-teal-400 text-civic-navy-950 font-bold text-xs rounded-xl shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <PlusCircle className="w-4 h-4 text-civic-navy-950" />
              <span>Report an Issue</span>
            </Link>
            <Link
              to="/my-reports"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white font-semibold text-xs rounded-xl border border-white/20 transition-colors"
            >
              <FileText className="w-4 h-4 text-slate-300" />
              <span>View My Reports ({totalSubmitted})</span>
            </Link>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-civic-teal-500/10 to-transparent pointer-events-none" />
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Reports Submitted */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Total Submitted
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{totalSubmitted}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Complaints logged to date</p>
        </div>

        {/* Under Review */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Under Review
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-amber-600 mt-2">{underReview}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">AI analyzing or verified</p>
        </div>

        {/* In Progress */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              In Progress
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-indigo-600 mt-2">{inProgress}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Crew assigned & working</p>
        </div>

        {/* Resolved */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Resolved
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-600 mt-2">{resolved}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Repairs completed</p>
        </div>
      </div>

      {/* Main Grid: Recent Report Updates & Nearby Issues Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Report Updates */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Your Recent Reports</h2>
              <p className="text-xs text-slate-500">Live milestones and work order progressions</p>
            </div>
            <Link
              to="/my-reports"
              className="text-xs font-semibold text-civic-teal-700 hover:text-civic-teal-800 flex items-center gap-1"
            >
              <span>All Reports</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {myIncidents.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <FileText className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-800">No reports filed yet</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Photograph potholes, open leaks, or garbage dumps to start tracking municipal repairs.
              </p>
              <Link
                to="/report"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-civic-navy-800 text-white rounded-lg text-xs font-bold"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>File First Report</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {myIncidents.slice(0, 4).map((incident) => (
                <div
                  key={incident.id}
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-subtle hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    {incident.imageUrl ? (
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                        <img
                          src={incident.imageUrl}
                          alt={incident.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                        <MapPin className="w-6 h-6" />
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
                          {incident.id}
                        </span>
                        <StatusBadge status={incident.status} />
                        <SeverityBadge level={incident.severity} size="sm" />
                      </div>

                      <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                        {incident.title}
                      </h4>

                      <div className="flex items-center gap-3 text-[11px] text-slate-500">
                        <span className="flex items-center gap-1 truncate max-w-[200px]">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{incident.location.address}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{new Date(incident.createdAt).toLocaleDateString()}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center sm:self-center">
                    <Link
                      to={`/incidents/${incident.id}`}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right 1 Col: Nearby Issues Preview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Nearby Civic Issues</h2>
              <p className="text-xs text-slate-500">Public reports in Ward 12</p>
            </div>
            <Link
              to="/nearby"
              className="text-xs font-semibold text-civic-teal-700 hover:text-civic-teal-800 flex items-center gap-1"
            >
              <span>Explore</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-subtle space-y-3">
            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-civic-teal-50 border border-civic-teal-200 text-civic-teal-900 text-xs">
              <Compass className="w-4 h-4 shrink-0 text-civic-teal-700" />
              <p className="text-[11px] leading-snug">
                Check nearby reports to prevent filing duplicate tickets for existing road or drainage works.
              </p>
            </div>

            <div className="divide-y divide-slate-100">
              {nearbyIncidents.map((item) => (
                <div key={item.id} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-800 truncate max-w-[160px]">
                      {item.category.replace(/_/g, ' ')}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">{item.location.address}</p>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link
                to="/civic-map"
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-civic-navy-700" />
                <span>Open Interactive Civic Map</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
