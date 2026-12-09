import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  User,
  Bell,
  Shield,
  Eye,
  CheckCircle2,
  Lock,
  Clock,
  Layers,
  Building2,
  FileText,
  Save,
  Check,
  AlertCircle,
  History,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'sla' | 'departments' | 'notifications' | 'audit'>('sla');
  const [savedSuccess, setSavedSuccess] = useState<string | null>(null);

  // SLA Policy States
  const [slaCritical, setSlaCritical] = useState(24);
  const [slaHigh, setSlaHigh] = useState(48);
  const [slaMedium, setSlaMedium] = useState(72);
  const [slaLow, setSlaLow] = useState(120);

  // Notification Rules
  const [notifyCitizenOnResolution, setNotifyCitizenOnResolution] = useState(true);
  const [smsUrgentDispatch, setSmsUrgentDispatch] = useState(true);
  const [aiSurgeAlerts, setAiSurgeAlerts] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess('Administrative policies updated and written to immutable system audit log.');
    setTimeout(() => setSavedSuccess(null), 3500);
  };

  const AUDIT_LOGS = [
    { timestamp: 'Oct 11, 2026 - 11:20:15', actor: 'Dr. Sarah Jenkins (Municipal Admin)', action: 'Resolution Verified for CS-2026-00186', status: 'SUCCESS' },
    { timestamp: 'Oct 11, 2026 - 10:45:00', actor: 'Dr. Sarah Jenkins (Municipal Admin)', action: 'Dispatched Crew Alpha to Arterial Pothole CS-2026-00182', status: 'SUCCESS' },
    { timestamp: 'Oct 11, 2026 - 09:12:40', actor: 'System (AI Pipeline)', action: 'YOLOv8 & XGBoost SHAP scoring executed on 4 citizen reports', status: 'SUCCESS' },
    { timestamp: 'Oct 10, 2026 - 18:30:10', actor: 'A. Patel (Zonal Admin)', action: 'Updated Ward 12 Culvert Cleaning SLA parameters', status: 'SUCCESS' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-civic-navy-900 text-civic-teal-400 rounded">
            System Administration
          </span>
          <span className="text-xs text-slate-400 font-mono">Policy Configuration</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">
          Governance & System Settings
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure SLA turnaround policies, municipal department mappings, automated citizen alerts, and review audit records.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-xl px-4 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('sla')}
          className={`py-3.5 px-3 border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'sla'
              ? 'border-civic-navy-800 text-civic-navy-900 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>SLA Policies</span>
        </button>

        <button
          onClick={() => setActiveTab('departments')}
          className={`py-3.5 px-3 border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'departments'
              ? 'border-civic-navy-800 text-civic-navy-900 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Department Mappings</span>
        </button>

        <button
          onClick={() => setActiveTab('notifications')}
          className={`py-3.5 px-3 border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'notifications'
              ? 'border-civic-navy-800 text-civic-navy-900 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Bell className="w-3.5 h-3.5" />
          <span>Notification Hooks</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`py-3.5 px-3 border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'audit'
              ? 'border-civic-navy-800 text-civic-navy-900 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Audit Log Archive</span>
        </button>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedSuccess}</span>
        </div>
      )}

      {/* TAB 1: SLA Policies */}
      {activeTab === 'sla' && (
        <form onSubmit={handleSave} className="bg-white rounded-xl p-6 border border-slate-200 shadow-subtle space-y-5 text-xs">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Mandated SLA Resolution Thresholds</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Define the maximum permissible turnaround hours from detection to verified field closure based on severity.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-red-50/50 border border-red-200 space-y-1.5">
              <span className="font-bold text-red-900 block">Critical Severity SLA</span>
              <p className="text-[11px] text-red-700">Immediate public safety hazards (e.g. major arterial road sinkholes, live wire exposures).</p>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="number"
                  value={slaCritical}
                  onChange={(e) => setSlaCritical(Number(e.target.value))}
                  className="w-24 px-3 py-1.5 bg-white border border-red-300 rounded-lg text-slate-900 font-bold"
                />
                <span className="text-slate-600 font-semibold">Hours Max</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-orange-50/50 border border-orange-200 space-y-1.5">
              <span className="font-bold text-orange-900 block">High Severity SLA</span>
              <p className="text-[11px] text-orange-700">Severe utility failures (e.g. underpass flooding, mainline water pipeline rupture).</p>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="number"
                  value={slaHigh}
                  onChange={(e) => setSlaHigh(Number(e.target.value))}
                  className="w-24 px-3 py-1.5 bg-white border border-orange-300 rounded-lg text-slate-900 font-bold"
                />
                <span className="text-slate-600 font-semibold">Hours Max</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 space-y-1.5">
              <span className="font-bold text-amber-900 block">Medium Severity SLA</span>
              <p className="text-[11px] text-amber-700">Non-emergency disruptions (e.g. dark streetlights, overflowing municipal bins).</p>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="number"
                  value={slaMedium}
                  onChange={(e) => setSlaMedium(Number(e.target.value))}
                  className="w-24 px-3 py-1.5 bg-white border border-amber-300 rounded-lg text-slate-900 font-bold"
                />
                <span className="text-slate-600 font-semibold">Hours Max</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="font-bold text-slate-800 block">Low Severity SLA</span>
              <p className="text-[11px] text-slate-600">Minor cosmetic or non-critical defects (e.g. hairline surface road cracks).</p>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="number"
                  value={slaLow}
                  onChange={(e) => setSlaLow(Number(e.target.value))}
                  className="w-24 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-900 font-bold"
                />
                <span className="text-slate-600 font-semibold">Hours Max</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-100">
            <button
              type="submit"
              className="px-4 py-2 bg-civic-navy-800 hover:bg-civic-navy-900 text-white font-bold rounded-lg flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save SLA Policies</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: Department Mappings */}
      {activeTab === 'departments' && (
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-subtle space-y-4 text-xs">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Municipal Agency & Category Mappings</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Automatic department assignment matrix routing validated issues to designated municipal engineering divisions.
            </p>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900 text-xs block">Public Works & Roads Division (PWD)</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Categories: POTHOLE, DAMAGED_ROAD, DAMAGED_SIDEWALK</p>
              </div>
              <span className="px-2.5 py-1 bg-civic-navy-50 text-civic-navy-800 rounded font-mono font-bold text-[11px]">
                Crew Alpha
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900 text-xs block">Water Supply & Drainage Board (BWSSB)</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Categories: WATERLOGGING, WATER_PIPELINE_LEAKAGE</p>
              </div>
              <span className="px-2.5 py-1 bg-civic-navy-50 text-civic-navy-800 rounded font-mono font-bold text-[11px]">
                Crew Gamma
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900 text-xs block">Electrical & Public Street Lighting (BESCOM)</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Categories: BROKEN_STREETLIGHT</p>
              </div>
              <span className="px-2.5 py-1 bg-civic-navy-50 text-civic-navy-800 rounded font-mono font-bold text-[11px]">
                Crew Beta
              </span>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900 text-xs block">Solid Waste & Public Health (BBMP Sanitation)</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Categories: GARBAGE_ACCUMULATION, OVERFLOWING_BIN</p>
              </div>
              <span className="px-2.5 py-1 bg-civic-navy-50 text-civic-navy-800 rounded font-mono font-bold text-[11px]">
                Sanitation Unit 12
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Notification Rules */}
      {activeTab === 'notifications' && (
        <form onSubmit={handleSave} className="bg-white rounded-xl p-6 border border-slate-200 shadow-subtle space-y-4 text-xs">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Automated Notification Dispatch Rules</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Control automated citizen alerts and multi-agency field alerts.
            </p>
          </div>

          <div className="space-y-3">
            <label className="flex items-start justify-between p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <div>
                <p className="font-bold text-slate-900">Notify Citizen on Verified Resolution</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Send instant in-app and email closure notifications to the reporting citizen when an admin verifies the repair.
                </p>
              </div>
              <input
                type="checkbox"
                checked={notifyCitizenOnResolution}
                onChange={(e) => setNotifyCitizenOnResolution(e.target.checked)}
                className="w-4 h-4 text-civic-navy-800 rounded mt-0.5"
              />
            </label>

            <label className="flex items-start justify-between p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <div>
                <p className="font-bold text-slate-900">SMS Critical Dispatch to Crew Leads</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Send urgent SMS dispatch directives directly to field worker mobile numbers for Critical tickets.
                </p>
              </div>
              <input
                type="checkbox"
                checked={smsUrgentDispatch}
                onChange={(e) => setSmsUrgentDispatch(e.target.checked)}
                className="w-4 h-4 text-civic-navy-800 rounded mt-0.5"
              />
            </label>

            <label className="flex items-start justify-between p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <div>
                <p className="font-bold text-slate-900">AI Risk Surge Warnings</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Alert zonal admins when predictive models project ward risk surges exceeding 80% threshold.
                </p>
              </div>
              <input
                type="checkbox"
                checked={aiSurgeAlerts}
                onChange={(e) => setAiSurgeAlerts(e.target.checked)}
                className="w-4 h-4 text-civic-navy-800 rounded mt-0.5"
              />
            </label>
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-100">
            <button
              type="submit"
              className="px-4 py-2 bg-civic-navy-800 hover:bg-civic-navy-900 text-white font-bold rounded-lg flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Update Notification Rules</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: Audit Log Archive */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-subtle space-y-4 text-xs">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Immutable Municipal Audit Log</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Cryptographically tracked administrative decisions, status transitions, and role assignments.
              </p>
            </div>
            <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-mono text-[10px] rounded">
              Retention: 7 Years
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {AUDIT_LOGS.map((log, idx) => (
              <div key={idx} className="py-3 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-bold text-slate-900">{log.action}</p>
                  <p className="text-[11px] text-slate-500">{log.actor}</p>
                  <p className="text-[10px] text-slate-400 font-mono">{log.timestamp}</p>
                </div>
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-mono font-bold text-[10px] rounded">
                  {log.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
