import { createContext, type ReactNode } from 'react';
import { useSupabaseAuth } from '../hooks/useSupabaseAuth';

export type AuthContextValue = ReturnType<typeof useSupabaseAuth>;

// Contexto de sesion: login, registro, logout y usuario actual.
export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useSupabaseAuth();
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}
