/**
 * A night as a calendar takes it: Google Calendar's new-event page and Android's calendar app, filled
 * in with everything the listing says (owner, 2026-12-31): its name, start and end in its own timezone,
 * the venue with its address, and in the notes the line-up, the price, the age, the dress code, the way
 * in, the description, the tickets and the way back to its page. The event page's "Thêm lịch"
 * (./calendar.tsx) and the home page's calendar (../list/calendar.tsx) both use it.
 */
import { fill, pick, type Lang, tx } from '../../copy';
import { inLang } from '../../link';
import type { EventDetail } from '../../types';
import { WEB } from '../copy';
import { priceLine } from '../price';

/** 20261218T130000Z: an instant as Google Calendar reads it. */
const gcalInstant = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
/** 20261218: a day, for a night with no time yet. */
const gcalDay = (date: string) => date.replace(/-/g, '');
const nextDay = (date: string) => new Date(Date.parse(date + 'T00:00:00Z') + 86_400_000).toISOString().slice(0, 10);

export interface CalendarFields { title: string; startMs: number | null; endMs: number | null; dates: string; location: string; details: string; timezone: string }

type Night = Pick<EventDetail, 'title' | 'slug' | 'startsAt' | 'endsAt' | 'startTime' | 'startsOn' | 'endsOn' | 'timezone' | 'cityLabel' | 'isFree' | 'priceFrom' | 'currency' | 'priceUnknown'>
  & { venue: { name: string | null; address?: string | null } }
  // What only the event's own answer carries (GET /events/<slug>); a card's calendar goes without until it arrives.
  & Partial<Pick<EventDetail, 'description' | 'lineup' | 'age' | 'dressCode' | 'entryNote' | 'links' | 'soldOut'>>;

/** What every calendar gets: the night's name, when, where, what the listing says, and the way back to it. */
export function calendarFields(ev: Night, lang: Lang, origin: string): CalendarFields {
  const T = pick(WEB, lang);
  const place = [ev.venue.name, ev.venue.address, tx(ev.cityLabel, lang)].filter((x, i, all) => x && all.indexOf(x) === i).join(', ');
  const about = (tx(ev.description, lang) || ev.description?.vi || ev.description?.en || '').trim();
  const line = (label: string, value: string | null | undefined) => (value ? `${label}: ${value}` : '');
  const facts = [
    line(fill(T.lineup, { n: ev.lineup?.length ?? 0 }), ev.lineup?.slice(0, 12).join(', ')),
    line(T.factPrice, priceLine({ ...ev, entryMode: ev.isFree ? 'free' : 'paid' }, lang)),
    line(T.factAge, ev.age),
    line(T.dressCode, ev.dressCode),
    line(T.entryNote, ev.entryNote),
    // The one way to the seller, counted like every ticket button (routes/outbound.ts).
    line(T.tickets, !ev.isFree && !ev.soldOut && ev.links?.go ? new URL(ev.links.go, origin).href : null),
  ].filter(Boolean).join('\n');
  const link = origin + inLang(`/e/${encodeURIComponent(ev.slug)}`, lang);
  // Google takes the fields in the address: the description is kept short enough for it to open.
  const details = [facts, about.length > 300 ? about.slice(0, 297) + '…' : about, link].filter(Boolean).join('\n\n');
  const timed = !!(ev.startsAt && ev.startTime);
  const dates = timed
    ? `${gcalInstant(ev.startsAt!)}/${gcalInstant(ev.endsAt ?? ev.startsAt!)}`
    : `${gcalDay(ev.startsOn ?? '')}/${gcalDay(nextDay(ev.endsOn ?? ev.startsOn ?? ''))}`;
  return {
    title: ev.title, dates, location: place, details, timezone: ev.timezone,
    startMs: timed ? Date.parse(ev.startsAt!) : null, endMs: timed ? Date.parse(ev.endsAt ?? ev.startsAt!) : null,
  };
}

/** Google Calendar's new-event page, filled in, in the account signed in here when Google knows it. */
export function googleCalendarUrl(f: CalendarFields, email: string | null | undefined): string {
  const q = new URLSearchParams({ action: 'TEMPLATE', text: f.title, dates: f.dates, details: f.details, location: f.location, ctz: f.timezone });
  if (email) q.set('authuser', email);
  return 'https://calendar.google.com/calendar/render?' + q.toString();
}

/** Android: the calendar app on a new event with the same fields; Google Calendar's page when no app answers. */
export function androidCalendarIntent(f: CalendarFields, fallback: string): string {
  const e = encodeURIComponent;
  const extras = [`S.title=${e(f.title)}`, `S.eventLocation=${e(f.location)}`, `S.description=${e(f.details)}`];
  if (f.startMs !== null && f.endMs !== null) extras.push(`l.beginTime=${f.startMs}`, `l.endTime=${f.endMs}`);
  else extras.push('B.allDay=true');
  return `intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.item/event;${extras.join(';')};S.browser_fallback_url=${e(fallback)};end`;
}
