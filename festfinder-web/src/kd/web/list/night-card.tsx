'use client';
/**
 * What a night of the home page's calendar opens (./calendar.tsx): its card, with its page and "Thêm
 * lịch" to the person's own Google Calendar, and a day's nights as a list. Loaded with the first one opened.
 */
import { useEffect, useState } from 'react';
import { CalendarPlusIcon } from '@phosphor-icons/react/ssr';
import { FF } from '@/runtime/ff';
import { pick, tx, type Lang } from '../../copy';
import { cx } from '../../cx';
import { timeRange, whenLong } from '../../format';
import { KdLink, inLang } from '../../link';
import { useKd } from '../../runtime';
import { LinkButton, buttonClass } from '../../ui/actions';
import type { EventDetail } from '../../types';
import { androidCalendarIntent, calendarFields, googleCalendarUrl } from '../event/gcal';
import { priceLine } from '../price';
import type { HomeEvent } from './calendar';
import { LIST } from './copy';

/** One night's card: when, where, the price, its page and Google Calendar, which gets what the listing says once its own answer is here. */
export function EventFacts({ ev, lang }: { ev: HomeEvent; lang: Lang }) {
  const T = pick(LIST, lang);
  const kd = useKd();
  const where = [ev.venue, tx(ev.cityLabel, lang)].filter(Boolean).join(' · ');
  const [full, setFull] = useState<EventDetail | null>(null);
  useEffect(() => {
    let on = true;
    void FF.maybe(FF.get('/events/' + encodeURIComponent(ev.slug)), null).then((d: EventDetail | null) => { if (on) setFull(d); });
    return () => { on = false; };
  }, [ev.slug]);
  const fields = calendarFields(full?.slug === ev.slug ? full : { ...ev, venue: { name: ev.venue } }, lang, location.origin);
  const google = googleCalendarUrl(fields, kd.user?.email);
  return (
    <div data-from="calendar" className="flex flex-col gap-3 pr-8">
      <h3 className="kd-hs">{ev.title}</h3>
      <div className="flex flex-col gap-1">
        <span className="kd-s text-fg-2">{whenLong(ev, lang)}{timeRange(ev) ? ` · ${timeRange(ev)}` : ''}</span>
        {where ? <span className="kd-s text-fg-2">{where}</span> : null}
        <span className={cx('kd-mb kd-num', ev.isFree && 'text-info')}>{priceLine({ ...ev, entryMode: ev.isFree ? 'free' : 'paid' }, lang)}{ev.soldOut ? ` · ${T.stSold}` : ''}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        <LinkButton tone="acc" size="sm" href={inLang('/e/' + ev.slug, lang)}>{T.details}</LinkButton>
        <a
          href={google} target="_blank" rel="noopener" data-calendar="google" className={buttonClass({ tone: 'default', size: 'sm' }, 'gap-2')}
          onClick={(e) => { if (/Android/i.test(navigator.userAgent)) { e.preventDefault(); location.href = androidCalendarIntent(fields, google); } }}
        >
          <CalendarPlusIcon size={16} aria-hidden="true" />{T.addOne}
        </a>
      </div>
    </div>
  );
}

/** A day's nights, each opening its card. */
export function DayList({ day, list, lang, onPick }: { day: string; list: HomeEvent[]; lang: Lang; onPick: (ev: HomeEvent) => void }) {
  return (
    <ul className="flex flex-col">
      {list.map((e) => (
        <li key={e.id}>
          <KdLink
            href={inLang('/e/' + e.slug, lang)}
            className="flex min-h-11 min-w-0 items-center gap-2 rounded-sm px-1 hover:bg-surface-2"
            onClick={(ev) => {
              if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
              ev.preventDefault();
              onPick(e);
            }}
          >
            <span className="kd-num kd-s w-12 shrink-0">{e.startsOn === day ? e.startTime : null}</span>
            <span className="flex min-w-0 flex-col">
              <span className="kd-ell text-fg-1">{e.title}</span>
              {e.venue ? <span className="kd-ell kd-s">{e.venue}</span> : null}
            </span>
          </KdLink>
        </li>
      ))}
    </ul>
  );
}
