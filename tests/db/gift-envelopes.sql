create role anon;
create role authenticated;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;
create table public.profiles (id uuid primary key, username text, role text);
insert into public.profiles values
  ('00000000-0000-0000-0000-000000000001', 'Administradora', 'admin'),
  ('00000000-0000-0000-0000-000000000002', 'Paco de prueba', 'user'),
  ('00000000-0000-0000-0000-000000000003', 'Otro usuario', 'user');
\ir ../../supabase/review/gift_envelopes.sql

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
do $$
begin
  if (select count(*) from public.gift_envelope_recipients()) <> 2 then
    raise exception 'La administradora no recibió los perfiles esperados';
  end if;
  perform public.send_gift_envelope('00000000-0000-0000-0000-000000000002', 'Mensaje de prueba');
end;
$$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000003';
do $$
begin
  if exists (select from public.gift_envelope_inbox())
     or exists (select from public.gift_envelope_recipients()) then
    raise exception 'Se mostraron datos de otra cuenta';
  end if;
  begin
    perform public.send_gift_envelope('00000000-0000-0000-0000-000000000002', 'Sin permisos');
    raise exception 'Un usuario pudo enviar un sobre';
  exception when insufficient_privilege then null;
  end;
  begin
    perform message from pacoflix_gifts.envelopes;
    raise exception 'Un usuario pudo leer la tabla privada';
  exception when insufficient_privilege then null;
  end;
end;
$$;

reset role;
select id as envelope_id from pacoflix_gifts.envelopes \gset
set role authenticated;
select set_config('test.envelope_id', :'envelope_id', false);
do $$
begin
  if exists (select from public.open_gift_envelope(current_setting('test.envelope_id')::uuid)) then
    raise exception 'Otra cuenta pudo abrir el sobre';
  end if;
end;
$$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
do $$
begin
  if (select count(*) from public.gift_envelope_inbox() where opened_at is null) <> 1 then
    raise exception 'El destinatario no recibió el sobre pendiente';
  end if;
end;
$$;

reset role;
set role anon;
do $$
begin
  perform public.gift_envelope_inbox();
  raise exception 'Un visitante anónimo pudo llamar al buzón';
exception when insufficient_privilege then null;
end;
$$;
