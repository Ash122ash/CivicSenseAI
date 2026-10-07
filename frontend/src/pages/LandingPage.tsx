import React from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  BrainCircuit,
  MapPin,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Layers,
  Clock,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Navigation Bar */}
      <header className="h-20 bg-white border-b border-slate-200 sticky top-0 z-40 px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-civic-navy-900 flex items-center justify-center text-white font-black text-lg shadow-sm">
            CS
          </div>
          <div>
            <span className="font-extrabold text-xl text-civic-navy-950 tracking-tight flex items-center gap-2">
              CivicSense <span className="text-civic-teal-600 font-bold text-xs px-2 py-0.5 rounded-full bg-civic-teal-50 border border-civic-teal-200">AI</span>
            </span>
            <p className="text-[11px] text-slate-500 font-medium">Urban Problem Detection & Predictive Maintenance</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link
            to="/report"
            className="text-xs font-semibold px-4 py-2 text-civic-navy-800 hover:text-civic-navy-950 transition-colors"
          >
            Citizen Portal
          </Link>
          <Link
            to="/login"
            className="text-xs font-semibold px-4 py-2 bg-civic-navy-800 hover:bg-civic-navy-900 text-white rounded-lg shadow-sm transition-all"
          >
            Access Platform
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-6 max-w-6xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-civic-navy-50 border border-civic-navy-100 text-civic-navy-800 text-xs font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5 text-civic-teal-600" />
          <span>Next-Generation Municipal Intelligence Platform</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 tracking-tight max-w-4xl mx-auto leading-tight">
          Making cities smarter, safer, and <span className="text-civic-navy-700">more responsive</span>.
        </h1>

        <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          AI-powered detection, multi-factor risk analysis, and predictive maintenance for municipal civil infrastructure. Transforming citizen reports into prioritized field dispatches in seconds.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/report"
            className="px-6 py-3 bg-civic-teal-600 hover:bg-civic-teal-700 text-white text-sm font-bold rounded-lg shadow-elevated flex items-center gap-2 transition-all"
          >
            <span>Report an Urban Issue</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/dashboard"
            className="px-6 py-3 bg-white hover:bg-slate-100 text-civic-navy-900 border border-slate-300 text-sm font-bold rounded-lg shadow-subtle transition-all"
          >
            Explore City Dashboard
          </Link>
        </div>
      </section>

      {/* Core Architectural Pillars */}
      <section className="py-16 px-6 max-w-6xl mx-auto w-full">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold text-slate-950">Architected for Civic Precision</h2>
          <p className="text-sm text-slate-500 mt-2">End-to-end telemetry from raw citizen photography to verified field closure</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle hover:border-civic-navy-300 transition-all">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center mb-4 border border-blue-100">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">AI Computer Vision</h3>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              YOLOv8 defect segmentation identifies potholes, cracks, garbage overflow, and flood zones with sub-meter bounding geometry.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle hover:border-civic-navy-300 transition-all">
            <div className="w-10 h-10 rounded-lg bg-red-50 text-red-700 flex items-center justify-center mb-4 border border-red-100">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Multi-Factor Risk</h3>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Weighs physical severity against corridor traffic velocity, school zone proximity, and weather vulnerability using SHAP explainability.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle hover:border-civic-navy-300 transition-all">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4 border border-emerald-100">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">PostGIS Spatial GIS</h3>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Real-time geospatial clustering, polygon boundary mapping for municipal wards, and interactive heatmaps.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle hover:border-civic-navy-300 transition-all">
            <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center mb-4 border border-purple-100">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Predictive Maintenance</h3>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Forecasts infrastructure breakdown 7 to 90 days in advance by correlating seasonal precipitation with historical road telemetry.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-white border-t border-slate-200 py-8 px-8 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 CivicSense AI Platform. Academic Capstone Production System.</p>
          <div className="flex items-center gap-6 font-medium">
            <Link to="/login" className="hover:text-civic-navy-800">Admin Login</Link>
            <Link to="/report" className="hover:text-civic-navy-800">Submit Report</Link>
            <Link to="/dashboard" className="hover:text-civic-navy-800">Live Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
