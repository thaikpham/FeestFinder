-- Public listings still on the placeholder slug (2026-12-07): EDC Thailand went public as "Untitled event" and kept
-- the address untitled-event-64jq after its title was set. A public event whose slug starts with "untitled-event"
-- gets its title's slug, the words slugify makes (src/lib/contact.ts), then four characters from its id (md5, since
-- randomCode is not in SQL), and its old slug is recorded in event_slug_history so the old address redirects.
-- Idempotent: a renamed slug no longer starts with untitled-event; a listing still titled "Untitled event" is left.
-- The words take slugify's steps in its order: NFD, the combining marks dropped, đ/Đ to d/D, lower case, each run of
-- other characters to "-", the dashes at the ends dropped, then 60 characters.
do $$
declare
  r record;
  next_slug text;
begin
  for r in
    select e.id, e.slug,
           coalesce(nullif(left(regexp_replace(regexp_replace(lower(translate(
             regexp_replace(normalize(coalesce(nullif(regexp_replace(e.title, '^\s+|\s+$', '', 'g'), ''), 'Untitled event'), NFD),
               '[̀-ͯ]', '', 'g'),
             'đĐ', 'dD')), '[^a-z0-9]+', '-', 'g'), '^-|-$', '', 'g'), 60), ''), 'event') as base
      from events e
     where e.published_at is not null and e.slug like 'untitled-event%'
  loop
    if r.base = 'untitled-event' then continue; end if;
    next_slug := r.base || '-' || substr(md5(r.id::text), 1, 4);
    if exists (select 1 from events where slug = next_slug) or exists (select 1 from event_slug_history where slug = next_slug) then continue; end if;
    insert into event_slug_history (slug, event_id) values (r.slug, r.id) on conflict (slug) do nothing;
    update events set slug = next_slug where id = r.id;
  end loop;
end $$;
