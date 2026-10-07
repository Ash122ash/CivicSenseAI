import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  User,
  Bell,
  Shield,
  Eye,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, role } = useAuth();
  const [saved, setSaved] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [highContrast, setHighContrast] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">
          Platform Settings & Accessibility
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Manage officer profile, dispatch notification hooks, and accessible visual preferences.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Card */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-subtle space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="w-4 h-4 text-civic-navy-700" />
            <h3 className="text-sm font-bold text-slate-900">User Profile & Assignment</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                defaultValue={user?.fullName || 'Dr. Sarah Jenkins'}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 bg-slate-50"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                disabled
                defaultValue={user?.email || 'admin@civicsense.gov'}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-500 bg-slate-100 font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Active Role</label>
              <input
                type="text"
                disabled
                defaultValue={role}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-700 bg-slate-100 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Assigned Ward Zone</label>
              <input
                type="text"
                defaultValue={user?.wardId || 'WARD-01 (Central CBD)'}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 bg-slate-50"
              />
            </div>
          </div>
        </div>

        {/* Notifications & Accessibility Card */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-subtle space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Bell className="w-4 h-4 text-civic-teal-600" />
            <h3 className="text-sm font-bold text-slate-900">Operational Alerts & Accessibility</h3>
          </div>

          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-800">High-Risk Meteorological Push Alerts</p>
                <p className="text-[11px] text-slate-500">
                  Notify when ward vulnerability index rises past 80% threshold
                </p>
              </div>
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(e) => setNotificationsEnabled(e.target.checked)}
                className="w-4 h-4 text-civic-navy-800 rounded"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div>
                <p className="font-semibold text-slate-800">WCAG High Contrast Status Mode</p>
                <p className="text-[11px] text-slate-500">
                  Enhance border contrast and text borders for low-vision operational screens
                </p>
              </div>
              <input
                type="checkbox"
                checked={highContrast}
                onChange={(e) => setHighContrast(e.target.checked)}
                className="w-4 h-4 text-civic-navy-800 rounded"
              />
            </div>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-between pt-2">
          {saved && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              <span>Preferences saved successfully!</span>
            </span>
          )}
          <button
            type="submit"
            className="ml-auto px-5 py-2.5 bg-civic-navy-800 hover:bg-civic-navy-900 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};
