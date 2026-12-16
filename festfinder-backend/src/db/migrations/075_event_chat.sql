-- The event page's chat (owner, 2026-12-11): people who care about a night, and about its style,
-- talk in two rooms under the page: the night's own ("event:<id>") and its style's, shared by every
-- page of that style ("style:<key>"). Anyone reads, a signed-in person writes; three reports hide a
-- message until the team decides. A night's room closes 7 days after it ends, and every message is
-- deleted 30 days after it was sent (the pruneChat job), so a room holds only its last month.
create table chat_messages (
  id uuid primary key default gen_random_uuid(),
  -- The order a room is read in, and what the page asks after ("?after=<seq>").
  seq bigserial not null unique,
  room text not null check (room ~ '^(event:[0-9a-f-]{36}|style:[a-z0-9-]+)$'),
  user_id uuid not null references users (id) on delete cascade,
  body text not null check (length(body) between 1 and 500),
  status text not null default 'visible' check (status in ('visible', 'hidden', 'removed')),
  report_count int not null default 0,
  moderated_by uuid references users (id) on delete set null,
  moderated_at timestamptz,
  created_at timestamptz not null default now()
);
create index chat_messages_room on chat_messages (room, seq);
create index chat_messages_user on chat_messages (user_id, created_at desc);
create index chat_messages_created on chat_messages (created_at);

create table chat_reports (
  message_id uuid not null references chat_messages (id) on delete cascade,
  user_id uuid not null references users (id) on delete cascade,
  code text not null check (code in ('spam', 'scalping', 'abuse', 'drugs', 'personal', 'other')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  primary key (message_id, user_id)
);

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
