begin;

alter table pacoflix_gifts.envelopes
  add column card_code text check (
    card_code is null or (
      card_code in ('orbita', 'marea', 'relampago', 'eclipse')
      and opened_at is not null
    )
  );

create function pacoflix_gifts.assign_card_on_open()
returns trigger
language plpgsql set search_path = ''
as $$
declare
  cards text[] := array['orbita', 'marea', 'relampago', 'eclipse'];
begin
  new.card_code := cards[1 + floor(random() * cardinality(cards))::integer];
  return new;
end;
$$;

revoke all on function pacoflix_gifts.assign_card_on_open() from public, anon, authenticated;

create trigger assign_card_on_open
before update of opened_at on pacoflix_gifts.envelopes
for each row
when (old.opened_at is null and new.opened_at is not null)
execute function pacoflix_gifts.assign_card_on_open();

create function pacoflix_gifts.open_with_card(envelope_id uuid)
returns table (opened_at timestamptz, message text, card_code text)
language plpgsql security definer set search_path = ''
as $$
begin
  perform pacoflix_gifts.open(envelope_id);
  if not found then
    return;
  end if;

  return query
    select envelope.opened_at, envelope.message, envelope.card_code
    from pacoflix_gifts.envelopes envelope
    where envelope.id = envelope_id
      and envelope.recipient = auth.uid();
end;
$$;

create function public.open_gift_envelope_with_card(envelope_id uuid)
returns table (opened_at timestamptz, message text, card_code text)
language sql security invoker set search_path = ''
as $$ select * from pacoflix_gifts.open_with_card(envelope_id); $$;

revoke all on function pacoflix_gifts.open_with_card(uuid),
  public.open_gift_envelope_with_card(uuid) from public, anon, authenticated;
grant execute on function pacoflix_gifts.open_with_card(uuid),
  public.open_gift_envelope_with_card(uuid) to authenticated;

commit;
