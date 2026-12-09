import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { notificationApi } from '../api/notificationApi';
import { CitizenNotification, NotificationCategory } from '../types/notification';
import {
  Bell,
  CheckCheck,
  Trash2,
  CheckCircle2,
  Clock,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  Filter,
  FileText,
  ShieldAlert,
  HardHat,
} from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<CitizenNotification[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>('ALL');

  const loadNotifications = () => {
    setNotifications(notificationApi.getNotifications());
  };

  useEffect(() => {
    loadNotifications();
    const handleUpdate = () => loadNotifications();
    window.addEventListener('civicsense_notifications_updated', handleUpdate);
    return () => {
      window.removeEventListener('civicsense_notifications_updated', handleUpdate);
    };
  }, []);

  const handleMarkAsRead = (id: string) => {
    notificationApi.markAsRead(id);
    loadNotifications();
  };

  const handleMarkAllRead = () => {
    notificationApi.markAllAsRead();
    loadNotifications();
  };

  const handleDelete = (id: string) => {
    notificationApi.deleteNotification(id);
    loadNotifications();
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const filtered = notifications.filter((n) => {
    if (filterCategory === 'ALL') return true;
    if (filterCategory === 'UNREAD') return !n.isRead;
    return n.category === filterCategory;
  });

  const getCategoryIcon = (cat: NotificationCategory) => {
    switch (cat) {
      case 'RESOLVED':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case 'DISPATCH':
        return <HardHat className="w-4 h-4 text-amber-500" />;
      case 'AI_ANALYSIS':
        return <Sparkles className="w-4 h-4 text-purple-600" />;
      case 'ALERT':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'SUBMISSION':
      default:
        return <FileText className="w-4 h-4 text-civic-teal-600" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950">In-App Notifications</h1>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold">
                {unreadCount} unread
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time updates regarding your submitted complaints, AI pipeline classifications, and dispatch SLAs.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors self-start sm:self-auto"
          >
            <CheckCheck className="w-4 h-4 text-civic-teal-600" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-slate-200 text-xs font-semibold overflow-x-auto gap-4">
        {[
          { key: 'ALL', label: 'All Notifications' },
          { key: 'UNREAD', label: `Unread (${unreadCount})` },
          { key: 'RESOLVED', label: 'Resolutions' },
          { key: 'DISPATCH', label: 'Field Dispatches' },
          { key: 'AI_ANALYSIS', label: 'AI Verifications' },
          { key: 'ALERT', label: 'Ward Advisories' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilterCategory(tab.key)}
            className={`pb-2.5 transition-colors border-b-2 whitespace-nowrap ${
              filterCategory === tab.key
                ? 'border-civic-navy-800 text-civic-navy-900 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Bell className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">No notifications to display</h3>
          <p className="text-xs text-slate-500">
            You are fully caught up! New updates on your submitted reports will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className={`p-4 rounded-xl border transition-all ${
                item.isRead
                  ? 'bg-white border-slate-200'
                  : 'bg-civic-teal-50/40 border-civic-teal-200 shadow-2xs'
              } flex items-start justify-between gap-4`}
            >
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
                  {getCategoryIcon(item.category)}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-slate-900">{item.title}</h4>
                    {!item.isRead && (
                      <span className="w-2 h-2 rounded-full bg-civic-teal-600 inline-block" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-xl">{item.message}</p>

                  <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-1">
                    <span>{new Date(item.timestamp).toLocaleString()}</span>
                    {item.incidentId && (
                      <Link
                        to={item.actionUrl || `/incidents/${item.incidentId}`}
                        className="text-civic-navy-800 font-bold hover:underline flex items-center gap-1"
                      >
                        <span>View Incident {item.incidentId}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!item.isRead && (
                  <button
                    onClick={() => handleMarkAsRead(item.id)}
                    className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                    title="Mark as read"
                  >
                    <CheckCheck className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                  title="Remove notification"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
