-- Cities and countries the venue search adds on its own (services/geo.ts, 2026-12-07): a place in a city or a country
-- FeestFinder does not list yet, found through Google, is written here with auto = true and launched = false, so its
-- events stay out of the public lists. syncPlaces never touches these rows; created_at says when each was added.
alter table countries add column if not exists auto boolean not null default false,
  add column if not exists created_at timestamptz not null default now();
alter table cities add column if not exists auto boolean not null default false,
  add column if not exists created_at timestamptz not null default now();
