import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types/user';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, role?: UserRole) => void;
  logout: () => void;
  switchRole: (role: UserRole) => void;
}

const PRESET_USERS: Record<UserRole, User> = {
  MUNICIPAL_ADMIN: {
    id: 'u-admin-01',
    email: 'admin@civicsense.gov',
    fullName: 'Dr. Sarah Jenkins',
    role: 'MUNICIPAL_ADMIN',
    wardId: 'WARD-01',
  },
  SUPER_ADMIN: {
    id: 'u-super-01',
    email: 'superadmin@civicsense.gov',
    fullName: 'Chief Commissioner V. Nair',
    role: 'SUPER_ADMIN',
    wardId: 'WARD-01',
  },
  FIELD_WORKER: {
    id: 'u-worker-01',
    email: 'worker.rahul@civicsense.gov',
    fullName: 'Rahul Kumar (Crew Alpha)',
    role: 'FIELD_WORKER',
    wardId: 'WARD-12',
  },
  CITIZEN: {
    id: 'u-citizen-01',
    email: 'citizen@example.com',
    fullName: 'Alex Mercer',
    role: 'CITIZEN',
    wardId: 'WARD-12',
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('civicsense_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return PRESET_USERS.MUNICIPAL_ADMIN;
      }
    }
    return PRESET_USERS.MUNICIPAL_ADMIN;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('civicsense_token') || 'demo-jwt-token-active';
  });

  const login = (email: string, roleHint?: UserRole) => {
    let matchedUser: User;
    if (roleHint && PRESET_USERS[roleHint]) {
      matchedUser = PRESET_USERS[roleHint];
    } else if (email.includes('worker')) {
      matchedUser = PRESET_USERS.FIELD_WORKER;
    } else if (email.includes('citizen')) {
      matchedUser = PRESET_USERS.CITIZEN;
    } else {
      matchedUser = PRESET_USERS.MUNICIPAL_ADMIN;
    }

    const mockToken = 'mock-jwt-token-authenticated';
    setUser(matchedUser);
    setToken(mockToken);
    localStorage.setItem('civicsense_user', JSON.stringify(matchedUser));
    localStorage.setItem('civicsense_token', mockToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('civicsense_user');
    localStorage.removeItem('civicsense_token');
  };

  const switchRole = (newRole: UserRole) => {
    const targetUser = PRESET_USERS[newRole];
    setUser(targetUser);
    localStorage.setItem('civicsense_user', JSON.stringify(targetUser));
  };

  useEffect(() => {
    if (user) {
      localStorage.setItem('civicsense_user', JSON.stringify(user));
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
