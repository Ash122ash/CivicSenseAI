import { Incident } from './incident';

export type TaskStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'REVIEW_REQUESTED'
  | 'REWORK_REQUIRED'
  | 'COMPLETED'
  | 'CANCELLED';

export interface TaskStatusHistory {
  status: TaskStatus;
  timestamp: string;
  actor: string;
  note?: string;
}

export type TaskHistoryEvent = TaskStatusHistory;

export interface MaintenanceTask {
  id: string;
  incidentId: string;
  incident?: Incident;
  title: string;
  status: TaskStatus;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  assignedWorkerName?: string;
  assignedWorkerEmail?: string;
  instructions: string;
  deadline: string;
  createdAt: string;
  resolvedAt?: string;
  evidencePhotoUrl?: string;
  evidenceNotes?: string;
  evidenceQualityJson?: string;
  verificationNotes?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  reworkReason?: string;
  statusHistory?: TaskStatusHistory[];
}
