-- La quiniela del público ahora cubre varias ligas a la vez: en vez de solo la jornada más reciente,
-- incluye las jornadas creadas hasta 12 horas antes de esa (las que se cargan juntas para un programa).
-- Cada partido trae su liga.
create or replace function public.publico_cintillo()
returns jsonb language sql stable security definer set search_path to '' as $function$
  with ultima as (
    select id, nombre, liga, creada_en from public.jornadas order by creada_en desc limit 1
  ), tanda as (
    select j.id, j.liga from public.jornadas j, ultima u
    where j.creada_en > u.creada_en - interval '12 hours'
  )
  select jsonb_build_object(
    'jornada', to_jsonb(u),
    'partidos', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', pa.id,
        'liga', t.liga,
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
      join tanda t on t.id = pa.jornada_id), '[]'::jsonb)
  )
  from ultima u;
$function$;
