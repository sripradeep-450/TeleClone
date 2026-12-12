import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '@/services/api';
import { User } from '@/types';
import { useTheme } from './ThemeContext';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  setSession: (token: string, user: User) => void;
  updateUser: (user: User) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('teleclone_token')
  );
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(token));
  const { setTheme } = useTheme();

  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem('teleclone_token');
    if (!storedToken) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const me = await authApi.getMe();
      setUser(me);
      if (me.themePreference) {
        setTheme(me.themePreference);
      }
    } catch {
      localStorage.removeItem('teleclone_token');
      setToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [setTheme]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const setSession = useCallback(
    (newToken: string, newUser: User) => {
      localStorage.setItem('teleclone_token', newToken);
      setToken(newToken);
      setUser(newUser);
      if (newUser.themePreference) {
        setTheme(newUser.themePreference);
      }
    },
    [setTheme]
  );

  const updateUser = useCallback((updated: User) => {
    setUser(updated);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network failure during logout
    } finally {
      localStorage.removeItem('teleclone_token');
      setToken(null);
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, setSession, updateUser, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
