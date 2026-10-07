import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/user';
import {
  Bell,
  Search,
  User as UserIcon,
  LogOut,
  Sparkles,
  CheckCheck,
} from 'lucide-react';

export const Topbar: React.FC = () => {
  const { user, role, switchRole, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);

  const notifications = [
    {
      id: 1,
      title: 'Incident CS-2026-00182 Verified',
      time: '12m ago',
      desc: 'AI categorized as Critical Pothole. SLA dispatched to Crew Alpha.',
    },
    {
      id: 2,
      title: 'High Risk Alert: Ward 12',
      time: '1h ago',
      desc: 'Waterlogging probability exceeds 84% following rainfall forecast.',
    },
    {
      id: 3,
      title: 'Task #4819 Marked Completed',
      time: '3h ago',
      desc: 'Priya Sharma uploaded repair evidence for crack sealant.',
    },
  ];

  return (
    <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-20 px-6 flex items-center justify-between shadow-xs">
      {/* Search Input */}
      <div className="flex items-center gap-3 w-96">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search incident ID, ward, road, or category..."
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-civic-navy-700 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Role Quick Switcher for Capstone Demonstration */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200">
          <span className="text-[10px] font-bold text-slate-500 uppercase px-1.5">
            Role:
          </span>
          {(['MUNICIPAL_ADMIN', 'FIELD_WORKER', 'CITIZEN'] as UserRole[]).map((r) => {
            const isActive = role === r;
            const label =
              r === 'MUNICIPAL_ADMIN'
                ? 'Admin'
                : r === 'FIELD_WORKER'
                ? 'Worker'
                : 'Citizen';
            return (
              <button
                key={r}
                onClick={() => switchRole(r)}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-md transition-all ${
                  isActive
                    ? 'bg-civic-navy-800 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              if (showNotifications) setUnreadCount(0);
            }}
            className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-elevated border border-slate-200 py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                <h5 className="text-xs font-bold text-slate-800">In-App Notifications</h5>
                <button
                  onClick={() => setUnreadCount(0)}
                  className="text-[11px] text-civic-teal-700 hover:underline flex items-center gap-1"
                >
                  <CheckCheck className="w-3 h-3" /> Mark read
                </button>
              </div>
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} className="p-3 hover:bg-slate-50 text-xs transition-colors">
                    <p className="font-semibold text-slate-800">{n.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{n.desc}</p>
                    <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Identity & Logout */}
        <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-civic-navy-100 border border-civic-navy-200 flex items-center justify-center text-civic-navy-800 font-bold text-xs">
            {user?.fullName?.charAt(0) || 'U'}
          </div>
          <div className="text-left hidden sm:block">
            <p className="text-xs font-bold text-slate-900 leading-tight">
              {user?.fullName || 'Guest Citizen'}
            </p>
            <p className="text-[10px] text-slate-500 font-mono">
              {user?.email || 'citizen@example.com'}
            </p>
          </div>
          <button
            onClick={logout}
            title="Sign out"
            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg transition-colors ml-1"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
