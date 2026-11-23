-- Challenge 08 (Clase 09 - Supabase): tabla tasks con RLS, realtime y bucket avatars.
-- Pegar completo en Supabase -> SQL Editor -> New query -> Run.
-- Se puede correr varias veces: no falla si algo ya existe.

-- 1. Tabla de tareas ---------------------------------------------------------
create table if not exists public.tasks (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '',
  completed boolean not null default false,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  created_at timestamptz not null default now()
);

-- Permisos de tabla para el rol "authenticated". Los proyectos nuevos de
-- Supabase ya no los dan solos a las tablas creadas por SQL; sin esto la app
-- recibe "permission denied for table tasks" aunque la RLS este bien.
grant select, insert, update, delete on public.tasks to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- 2. RLS: cada usuario solo ve y modifica sus propias tareas ------------------
alter table public.tasks enable row level security;

drop policy if exists "ver mis tareas" on public.tasks;
create policy "ver mis tareas" on public.tasks
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "crear mis tareas" on public.tasks;
create policy "crear mis tareas" on public.tasks
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "editar mis tareas" on public.tasks;
create policy "editar mis tareas" on public.tasks
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists "borrar mis tareas" on public.tasks;
create policy "borrar mis tareas" on public.tasks
  for delete to authenticated using ((select auth.uid()) = user_id);

-- 3. Realtime: la lista se actualiza en vivo ----------------------------------
-- (el bloque evita el error si la tabla ya estaba en la publicacion)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'tasks'
  ) then
    alter publication supabase_realtime add table public.tasks;
  end if;
end $$;

-- 4. Storage: bucket publico "avatars" (la foto de perfil se ve con su URL) ---
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Cada usuario solo escribe en su carpeta: avatars/<su uid>/...
drop policy if exists "subir a mi carpeta" on storage.objects;
create policy "subir a mi carpeta" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
-- upsert (reemplazar la foto) necesita poder leer y actualizar el archivo.
drop policy if exists "leer mis archivos" on storage.objects;
create policy "leer mis archivos" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists "reemplazar mis archivos" on storage.objects;
create policy "reemplazar mis archivos" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists "eliminar mis archivos" on storage.objects;
create policy "eliminar mis archivos" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
