-- Fase 3 de la moderación: detalle de votos, aprobación en lote y palabras bloqueadas.

create table if not exists public.publico_palabras_bloqueadas (
  palabra text primary key check (palabra ~ '^[a-z0-9]{2,24}$')
);
alter table public.publico_palabras_bloqueadas enable row level security;
revoke all on public.publico_palabras_bloqueadas from anon, authenticated;

-- Minúsculas, sin acentos ni signos: "P3dr0 _X" -> "p3dr0x".
create or replace function privado.normalizar_apodo(p_texto text)
returns text language sql immutable set search_path to '' as $function$
  select regexp_replace(
    translate(lower(coalesce(p_texto, '')), 'áéíóúüñ', 'aeiouun'),
    '[^a-z0-9]', '', 'g');
$function$;

-- Igual que antes, pero un apodo nuevo con una palabra bloqueada queda rechazado de entrada.
-- Si el moderador lo aprueba a mano, esa decisión se respeta mientras no cambie el apodo.
create or replace function public.publico_votar(p_dispositivo uuid, p_apodo text, p_partido bigint, p_resultado text)
returns text language plpgsql security definer set search_path to '' as $function$
declare
  v_apodo text := btrim(regexp_replace(coalesce(p_apodo, ''), '\s+', ' ', 'g'));
  v_inicio timestamptz;
  v_yo public.publico_participantes;
  v_nuevo boolean := false;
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
    if (select count(*) from public.publico_participantes where creado_en > now() - interval '1 minute') >= 60 then
      raise exception 'Hay muchos registros en este momento. Intenta en un minuto.';
    end if;
    insert into public.publico_participantes (dispositivo, apodo) values (p_dispositivo, v_apodo)
    on conflict (dispositivo) do update set actualizado_en = now()
    returning * into v_yo;
    v_nuevo := true;
  end if;

  if v_yo.apodo <> v_apodo then
    update public.publico_participantes
    set apodo = v_apodo, estado = 'pendiente', actualizado_en = now()
    where id = v_yo.id
    returning * into v_yo;
    v_nuevo := true;
  end if;

  if v_nuevo and exists (
    select 1 from public.publico_palabras_bloqueadas b
    where position(b.palabra in privado.normalizar_apodo(v_apodo)) > 0
  ) then
    update public.publico_participantes set estado = 'rechazado' where id = v_yo.id
    returning * into v_yo;
  end if;

  insert into public.publico_votos (participante_id, partido_id, resultado)
  values (v_yo.id, p_partido, p_resultado)
  on conflict (participante_id, partido_id)
  do update set resultado = excluded.resultado, actualizado_en = now();

  return v_yo.estado;
end $function$;

-- Lista con el detalle de lo que votó cada persona.
create or replace function public.publico_moderar_lista(p_admin_pin text)
returns jsonb language plpgsql security definer set search_path to '' as $function$
begin
  perform privado.admin_ok(p_admin_pin);
  return coalesce((
    select jsonb_agg(to_jsonb(x))
    from (
      select p.id, p.apodo, p.estado, p.actualizado_en,
             (select count(*) from public.publico_votos v where v.participante_id = p.id) as votos,
             coalesce((
               select jsonb_agg(jsonb_build_object(
                 'liga', j.liga, 'local', pa.local, 'visitante', pa.visitante, 'resultado', v.resultado)
                 order by pa.inicio, pa.orden)
               from public.publico_votos v
               join public.partidos pa on pa.id = v.partido_id
               join public.jornadas j on j.id = pa.jornada_id
               where v.participante_id = p.id), '[]'::jsonb) as detalle
      from public.publico_participantes p
      order by (p.estado = 'pendiente') desc, p.actualizado_en desc
      limit 500
    ) x), '[]'::jsonb);
end $function$;

-- Cambia el estado solo de los apodos que siguen pendientes (los que se revisaron en pantalla).
create or replace function public.publico_moderar_lote(p_admin_pin text, p_ids bigint[], p_estado text)
returns integer language plpgsql security definer set search_path to '' as $function$
declare v_n integer;
begin
  perform privado.admin_ok(p_admin_pin);
  if p_estado is null or p_estado not in ('aprobado','rechazado') then
    raise exception 'Estado inválido';
  end if;
  update public.publico_participantes
  set estado = p_estado
  where id = any(coalesce(p_ids, '{}')) and estado = 'pendiente';
  get diagnostics v_n = row_count;
  return v_n;
end $function$;

create or replace function public.publico_palabras_lista(p_admin_pin text)
returns jsonb language plpgsql security definer set search_path to '' as $function$
begin
  perform privado.admin_ok(p_admin_pin);
  return coalesce((select jsonb_agg(palabra order by palabra) from public.publico_palabras_bloqueadas), '[]'::jsonb);
end $function$;

create or replace function public.publico_palabras_agregar(p_admin_pin text, p_palabra text)
returns void language plpgsql security definer set search_path to '' as $function$
declare v text := privado.normalizar_apodo(p_palabra);
begin
  perform privado.admin_ok(p_admin_pin);
  if v !~ '^[a-z0-9]{2,24}$' then
    raise exception 'La palabra debe tener de 2 a 24 letras o números';
  end if;
  insert into public.publico_palabras_bloqueadas (palabra) values (v) on conflict do nothing;
end $function$;

create or replace function public.publico_palabras_quitar(p_admin_pin text, p_palabra text)
returns void language plpgsql security definer set search_path to '' as $function$
begin
  perform privado.admin_ok(p_admin_pin);
  delete from public.publico_palabras_bloqueadas where palabra = p_palabra;
end $function$;

revoke execute on function
  public.publico_moderar_lote(text, bigint[], text),
  public.publico_palabras_lista(text),
  public.publico_palabras_agregar(text, text),
  public.publico_palabras_quitar(text, text)
from public;
grant execute on function
  public.publico_moderar_lote(text, bigint[], text),
  public.publico_palabras_lista(text),
  public.publico_palabras_agregar(text, text),
  public.publico_palabras_quitar(text, text)
to anon, authenticated;
