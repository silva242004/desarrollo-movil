import { createClient } from '@supabase/supabase-js';

// Una sola instancia del cliente para toda la app (Clase 09).
const url: string = import.meta.env.VITE_SUPABASE_URL ?? '';
const key: string = import.meta.env.VITE_SUPABASE_KEY ?? '';

export const isSupabaseConfigured = Boolean(url && key);

// Si falta el .env se crea igual con valores de relleno para que la app
// cargue y muestre el aviso de configuracion en vez de una pantalla en blanco.
export const supabase = createClient(
  url || 'https://example.supabase.co',
  key || 'missing-key',
  {
    auth: {
      persistSession: true, // la sesion queda guardada: no pide login otra vez
      autoRefreshToken: true,
      detectSessionInUrl: false, // en el telefono no hay redireccion por URL
    },
  }
);

export const AVATARS_BUCKET = 'avatars';
