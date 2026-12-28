begin;

create schema pacoflix_gifts;
revoke all on schema pacoflix_gifts from public;
grant usage on schema pacoflix_gifts to authenticated;

create table pacoflix_gifts.envelopes (
  id uuid primary key default gen_random_uuid(),
  recipient uuid not null references public.profiles(id) on delete cascade,
  sender uuid references public.profiles(id) on delete set null,
  message text not null check (char_length(btrim(message)) between 1 and 500),
  created_at timestamptz not null default now(),
  opened_at timestamptz
);

alter table pacoflix_gifts.envelopes enable row level security;
revoke all on pacoflix_gifts.envelopes from public, anon, authenticated;
create index envelopes_recipient_created_idx on pacoflix_gifts.envelopes (recipient, created_at desc);

create function pacoflix_gifts.recipients()
returns table (id uuid, username text, is_self boolean)
language sql stable security definer set search_path = ''
as $$
  select profile.id, profile.username, profile.id = auth.uid()
  from public.profiles profile
  where exists (
    select 1 from public.profiles admin where admin.id = auth.uid() and admin.role = 'admin'
  )
  order by profile.username, profile.id;
$$;

create function pacoflix_gifts.send(recipient_id uuid, personal_message text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  new_envelope_id uuid;
begin
  if not exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ) then
    raise exception 'Gift sending requires an administrator' using errcode = '42501';
  end if;

  insert into pacoflix_gifts.envelopes (recipient, sender, message)
  select profile.id, auth.uid(), btrim(personal_message)
  from public.profiles profile where profile.id = recipient_id
  returning id into new_envelope_id;

  if new_envelope_id is null then
    raise exception 'Invalid gift recipient' using errcode = '22023';
  end if;
  return new_envelope_id;
end;
$$;

create function pacoflix_gifts.inbox()
returns table (id uuid, created_at timestamptz, opened_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select envelope.id, envelope.created_at, envelope.opened_at
  from pacoflix_gifts.envelopes envelope
  where envelope.recipient = auth.uid()
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  order by envelope.created_at desc, envelope.id;
$$;

create function pacoflix_gifts.open(envelope_id uuid)
returns table (opened_at timestamptz, message text)
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') then
    return;
  end if;

  -- PostgreSQL rechecks the predicate after waiting for a competing update.
  update pacoflix_gifts.envelopes envelope
  set opened_at = clock_timestamp()
  where envelope.id = envelope_id
    and envelope.recipient = auth.uid()
    and envelope.opened_at is null;

  -- Retries get the saved receipt without changing the original opening time.
  return query
    select envelope.opened_at, envelope.message
    from pacoflix_gifts.envelopes envelope
    where envelope.id = envelope_id and envelope.recipient = auth.uid();
end;
$$;

create function public.gift_envelope_recipients()
returns table (id uuid, username text, is_self boolean)
language sql stable security invoker set search_path = ''
as $$ select * from pacoflix_gifts.recipients(); $$;

create function public.send_gift_envelope(recipient_id uuid, personal_message text)
returns uuid
language sql security invoker set search_path = ''
as $$ select pacoflix_gifts.send(recipient_id, personal_message); $$;

create function public.gift_envelope_inbox()
returns table (id uuid, created_at timestamptz, opened_at timestamptz)
language sql stable security invoker set search_path = ''
as $$ select * from pacoflix_gifts.inbox(); $$;

create function public.open_gift_envelope(envelope_id uuid)
returns table (opened_at timestamptz, message text)
language sql security invoker set search_path = ''
as $$ select * from pacoflix_gifts.open(envelope_id); $$;

revoke all on all functions in schema pacoflix_gifts from public, anon, authenticated;
grant execute on all functions in schema pacoflix_gifts to authenticated;
revoke all on function public.gift_envelope_recipients(), public.send_gift_envelope(uuid, text),
  public.gift_envelope_inbox(), public.open_gift_envelope(uuid) from public, anon, authenticated;
grant execute on function public.gift_envelope_recipients(), public.send_gift_envelope(uuid, text),
  public.gift_envelope_inbox(), public.open_gift_envelope(uuid) to authenticated;

commit;
