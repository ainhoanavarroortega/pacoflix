begin;

create table pacoflix_gifts.rarities (
  code text primary key,
  label text not null,
  display_order integer not null unique
);

insert into pacoflix_gifts.rarities values
  ('common', 'Común', 1), ('uncommon', 'Poco común', 2),
  ('rare', 'Raro', 3), ('epic', 'Épico', 4),
  ('legendary', 'Legendario', 5), ('secret', 'Secreto', 6);

create table pacoflix_gifts.collections (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  description text,
  cover_path text,
  published_at timestamptz
);

create table pacoflix_gifts.cards (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references pacoflix_gifts.collections,
  number integer not null check (number > 0),
  name text not null check (btrim(name) <> ''),
  rarity_code text not null references pacoflix_gifts.rarities,
  image_path text,
  story text,
  hidden_until_owned boolean not null default false,
  published_at timestamptz,
  unique (collection_id, number)
);

create table pacoflix_gifts.envelope_types (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references pacoflix_gifts.collections,
  name text not null check (btrim(name) <> ''),
  edition text not null check (btrim(edition) <> ''),
  card_count integer not null check (card_count > 0),
  guaranteed_rarity text references pacoflix_gifts.rarities,
  published_at timestamptz
);

-- No weights are seeded. A later publishing operation must validate the pool.
create table pacoflix_gifts.envelope_type_weights (
  envelope_type_id uuid not null references pacoflix_gifts.envelope_types,
  rarity_code text not null references pacoflix_gifts.rarities,
  weight numeric not null check (weight >= 0 and weight < 'Infinity'::numeric),
  primary key (envelope_type_id, rarity_code)
);

create table pacoflix_gifts.achievements (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  description text,
  kind text not null check (kind in ('automatic', 'manual')),
  event_key text,
  envelope_type_id uuid references pacoflix_gifts.envelope_types,
  enabled boolean not null default false,
  check ((kind = 'automatic') = (event_key is not null))
);

create table pacoflix_gifts.rewards (
  id uuid primary key default gen_random_uuid(),
  recipient uuid not null references public.profiles(id) on delete cascade,
  achievement_id uuid references pacoflix_gifts.achievements,
  source text not null check (source in ('automatic', 'manual', 'spontaneous')),
  reason text not null check (btrim(reason) <> ''),
  granted_at timestamptz not null default now(),
  unique (recipient, achievement_id),
  unique (id, recipient),
  check ((source = 'spontaneous') = (achievement_id is null))
);

alter table pacoflix_gifts.envelopes
  add column envelope_type_id uuid references pacoflix_gifts.envelope_types,
  add column reward_id uuid unique,
  add foreign key (reward_id, recipient) references pacoflix_gifts.rewards (id, recipient);

-- Each position is awarded once. Opened contents also form the inventory ledger.
create table pacoflix_gifts.envelope_contents (
  envelope_id uuid not null references pacoflix_gifts.envelopes on delete cascade,
  position integer not null check (position > 0),
  card_id uuid not null references pacoflix_gifts.cards,
  primary key (envelope_id, position)
);

alter table pacoflix_gifts.rarities enable row level security;
alter table pacoflix_gifts.collections enable row level security;
alter table pacoflix_gifts.cards enable row level security;
alter table pacoflix_gifts.envelope_types enable row level security;
alter table pacoflix_gifts.envelope_type_weights enable row level security;
alter table pacoflix_gifts.achievements enable row level security;
alter table pacoflix_gifts.rewards enable row level security;
alter table pacoflix_gifts.envelope_contents enable row level security;

revoke all on pacoflix_gifts.rarities, pacoflix_gifts.collections, pacoflix_gifts.cards,
  pacoflix_gifts.envelope_types, pacoflix_gifts.envelope_type_weights,
  pacoflix_gifts.achievements, pacoflix_gifts.rewards, pacoflix_gifts.envelope_contents
  from public, anon, authenticated;

commit;
