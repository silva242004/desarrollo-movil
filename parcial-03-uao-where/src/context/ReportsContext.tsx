import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { supabase } from '../helpers/supabaseClient';
import { dbError } from '../helpers/errors';
import type { NuevoReporte, Reporte } from '../helpers/types';
import { useAuth } from '../hooks/useAuth';

export interface ReportsContextValue {
  reports: Reporte[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  createReport: (data: NuevoReporte) => Promise<Reporte>;
  focusId: number | null;
  clearFocus: () => void;
}

export const ReportsContext = createContext<ReportsContextValue | null>(null);

export function ReportsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [reports, setReports] = useState<Reporte[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<number | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('reportes')
      .select('*')
      .order('created_at', { ascending: false });
    if (err) setError(dbError(err));
    else setReports((data ?? []) as Reporte[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (user) reload();
    else {
      setReports([]);
      setFocusId(null);
    }
  }, [user, reload]);

  const createReport = useCallback(
    async (input: NuevoReporte) => {
      if (!user) throw new Error('Tu sesión expiró. Vuelve a iniciar sesión.');
      const { data, error: err } = await supabase
        .from('reportes')
        .insert({ ...input, user_id: user.id })
        .select()
        .single();
      if (err) throw new Error(dbError(err));
      const created = data as Reporte;
      setReports((prev) => [created, ...prev.filter((r) => r.id !== created.id)]);
      setFocusId(created.id);
      return created;
    },
    [user]
  );

  const clearFocus = useCallback(() => setFocusId(null), []);

  const value = useMemo(
    () => ({ reports, loading, error, reload, createReport, focusId, clearFocus }),
    [reports, loading, error, reload, createReport, focusId, clearFocus]
  );

  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}
