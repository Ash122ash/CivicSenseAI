import { Incident } from './incident';

export type TaskStatus = 'PENDING' | 'ASSIGNED' | 'IN_PROGRESS' | 'REVIEW_REQUESTED' | 'COMPLETED' | 'CANCELLED';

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
}
