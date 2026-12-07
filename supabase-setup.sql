-- Ejecuta este archivo en Supabase > SQL Editor.
-- Después crea tu usuario en Authentication > Users y añade su UUID al final.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on table public.admin_users from anon, authenticated;
grant select on table public.admin_users to authenticated;

drop policy if exists "Administradores leen su membresia" on public.admin_users;
create policy "Administradores leen su membresia"
on public.admin_users for select
to authenticated
using ((select auth.uid()) = user_id);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create table if not exists public.service_images (
  id uuid primary key default gen_random_uuid(),
  service text not null check (service in ('tarot', 'henna', 'bisuteria', 'esotericos')),
  title text not null check (char_length(title) between 1 and 80),
  alt_text text not null check (char_length(alt_text) between 1 and 160),
  storage_path text not null unique,
  image_url text not null,
  sort_order integer not null default 0 check (sort_order between 0 and 999),
  active boolean not null default true,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now()
);

create index if not exists service_images_public_order_idx
on public.service_images (service, active, sort_order, created_at desc);

alter table public.service_images enable row level security;
revoke all on table public.service_images from anon, authenticated;
grant select on table public.service_images to anon;
grant select, insert, update, delete on table public.service_images to authenticated;

drop policy if exists "Publico lee imagenes activas" on public.service_images;
drop policy if exists "Visitantes leen imagenes activas" on public.service_images;
create policy "Visitantes leen imagenes activas"
on public.service_images for select
to anon, authenticated
using (active = true);

drop policy if exists "Administradores leen todas las imagenes" on public.service_images;
create policy "Administradores leen todas las imagenes"
on public.service_images for select
to authenticated
using ((select public.is_admin()));

drop policy if exists "Administradores insertan imagenes" on public.service_images;
create policy "Administradores insertan imagenes"
on public.service_images for insert
to authenticated
with check ((select public.is_admin()) and created_by = (select auth.uid()));

drop policy if exists "Administradores actualizan imagenes" on public.service_images;
create policy "Administradores actualizan imagenes"
on public.service_images for update
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Administradores eliminan imagenes" on public.service_images;
create policy "Administradores eliminan imagenes"
on public.service_images for delete
to authenticated
using ((select public.is_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'service-images',
  'service-images',
  true,
  6291456,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Administradores leen archivos" on storage.objects;
create policy "Administradores leen archivos"
on storage.objects for select
to authenticated
using (bucket_id = 'service-images' and (select public.is_admin()));

drop policy if exists "Administradores suben archivos" on storage.objects;
create policy "Administradores suben archivos"
on storage.objects for insert
to authenticated
with check (bucket_id = 'service-images' and (select public.is_admin()));

drop policy if exists "Administradores actualizan archivos" on storage.objects;
create policy "Administradores actualizan archivos"
on storage.objects for update
to authenticated
using (bucket_id = 'service-images' and (select public.is_admin()))
with check (bucket_id = 'service-images' and (select public.is_admin()));

drop policy if exists "Administradores eliminan archivos" on storage.objects;
create policy "Administradores eliminan archivos"
on storage.objects for delete
to authenticated
using (bucket_id = 'service-images' and (select public.is_admin()));

-- PASO FINAL: reemplaza el correo, descomenta y ejecuta después de crear el usuario.
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'TU_CORREO@EJEMPLO.COM'
-- on conflict (user_id) do nothing;

-- PARA AUTORIZAR OTRO USUARIO ADMINISTRADOR:
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'OTRO_CORREO@EJEMPLO.COM'
-- on conflict (user_id) do nothing;

-- PARA RETIRAR EL ACCESO DE UN USUARIO:
-- delete from public.admin_users
-- where user_id = (select id from auth.users where email = 'CORREO@EJEMPLO.COM');

-- PARA REVISAR LOS USUARIOS AUTORIZADOS DESDE SQL EDITOR:
-- select u.email, a.created_at
-- from public.admin_users a
-- join auth.users u on u.id = a.user_id
-- order by a.created_at;
