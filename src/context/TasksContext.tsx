import { createContext, type ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useSupabaseTasks } from '../hooks/useSupabaseTasks';

export type TasksContextValue = ReturnType<typeof useSupabaseTasks>;

// Contexto de tareas: la misma lista (y la suscripcion realtime) se
// comparte entre la lista, el formulario y el detalle.
export const TasksContext = createContext<TasksContextValue | null>(null);

export function TasksProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const value = useSupabaseTasks(user?.id ?? null);
  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}
