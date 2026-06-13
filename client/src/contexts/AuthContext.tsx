import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { api } from '../api/client';

interface User {
  email: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem('token');
      if (!raw) return null;
      const payload = JSON.parse(atob(raw.split('.')[1]));
      return { email: payload.email, role: payload.role };
    } catch {
      return null;
    }
  });

  const login = useCallback(async (email: string, password: string) => {
    const result = await api.login(email, password);
    localStorage.setItem('token', result.token);
    setToken(result.token);
    try {
      const payload = JSON.parse(atob(result.token.split('.')[1]));
      setUser({ email: payload.email, role: payload.role });
    } catch {
      setUser({ email, role: 'unknown' });
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
