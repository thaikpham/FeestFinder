'use client';
/**
 * "Thêm lịch" (owner, 2026-10-17): straight into the person's own Google Calendar with the night
 * filled in (./gcal.ts: when, where, and what the listing says), signed in as
 * the account they use here (authuser). On Android the calendar app itself opens on a new event
 * with the same fields (an INSERT intent; Google Calendar's page if no app answers). Apple
 * Calendar and Outlook take the .ics file from the menu beside it. A row of "Thêm" on the event's
 * page (design v2 phase 12).
 */
import { useEffect, useState } from 'react';
import { CalendarBlankIcon, CaretDownIcon } from '@phosphor-icons/react/ssr';
import { pick, type Lang } from '../../copy';
import { useKd } from '../../runtime';
import { buttonClass } from '../../ui/actions';
import { Menu, MenuItem } from '../../ui/menu';
import { useEvent } from './context';
import { androidCalendarIntent, calendarFields, googleCalendarUrl } from './gcal';

const COPY = {
  add: { en: 'Add to calendar', vi: 'Thêm lịch' },
  more: { en: 'Other calendars', vi: 'Lịch khác' },
  ics: { en: 'Apple Calendar, Outlook (.ics)', vi: 'Lịch Apple, Outlook (.ics)' },
};

export function CalendarRow({ lang }: { lang: Lang }) {
  const T = pick(COPY, lang);
  const { ev } = useEvent();
  const kd = useKd();
  const [origin, setOrigin] = useState('https://feestfinder.com');
  const [android, setAndroid] = useState(false);
  useEffect(() => { setOrigin(location.origin); setAndroid(/Android/i.test(navigator.userAgent)); }, []);
  if (ev.past) return null;
  const fields = calendarFields(ev, lang, origin);
  const google = googleCalendarUrl(fields, kd.user?.email);
  return (
    // Two tap areas side by side: the row opens Google Calendar, the caret the menu of other calendars.
    <div className="kd-lrow min-h-13">
      <a
        className="flex min-h-11 min-w-0 flex-1 items-center gap-3"
        href={google}
        target="_blank"
        rel="noopener"
        data-calendar="google"
        onClick={(e) => { if (android) { e.preventDefault(); location.href = androidCalendarIntent(fields, google); } }}
      >
        <CalendarBlankIcon size={18} className="text-fg-3" aria-hidden="true" />
        <span className="kd-t flex-1 text-fg-1">{T.add}</span>
      </a>
      <Menu label={T.more} align="end" trigger={(p) => (
        <button type="button" {...p} ref={p.ref} className={buttonClass({ tone: 'ghost', size: 'sm' }, '-mr-3 min-w-11 px-2')} aria-label={T.more}>
          <CaretDownIcon size={14} aria-hidden="true" />
        </button>
      )}>
        <MenuItem href={`/events/${ev.id}/calendar.ics`}>{T.ics}</MenuItem>
      </Menu>
    </div>
  );
}
