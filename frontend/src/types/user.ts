export type UserRole = 'CITIZEN' | 'FIELD_WORKER' | 'MUNICIPAL_ADMIN';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  wardId?: string;
  department?: string;
  phone?: string;
  status?: 'ACTIVE' | 'ON_LEAVE' | 'INACTIVE';
  activeTasksCount?: number;
  lastActive?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
