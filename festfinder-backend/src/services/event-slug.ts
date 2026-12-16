import { one, type Queryable } from '../db/index.ts';
import { slugify } from '../lib/contact.ts';
import { randomCode } from '../lib/crypto.ts';

/** The title a listing has until someone writes one (the organiser's and the team's create paths). */
export const PLACEHOLDER_TITLE = 'Untitled event';
const PLACEHOLDER_SLUG = 'untitled-event';

const titleOf = (title: string | null | undefined) => title?.trim() || PLACEHOLDER_TITLE;
/** A title's words as a slug; "event" when no letter is left. */
const wordsOf = (title: string) => slugify(titleOf(title)) || 'event';
const SLUG_TAIL = /^(.*)-[a-z0-9]{4}$/;

/** A new slug for a title: its words, then four random characters, and no slug a listing has or had. */
export async function freshEventSlug(q: Queryable, title: string): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const slug = `${wordsOf(title)}-${randomCode(4).toLowerCase()}`;
    const taken = await one(q,
      'select 1 from events where slug = $1 union all select 1 from event_slug_history where slug = $1 limit 1', [slug]);
    if (!taken) return slug;
  }
  throw new Error('no free event slug');
}

/** Whether a slug is the one its title gives: the title's words, then the four characters after them. */
function slugFits(slug: string, title: string): boolean {
  const m = SLUG_TAIL.exec(slug);
  return m !== null && m[1] === wordsOf(title);
}

/**
 * Keeps an event's slug in step with its title, called before it is published and whenever its title changes.
 * A listing nobody has seen yet takes its title's slug. A public listing keeps its slug, except a placeholder one
 * ("untitled-event…"), which takes its title's and keeps the old address working (event_slug_history). Returns the
 * slug the event has now.
 */
export async function settleEventSlug(q: Queryable, eventId: string): Promise<string> {
  const ev = await one<{ slug: string; title: string; published_at: Date | null }>(q,
    'select slug, title, published_at from events where id = $1', [eventId]);
  if (!ev) throw new Error(`event ${eventId} not found`);
  if (slugFits(ev.slug, ev.title)) return ev.slug;
  if (ev.published_at && !ev.slug.startsWith(PLACEHOLDER_SLUG)) return ev.slug;
  const slug = await freshEventSlug(q, ev.title);
  if (ev.published_at) {
    await q.query('insert into event_slug_history (slug, event_id) values ($1, $2) on conflict (slug) do nothing', [ev.slug, eventId]);
  }
  await q.query('update events set slug = $2 where id = $1', [eventId, slug]);
  return slug;
}

/** The query string of a request's URL, with its "?" (empty when it has none); a redirect keeps it. */
export function queryPart(url: string): string {
  const at = url.indexOf('?');
  return at < 0 ? '' : url.slice(at);
}

/** The current slug of the listing a former slug named, while it is on the site: the address a 301 sends to. */
export async function currentEventSlug(q: Queryable, formerSlug: string): Promise<string | null> {
  const row = await one<{ slug: string }>(q,
    `select e.slug from event_slug_history h join events e on e.id = h.event_id
      where h.slug = $1 and e.status = 'live' and not e.held_for_reports`, [formerSlug]);
  return row?.slug ?? null;
}
