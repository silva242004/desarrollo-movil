import { useCallback, useEffect, useState } from 'react';
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { friendlyError } from '../lib/errors';
import type { Task, TaskInput } from '../types';

export type RealtimeStatus = 'connecting' | 'live' | 'offline';

const sortTasks = (list: Task[]) =>
  [...list].sort((a, b) => b.created_at.localeCompare(a.created_at));

// CRUD de la tabla tasks + suscripcion Realtime ("live list").
// La RLS de Supabase garantiza que solo llegan las tareas del usuario.
export function useSupabaseTasks(userId: string | null) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [realtime, setRealtime] = useState<RealtimeStatus>('connecting');

  const fetchTasks = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });
    setLoading(false);
    if (error) {
      setError(friendlyError(error));
      return;
    }
    setError(null);
    setTasks(data as Task[]);
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setTasks([]);
      return;
    }
    fetchTasks();

    // Cada cambio en la tabla (desde este telefono, otro dispositivo o el
    // dashboard de Supabase) se refleja en la lista sin recargar.
    const channel = supabase
      .channel(`tasks-${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks' },
        (payload: RealtimePostgresChangesPayload<Task>) => {
          setTasks((current) => {
            if (payload.eventType === 'INSERT') {
              const row = payload.new;
              if (row.user_id !== userId || current.some((t) => t.id === row.id)) return current;
              return sortTasks([row, ...current]);
            }
            if (payload.eventType === 'UPDATE') {
              const row = payload.new;
              return current.map((t) => (t.id === row.id ? row : t));
            }
            // DELETE: solo llega la llave primaria.
            const oldId = (payload.old as Partial<Task>).id;
            return current.filter((t) => t.id !== oldId);
          });
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setRealtime('live');
          // Por si algo cambio mientras el canal se reconectaba.
          fetchTasks();
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          setRealtime('offline');
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, fetchTasks]);

  // Las funciones actualizan la lista local de una vez con lo que responde
  // Supabase; el evento de Realtime que llega despues no la duplica.
  const addTask = useCallback(async (input: TaskInput) => {
    const { data, error } = await supabase.from('tasks').insert(input).select().single();
    if (error) return friendlyError(error);
    setTasks((cur) => (cur.some((t) => t.id === data.id) ? cur : sortTasks([data as Task, ...cur])));
    return null;
  }, []);

  const updateTask = useCallback(async (id: number, changes: Partial<TaskInput & { completed: boolean }>) => {
    const { data, error } = await supabase.from('tasks').update(changes).eq('id', id).select().single();
    if (error) return friendlyError(error);
    setTasks((cur) => cur.map((t) => (t.id === id ? (data as Task) : t)));
    return null;
  }, []);

  const toggleTask = useCallback(
    (task: Task) => updateTask(task.id, { completed: !task.completed }),
    [updateTask]
  );

  const deleteTask = useCallback(async (id: number) => {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) return friendlyError(error);
    setTasks((cur) => cur.filter((t) => t.id !== id));
    return null;
  }, []);

  return { tasks, loading, error, realtime, fetchTasks, addTask, updateTask, toggleTask, deleteTask };
}
