import { User, UserRole } from '../types/user';
import { apiRequest } from './apiClient';

const INITIAL_USERS: User[] = [
  {
    id: 'u-admin-01',
    email: 'admin@civicsense.gov',
    fullName: 'Dr. Sarah Jenkins',
    role: 'MUNICIPAL_ADMIN',
    wardId: 'WARD-01',
    department: 'Urban Infrastructure & Public Works',
    phone: '+91 98110 12345',
    status: 'ACTIVE',
    activeTasksCount: 0,
    lastActive: 'Just now',
  },
  {
    id: 'u-admin-02',
    email: 'commissioner.patel@civicsense.gov',
    fullName: 'A. Patel (Zonal Officer)',
    role: 'MUNICIPAL_ADMIN',
    wardId: 'WARD-12',
    department: 'Zonal Municipal Directorate',
    phone: '+91 98110 54321',
    status: 'ACTIVE',
    activeTasksCount: 0,
    lastActive: '12 mins ago',
  },
  {
    id: 'u-worker-01',
    email: 'worker.rahul@civicsense.gov',
    fullName: 'Rahul Kumar (Crew Alpha)',
    role: 'FIELD_WORKER',
    wardId: 'WARD-12',
    department: 'Road Maintenance & Asphalt Rapid Dispatch',
    phone: '+91 98450 11223',
    status: 'ACTIVE',
    activeTasksCount: 2,
    lastActive: 'Active in field (Ward 12)',
  },
  {
    id: 'u-worker-02',
    email: 'worker.priya@civicsense.gov',
    fullName: 'Priya Sharma (Crew Beta)',
    role: 'FIELD_WORKER',
    wardId: 'WARD-01',
    department: 'Electrical & Street Lighting Repairs',
    phone: '+91 98450 44556',
    status: 'ACTIVE',
    activeTasksCount: 1,
    lastActive: 'Active in field (Ward 01)',
  },
  {
    id: 'u-worker-03',
    email: 'worker.suresh@civicsense.gov',
    fullName: 'Suresh Menon (Crew Gamma)',
    role: 'FIELD_WORKER',
    wardId: 'WARD-04',
    department: 'Drainage & Stormwater Culvert Services',
    phone: '+91 98450 77889',
    status: 'ACTIVE',
    activeTasksCount: 0,
    lastActive: 'Depot Standby',
  },
  {
    id: 'u-citizen-01',
    email: 'citizen@example.com',
    fullName: 'Alex Mercer',
    role: 'CITIZEN',
    wardId: 'WARD-12',
    department: 'Resident Citizen',
    phone: '+91 98765 43210',
    status: 'ACTIVE',
    activeTasksCount: 0,
    lastActive: '1 hour ago',
  },
];

let usersList = [...INITIAL_USERS];

export const userApi = {
  getUsers: async (): Promise<User[]> => {
    try {
      const res = await apiRequest<User[]>('/users');
      usersList = res;
      return res;
    } catch {
      return usersList;
    }
  },

  addUser: async (newUser: Omit<User, 'id'>): Promise<User> => {
    try {
      const res = await apiRequest<User>('/users', {
        method: 'POST',
        body: JSON.stringify(newUser),
      });
      usersList.unshift(res);
      return res;
    } catch {
      const user: User = {
        ...newUser,
        id: `u-${Date.now().toString().slice(-4)}`,
        status: newUser.status || 'ACTIVE',
        activeTasksCount: 0,
        lastActive: 'Invited / Pending login',
      };
      usersList.unshift(user);
      return user;
    }
  },

  updateUserStatus: async (id: string, status: 'ACTIVE' | 'ON_LEAVE' | 'INACTIVE'): Promise<User> => {
    try {
      await apiRequest<any>(`/users/${id}/status?status=${status}`, { method: 'PATCH' });
    } catch {}

    const idx = usersList.findIndex((u) => u.id === id || u.email === id);
    if (idx !== -1) {
      usersList[idx] = { ...usersList[idx], status };
      return usersList[idx];
    }
    throw new Error('User not found');
  },

  updateUserWard: async (id: string, wardId: string, department?: string): Promise<User> => {
    try {
      await apiRequest<any>(`/users/${id}/ward?wardId=${wardId}`, { method: 'PATCH' });
    } catch {}

    const idx = usersList.findIndex((u) => u.id === id || u.email === id);
    if (idx !== -1) {
      usersList[idx] = {
        ...usersList[idx],
        wardId,
        ...(department ? { department } : {}),
      };
      return usersList[idx];
    }
    throw new Error('User not found');
  },
};
