import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { friendlyError } from '../lib/errors';

export type RegisterResult =
  | { ok: true; needsConfirmation: boolean }
  | { ok: false; error: string };

// Custom hook con toda la logica de Supabase Auth.
export function useSupabaseAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    // Sesion guardada de una entrada anterior.
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
    });
    // Login, logout, refresco de token y cambios de perfil.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? friendlyError(error) : null;
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<RegisterResult> => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
      });
      if (error) return { ok: false, error: friendlyError(error) };
      // Con "Confirm email" activo, Supabase crea el usuario pero no abre sesion.
      return { ok: true, needsConfirmation: !data.session };
    },
    []
  );

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  // Recarga el usuario (por ejemplo, despues de cambiar el avatar).
  const refreshUser = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) setUser(data.user);
  }, []);

  return { user, loading, login, register, logout, refreshUser };
}
