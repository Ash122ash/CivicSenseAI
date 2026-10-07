import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  AlertTriangle,
  MapPin,
  BarChart3,
  BrainCircuit,
  ClipboardList,
  HardHat,
  Bell,
  Settings,
  Shield,
  ChevronRight,
} from 'lucide-react';

interface SidebarProps {
  collapsed?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = () => {
  const { role } = useAuth();
  const isAdmin = role === 'MUNICIPAL_ADMIN' || role === 'SUPER_ADMIN';
  const isWorker = role === 'FIELD_WORKER';

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-colors duration-150 ${
      isActive
        ? 'bg-civic-navy-700 text-white shadow-sm'
        : 'text-slate-300 hover:bg-civic-navy-800 hover:text-white'
    }`;

  return (
    <aside className="w-64 bg-civic-navy-950 text-slate-200 border-r border-civic-navy-900 flex flex-col h-screen fixed left-0 top-0 z-30 select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-5 border-b border-civic-navy-900 gap-3">
        <div className="w-8 h-8 rounded-lg bg-civic-teal-600 flex items-center justify-center text-white font-black text-sm shadow-sm">
          CS
        </div>
        <div>
          <span className="font-bold text-base text-white tracking-tight flex items-center gap-1.5">
            CivicSense <span className="text-civic-teal-500 font-extrabold text-xs px-1.5 py-0.5 rounded bg-civic-teal-500/10 border border-civic-teal-500/20">AI</span>
          </span>
          <p className="text-[10px] text-slate-400">Urban Problem & Risk Intelligence</p>
        </div>
      </div>

      {/* Nav Menu */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <p className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
            Overview
          </p>
          <div className="mt-1 space-y-1">
            <NavLink to="/dashboard" className={linkClass}>
              <LayoutDashboard className="w-4 h-4" />
              <span>City Dashboard</span>
            </NavLink>
          </div>
        </div>

        <div>
          <p className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
            Reporting
          </p>
          <div className="mt-1 space-y-1">
            <NavLink to="/report" className={linkClass}>
              <PlusCircle className="w-4 h-4 text-civic-teal-400" />
              <span>Report Issue</span>
            </NavLink>
            <NavLink to="/incidents?view=mine" className={linkClass}>
              <FileText className="w-4 h-4" />
              <span>My Reports</span>
            </NavLink>
          </div>
        </div>

        <div>
          <p className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
            Monitoring
          </p>
          <div className="mt-1 space-y-1">
            <NavLink to="/incidents" className={linkClass}>
              <AlertTriangle className="w-4 h-4" />
              <span>Incident Registry</span>
            </NavLink>
            <NavLink to="/map" className={linkClass}>
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>GIS City Map</span>
            </NavLink>
          </div>
        </div>

        {(isAdmin || !isWorker) && (
          <div>
            <p className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
              Intelligence
            </p>
            <div className="mt-1 space-y-1">
              <NavLink to="/analytics" className={linkClass}>
                <BarChart3 className="w-4 h-4" />
                <span>Analytics Engine</span>
              </NavLink>
              <NavLink to="/predictions" className={linkClass}>
                <BrainCircuit className="w-4 h-4 text-purple-400" />
                <span>Predictive Risk Center</span>
              </NavLink>
            </div>
          </div>
        )}

        <div>
          <p className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
            Operations
          </p>
          <div className="mt-1 space-y-1">
            <NavLink to="/tasks" className={linkClass}>
              <ClipboardList className="w-4 h-4" />
              <span>Task Management</span>
            </NavLink>
            <NavLink to="/workers" className={linkClass}>
              <HardHat className="w-4 h-4 text-amber-400" />
              <span>Field Crew Dispatch</span>
            </NavLink>
          </div>
        </div>

        <div>
          <p className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
            System
          </p>
          <div className="mt-1 space-y-1">
            <NavLink to="/settings" className={linkClass}>
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </NavLink>
          </div>
        </div>
      </div>

      {/* Role Footer */}
      <div className="p-3 border-t border-civic-navy-900 bg-civic-navy-950">
        <div className="px-3 py-2 rounded-lg bg-civic-navy-900/60 border border-civic-navy-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-civic-teal-400" />
            <div>
              <p className="text-[11px] font-bold text-white capitalize">
                {role.replace('_', ' ').toLowerCase()}
              </p>
              <p className="text-[9px] text-slate-400 font-mono">RBAC Active</p>
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
        </div>
      </div>
    </aside>
  );
};
