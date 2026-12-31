'use client';
/**
 * The home page's calendar (owner, 2026-11-06): Google Calendar's month view. A toolbar (Hôm nay,
 * ‹ ›, the month, "Thêm vào Google Calendar", which subscribes Google Calendar to /calendar.ics),
 * then the weeks, Monday first. It is a perpetual calendar too ("lịch vạn niên", owner, 2026-12-31;
 * ../../lunar.ts): each day carries its lunar date and its holiday, the month its lunar months; the
 * month's name opens a picker of any month from 1900 to 2100, and a day its almanac (./almanac.tsx)
 * over its nights. Each day shows its nights as stamps (a festival on every day it spans) and "+n"
 * when they do not fit; a stamp is the event's link, and a click opens its card beside it (a sheet
 * on a phone, where the whole day is one tap). The nights as a list are
 * the timeline above it (./timeline.tsx, #nights). Dates are calendar days
 * ('YYYY-MM-DD', already in each event's city), counted in UTC so the server and the browser agree.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import dynamic from 'next/dynamic';
import { CalendarPlusIcon, CaretDownIcon, CaretLeftIcon, CaretRightIcon, XIcon } from '@phosphor-icons/react/ssr';
import { fill, INTL, pick, type Lang } from '../../copy';
import { cx } from '../../cx';
import { dayMonth, weekdayLong, weekdayShort } from '../../format';
import { KdLink, inLang } from '../../link';
import { FIRST_YEAR, holidaysOf, LAST_YEAR, lunarOf } from '../../lunar';
import { Button, IconButton, buttonClass } from '../../ui/actions';
import { Sheet } from '../../ui/sheet';
import type { Card } from '../../types';
import { LIST } from './copy';
import { holidayName, LUNAR, lunarSpan } from './lunar-copy';
import { EventStamp, isLive } from './stamp';

/** One night as GET /events/map answers it: what the map and the calendar draw. */
export type HomeEvent = Pick<Card, 'id' | 'slug' | 'title' | 'genre' | 'styles' | 'startsOn' | 'endsOn' | 'startTime' | 'endTime' | 'startsAt' | 'endsAt' | 'timezone' | 'cityLabel' | 'coverUrl' | 'logoUrl' | 'priceFrom' | 'currency' | 'isFree' | 'priceUnknown' | 'soldOut'> & {
  venue: string | null; lat: number; lng: number; approx: boolean;
};

// What a day, a night or the month's name opens: loaded with the first one, not with the page.
const DayAlmanac = dynamic(() => import('./almanac').then((m) => m.DayAlmanac), { loading: () => <div className="h-36" aria-hidden="true" /> });
const MonthPicker = dynamic(() => import('./almanac').then((m) => m.MonthPicker), { loading: () => <div className="h-56" aria-hidden="true" /> });

const EventFacts = dynamic(() => import('./night-card').then((m) => m.EventFacts), { loading: () => <div className="h-36" aria-hidden="true" /> });
const DayList = dynamic(() => import('./night-card').then((m) => m.DayList), { loading: () => <div className="h-11" aria-hidden="true" /> });

const DAY = 86_400_000;
const at = (iso: string) => Date.parse(iso + 'T00:00:00Z');
const isoOf = (t: number) => new Date(t).toISOString().slice(0, 10);
/** 'YYYY-MM' moved by n months. */
const shift = (ym: string, n: number) => isoOf(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7) - 1 + n, 1)).slice(0, 7);
/** Columns × rows for a day's n stamps, nine at most (the ninth then says how many more). */
const GRID: [number, number][] = [[1, 1], [1, 1], [2, 1], [3, 1], [2, 2], [3, 2], [3, 2], [3, 3], [3, 3], [3, 3]];
const MAX = 9;

/**
 * The days a night fills: a festival every day from its first to its last, a club night that ends
 * the next morning only its first.
 */
function daysOf(e: HomeEvent): string[] {
  if (!e.startsOn) return [];
  const end = e.endsOn && e.endsOn > e.startsOn ? e.endsOn : e.startsOn;
  const n = Math.min(Math.round((at(end) - at(e.startsOn)) / DAY), 30);
  if (n === 1 && e.endTime && e.endTime <= '12:00') return [e.startsOn];
  return Array.from({ length: n + 1 }, (_, i) => isoOf(at(e.startsOn!) + i * DAY));
}
const spans = (e: HomeEvent) => daysOf(e).length > 1;

/** Each day's nights, festivals first, then by the time they start (Google's order). */
export function byDayOf(events: HomeEvent[]) {
  const m = new Map<string, HomeEvent[]>();
  for (const e of events) for (const d of daysOf(e)) m.set(d, [...(m.get(d) ?? []), e]);
  for (const list of m.values()) list.sort((a, b) => Number(spans(b)) - Number(spans(a)) || (a.startTime ?? '').localeCompare(b.startTime ?? ''));
  return m;
}

/**
 * The next nights (persona review, 2026-11-07: "what's on tonight?"): today's that have not ended,
 * else the first day after with any. `now` is 0 on the server, where every one of today's counts.
 */
export function nextNights(events: HomeEvent[], today: string, now: number, byDay = byDayOf(events)): { day: string; list: HomeEvent[] } | null {
  const day = [...byDay.keys()].filter((d) => d >= today).sort().find((d) => d > today || byDay.get(d)!.some((e) => !now || !e.endsAt || Date.parse(e.endsAt) > now));
  if (!day) return null;
  return { day, list: byDay.get(day)!.filter((e) => day > today || !now || !e.endsAt || Date.parse(e.endsAt) > now) };
}

/** A night the clock has not yet ended (0 on the server, where every night counts). */
const notEnded = (e: HomeEvent, now: number) => !now || !e.endsAt || Date.parse(e.endsAt) > now;

/** A night and the day it is listed under. */
export type Listed = { day: string; e: HomeEvent };

/** Each night once, on the first of its days that `keep` takes; by day, then by its start (Google's order). */
function listed(events: HomeEvent[], keep: (d: string) => boolean): Listed[] {
  const out: Listed[] = [];
  for (const e of events) {
    const day = daysOf(e).find(keep);
    if (day) out.push({ day, e });
  }
  return out.sort((a, b) => a.day.localeCompare(b.day) || (a.e.startTime ?? '').localeCompare(b.e.startTime ?? ''));
}

/** The coming weekend's days: Friday to Sunday, or the current one on a Saturday or Sunday. */
function weekendDays(today: string) {
  const dow = (new Date(at(today)).getUTCDay() + 6) % 7;
  const fri = at(today) + (4 - dow) * DAY;
  return [0, 1, 2].map((i) => isoOf(fri + i * DAY)).filter((d) => d >= today);
}

/** The coming weekend's nights ("Cuối tuần"). */
export function weekendNights(events: HomeEvent[], today: string, now: number): Listed[] {
  const days = new Set(weekendDays(today));
  return listed(events.filter((e) => notEnded(e, now)), (d) => days.has(d));
}

/** The free nights still to come ("Miễn phí"). */
export function freeNights(events: HomeEvent[], today: string, now: number): Listed[] {
  return listed(events.filter((e) => e.isFree && notEnded(e, now)), (d) => d >= today);
}

/** Every night still to come, the timeline's default (owner, 2026-12-11). */
export function comingNights(events: HomeEvent[], today: string, now: number): Listed[] {
  return listed(events.filter((e) => notEnded(e, now)), (d) => d >= today);
}

/** "Tối nay", "Ngày mai", else the day's name. */
export function dayName(day: string, today: string, lang: Lang) {
  const T = pick(LIST, lang);
  return day === today ? T.tonight : day === isoOf(at(today) + DAY) ? T.tomorrow : `${weekdayLong(day, lang)} ${dayMonth(day, lang)}`;
}

type Open = { from: HTMLElement } & ({ kind: 'event'; ev: HomeEvent } | { kind: 'day'; day: string } | { kind: 'month' });

export function Calendar({ lang, events, today, now, city, siteUrl }: {
  lang: Lang; events: HomeEvent[]; today: string; city?: string; siteUrl: string;
  /** The API's clock in ms (0 on the server): which nights are under way. */
  now: number;
}) {
  const T = pick(LIST, lang), L = pick(LUNAR, lang);
  const [ym, setYm] = useState(today.slice(0, 7));
  const [open, setOpen] = useState<Open | null>(null);
  const [sheet, setSheet] = useState(false);

  const byDay = useMemo(() => byDayOf(events), [events]);

  const first = at(ym + '-01');
  const lead = (new Date(first).getUTCDay() + 6) % 7;
  const inMonth = new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7), 0)).getUTCDate();
  const weeks = Math.ceil((lead + inMonth) / 7);
  const days = Array.from({ length: weeks * 7 }, (_, i) => isoOf(first + (i - lead) * DAY));
  const last = `${ym}-${String(inMonth).padStart(2, '0')}`;
  const title = new Intl.DateTimeFormat(INTL[lang], { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(first);

  const feed = new URL('/calendar.ics', siteUrl);
  if (city) feed.searchParams.set('city', city);
  if (lang !== 'vi') feed.searchParams.set('lang', 'en');
  const subscribe = 'https://calendar.google.com/calendar/r?cid=' + encodeURIComponent(`webcal://${feed.host}${feed.pathname}${feed.search}`);

  /** A phone shows a sheet; a wider screen a card beside what was clicked. */
  const show = (o: Open) => { setSheet(matchMedia('(max-width: 759px)').matches); setOpen(o); };
  const close = () => { const from = open?.from; setOpen(null); from?.focus(); };

  const label = (o: Open) => (o.kind === 'event' ? o.ev.title : o.kind === 'month' ? L.pickMonth
    : new Intl.DateTimeFormat(INTL[lang], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(at(o.day)));
  const body = (o: Open) => (o.kind === 'event' ? <EventFacts ev={o.ev} lang={lang} />
    : o.kind === 'month' ? <MonthPicker ym={ym} lang={lang} onPick={(next) => { setYm(next); close(); }} />
    : (
      <div className="flex flex-col gap-3">
        <DayAlmanac day={o.day} lang={lang} />
        {byDay.get(o.day)?.length ? <DayList day={o.day} list={byDay.get(o.day)!} lang={lang} onPick={(ev) => show({ kind: 'event', ev, from: o.from })} /> : null}
      </div>
    ));

  /** A night's stamp: its link (in the HTML), named by its time and title; a click opens its card. */
  const stamp = (e: HomeEvent, d: string) => (
    <KdLink
      key={e.id}
      href={inLang('/e/' + e.slug, lang)}
      aria-label={[d === e.startsOn ? e.startTime : null, e.title].filter(Boolean).join(' ')}
      title={e.title}
      onClick={(ev) => {
        if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
        ev.preventDefault();
        show({ kind: 'event', ev: e, from: ev.currentTarget });
      }}
    >
      <EventStamp e={e} live={isLive(e, now)} />
    </KdLink>
  );

  return (
    <section aria-labelledby="cal-h" className="kd-wrap relative flex flex-col gap-4 pt-16">
      <div className="flex flex-wrap items-center gap-2">
        <Button tone="default" size="sm" onClick={() => setYm(today.slice(0, 7))}>{T.today}</Button>
        <IconButton label={T.prevMonth} disabled={ym === `${FIRST_YEAR}-01`} onClick={() => setYm((m) => shift(m, -1))}><CaretLeftIcon size={18} aria-hidden="true" /></IconButton>
        <IconButton label={T.nextMonth} disabled={ym === `${LAST_YEAR}-12`} onClick={() => setYm((m) => shift(m, 1))}><CaretRightIcon size={18} aria-hidden="true" /></IconButton>
        <div className="mr-auto flex min-w-0 flex-col">
          <h2 id="cal-h" className="kd-d3" aria-live="polite">
            <button type="button" className="kd-hit flex items-center gap-2 text-left hover:text-info" title={L.pickMonth} aria-haspopup="dialog" onClick={(e) => show({ kind: 'month', from: e.currentTarget })}>
              <span className="block first-letter:uppercase" suppressHydrationWarning>{title}</span><CaretDownIcon size={16} className="shrink-0 text-fg-3" aria-hidden="true" />
            </button>
          </h2>
          <p className="kd-s">{lunarSpan(lunarOf(ym + '-01'), lunarOf(last), lang)}</p>
        </div>
        <a href={subscribe} target="_blank" rel="noopener" className={buttonClass({ tone: 'default', size: 'sm' }, 'gap-2')}>
          <CalendarPlusIcon size={18} aria-hidden="true" />{T.addGoogleCal}
        </a>
      </div>

      <table className="w-full table-fixed border-collapse">
        <thead>
          <tr>{days.slice(0, 7).map((d) => <th key={d} scope="col" className="kd-m pb-2 text-center font-normal">{weekdayShort(d, lang)}</th>)}</tr>
        </thead>
        <tbody>
          {Array.from({ length: weeks }, (_, w) => (
            <tr key={w}>
              {days.slice(w * 7, w * 7 + 7).map((d) => {
                const list = byDay.get(d) ?? [];
                const out = d.slice(0, 7) !== ym;
                const l = lunarOf(d);
                const feast = holidaysOf(d, l).map((i) => holidayName(i, lang));
                const named = [`${weekdayLong(d, lang)} ${dayMonth(d, lang)}`, list.length ? fill(T.nNights, { n: list.length }) : '', fill(L.short, { d: l.d, m: l.m }), ...feast].filter(Boolean).join(', ');
                return (
                  <td key={d} className="relative border border-line-1 p-0 align-top">
                    <div className="flex h-16 flex-col p-0.5 tab:h-28 tab:p-1">
                      <div className="flex items-center justify-between gap-0.5 pb-0.5 tab:pr-1">
                        <span className={cx('kd-num grid size-6 shrink-0 place-items-center rounded-full text-xs', d === today ? 'bg-info font-semibold text-on-accent' : feast.length ? 'font-semibold text-info' : out ? 'text-fg-3' : 'text-fg-1')}>{+d.slice(8)}</span>
                        {/* The lunar day; its month too on the first. The first and the fifteenth stand out. */}
                        <span className={cx('kd-num kd-lunar', (l.d === 1 || l.d === 15) && 'kd-lunar-moon')}>{l.d === 1 ? `1/${l.m}` : l.d}</span>
                      </div>
                      {feast.length ? <span className="kd-ell hidden px-1 text-xs text-info tab:block">{feast[0]}</span> : null}
                      {list.length ? (
                        <div className="kd-cstamp-box min-h-0 flex-1 max-tab:pointer-events-none">
                          <div className="kd-cstamps" style={{ '--cols': GRID[Math.min(list.length, MAX)][0], '--rows': GRID[Math.min(list.length, MAX)][1] } as CSSProperties}>
                            {list.slice(0, list.length > MAX ? MAX - 1 : MAX).map((e) => stamp(e, d))}
                            {list.length > MAX ? (
                              <button type="button" className="kd-cstamp-more kd-num" onClick={(ev) => show({ kind: 'day', day: d, from: ev.currentTarget })}>
                                +{list.length - MAX + 1}<span className="sr-only"> {T.moreRest}</span>
                              </button>
                            ) : null}
                          </div>
                        </div>
                      ) : null}
                    </div>
                    {/* A day opens its almanac and its nights: its first line on a computer, the whole of it on a phone. */}
                    <button type="button" className="absolute inset-0 rounded-sm hover:bg-fg-1/5 tab:bottom-auto tab:h-7" aria-label={named} aria-current={d === today ? 'date' : undefined} onClick={(ev) => show({ kind: 'day', day: d, from: ev.currentTarget })} />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {open && sheet ? (
        <Sheet onClose={close} closeLabel={T.close} title={label(open)}>{body(open)}</Sheet>
      ) : open ? (
        <Pop key={open.kind === 'event' ? open.ev.id : open.kind} from={open.from} onClose={close} label={label(open)} closeLabel={T.close}>
          {open.kind === 'day' ? <h3 className="kd-hs pr-8 first-letter:uppercase">{label(open)}</h3> : open.kind === 'month' ? <h3 className="kd-hs pr-8">{label(open)}</h3> : null}
          {body(open)}
        </Pop>
      ) : null}
    </section>
  );
}

/** A card beside what opened it, like Google Calendar's, placed in the calendar so it scrolls with it: Escape or a click elsewhere closes it. */
function Pop({ from, onClose, label, closeLabel, children }: { from: HTMLElement; onClose: () => void; label: string; closeLabel: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const place = () => {
      const r = from.getBoundingClientRect(), box = el.getBoundingClientRect();
      const host = (el.offsetParent ?? document.body).getBoundingClientRect();
      const right = r.right + 8 + box.width <= host.right;
      setPos({
        left: (right ? r.right + 8 : Math.max(host.left, r.left - 8 - box.width)) - host.left,
        top: Math.max(0, Math.min(r.top - host.top, host.height - box.height)),
      });
    };
    place();
    el.focus({ preventScroll: true });
    // Its content arrives after it (./almanac.tsx, ./night-card.tsx): placed again as it grows, so it stays in the calendar.
    const grown = new ResizeObserver(place);
    grown.observe(el);
    return () => grown.disconnect();
  }, [from]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    const down = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node) && !from.contains(e.target as Node)) onClose(); };
    addEventListener('keydown', key);
    addEventListener('pointerdown', down);
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', down); };
  }, [from, onClose]);
  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      className={cx('absolute z-40 flex w-80 max-w-[calc(100vw-1rem)] flex-col gap-3 rounded-card bg-surface-1 p-4 shadow-lg ring-1 ring-line-2 outline-none', !pos && 'invisible')}
      style={pos ?? undefined}
    >
      <IconButton label={closeLabel} size="sm" className="absolute right-1 top-1" onClick={onClose}><XIcon size={16} aria-hidden="true" /></IconButton>
      {children}
    </div>
  );
}
