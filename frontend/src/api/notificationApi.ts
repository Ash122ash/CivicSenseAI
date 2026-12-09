import { CitizenNotification } from '../types/notification';

const STORAGE_KEY = 'civicsense_citizen_notifications';

const INITIAL_NOTIFICATIONS: CitizenNotification[] = [
  {
    id: 'notif-1',
    title: 'Work Completed & Resolved',
    message: 'Your report CS-2026-00186 for Longitudinal Asphalt Fatigue Cracks on Tech Corridor Link Road has been marked as resolved.',
    category: 'RESOLVED',
    incidentId: 'CS-2026-00186',
    timestamp: new Date(Date.now() - 1000 * 60 * 35).toISOString(), // 35 mins ago
    isRead: false,
    actionUrl: '/incidents/CS-2026-00186',
  },
  {
    id: 'notif-2',
    title: 'Field Crew Dispatched',
    message: 'Municipal Crew Alpha has been assigned to investigate and repair Damaged Streetlight Pole (CS-2026-00185).',
    category: 'DISPATCH',
    incidentId: 'CS-2026-00185',
    timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(), // 3 hours ago
    isRead: false,
    actionUrl: '/incidents/CS-2026-00185',
  },
  {
    id: 'notif-3',
    title: 'AI Vision Verification Complete',
    message: 'Your report CS-2026-00182 was analyzed by YOLOv8: Classified as Critical Pothole with 96.2% confidence. 24h SLA activated.',
    category: 'AI_ANALYSIS',
    incidentId: 'CS-2026-00182',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(), // 6 hours ago
    isRead: false,
    actionUrl: '/incidents/CS-2026-00182',
  },
  {
    id: 'notif-4',
    title: 'Severe Rainfall Advisory: Ward 12',
    message: 'Municipal monsoon advisory: High probability of localized waterlogging near Indiranagar underpass over the next 24 hours.',
    category: 'ALERT',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(), // 22 hours ago
    isRead: true,
  },
  {
    id: 'notif-5',
    title: 'Complaint Logged Successfully',
    message: 'Ticket CS-2026-00184 (Overflowing Municipal Dumpster) has been logged and queued for inspection by Ward 04 sanitation officers.',
    category: 'SUBMISSION',
    incidentId: 'CS-2026-00184',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    isRead: true,
    actionUrl: '/incidents/CS-2026-00184',
  },
];

function getStoredNotifications(): CitizenNotification[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('Failed to parse stored notifications', err);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_NOTIFICATIONS));
  return INITIAL_NOTIFICATIONS;
}

function saveNotifications(notifications: CitizenNotification[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  // Dispatch custom window event for instant reactivity across components
  window.dispatchEvent(new Event('civicsense_notifications_updated'));
}

export const notificationApi = {
  getNotifications: (): CitizenNotification[] => {
    return getStoredNotifications();
  },

  getUnreadCount: (): number => {
    const list = getStoredNotifications();
    return list.filter((n) => !n.isRead).length;
  },

  markAsRead: (id: string): void => {
    const list = getStoredNotifications();
    const updated = list.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    saveNotifications(updated);
  },

  markAllAsRead: (): void => {
    const list = getStoredNotifications();
    const updated = list.map((n) => ({ ...n, isRead: true }));
    saveNotifications(updated);
  },

  deleteNotification: (id: string): void => {
    const list = getStoredNotifications();
    const updated = list.filter((n) => n.id !== id);
    saveNotifications(updated);
  },

  addNotification: (notification: Omit<CitizenNotification, 'id' | 'timestamp' | 'isRead'>): CitizenNotification => {
    const list = getStoredNotifications();
    const newItem: CitizenNotification = {
      ...notification,
      id: `notif-${Date.now()}`,
      timestamp: new Date().toISOString(),
      isRead: false,
    };
    saveNotifications([newItem, ...list]);
    return newItem;
  },
};
