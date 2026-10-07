import { MaintenanceTask, TaskStatus } from '../types/task';

const DEMO_TASKS: MaintenanceTask[] = [
  {
    id: 'TASK-2026-4821',
    incidentId: 'CS-2026-00182',
    title: 'Emergency Pothole Patching - Arterial Lane',
    status: 'ASSIGNED',
    priority: 'CRITICAL',
    assignedWorkerName: 'Rahul Kumar (Crew Alpha)',
    assignedWorkerEmail: 'worker.rahul@civicsense.gov',
    instructions: 'Compact base layer with gravel aggregate, apply cold-mix asphalt, and compact with mechanical tamper. Place high-visibility cones until curing.',
    deadline: '2026-10-09T18:00:00Z',
    createdAt: '2026-10-07T14:40:00Z',
  },
  {
    id: 'TASK-2026-4822',
    incidentId: 'CS-2026-00183',
    title: 'High-Volume Drainage Sump Clearing & Dewatering',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    assignedWorkerName: 'Rahul Kumar (Crew Alpha)',
    assignedWorkerEmail: 'worker.rahul@civicsense.gov',
    instructions: 'Deploy dewatering mobile pump (capacity > 5000 L/min) and clear culvert grate from leaves and plastic debris.',
    deadline: '2026-10-08T12:00:00Z',
    createdAt: '2026-10-07T13:00:00Z',
  },
  {
    id: 'TASK-2026-4823',
    incidentId: 'CS-2026-00185',
    title: 'Streetlight Pole Straightening & Electrical Insulation',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    assignedWorkerName: 'Priya Sharma (Crew Beta)',
    assignedWorkerEmail: 'worker.priya@civicsense.gov',
    instructions: 'Isolate breaker at transformer panel, replace damaged junction box, and check grounding resistance.',
    deadline: '2026-10-08T16:00:00Z',
    createdAt: '2026-10-07T08:30:00Z',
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
  },
];

let tasks = [...DEMO_TASKS];

export const taskApi = {
  getTasks: async (): Promise<MaintenanceTask[]> => {
    return tasks;
  },

  getTasksForWorker: async (workerEmail: string): Promise<MaintenanceTask[]> => {
    return tasks.filter(
      (t) => !workerEmail || t.assignedWorkerEmail === workerEmail || t.status === 'ASSIGNED' || t.status === 'IN_PROGRESS'
    );
  },

  assignTask: async (
    incidentId: string,
    workerName: string,
    workerEmail: string,
    instructions: string,
    deadline: string
  ): Promise<MaintenanceTask> => {
    const newTask: MaintenanceTask = {
      id: `TASK-2026-${Math.floor(4000 + Math.random() * 1000)}`,
      incidentId,
      title: `Maintenance Dispatch for ${incidentId}`,
      status: 'ASSIGNED',
      priority: 'HIGH',
      assignedWorkerName: workerName,
      assignedWorkerEmail: workerEmail,
      instructions,
      deadline,
      createdAt: new Date().toISOString(),
    };
    tasks.unshift(newTask);
    return newTask;
  },

  updateTaskStatus: async (
    taskId: string,
    status: TaskStatus,
    evidencePhotoUrl?: string,
    evidenceNotes?: string
  ): Promise<MaintenanceTask> => {
    const index = tasks.findIndex((t) => t.id === taskId);
    if (index !== -1) {
      tasks[index] = {
        ...tasks[index],
        status,
        ...(evidencePhotoUrl ? { evidencePhotoUrl } : {}),
        ...(evidenceNotes ? { evidenceNotes } : {}),
        ...(status === 'COMPLETED' ? { resolvedAt: new Date().toISOString() } : {}),
      };
      return tasks[index];
    }
    throw new Error('Task not found');
  },
};
