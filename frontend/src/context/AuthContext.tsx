import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest, getStoredToken, inferPortalRoleFromPath, setStoredToken } from '../lib/api';
import { TechnicianProfile, User } from '../types';

interface AuthContextValue {
  user: User | null;
  technicianProfile: TechnicianProfile | null;
  loading: boolean;
  refreshSession: () => Promise<void>;
  setSession: (token: string, user: User, technicianProfile?: TechnicianProfile | null) => void;
  logout: () => Promise<void>;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [technicianProfile, setTechnicianProfile] = useState<TechnicianProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState('Bengaluru');

  const refreshSession = useCallback(async () => {
    const portalRole = inferPortalRoleFromPath();
    const token = getStoredToken(portalRole);

    if (!token && portalRole) {
      setUser(null);
      setTechnicianProfile(null);
      setLoading(false);
      return;
    }

    try {
      const data = await apiRequest<{ user: User; technicianProfile: TechnicianProfile | null }>('/auth/me');
      setUser(data.user);
      setTechnicianProfile(data.technicianProfile || null);
    } catch {
      if (token) {
        setStoredToken(null, portalRole);
      }
      setUser(null);
      setTechnicianProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const setSession = useCallback(
    (token: string, nextUser: User, nextTechProfile: TechnicianProfile | null = null) => {
      setStoredToken(token, nextUser.role);
      setUser(nextUser);
      setTechnicianProfile(nextTechProfile);
    },
    []
  );

  const logout = useCallback(async () => {
    const roleToClear = user?.role ?? inferPortalRoleFromPath();
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session regardless
    }
    setStoredToken(null, roleToClear);
    setUser(null);
    setTechnicianProfile(null);
  }, [user?.role]);

  return (
    <AuthContext.Provider
      value={{
        user,
        technicianProfile,
        loading,
        refreshSession,
        setSession,
        logout,
        selectedCity,
        setSelectedCity,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
