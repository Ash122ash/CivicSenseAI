import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationApi } from '../../api/notificationApi';
import { CitizenAccountModal } from '../citizen/CitizenAccountModal';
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
  ChevronDown,
  ChevronUp,
  Map as MapIcon,
  HelpCircle,
  User,
  Compass,
  LifeBuoy,
  LogOut,
  Users,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';

interface SidebarProps {
  collapsed?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = () => {
  const navigate = useNavigate();
  const { user, role, logout } = useAuth();
  const isAdmin = role === 'MUNICIPAL_ADMIN';
  const isWorker = role === 'FIELD_WORKER';
  const isCitizen = role === 'CITIZEN';

  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    const updateUnread = () => {
      setUnreadNotifications(notificationApi.getUnreadCount());
    };
    updateUnread();
    window.addEventListener('civicsense_notifications_updated', updateUnread);
    return () => {
      window.removeEventListener('civicsense_notifications_updated', updateUnread);
    };
  }, []);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-colors duration-150 ${
      isActive
        ? 'bg-civic-navy-700 text-white shadow-sm'
        : 'text-slate-300 hover:bg-civic-navy-800 hover:text-white'
    }`;

  // Prominent "Report an Issue" style for citizen
  const reportButtonClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${
      isActive
        ? 'bg-civic-navy-700 text-white shadow-sm'
        : 'bg-civic-navy-800 text-white hover:bg-civic-navy-700'
    }`;

  return (
    <>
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
          {/* ============================================================= */}
          {/* CITIZEN NAVIGATION (EXACT 7 OPTIONS)                          */}
          {/* ============================================================= */}
          {isCitizen ? (
            <>
              {/* Group 1: OVERVIEW */}
              <div>
                <p className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  Overview
                </p>
                <div className="mt-1 space-y-1">
                  <NavLink to="/dashboard" className={linkClass}>
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Citizen Dashboard</span>
                  </NavLink>
                </div>
              </div>

              {/* Group 2: REPORTING */}
              <div>
                <p className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  Reporting
                </p>
                <div className="mt-1 space-y-1">
                  <NavLink to="/report" className={reportButtonClass}>
                    <PlusCircle className="w-4 h-4 text-civic-teal-400 shrink-0" />
                    <span>Report an Issue</span>
                  </NavLink>
                  <NavLink to="/my-reports" className={linkClass}>
                    <FileText className="w-4 h-4" />
                    <span>My Reports</span>
                  </NavLink>
                </div>
              </div>

              {/* Group 3: EXPLORE YOUR AREA */}
              <div>
                <p className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  Explore Your Area
                </p>
                <div className="mt-1 space-y-1">
                  <NavLink to="/nearby" className={linkClass}>
                    <Compass className="w-4 h-4 text-sky-400" />
                    <span>Nearby Issues</span>
                  </NavLink>
                  <NavLink to="/civic-map" className={linkClass}>
                    <MapIcon className="w-4 h-4 text-emerald-400" />
                    <span>Civic Map</span>
                  </NavLink>
                </div>
              </div>

              {/* Group 4: UPDATES & HELP */}
              <div>
                <p className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  Updates & Help
                </p>
                <div className="mt-1 space-y-1">
                  <NavLink to="/notifications" className={linkClass}>
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        <Bell className="w-4 h-4" />
                        <span>Notifications</span>
                      </div>
                      {unreadNotifications > 0 && (
                        <span className="w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                          {unreadNotifications}
                        </span>
                      )}
                    </div>
                  </NavLink>
                  <NavLink to="/help" className={linkClass}>
                    <LifeBuoy className="w-4 h-4 text-amber-400" />
                    <span>Help & Support</span>
                  </NavLink>
                </div>
              </div>
            </>
          ) : isWorker ? (
            /* ============================================================= */
            /* FIELD WORKER NAVIGATION                                       */
            /* ============================================================= */
            <div>
              <p className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                Field Operations
              </p>
              <div className="mt-1 space-y-1">
                <NavLink to="/workers" className={linkClass}>
                  <HardHat className="w-4 h-4 text-amber-400" />
                  <span>Work Orders & Tasks</span>
                </NavLink>
              </div>
            </div>
          ) : (
            /* ============================================================= */
            /* MUNICIPAL ADMIN SIMPLIFIED NAVIGATION                         */
            /* ============================================================= */
            <>
              {/* Workspace */}
              <div>
                <p className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  Workspace
                </p>
                <div className="mt-1 space-y-1">
                  <NavLink to="/admin/dashboard" className={linkClass}>
                    <LayoutDashboard className="w-4 h-4 text-civic-teal-400" />
                    <span>Dashboard</span>
                  </NavLink>
                  <NavLink to="/admin/complaints" className={linkClass}>
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span>Complaints</span>
                  </NavLink>
                  <NavLink to="/admin/map" className={linkClass}>
                    <MapIcon className="w-4 h-4 text-emerald-400" />
                    <span>Map & Areas</span>
                  </NavLink>
                  <NavLink to="/admin/assignments" className={linkClass}>
                    <ClipboardList className="w-4 h-4 text-blue-400" />
                    <span>Work Assignments</span>
                  </NavLink>
                  <NavLink to="/admin/verification" className={linkClass}>
                    <CheckCircle2 className="w-4 h-4 text-teal-400" />
                    <span>Verify Repairs</span>
                  </NavLink>
                  <NavLink to="/admin/reports" className={linkClass}>
                    <BarChart3 className="w-4 h-4 text-purple-400" />
                    <span>Reports</span>
                  </NavLink>
                </div>
              </div>

              {/* Secondary Navigation */}
              <div>
                <p className="px-3 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  Governance
                </p>
                <div className="mt-1 space-y-1">
                  <NavLink to="/admin/settings" className={linkClass}>
                    <Settings className="w-4 h-4 text-slate-400" />
                    <span>Settings & Staff</span>
                  </NavLink>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Bottom Account Footer */}
        <div className="p-3 border-t border-civic-navy-900 bg-civic-navy-950 relative">
          {isCitizen ? (
            /* Bottom-Left Citizen Account Footer */
            <div className="flex items-center gap-1.5 w-full">
              <button
                type="button"
                onClick={() => setIsAccountModalOpen(true)}
                title="Manage Citizen Profile & Settings"
                className="flex-1 px-3 py-2 rounded-xl bg-civic-navy-900 hover:bg-civic-navy-850 border border-civic-navy-800 text-left transition-colors flex items-center justify-between group cursor-pointer min-w-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-civic-teal-600/30 border border-civic-teal-400/40 text-civic-teal-300 font-bold flex items-center justify-center text-xs shrink-0">
                    {user?.fullName?.charAt(0) || 'A'}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-bold text-white truncate leading-tight group-hover:text-civic-teal-300 transition-colors">
                      {user?.fullName || 'Alex Mercer'}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">Settings & Profile</p>
                  </div>
                </div>
                <Settings className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-colors shrink-0 ml-1" />
              </button>

              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                title="Sign out of Citizen Dashboard"
                className="p-2.5 rounded-xl bg-civic-navy-900 hover:bg-red-950/60 border border-civic-navy-800 hover:border-red-700/60 text-slate-400 hover:text-red-400 transition-colors shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            /* Municipal Admin Bottom Control (Matches Prompt & Image) */
            <>
              {/* Dropdown Popover */}
              {isAdminMenuOpen && (
                <div className="absolute bottom-16 left-3 right-3 bg-civic-navy-900 border border-civic-navy-800 rounded-xl shadow-2xl p-2.5 space-y-1.5 text-xs z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
                  <div className="px-2.5 py-1.5 border-b border-civic-navy-800">
                    <p className="font-bold text-white leading-tight">{user?.fullName || 'Dr. Sarah Jenkins'}</p>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">{user?.email || 'admin@civicsense.gov'}</p>
                    <p className="text-[10px] text-civic-teal-400 font-semibold mt-1">Ward 01 • Operations Admin</p>
                  </div>

                  <button
                    onClick={() => {
                      setIsAdminMenuOpen(false);
                      navigate('/settings');
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-300 hover:text-white hover:bg-civic-navy-800 rounded-lg text-left transition-colors cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Officer Profile & Permissions</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsAdminMenuOpen(false);
                      navigate('/notifications');
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 text-slate-300 hover:text-white hover:bg-civic-navy-800 rounded-lg text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Bell className="w-3.5 h-3.5 text-slate-400" />
                      <span>Notifications</span>
                    </div>
                    {unreadNotifications > 0 && (
                      <span className="px-1.5 py-0.5 bg-red-600 text-white text-[9px] font-bold rounded-full">
                        {unreadNotifications}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      setIsAdminMenuOpen(false);
                      navigate('/settings');
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-300 hover:text-white hover:bg-civic-navy-800 rounded-lg text-left transition-colors cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 text-slate-400" />
                    <span>Account Preferences</span>
                  </button>

                  <div className="pt-1 border-t border-civic-navy-800">
                    <button
                      onClick={() => {
                        setIsAdminMenuOpen(false);
                        logout();
                        navigate('/login');
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-red-400 hover:text-red-300 hover:bg-red-950/40 rounded-lg text-left font-bold transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Admin Button Trigger (Matches Image) */}
              <button
                type="button"
                onClick={() => setIsAdminMenuOpen(!isAdminMenuOpen)}
                className="w-full px-3 py-2 rounded-xl bg-civic-navy-900/80 hover:bg-civic-navy-850 border border-civic-navy-800 text-xs flex items-center justify-between cursor-pointer transition-colors group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-civic-navy-950 border border-civic-navy-800 flex items-center justify-center text-civic-teal-400">
                    <Shield className="w-3.5 h-3.5 text-civic-teal-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-white capitalize leading-tight group-hover:text-civic-teal-300 transition-colors">
                      Municipal Admin
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium">Role-based access enabled</p>
                  </div>
                </div>
                {isAdminMenuOpen ? (
                  <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>
            </>
          )}
        </div>
      </aside>

      {/* Citizen Account Modal */}
      <CitizenAccountModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
      />
    </>
  );
};
