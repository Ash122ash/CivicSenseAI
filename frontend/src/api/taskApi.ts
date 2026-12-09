import { MaintenanceTask, TaskStatus, TaskHistoryEvent } from '../types/task';
import { incidentApi } from './incidentApi';
import { notificationApi } from './notificationApi';
import { apiRequest } from './apiClient';

const DEMO_TASKS: MaintenanceTask[] = [
  {
    id: 'TASK-2026-4820',
    incidentId: 'CS-2026-00182',
    title: 'Emergency Pothole Patching - Arterial Lane',
    status: 'REVIEW_REQUESTED',
    priority: 'CRITICAL',
    assignedWorkerName: 'Rahul Kumar (Crew Alpha)',
    assignedWorkerEmail: 'worker.rahul@civicsense.gov',
    instructions: 'Compact base layer with gravel aggregate, apply cold-mix asphalt, and compact with mechanical tamper. Place high-visibility cones until curing.',
    deadline: '2026-10-12T18:00:00Z',
    createdAt: '2026-10-07T14:40:00Z',
    evidencePhotoUrl: 'https://images.unsplash.com/photo-1584467735871-8e85353a8413?w=800',
    evidenceNotes: 'Pothole excavated to solid base, backfilled with hot polymer-modified bituminous mix, compacted to grade level (0mm deviation). Safety cones removed after cure.',
    statusHistory: [
      { status: 'ASSIGNED', timestamp: '2026-10-07T14:40:00Z', actor: 'Dr. Sarah Jenkins', note: 'Dispatched to Crew Alpha under 24hr Critical SLA.' },
      { status: 'IN_PROGRESS', timestamp: '2026-10-07T16:10:00Z', actor: 'Rahul Kumar (Crew Alpha)', note: 'Crew arrived on-site with compaction equipment.' },
      { status: 'REVIEW_REQUESTED', timestamp: '2026-10-08T11:20:00Z', actor: 'Rahul Kumar (Crew Alpha)', note: 'Repairs completed. Uploaded completion photo and diagnostic checklist.' },
    ],
  },
  {
    id: 'TASK-2026-4821',
    incidentId: 'CS-2026-00183',
    title: 'High-Volume Drainage Sump Clearing & Dewatering',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    assignedWorkerName: 'Rahul Kumar (Crew Alpha)',
    assignedWorkerEmail: 'worker.rahul@civicsense.gov',
    instructions: 'Deploy dewatering mobile pump (capacity > 5000 L/min) and clear culvert grate from leaves and plastic debris.',
    deadline: '2026-10-12T12:00:00Z',
    createdAt: '2026-10-07T13:00:00Z',
    statusHistory: [
      { status: 'ASSIGNED', timestamp: '2026-10-07T13:00:00Z', actor: 'Dr. Sarah Jenkins' },
      { status: 'IN_PROGRESS', timestamp: '2026-10-07T14:30:00Z', actor: 'Rahul Kumar (Crew Alpha)', note: 'Pump operating at 4200 L/min.' },
    ],
  },
  {
    id: 'TASK-2026-4822',
    incidentId: 'CS-2026-00185',
    title: 'Streetlight Pole Straightening & Electrical Insulation',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    assignedWorkerName: 'Priya Sharma (Crew Beta)',
    assignedWorkerEmail: 'worker.priya@civicsense.gov',
    instructions: 'Isolate breaker at transformer panel, replace damaged junction box, and check grounding resistance.',
    deadline: '2026-10-12T16:00:00Z',
    createdAt: '2026-10-07T08:30:00Z',
    statusHistory: [
      { status: 'ASSIGNED', timestamp: '2026-10-07T08:30:00Z', actor: 'Dr. Sarah Jenkins' },
      { status: 'IN_PROGRESS', timestamp: '2026-10-07T09:45:00Z', actor: 'Priya Sharma (Crew Beta)' },
    ],
  },
  {
    id: 'TASK-2026-4819',
    incidentId: 'CS-2026-00186',
    title: 'Bituminous Sealant Application for Longitudinal Cracks',
    status: 'COMPLETED',
    priority: 'LOW',
    assignedWorkerName: 'Priya Sharma (Crew Beta)',
    assignedWorkerEmail: 'worker.priya@civicsense.gov',
    instructions: 'Clean cracks with compressed air and inject elastomeric hot-pour sealant.',
    deadline: '2026-10-06T18:00:00Z',
    createdAt: '2026-10-05T10:00:00Z',
    resolvedAt: '2026-10-06T16:15:00Z',
    evidencePhotoUrl: 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?w=800',
    evidenceNotes: 'Crack sealing completed successfully along 30m stretch.',
    verifiedBy: 'Dr. Sarah Jenkins',
    verifiedAt: '2026-10-06T16:30:00Z',
    verificationNotes: 'Audit verified: seal is tight with no bubbling.',
    statusHistory: [
      { status: 'ASSIGNED', timestamp: '2026-10-05T10:00:00Z', actor: 'Dr. Sarah Jenkins' },
      { status: 'IN_PROGRESS', timestamp: '2026-10-05T11:00:00Z', actor: 'Priya Sharma' },
      { status: 'REVIEW_REQUESTED', timestamp: '2026-10-06T15:00:00Z', actor: 'Priya Sharma' },
      { status: 'COMPLETED', timestamp: '2026-10-06T16:30:00Z', actor: 'Dr. Sarah Jenkins', note: 'Quality confirmed.' },
    ],
  },
];

let tasks = [...DEMO_TASKS];

function formatBackendTask(raw: any): MaintenanceTask {
  let history: TaskHistoryEvent[] = [];
  if (raw.statusHistory && Array.isArray(raw.statusHistory)) {
    history = raw.statusHistory;
  } else if (raw.statusHistoryJson) {
    try {
      history = JSON.parse(raw.statusHistoryJson);
    } catch {
      history = [];
    }
  }

  return {
    ...raw,
    statusHistory: history,
  };
}

export const taskApi = {
  getTasks: async (): Promise<MaintenanceTask[]> => {
    try {
      const res = await apiRequest<any[]>('/tasks');
      const formatted = res.map(formatBackendTask);
      tasks = formatted;
      return formatted;
    } catch {
      return tasks;
    }
  },

  getVerificationQueue: async (): Promise<MaintenanceTask[]> => {
    try {
      const res = await apiRequest<any[]>('/tasks/verification-queue');
      return res.map(formatBackendTask);
    } catch {
      return tasks.filter((t) => t.status === 'REVIEW_REQUESTED');
    }
  },

  getTasksForWorker: async (workerEmail: string): Promise<MaintenanceTask[]> => {
    try {
      const url = workerEmail ? `/tasks?workerEmail=${encodeURIComponent(workerEmail)}` : '/tasks';
      const res = await apiRequest<any[]>(url);
      return res.map(formatBackendTask);
    } catch {
      return tasks.filter(
        (t) =>
          !workerEmail ||
          t.assignedWorkerEmail === workerEmail ||
          t.status === 'ASSIGNED' ||
          t.status === 'IN_PROGRESS' ||
          t.status === 'REWORK_REQUIRED'
      );
    }
  },

  assignTask: async (
    incidentId: string,
    workerName: string,
    workerEmail: string,
    instructions: string,
    deadline: string,
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'HIGH'
  ): Promise<MaintenanceTask> => {
    try {
      const res = await apiRequest<any>('/tasks', {
        method: 'POST',
        body: JSON.stringify({
          incidentId,
          title: `Maintenance Dispatch for ${incidentId}`,
          priority,
          workerEmail,
          workerName,
          instructions,
          deadline,
          actor: 'Dr. Sarah Jenkins (Municipal Admin)',
        }),
      });
      const formatted = formatBackendTask(res);
      tasks.unshift(formatted);
      return formatted;
    } catch (err) {
      console.warn('Backend task creation fallback', err);
      const newTask: MaintenanceTask = {
        id: `TASK-2026-${Math.floor(4000 + Math.random() * 1000)}`,
        incidentId,
        title: `Maintenance Dispatch for ${incidentId}`,
        status: 'ASSIGNED',
        priority,
        assignedWorkerName: workerName,
        assignedWorkerEmail: workerEmail,
        instructions,
        deadline,
        createdAt: new Date().toISOString(),
        statusHistory: [
          {
            status: 'ASSIGNED',
            timestamp: new Date().toISOString(),
            actor: 'Dr. Sarah Jenkins (Municipal Admin)',
            note: `Work order dispatched to ${workerName}`,
          },
        ],
      };
      tasks.unshift(newTask);

      try {
        await incidentApi.updateStatus(incidentId, 'ASSIGNED');
      } catch {}

      return newTask;
    }
  },

  reassignTask: async (
    taskId: string,
    newWorkerName: string,
    newWorkerEmail: string,
    reason: string
  ): Promise<MaintenanceTask> => {
    try {
      const res = await apiRequest<any>(`/tasks/${taskId}/reassign`, {
        method: 'POST',
        body: JSON.stringify({
          newWorkerEmail,
          newWorkerName,
          reason,
          actor: 'Dr. Sarah Jenkins',
        }),
      });
      const formatted = formatBackendTask(res);
      const idx = tasks.findIndex((t) => t.id === taskId);
      if (idx !== -1) tasks[idx] = formatted;
      return formatted;
    } catch {
      const index = tasks.findIndex((t) => t.id === taskId);
      if (index !== -1) {
        const history = tasks[index].statusHistory || [];
        history.push({
          status: 'ASSIGNED',
          timestamp: new Date().toISOString(),
          actor: 'Dr. Sarah Jenkins',
          note: `Reassigned from ${tasks[index].assignedWorkerName || 'Previous crew'} to ${newWorkerName}. Reason: ${reason}`,
        });

        tasks[index] = {
          ...tasks[index],
          assignedWorkerName: newWorkerName,
          assignedWorkerEmail: newWorkerEmail,
          statusHistory: history,
        };
        return tasks[index];
      }
      throw new Error('Task not found');
    }
  },

  updateTaskStatus: async (
    taskId: string,
    status: TaskStatus,
    evidencePhotoUrl?: string,
    evidenceNotes?: string
  ): Promise<MaintenanceTask> => {
    try {
      if (evidencePhotoUrl || evidenceNotes) {
        const res = await apiRequest<any>(`/tasks/${taskId}/evidence`, {
          method: 'POST',
          body: JSON.stringify({
            photoUrl: evidencePhotoUrl,
            notes: evidenceNotes,
            actor: 'Field Worker',
          }),
        });
        return formatBackendTask(res);
      } else {
        const res = await apiRequest<any>(`/tasks/${taskId}/status?status=${status}&actor=Field%20Worker`, {
          method: 'PATCH',
        });
        return formatBackendTask(res);
      }
    } catch {
      const index = tasks.findIndex((t) => t.id === taskId);
      if (index !== -1) {
        const history = tasks[index].statusHistory || [];
        history.push({
          status,
          timestamp: new Date().toISOString(),
          actor: tasks[index].assignedWorkerName || 'Field Crew',
          note: evidenceNotes,
        });

        tasks[index] = {
          ...tasks[index],
          status,
          ...(evidencePhotoUrl ? { evidencePhotoUrl } : {}),
          ...(evidenceNotes ? { evidenceNotes } : {}),
          ...(status === 'COMPLETED' ? { resolvedAt: new Date().toISOString() } : {}),
          statusHistory: history,
        };

        if (status === 'IN_PROGRESS') {
          incidentApi.updateStatus(tasks[index].incidentId, 'IN_PROGRESS').catch(() => {});
        } else if (status === 'REVIEW_REQUESTED') {
          incidentApi.updateStatus(tasks[index].incidentId, 'SUBMITTED_FOR_VERIFICATION').catch(() => {});
        } else if (status === 'COMPLETED') {
          incidentApi.updateStatus(tasks[index].incidentId, 'RESOLVED').catch(() => {});
        }

        return tasks[index];
      }
      throw new Error('Task not found');
    }
  },

  verifyResolution: async (
    taskId: string,
    approved: boolean,
    notes: string,
    reviewerName = 'Dr. Sarah Jenkins'
  ): Promise<MaintenanceTask> => {
    try {
      const res = await apiRequest<any>(`/tasks/${taskId}/verify`, {
        method: 'POST',
        body: JSON.stringify({
          verifier: reviewerName,
          notes,
          approved,
          reworkReason: approved ? null : notes,
        }),
      });

      const formatted = formatBackendTask(res);

      // Emit citizen or worker notification
      if (approved) {
        notificationApi.addNotification({
          title: 'Infrastructure Defect Resolved & Verified',
          message: `Your reported issue ${formatted.incidentId} has been successfully repaired by municipal crews and verified by municipal engineering inspectors.`,
          category: 'RESOLVED',
          incidentId: formatted.incidentId,
          actionUrl: `/incidents/${formatted.incidentId}`,
        });
      } else {
        notificationApi.addNotification({
          title: `Rework Required on Task ${taskId}`,
          message: `Inspector returned task ${taskId} for rework: "${notes}". Please re-inspect and upload new completion evidence.`,
          category: 'ALERT',
          incidentId: formatted.incidentId,
          actionUrl: '/admin/assignments',
        });
      }

      return formatted;
    } catch {
      const index = tasks.findIndex((t) => t.id === taskId);
      if (index !== -1) {
        const current = tasks[index];
        const history = current.statusHistory || [];

        if (approved) {
          history.push({
            status: 'COMPLETED',
            timestamp: new Date().toISOString(),
            actor: reviewerName,
            note: `Resolution Verified & Approved: ${notes}`,
          });

          tasks[index] = {
            ...current,
            status: 'COMPLETED',
            resolvedAt: new Date().toISOString(),
            verifiedBy: reviewerName,
            verifiedAt: new Date().toISOString(),
            verificationNotes: notes,
            statusHistory: history,
          };

          incidentApi.updateStatus(current.incidentId, 'RESOLVED').catch(() => {});

          notificationApi.addNotification({
            title: 'Infrastructure Defect Resolved & Verified',
            message: `Your reported issue ${current.incidentId} has been successfully repaired by municipal crews and verified by municipal engineering inspectors.`,
            category: 'RESOLVED',
            incidentId: current.incidentId,
            actionUrl: `/incidents/${current.incidentId}`,
          });
        } else {
          history.push({
            status: 'REWORK_REQUIRED',
            timestamp: new Date().toISOString(),
            actor: reviewerName,
            note: `Returned for Rework: ${notes}`,
          });

          tasks[index] = {
            ...current,
            status: 'REWORK_REQUIRED',
            reworkReason: notes,
            statusHistory: history,
          };

          incidentApi.updateStatus(current.incidentId, 'REWORK_REQUIRED').catch(() => {});

          notificationApi.addNotification({
            title: `Rework Required on Task ${taskId}`,
            message: `Inspector returned task ${taskId} for rework: "${notes}". Please re-inspect and upload new completion evidence.`,
            category: 'ALERT',
            incidentId: current.incidentId,
            actionUrl: '/admin/assignments',
          });
        }

        return tasks[index];
      }
      throw new Error('Task not found');
    }
  },
};
