export type NotificationCategory =
  | 'SUBMISSION'
  | 'AI_ANALYSIS'
  | 'DISPATCH'
  | 'STATUS_CHANGE'
  | 'RESOLVED'
  | 'ALERT';

export interface CitizenNotification {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  incidentId?: string;
  timestamp: string;
  isRead: boolean;
  actionUrl?: string;
}
