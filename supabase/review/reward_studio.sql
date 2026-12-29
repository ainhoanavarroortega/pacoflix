begin;

create function pacoflix_gifts.is_reward_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create function pacoflix_gifts.reward_studio(operation text, payload jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  result jsonb;
  image_key text := payload->>'image_path';
begin
  if not pacoflix_gifts.is_reward_admin() then
    raise exception 'Administrator required' using errcode = '42501';
  end if;

  case operation
    when 'catalog' then
      return jsonb_build_object(
        'collections', coalesce((select jsonb_agg(c order by c.name, c.id) from pacoflix_gifts.collections c), '[]'::jsonb),
        'cards', coalesce((select jsonb_agg(c order by c.number, c.id) from pacoflix_gifts.cards c), '[]'::jsonb),
        'rarities', (select jsonb_agg(r order by r.display_order) from pacoflix_gifts.rarities r)
      );
    when 'create_collection' then
      insert into pacoflix_gifts.collections as c (name, description)
      values (btrim(payload->>'name'), nullif(btrim(payload->>'description'), ''))
      returning to_jsonb(c) into result;
    when 'create_card' then
      if image_key is null or not exists (
        select 1 from storage.objects
        where bucket_id = 'pacoflix-reward-art' and name = image_key
          and split_part(name, '/', 1) = auth.uid()::text
      ) then
        raise exception 'Image unavailable' using errcode = '22023';
      end if;
      insert into pacoflix_gifts.cards as c (collection_id, number, name, rarity_code, image_path, story, hidden_until_owned)
      values ((payload->>'collection_id')::uuid, (payload->>'number')::integer,
        btrim(payload->>'name'), payload->>'rarity_code', image_key,
        nullif(btrim(payload->>'story'), ''), payload->>'rarity_code' = 'secret')
      returning to_jsonb(c) into result;
    else
      raise exception 'Unknown operation' using errcode = '22023';
  end case;
  return result;
end;
$$;

create function public.reward_studio(operation text, payload jsonb default '{}'::jsonb)
returns jsonb language sql security invoker set search_path = ''
as $$ select pacoflix_gifts.reward_studio(operation, payload); $$;

revoke all on function pacoflix_gifts.is_reward_admin(), pacoflix_gifts.reward_studio(text, jsonb),
  public.reward_studio(text, jsonb) from public, anon, authenticated;
grant execute on function pacoflix_gifts.is_reward_admin(), pacoflix_gifts.reward_studio(text, jsonb),
  public.reward_studio(text, jsonb) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pacoflix-reward-art', 'pacoflix-reward-art', false, 10485760,
  array['image/jpeg', 'image/png', 'image/webp']);

-- Restrictive policies protect this bucket even if another feature grants
-- authenticated access through a permissive policy on storage.objects.
grant usage on schema pacoflix_gifts to anon;
grant execute on function pacoflix_gifts.is_reward_admin() to anon;

create policy reward_art_admin_boundary
on storage.objects as restrictive for all to public
using (bucket_id <> 'pacoflix-reward-art' or (select pacoflix_gifts.is_reward_admin()))
with check (bucket_id <> 'pacoflix-reward-art' or (select pacoflix_gifts.is_reward_admin()));

create policy reward_art_admin_read
on storage.objects for select to authenticated
using (bucket_id = 'pacoflix-reward-art' and (select pacoflix_gifts.is_reward_admin()));

create policy reward_art_admin_upload
on storage.objects for insert to authenticated
with check (bucket_id = 'pacoflix-reward-art' and (select pacoflix_gifts.is_reward_admin())
  and split_part(name, '/', 1) = auth.uid()::text);

commit;
