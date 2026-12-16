-- Former event slugs (2026-12-07): a public listing keeps the address it was reached at. When its slug changes
-- (the placeholder "untitled-event…" replaced by its title, migration 073, or a regenerated slug on a new title),
-- the old slug is recorded here and the API answers it with a 301 to the event's current slug
-- (routes/catalog.ts GET /events/:idOrSlug, routes/seo.ts /seo/events/:slug).
create table if not exists event_slug_history (
  slug        text primary key,
  event_id    uuid not null references events (id) on delete cascade,
  created_at  timestamptz not null default now()
);
create index if not exists event_slug_history_event on event_slug_history (event_id);

do $$
declare
  t record;
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    for t in select tablename from pg_tables where schemaname = 'public' loop
      execute format('alter table public.%I enable row level security', t.tablename);
    end loop;
    revoke all on all tables in schema public from anon, authenticated;
    revoke all on all sequences in schema public from anon, authenticated;
  end if;
end $$;
