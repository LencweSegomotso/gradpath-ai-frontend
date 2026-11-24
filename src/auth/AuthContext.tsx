import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { clearSession, loadSession, refreshSession, saveSession } from '@/auth/authService';
import { ensureSeedAccounts } from '@/auth/seedAccounts';
import type { AuthUser } from '@/auth/types';

type AuthContextValue = {
  user: AuthUser | null;
  signIn: (user: AuthUser, remember: boolean) => void;
  updateUser: (user: AuthUser) => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => loadSession());
  useEffect(() => { void ensureSeedAccounts(); }, []);
  const signIn = (next: AuthUser, remember: boolean) => {
    saveSession(next, remember);
    setUser(next);
  };
  const updateUser = (next: AuthUser) => {
    refreshSession(next);
    setUser(next);
  };
  const signOut = () => {
    clearSession();
    setUser(null);
  };
  return <AuthContext.Provider value={{ user, signIn, updateUser, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}

export function useCurrentUser() {
  const { user } = useAuth();
  if (!user) throw new Error('No signed-in user is available');
  return user;
}
