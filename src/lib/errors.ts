// Traduce los mensajes mas comunes de Supabase al espanol.
export function friendlyError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String((err as { message?: string })?.message ?? err);
  const map: [RegExp, string][] = [
    [/invalid login credentials/i, 'Email o password incorrectos.'],
    [/email not confirmed/i, 'Debes confirmar tu email antes de entrar (revisa tu correo).'],
    [/user already registered/i, 'Ya existe una cuenta con ese email.'],
    [/password should be at least/i, 'El password debe tener al menos 6 caracteres.'],
    [/unable to validate email|invalid format/i, 'El email no es valido.'],
    [/rate limit/i, 'Demasiados intentos. Espera un momento y vuelve a intentar.'],
    [/failed to fetch|network/i, 'No hay conexion con Supabase. Revisa internet y el .env.'],
    [/permission denied for table/i, 'Falta el GRANT de la tabla tasks para authenticated. Corre de nuevo supabase/schema.sql.'],
    [/row-level security/i, 'Supabase bloqueo la operacion (RLS). Revisa que corriste supabase/schema.sql.'],
    [/bucket not found/i, 'No existe el bucket "avatars". Corre supabase/schema.sql.'],
    [/relation .*tasks.* does not exist|could not find the table/i, 'No existe la tabla tasks. Corre supabase/schema.sql.'],
  ];
  for (const [re, text] of map) if (re.test(msg)) return text;
  return msg || 'Ocurrio un error inesperado.';
}
