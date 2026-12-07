-- =====================================================
--  Pegar todo esto en Supabase → SQL Editor → Run
-- =====================================================

-- Una invitación = un link (ej.: una pareja o una familia).
create table if not exists public.invitaciones (
  grupo         text primary key,        -- nombre interno del grupo, ej.: "Ale y Negro"
  codigo        text unique not null default substr(md5(random()::text || clock_timestamp()::text), 1, 12),
  telefono      text,                    -- opcional, para organizar los envíos
  cancion       text,
  mensaje       text,
  respondido_en timestamptz,
  creado_en     timestamptz default now()
);

-- Cada persona invitada, con su grupo.
create table if not exists public.personas (
  id         bigint generated always as identity primary key,
  grupo      text not null references public.invitaciones(grupo) on update cascade on delete cascade,
  nombre     text not null,              -- nombre completo, ej.: "Alejandra Ripoll"
  apodo      text,                       -- como la llaman, ej.: "Ale" (si queda vacío se usa el primer nombre)
  asiste     boolean,                    -- null = todavía no respondió
  dieta      text,                       -- De todo / Vegetariano/a / Vegano/a / Celíaco/a / Otra
  dieta_otra text,
  creado_en  timestamptz default now()
);

-- Al cargar una persona con un grupo nuevo, la invitación (y su código) se crea sola.
create or replace function public.crear_invitacion() returns trigger
language plpgsql as $$
begin
  insert into public.invitaciones (grupo) values (new.grupo) on conflict (grupo) do nothing;
  return new;
end $$;

drop trigger if exists personas_crear_invitacion on public.personas;
create trigger personas_crear_invitacion before insert or update of grupo on public.personas
  for each row execute function public.crear_invitacion();

-- Seguridad: con la clave pública nadie puede leer ni editar las tablas directamente.
alter table public.invitaciones enable row level security;
alter table public.personas     enable row level security;

-- El sitio solo puede leer UNA invitación por su código...
create or replace function public.get_invite(p_codigo text)
returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'cancion',    i.cancion,
    'mensaje',    i.mensaje,
    'respondido', i.respondido_en is not null,
    'personas',   coalesce((
      select json_agg(json_build_object(
               'id', p.id, 'nombre', p.nombre, 'apodo', nullif(trim(p.apodo), ''),
               'asiste', p.asiste, 'dieta', p.dieta, 'dieta_otra', p.dieta_otra)
             order by p.id)
      from personas p where p.grupo = i.grupo), '[]'::json))
  from invitaciones i where i.codigo = p_codigo;
$$;

-- ...y guardar las respuestas de las personas de ESA invitación.
create or replace function public.submit_rsvp(
  p_codigo text, p_personas jsonb, p_cancion text, p_mensaje text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_grupo text;
  r jsonb;
  v_asiste boolean;
begin
  select grupo into v_grupo from invitaciones where codigo = p_codigo;
  if not found or jsonb_typeof(p_personas) <> 'array' or jsonb_array_length(p_personas) > 30 then
    return false;
  end if;

  for r in select * from jsonb_array_elements(p_personas) loop
    v_asiste := (r->>'asiste')::boolean;
    update personas set
      asiste     = v_asiste,
      dieta      = case when v_asiste and r->>'dieta' in ('De todo','Vegetariano/a','Vegano/a','Celíaco/a','Otra')
                        then r->>'dieta' end,
      dieta_otra = case when v_asiste and r->>'dieta' = 'Otra'
                        then left(nullif(trim(r->>'dieta_otra'), ''), 300) end
    where id = (r->>'id')::bigint and grupo = v_grupo;
  end loop;

  update invitaciones set
    cancion       = left(nullif(trim(p_cancion), ''), 300),
    mensaje       = left(nullif(trim(p_mensaje), ''), 1000),
    respondido_en = now()
  where grupo = v_grupo;
  return true;
end $$;

revoke all on function public.get_invite(text) from public;
revoke all on function public.submit_rsvp(text, jsonb, text, text) from public;
grant execute on function public.get_invite(text) to anon, authenticated;
grant execute on function public.submit_rsvp(text, jsonb, text, text) to anon, authenticated;


-- =====================================================
--  PANEL DE LOS NOVIOS (página /panel, con contraseña)
-- =====================================================
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.ajustes (
  id          int primary key default 1 check (id = 1),
  clave_panel text            -- contraseña del panel, guardada encriptada
);
insert into public.ajustes (id) values (1) on conflict do nothing;
alter table public.ajustes enable row level security;

create or replace function public.panel_datos(p_clave text)
returns json
language plpgsql stable security definer set search_path = public, extensions as $$
declare v_hash text;
begin
  select clave_panel into v_hash from ajustes where id = 1;
  if v_hash is null or p_clave is null or crypt(p_clave, v_hash) <> v_hash then
    perform pg_sleep(1);      -- frena a quien intente adivinar la contraseña
    return null;
  end if;
  return json_build_object(
    'invitaciones', coalesce((select json_agg(json_build_object(
        'grupo', i.grupo, 'codigo', i.codigo, 'telefono', i.telefono,
        'mensaje', i.mensaje, 'respondido_en', i.respondido_en) order by i.grupo)
      from invitaciones i), '[]'::json),
    'personas', coalesce((select json_agg(json_build_object(
        'grupo', p.grupo, 'nombre', p.nombre, 'apodo', p.apodo, 'asiste', p.asiste,
        'dieta', p.dieta, 'dieta_otra', p.dieta_otra) order by p.grupo, p.id)
      from personas p), '[]'::json));
end $$;

revoke all on function public.panel_datos(text) from public;
grant execute on function public.panel_datos(text) to anon, authenticated;

-- ► Elegí la contraseña del panel: cambiá el texto y corré SOLO esta línea.
--   (Para cambiarla más adelante, corré la línea de nuevo con otra.)
-- update public.ajustes set clave_panel = extensions.crypt('ACÁ-LA-CONTRASEÑA', extensions.gen_salt('bf')) where id = 1;


-- =====================================================
--  CONSULTAS ÚTILES (seleccionar una y correrla)
-- =====================================================

-- 1) Links para mandar (cambiá TU-SITIO por la dirección de tu página):
-- select i.grupo, i.telefono, count(p.id) as personas,
--        'https://TU-SITIO.vercel.app/?i=' || i.codigo as link
-- from invitaciones i left join personas p using (grupo)
-- group by i.grupo, i.telefono, i.codigo order by i.grupo;

-- 2) Resumen:
-- select
--   count(*)                               as invitados,
--   count(*) filter (where asiste)         as vienen,
--   count(*) filter (where asiste = false) as no_vienen,
--   count(*) filter (where asiste is null) as sin_responder
-- from personas;

-- 3) Para la cocina (solo los que vienen):
-- select coalesce(case when dieta = 'Otra' then 'Otra: ' || dieta_otra else dieta end, 'De todo') as dieta,
--        count(*) as cantidad, string_agg(nombre, ', ' order by nombre) as quienes
-- from personas where asiste group by 1 order by 2 desc;

-- 4) Quiénes faltan responder:
-- select i.grupo, i.telefono from invitaciones i where i.respondido_en is null order by i.grupo;

-- 5) Mensajes para los novios:
-- select grupo, mensaje from invitaciones where mensaje is not null order by respondido_en;
