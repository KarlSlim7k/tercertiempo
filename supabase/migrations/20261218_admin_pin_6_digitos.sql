-- El PIN de administrador (moderación y administración del juego) pasa a ser numérico de 6 dígitos.
-- El hash nuevo se guardó aparte en public.config (clave admin_pin_hash); el PIN no está en el repositorio.
-- Los PIN de los jugadores (4 dígitos) no cambian.
create or replace function privado.admin_ok(p_pin text)
returns void language plpgsql security definer set search_path to '' as $function$
declare v text;
begin
  select valor into v from public.config where clave = 'admin_pin_hash';
  if v is null or p_pin is null or p_pin !~ '^[0-9]{6}$' or extensions.crypt(p_pin, v) <> v then
    perform pg_sleep(1.5);
    raise exception 'PIN de administrador incorrecto' using errcode = '28000';
  end if;
end $function$;
