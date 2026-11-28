-- UAO Where: tabla de reportes del campus.
-- Pegar en Supabase > SQL Editor y ejecutar.

create table if not exists public.reportes (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  user_id       uuid not null default auth.uid() references auth.users(id) on delete cascade,
  categoria     text not null check (categoria in ('Obstáculo','Infraestructura','Otro')),
  descripcion   text not null check (char_length(descripcion) between 3 and 280),
  latitud       double precision not null,
  longitud      double precision not null,
  accel_x       double precision not null,
  accel_y       double precision not null,
  accel_z       double precision not null,
  elevation     double precision not null,
  temperatura_c double precision not null,
  humedad_pct   double precision not null
);

alter table public.reportes enable row level security;

drop policy if exists "autenticados leen reportes" on public.reportes;
create policy "autenticados leen reportes"
  on public.reportes for select to authenticated using (true);

drop policy if exists "cada usuario crea los suyos" on public.reportes;
create policy "cada usuario crea los suyos"
  on public.reportes for insert to authenticated
  with check (auth.uid() = user_id);

-- Sin este grant, algunos proyectos responden "permission denied for table reportes".
grant select, insert on public.reportes to authenticated;
