import React, { useState } from 'react';
import { UserManagementPage } from './UserManagementPage';
import { SettingsPage } from './SettingsPage';
import { Users, Settings, ShieldCheck, Sliders } from 'lucide-react';

export const SettingsStaffPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'staff' | 'config'>('staff');

  return (
    <div className="space-y-6">
      {/* Top Header & Tab Switcher */}
      <div className="bg-white rounded-xl border border-slate-200 p-2 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('staff')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'staff'
                ? 'bg-civic-navy-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4 text-sky-400" />
            <span>Staff Directory & Workforce Management</span>
          </button>

          <button
            onClick={() => setActiveTab('config')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'config'
                ? 'bg-civic-navy-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Sliders className="w-4 h-4 text-amber-400" />
            <span>Municipal Policies & Global Configuration</span>
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-500 text-[11px] font-mono">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Role-Governed Administrative Section</span>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'staff' ? <UserManagementPage /> : <SettingsPage />}
    </div>
  );
};
