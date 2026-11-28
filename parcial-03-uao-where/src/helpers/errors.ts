function messageOf(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'object' && err && 'message' in err) return String((err as { message: unknown }).message);
  return String(err ?? '');
}

const AUTH_ERRORS: [RegExp, string][] = [
  [/invalid login credentials/i, 'Correo o contraseña incorrectos.'],
  [/user already registered|already been registered/i, 'Ese correo ya está registrado. Inicia sesión.'],
  [/password should be at least|weak password/i, 'La contraseña debe tener al menos 6 caracteres.'],
  [/email not confirmed/i, 'Tu correo no está confirmado. Desactiva "Confirm email" en Supabase.'],
  [/unable to validate email|invalid format|email address .* is invalid/i, 'El correo no es válido.'],
  [/rate limit|too many/i, 'Demasiados intentos. Espera un momento e inténtalo de nuevo.'],
  [/failed to fetch|network|load failed/i, 'Sin conexión con el servidor. Revisa tu internet.'],
];

const DB_ERRORS: [RegExp, string][] = [
  [/failed to fetch|network|load failed/i, 'Sin conexión con el servidor. Revisa tu internet.'],
  [/could not find the table|relation .* does not exist/i, 'No existe la tabla reportes. Ejecuta supabase/schema.sql.'],
  [/permission denied/i, 'Sin permisos sobre la tabla reportes. Ejecuta supabase/schema.sql.'],
  [/row-level security/i, 'Supabase rechazó el reporte (RLS). Vuelve a iniciar sesión.'],
  [/jwt expired|invalid jwt/i, 'Tu sesión expiró. Vuelve a iniciar sesión.'],
  [/check constraint/i, 'Algún dato del reporte no es válido.'],
];

function translate(err: unknown, table: [RegExp, string][], fallback: string) {
  const msg = messageOf(err);
  for (const [re, text] of table) if (re.test(msg)) return text;
  return msg || fallback;
}

export const authError = (err: unknown) => translate(err, AUTH_ERRORS, 'No se pudo completar la operación.');
export const dbError = (err: unknown) => translate(err, DB_ERRORS, 'Ocurrió un error con la base de datos.');
