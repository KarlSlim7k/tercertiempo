-- Quiniela del público: los espectadores eligen gana local (L), empate (E) o gana visitante (V)
-- con un apodo. Los apodos solo salen al aire si se aprueban en /#/quiniela/moderar.
-- Las tablas no se leen ni se escriben directo: todo pasa por las funciones de abajo.

create table public.publico_participantes (
  id bigint generated always as identity primary key,
  dispositivo uuid not null unique,
  apodo text not null check (char_length(apodo) between 2 and 24),
  estado text not null default 'pendiente' check (estado in ('pendiente','aprobado','rechazado')),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table public.publico_votos (
  participante_id bigint not null references public.publico_participantes (id) on delete cascade,
  partido_id bigint not null references public.partidos (id) on delete cascade,
  resultado text not null check (resultado in ('L','E','V')),
  actualizado_en timestamptz not null default now(),
  primary key (participante_id, partido_id)
);

create index publico_votos_partido_idx on public.publico_votos (partido_id);
create index publico_participantes_creado_idx on public.publico_participantes (creado_en);

alter table public.publico_participantes enable row level security;
alter table public.publico_votos enable row level security;
revoke all on public.publico_participantes, public.publico_votos from anon, authenticated;

-- Guarda el voto de un dispositivo. Devuelve el estado de su apodo.
create function public.publico_votar(p_dispositivo uuid, p_apodo text, p_partido bigint, p_resultado text)
returns text language plpgsql security definer set search_path to '' as $function$
declare
  v_apodo text := btrim(regexp_replace(coalesce(p_apodo, ''), '\s+', ' ', 'g'));
  v_inicio timestamptz;
  v_yo public.publico_participantes;
begin
  if p_dispositivo is null then
    raise exception 'Dispositivo inválido';
  end if;
  if v_apodo !~ '^[[:alpha:][:digit:] ._''-]{2,24}$' then
    raise exception 'El apodo debe tener de 2 a 24 letras o números';
  end if;
  if p_resultado is null or p_resultado not in ('L','E','V') then
    raise exception 'Resultado inválido';
  end if;
  select inicio into v_inicio from public.partidos where id = p_partido;
  if not found then
    raise exception 'El partido no existe';
  end if;
  if now() >= v_inicio then
    raise exception 'Quiniela cerrada: el partido ya empezó' using errcode = 'P0001';
  end if;

  select * into v_yo from public.publico_participantes where dispositivo = p_dispositivo;
  if not found then
    -- Freno contra registros masivos.
    if (select count(*) from public.publico_participantes where creado_en > now() - interval '1 minute') >= 60 then
      raise exception 'Hay muchos registros en este momento. Intenta en un minuto.';
    end if;
    insert into public.publico_participantes (dispositivo, apodo) values (p_dispositivo, v_apodo)
    on conflict (dispositivo) do update set actualizado_en = now()
    returning * into v_yo;
  end if;

  -- Un apodo nuevo se vuelve a revisar.
  if v_yo.apodo <> v_apodo then
    update public.publico_participantes
    set apodo = v_apodo, estado = 'pendiente', actualizado_en = now()
    where id = v_yo.id
    returning * into v_yo;
  end if;

  insert into public.publico_votos (participante_id, partido_id, resultado)
  values (v_yo.id, p_partido, p_resultado)
  on conflict (participante_id, partido_id)
  do update set resultado = excluded.resultado, actualizado_en = now();

  return v_yo.estado;
end $function$;

-- Lo que ya registró este dispositivo (o null si es nuevo).
create function public.publico_mis_votos(p_dispositivo uuid)
returns jsonb language sql stable security definer set search_path to '' as $function$
  select jsonb_build_object(
    'apodo', p.apodo,
    'estado', p.estado,
    'votos', coalesce(
      (select jsonb_object_agg(v.partido_id, v.resultado) from public.publico_votos v where v.participante_id = p.id),
      '{}'::jsonb)
  )
  from public.publico_participantes p
  where p.dispositivo = p_dispositivo;
$function$;

-- Datos del cintillo para la jornada más reciente: conteos y apodos aprobados.
-- Los conteos incluyen apodos pendientes y excluyen los rechazados.
create function public.publico_cintillo()
returns jsonb language sql stable security definer set search_path to '' as $function$
  with jornada as (
    select id, nombre, liga from public.jornadas order by creada_en desc limit 1
  )
  select jsonb_build_object(
    'jornada', to_jsonb(j),
    'partidos', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', pa.id,
        'local', pa.local,
        'visitante', pa.visitante,
        'inicio', pa.inicio,
        'goles_local', pa.goles_local,
        'goles_visitante', pa.goles_visitante,
        'conteo', (
          select jsonb_build_object(
            'L', count(*) filter (where v.resultado = 'L'),
            'E', count(*) filter (where v.resultado = 'E'),
            'V', count(*) filter (where v.resultado = 'V'))
          from public.publico_votos v
          join public.publico_participantes p on p.id = v.participante_id
          where v.partido_id = pa.id and p.estado <> 'rechazado'),
        'nombres', coalesce((
          select jsonb_agg(jsonb_build_object('apodo', n.apodo, 'resultado', n.resultado))
          from (
            select p.apodo, v.resultado
            from public.publico_votos v
            join public.publico_participantes p on p.id = v.participante_id
            where v.partido_id = pa.id and p.estado = 'aprobado'
            order by v.actualizado_en desc
            limit 40
          ) n), '[]'::jsonb)
      ) order by pa.inicio, pa.orden)
      from public.partidos pa
      where pa.jornada_id = j.id), '[]'::jsonb)
  )
  from jornada j;
$function$;

create function public.publico_moderar_lista(p_admin_pin text)
returns jsonb language plpgsql security definer set search_path to '' as $function$
begin
  perform privado.admin_ok(p_admin_pin);
  return coalesce((
    select jsonb_agg(to_jsonb(x))
    from (
      select p.id, p.apodo, p.estado, p.actualizado_en,
             (select count(*) from public.publico_votos v where v.participante_id = p.id) as votos
      from public.publico_participantes p
      order by (p.estado = 'pendiente') desc, p.actualizado_en desc
      limit 500
    ) x), '[]'::jsonb);
end $function$;

-- p_apodo debe ser el que se revisó: si cambió mientras tanto, no se aprueba a ciegas.
create function public.publico_moderar(p_admin_pin text, p_participante bigint, p_apodo text, p_estado text)
returns void language plpgsql security definer set search_path to '' as $function$
begin
  perform privado.admin_ok(p_admin_pin);
  if p_estado is null or p_estado not in ('pendiente','aprobado','rechazado') then
    raise exception 'Estado inválido';
  end if;
  update public.publico_participantes
  set estado = p_estado
  where id = p_participante and apodo = p_apodo;
  if not found then
    raise exception 'El apodo cambió. Actualiza la lista.';
  end if;
end $function$;

revoke execute on function
  public.publico_votar(uuid, text, bigint, text),
  public.publico_mis_votos(uuid),
  public.publico_cintillo(),
  public.publico_moderar_lista(text),
  public.publico_moderar(text, bigint, text, text)
from public;

grant execute on function
  public.publico_votar(uuid, text, bigint, text),
  public.publico_mis_votos(uuid),
  public.publico_cintillo(),
  public.publico_moderar_lista(text),
  public.publico_moderar(text, bigint, text, text)
to anon, authenticated;
