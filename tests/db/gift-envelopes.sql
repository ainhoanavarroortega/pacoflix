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
  ('00000000-0000-0000-0000-000000000003', 'Otra administradora', 'admin');
\ir ../../supabase/review/gift_envelopes.sql
insert into pacoflix_gifts.envelopes (recipient, sender, message, opened_at)
values ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Mensaje anterior', now());
\ir ../../supabase/review/gift_envelope_cards.sql
\ir ../../supabase/review/rewards_foundation.sql
create schema storage;
create table storage.buckets (
  id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]
);
create table storage.objects (bucket_id text, name text);
alter table storage.objects enable row level security;
grant usage on schema storage, auth to anon, authenticated;
grant select, insert on storage.objects to anon, authenticated;
create policy mock_broad_access on storage.objects to public using (true) with check (true);
\ir ../../supabase/review/reward_studio.sql

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
do $$
begin
  if (select count(*) from public.gift_envelope_recipients()) <> 3
     or not exists (select from public.gift_envelope_recipients() where is_self and id = '00000000-0000-0000-0000-000000000001') then
    raise exception 'El selector no incluye todos los perfiles y el propio';
  end if;
  perform public.send_gift_envelope('00000000-0000-0000-0000-000000000001', 'Mensaje de prueba');
  perform public.send_gift_envelope('00000000-0000-0000-0000-000000000002', 'Sobre reservado');
end;
$$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
do $$
begin
  if exists (select from public.gift_envelope_inbox()) or exists (select from public.gift_envelope_recipients()) then
    raise exception 'Se mostraron datos de otra cuenta';
  end if;
  begin
    perform public.send_gift_envelope('00000000-0000-0000-0000-000000000001', 'Sin permisos');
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
select id as envelope_id from pacoflix_gifts.envelopes where message = 'Mensaje de prueba' \gset
select id as legacy_id from pacoflix_gifts.envelopes where message = 'Mensaje anterior' \gset
select id as hidden_id from pacoflix_gifts.envelopes where recipient = '00000000-0000-0000-0000-000000000002' \gset
set role authenticated;
select set_config('test.envelope_id', :'envelope_id', false);
select set_config('test.hidden_id', :'hidden_id', false);
select set_config('test.legacy_id', :'legacy_id', false);
do $$
begin
  if exists (select from public.open_gift_envelope_with_card(current_setting('test.envelope_id')::uuid))
     or exists (select from public.open_gift_envelope_with_card(current_setting('test.hidden_id')::uuid)) then
    raise exception 'Una cuenta de usuario pudo abrir el sobre';
  end if;

  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000003', true);
  if exists (select from public.gift_envelope_inbox())
     or exists (select from public.open_gift_envelope_with_card(current_setting('test.envelope_id')::uuid)) then
    raise exception 'Otra administradora pudo acceder al sobre';
  end if;
end;
$$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
do $$
begin
  if (select count(*) from public.gift_envelope_inbox() where opened_at is null) <> 1 then
    raise exception 'El destinatario no recibió el sobre pendiente';
  end if;
  if not exists (
    select from public.open_gift_envelope_with_card(current_setting('test.legacy_id')::uuid)
    where message = 'Mensaje anterior' and card_code is null
  ) then
    raise exception 'No se conservó el mensaje anterior a la entrega de cromos';
  end if;
end;
$$;

reset role;
set role anon;
do $$
begin
  perform public.open_gift_envelope_with_card(current_setting('test.envelope_id')::uuid);
  raise exception 'Un visitante anónimo pudo llamar a la apertura';
exception when insufficient_privilege then null;
end;
$$;

reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
do $$
declare
  collection jsonb;
  card jsonb;
  image_key text := '00000000-0000-0000-0000-000000000001/comic.png';
begin
  insert into storage.objects values ('pacoflix-reward-art', image_key);
  collection := public.reward_studio('create_collection', '{"name":"Recuerdos y fotos"}');
  card := public.reward_studio('create_card', jsonb_build_object(
    'collection_id', collection->>'id', 'number', 1, 'name', 'Prueba',
    'rarity_code', 'secret', 'image_path', image_key
  ));
  if (card->>'hidden_until_owned')::boolean is not true
     or jsonb_array_length(public.reward_studio('catalog')->'cards') <> 1
     or card->>'published_at' is not null then
    raise exception 'El cromo no quedó como borrador privado';
  end if;
end;
$$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
do $$
begin
  if exists (select from storage.objects where bucket_id = 'pacoflix-reward-art') then
    raise exception 'Una cuenta normal pudo leer una imagen del taller';
  end if;
  begin
    insert into storage.objects values ('pacoflix-reward-art', 'una-foto.png');
    raise exception 'Una cuenta normal pudo subir una imagen';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.reward_studio('catalog');
    raise exception 'Una cuenta normal pudo consultar borradores';
  exception when insufficient_privilege then null;
  end;
end;
$$;
