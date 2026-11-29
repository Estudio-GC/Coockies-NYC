-- Cookies NYC: estructura de la base en Supabase.
-- Pegar todo en Supabase > SQL Editor > New query y tocar "Run".

-- 1) Tabla única donde la app guarda todo (clientes, pedidos, ventas, compras, etc.)
create table if not exists public.docs (
  col        text not null,
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (col, id)
);

-- 2) Lista de correos que pueden usar la app
create table if not exists public.usuarios_permitidos (
  email text primary key
);

-- 3) Seguridad: solo los correos de la lista pueden leer y escribir
alter table public.docs enable row level security;
alter table public.usuarios_permitidos enable row level security;

create or replace function public.es_usuario_permitido() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.usuarios_permitidos
                 where lower(email) = lower(auth.jwt() ->> 'email'));
$$;

drop policy if exists "docs solo usuarios permitidos" on public.docs;
create policy "docs solo usuarios permitidos" on public.docs
  for all to authenticated
  using (public.es_usuario_permitido())
  with check (public.es_usuario_permitido());

-- 3b) Permisos de acceso a la API (necesario si "Grant API access to new tables" está desactivado)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.docs to authenticated;
grant execute on function public.es_usuario_permitido() to authenticated;

-- 4) Fecha de modificación automática
create or replace function public.docs_touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists docs_touch on public.docs;
create trigger docs_touch before update on public.docs
  for each row execute function public.docs_touch();

-- 5) Cambios en vivo (lo que se carga en el celular aparece en la compu)
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;

-- 6) Tu correo (cambiarlo por el que vas a usar para ingresar)
insert into public.usuarios_permitidos (email) values ('TU-CORREO@ejemplo.com')
on conflict do nothing;
