import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types/user';

export interface RegisterData {
  fullName: string;
  email: string;
  password?: string;
  role: 'CITIZEN' | 'FIELD_WORKER';
  wardId?: string;
  department?: string;
  phone?: string;
}

interface AuthContextType {
  user: User | null;
  role: UserRole;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password?: string, roleHint?: UserRole) => Promise<User>;
  register: (data: RegisterData) => Promise<User>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
}

export const DEMO_USERS: Record<string, User> = {
  // 1 Admin
  'admin@civicsense.gov': {
    id: 'u-admin-01',
    email: 'admin@civicsense.gov',
    fullName: 'Dr. Sarah Jenkins',
    role: 'MUNICIPAL_ADMIN',
    wardId: 'WARD-01',
    department: 'Urban Infrastructure & Public Works',
    phone: '+91 98110 12345',
  },
  // 2 Field Crew Workers
  'worker.rahul@civicsense.gov': {
    id: 'u-worker-01',
    email: 'worker.rahul@civicsense.gov',
    fullName: 'Rahul Kumar (Crew Alpha)',
    role: 'FIELD_WORKER',
    wardId: 'WARD-12',
    department: 'Road Maintenance & Asphalt Rapid Dispatch',
    phone: '+91 98450 11223',
  },
  'worker.priya@civicsense.gov': {
    id: 'u-worker-02',
    email: 'worker.priya@civicsense.gov',
    fullName: 'Priya Sharma (Crew Beta)',
    role: 'FIELD_WORKER',
    wardId: 'WARD-04',
    department: 'Electrical & Street Lighting Repairs',
    phone: '+91 98450 44556',
  },
  // 2 Citizens
  'citizen@example.com': {
    id: 'u-citizen-01',
    email: 'citizen@example.com',
    fullName: 'Alex Mercer',
    role: 'CITIZEN',
    wardId: 'WARD-12',
    department: 'Resident Citizen',
    phone: '+91 98765 43210',
  },
  'citizen.ananya@example.com': {
    id: 'u-citizen-02',
    email: 'citizen.ananya@example.com',
    fullName: 'Ananya Sen',
    role: 'CITIZEN',
    wardId: 'WARD-04',
    department: 'Resident Citizen',
    phone: '+91 98765 99887',
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    if (localStorage.getItem('civicsense_logged_out') === 'true') {
      return null;
    }
    const saved = localStorage.getItem('civicsense_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return DEMO_USERS['citizen@example.com'];
  });

  const [token, setToken] = useState<string | null>(() => {
    if (localStorage.getItem('civicsense_logged_out') === 'true') {
      return null;
    }
    return localStorage.getItem('civicsense_token') || 'demo-jwt-token-active';
  });

  const getRegisteredUsers = (): Record<string, User> => {
    try {
      const stored = localStorage.getItem('civicsense_registered_users');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  };

  const login = async (email: string, password = 'Password123!', roleHint?: UserRole): Promise<User> => {
    localStorage.removeItem('civicsense_logged_out');
    const normalizedEmail = email.trim().toLowerCase();
    const registered = getRegisteredUsers();

    let matchedUser: User;
    if (DEMO_USERS[normalizedEmail]) {
      matchedUser = DEMO_USERS[normalizedEmail];
    } else if (registered[normalizedEmail]) {
      matchedUser = registered[normalizedEmail];
    } else if (roleHint) {
      matchedUser = {
        id: `u-${Date.now()}`,
        email: normalizedEmail,
        fullName: roleHint === 'FIELD_WORKER' ? 'Field Operator' : roleHint === 'MUNICIPAL_ADMIN' ? 'Municipal Staff' : 'Resident Citizen',
        role: roleHint,
        wardId: 'WARD-12',
      };
    } else if (normalizedEmail.includes('worker') || normalizedEmail.includes('crew')) {
      matchedUser = DEMO_USERS['worker.rahul@civicsense.gov'];
    } else if (normalizedEmail.includes('admin')) {
      matchedUser = DEMO_USERS['admin@civicsense.gov'];
    } else {
      matchedUser = DEMO_USERS['citizen@example.com'];
    }

    // Try backend authentication for JWT token if available
    let jwtToken = 'jwt-session-' + Date.now();
    try {
      const resp = await fetch('http://localhost:8085/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, password }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.token) {
          jwtToken = data.token;
        }
        if (data && data.user) {
          matchedUser = {
            id: data.user.id || matchedUser.id,
            email: data.user.email || matchedUser.email,
            fullName: data.user.fullName || matchedUser.fullName,
            role: data.user.role || matchedUser.role,
            wardId: data.user.wardId || matchedUser.wardId,
            department: matchedUser.department,
            phone: matchedUser.phone,
          };
        }
      }
    } catch {
      // Backend unavailable; proceed with state token
    }

    setUser(matchedUser);
    setToken(jwtToken);
    localStorage.setItem('civicsense_user', JSON.stringify(matchedUser));
    localStorage.setItem('civicsense_token', jwtToken);
    return matchedUser;
  };

  const register = async (data: RegisterData): Promise<User> => {
    localStorage.removeItem('civicsense_logged_out');
    const normalizedEmail = data.email.trim().toLowerCase();

    // Call backend API to persist in backend database
    let backendId = `u-${Date.now()}`;
    let jwtToken = 'jwt-session-' + Date.now();
    try {
      const resp = await fetch('http://localhost:8085/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: normalizedEmail,
          password: data.password || 'Password123!',
          fullName: data.fullName,
          role: data.role,
          wardId: data.wardId || 'WARD-12',
          department: data.department || (data.role === 'FIELD_WORKER' ? 'Field Rapid Operations' : 'Resident Citizen'),
          phone: data.phone || '+91 98450 00000',
        }),
      });

      if (resp.ok) {
        const resJson = await resp.json();
        if (resJson?.user?.id) backendId = resJson.user.id;
        if (resJson?.token) jwtToken = resJson.token;
      }
    } catch (err) {
      console.warn('Backend register sync warning:', err);
    }

    const newUser: User = {
      id: backendId,
      email: normalizedEmail,
      fullName: data.fullName,
      role: data.role,
      wardId: data.wardId || 'WARD-12',
      department: data.department || (data.role === 'FIELD_WORKER' ? 'Field Rapid Operations' : 'Resident Citizen'),
      phone: data.phone || '+91 98450 00000',
      status: 'ACTIVE',
      activeTasksCount: 0,
      lastActive: 'Just registered',
    };

    // Store in local registered users pool
    const registered = getRegisteredUsers();
    registered[normalizedEmail] = newUser;
    localStorage.setItem('civicsense_registered_users', JSON.stringify(registered));

    // Automatically set as active user
    setUser(newUser);
    setToken(jwtToken);
    localStorage.setItem('civicsense_user', JSON.stringify(newUser));
    localStorage.setItem('civicsense_token', jwtToken);

    return newUser;
  };

  const logout = () => {
    localStorage.setItem('civicsense_logged_out', 'true');
    setUser(null);
    setToken(null);
    localStorage.removeItem('civicsense_user');
    localStorage.removeItem('civicsense_token');
  };

  const switchRole = (newRole: UserRole) => {
    localStorage.removeItem('civicsense_logged_out');
    let targetUser: User;
    if (newRole === 'MUNICIPAL_ADMIN') {
      targetUser = DEMO_USERS['admin@civicsense.gov'];
    } else if (newRole === 'FIELD_WORKER') {
      targetUser = DEMO_USERS['worker.rahul@civicsense.gov'];
    } else {
      targetUser = DEMO_USERS['citizen@example.com'];
    }
    setUser(targetUser);
    localStorage.setItem('civicsense_user', JSON.stringify(targetUser));
  };

  useEffect(() => {
    if (user) {
      localStorage.setItem('civicsense_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('civicsense_user');
      localStorage.removeItem('civicsense_token');
    }
  }, [user]);

  const role = user ? user.role : 'CITIZEN';

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        token,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

