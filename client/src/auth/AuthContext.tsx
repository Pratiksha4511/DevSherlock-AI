import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { ApiError, requestApi } from '../api/api.js';

type AuthUser = {
  id: string;
  username: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  sessionError: string;
  refreshSession: () => Promise<void>;
  login: (credentials: { username: string; password: string }) => Promise<void>;
  register: (credentials: { username: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function credentialsRequest(path: string, credentials: { username: string; password: string }) {
  return requestApi(`/api/auth/${path}`, {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');

  const refreshSession = useCallback(async () => {
    setLoading(true);
    setSessionError('');
    try {
      const { data } = await requestApi('/api/auth/me');
      setUser(data.user);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setUser(null);
      } else {
        setSessionError(error instanceof Error ? error.message : 'Unable to verify your session');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const login = async (credentials: { username: string; password: string }) => {
    const { data } = await credentialsRequest('login', credentials);
    setSessionError('');
    setUser(data.user);
  };

  const register = async (credentials: { username: string; password: string }) => {
    const { data } = await credentialsRequest('register', credentials);
    setSessionError('');
    setUser(data.user);
  };

  const logout = async () => {
    await requestApi('/api/auth/logout', { method: 'POST' });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, sessionError, refreshSession, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
