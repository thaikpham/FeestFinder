'use client';
/**
 * /studio/new in Kính đêm (design v2 phase 5): four steps (basics; time and place; tickets; review
 * and submit) behind a stepper with a progress bar, one step on screen at a time. The draft saves
 * itself as it changes, so closing keeps it; ?draft=<id> continues one. Before signing in (no
 * organiser yet: `guest` from the Studio root) the form is kept on this device and signing in comes
 * at the submit step (or to upload a picture); the form then carries on as the organiser's draft.
 * The right column is the card as the feed will show it. What submit needs is what the API asks
 * for (missingForSubmit): name, genre, logo, the event's own page, the dates, the venue, and for
 * paid events a price and the ticket link. The success card offers to push the listing to the
 * Trending shelf.
 */
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRightIcon, CheckIcon, RocketLaunchIcon, XIcon } from '@phosphor-icons/react/ssr';
import { FF } from '@/runtime/ff';
import { fill, INTL, type Pair, pick, tx } from '../copy';
import { cx } from '../cx';
import { money, todayIn, whenShort } from '../format';
import { g, styleLabel } from '../genre';
import { KdLink } from '../link';
import dynamic from 'next/dynamic';
import { priceLine } from '../web/price';

/** The last step's page preview (design v2 phase 16): loaded when that step shows, never with the form. */
const ReviewPreview = dynamic(() => import('./wizard-preview').then((m) => m.ReviewPreview), { ssr: false });
/** The venue's pin on a map (Studio), loaded only when the map is near the screen. */
const PinMap = dynamic(() => import('./pin-map').then((m) => m.PinMap), { ssr: false });
import { useKd } from '../runtime';
import { Button, buttonClass, Chip } from '../ui/actions';
import { FieldError, FieldLabel, Input, Segmented, Select, SwitchRow, TextArea } from '../ui/forms';
import { Art, Card as Panel, Status } from '../ui/parts';
import { Logo } from '../ui/logo';
import { SkipLink } from '../ui/skip-link';
import { BackLink } from '../ui/back-link';
import { STUDIO } from './copy';
import { useStudio } from './root';
import { AGES, check, type City, clearSend, COMMON_STYLES, type Draft, type Form, fromDraft, int, markSend, NAME_MAX, payload, pendingSend, type Payload, readLocal, STEP_KEYS, STYLE_MAX, STYLES, url, type Venue, writeLocal } from './wizard-model';
import { Appeal, Lineup, Upload, VenueField } from './fields';
import { AddressSearch, CityPicker, type GeoCity, type GeoPlace, takesName, withCity } from '../ui/place-search';
import type { PinPick } from './pin-map';

/** A calendar day moved by n days. */
const plus = (iso: string, n: number) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 86_400_000).toISOString().slice(0, 10);
/** The field each missing item of the last step leads to. */
const FIELD: Record<string, string> = { mTitle: 'evName', mGenre: 'evStyles', mLogo: 'evLogo', mCover: 'evCover', mEventUrl: 'evPage', mDates: 'evDate', mVenue: 'evVenue', mPrice: 'evPrice' };


export function Wizard() {
  const { lang, org, events, reload, guest } = useStudio();
  const T = pick(STUDIO, lang);
  /** Tối nay, Ngày mai and the coming Saturday, from the city's today. */
  const quick = (today: string): [string, string, boolean][] => [
    [T.fTonight, today, true], [T.fTomorrow, plus(today, 1), false], [T.fThisSaturday, plus(today, 6 - new Date(today + 'T00:00:00Z').getUTCDay()), false],
  ];
  const kd = useKd();
  const [cities, setCities] = useState<City[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [draft, setDraft] = useState<Draft | null | undefined>(undefined);
  const [f, setF] = useState<Form | null>(null);
  const [open, setOpen] = useState(0);
  const [agree, setAgree] = useState(false);
  const [styleQ, setStyleQ] = useState('');
  const [allStyles, setAllStyles] = useState(false);
  const [save, setSave] = useState<{ state: 'idle' | 'saving' | 'saved' | 'error'; at?: string; error?: string }>({ state: 'idle' });
  const [sent, setSent] = useState<{ boost: 'none' | 'open' | 'busy' } | null>(null);
  const [busy, setBusy] = useState(false);
  const base = useRef<string>('');
  const id = useRef<string | null>(null);
  /** The name the last place pick filled the venue with: a name typed over it is kept. */
  const picked = useRef<string | null>(null);

  // The cities, the verified venues, and the draft named in the address.
  useEffect(() => {
    const ask = guest ? null : new URLSearchParams(location.search).get('draft');
    void Promise.all([
      FF.maybe(FF.get('/meta/discovery'), { cities: [], defaultCity: 'ho-chi-minh' }),
      FF.maybe(FF.get('/venues?limit=200'), { items: [] }),
      ask ? FF.maybe(FF.get('/organizer/events/' + encodeURIComponent(ask)), null) : Promise.resolve(null),
    ]).then(([meta, v, d]: [{ cities: City[]; defaultCity: string }, { items: Venue[] }, Draft | null]) => {
      setCities(meta.cities);
      // Venues in a city FeestFinder does not list yet (Phuket) are not offered.
      setVenues(v.items.filter((x) => meta.cities.some((c) => c.slug === x.city)));
      // A form filled before signing in carries on (as this organiser's draft once it saves).
      const kept = d ? null : readLocal();
      const form = kept ? { ...fromDraft(null, org.logoUrl, meta.defaultCity), ...kept } : fromDraft(d, org.logoUrl, meta.defaultCity);
      id.current = d?.id ?? null;
      base.current = d ? JSON.stringify(payload(form)) : '';
      setDraft(d);
      setF(form);
      if (d) setOpen(check(form).missing[0]?.step ?? 3);
    });
  }, [org.logoUrl, guest]);

  const editable = !draft || ['draft', 'rejected'].includes(draft.status);
  const live = draft?.status === 'live' || draft?.status === 'in_review';
  const city = cities.find((c) => c.slug === f?.city);
  const currency = city?.currency ?? draft?.currency ?? 'VND';

  // Saves what changed: the draft is created on the first change, then patched. Live listings save on the button only.
  const inflight = useRef<Promise<boolean>>(Promise.resolve(true));
  const persist = useCallback((form: Form): Promise<boolean> => {
    // One save at a time, so the first change can't create the draft twice.
    inflight.current = inflight.current.then(() => saveNow(form));
    return inflight.current;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- saveNow reads the refs and the latest render
  }, [draft, lang, org, reload]);
  const saveNow = async (form: Form): Promise<boolean> => {
    const body = payload(form);
    const json = JSON.stringify(body);
    if (json === base.current) return true;
    setSave({ state: 'saving' });
    try {
      let out: Draft;
      if (!id.current) {
        out = await FF.post('/organizer/events', { ...body, title: body.title || undefined, brandUrl: url((org as { website?: string }).website ?? '') ?? undefined });
        id.current = out.id;
        // It is the organiser's draft now: the copy kept on the device goes.
        writeLocal(null);
        const q = new URLSearchParams(location.search);
        q.set('draft', out.id);
        history.replaceState(history.state, '', location.pathname + '?' + q);
        void reload();
      } else {
        const was = JSON.parse(base.current || '{}') as Partial<Payload>;
        const diff = Object.fromEntries(Object.entries(body).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify((was as Record<string, unknown>)[k])));
        out = Object.keys(diff).length ? await FF.patch('/organizer/events/' + id.current, diff) : (draft as Draft);
        if ('message' in (out as object)) kd.toast(FF.text((out as unknown as { message: Pair }).message, lang));
      }
      base.current = json;
      setDraft((d) => ({ ...(d ?? {}), ...out }));
      setSave({ state: 'saved', at: new Date().toLocaleTimeString((lang === 'en' ? 'en-GB' : INTL[lang]), { hour: '2-digit', minute: '2-digit' }) });
      return true;
    } catch (e) {
      setSave({ state: 'error', error: FF.errorText(e, lang) });
      return false;
    }
  };

  // Autosave a moment after the last change, drafts only; before signing in, on this device at once.
  useEffect(() => {
    if (!f || !editable || sent) return;
    const has = !!(f.title.trim() || f.styles.length || f.date || f.venueName || f.description || f.logoUrl || f.coverUrl);
    if (!has && !id.current) return;
    if (guest) { writeLocal(f); return; }
    const t = setTimeout(() => void persist(f), 800);
    return () => clearTimeout(t);
  }, [f, editable, sent, persist, guest]);
  // Which step people reach, and how many send (the draft-to-submit rate the design plan measures).
  useEffect(() => { FF.track('wizard_step', { kind: STEP_KEYS[open] ?? 'review', role: guest ? 'guest' : 'organizer' }); }, [open, guest]);
  // A new step starts at its top.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [open]);

  const set = (patch: Partial<Form>) => setF((x) => (x ? { ...x, ...patch } : x));
  /** A place from the search: its address, pin, area and city fill the form; its name fills the venue only where it fits. */
  const onPlace = (p: GeoPlace) => {
    if (!f) return;
    const takes = takesName(p, f.venueName, picked.current);
    if (takes) picked.current = p.name;
    const c = p.city;
    if (c) setCities((cs) => withCity(cs, c));
    // A venue's own address and pin win on the server, so a picked address makes this a venue of its own.
    set({ venueId: null, ...(takes ? { venueName: p.name ?? '' } : {}), address: p.address, area: p.area ?? '', lat: p.lat, lng: p.lng, ...(c ? { city: c.slug } : {}) });
  };
  /** A pin moved on the map: its point is kept at once, its address, area and city come when /geo/reverse answers. The venue's name is never touched. */
  const onPin = (p: PinPick) => {
    const pl = p.place;
    const c = pl?.city ?? null;
    if (c) setCities((cs) => withCity(cs, c));
    set({ venueId: null, lat: p.lat, lng: p.lng, ...(pl ? { address: pl.address, area: pl.area ?? '', ...(c ? { city: c.slug } : {}) } : {}) });
  };
  /** A city: a pin in another city is dropped, and the map centres on the new one. */
  const pickCity = (c: GeoCity) => {
    setCities((cs) => withCity(cs, c));
    if (f && c.slug !== f.city) set({ city: c.slug, lat: null, lng: null });
  };
  const recent = useMemo(() => {
    const seen = new Set<string>();
    return events.map((e) => e.venueName).filter((n): n is string => !!n && !seen.has(n) && !!seen.add(n)).slice(0, 4);
  }, [events]);

  // Saves the form as the organiser's draft, then sends it for review (the API's submit).
  const sendForm = async (form: Form) => {
    setBusy(true);
    if (!(await persist(form))) { setBusy(false); return; }
    if (live) { setBusy(false); void reload(); return; }
    try {
      // The listing it became (in review, or live for the team): the header stops saying "Nháp".
      const out = await FF.post('/organizer/events/' + id.current + '/submit');
      setDraft((d) => ({ ...(d ?? {}), ...out } as Draft));
      FF.track('wizard_step', { kind: 'submitted', role: 'organizer' });
      // Promote after review: the ads form opens on the event just sent (owner, 2026-11-30).
      if (form.promote && id.current) { location.assign('/studio/ads?event=' + encodeURIComponent(id.current)); return; }
      setSent({ boost: 'none' });
      void reload();
    } catch (e) { kd.toast(FF.errorText(e, lang)); }
    setBusy(false);
  };
  // Signed in from a submit made before there was an organiser: the role picker makes it (a returning account is not asked its role again).
  const signedIn = !!kd.user;
  useEffect(() => {
    if (guest && signedIn && pendingSend()) kd.openRolePicker('organizer');
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when signing in changes, not on every session refresh
  }, [guest, signedIn]);
  // Back from the role picker: the form is the organiser's draft now, and a submit made before signing in is sent (once).
  useEffect(() => {
    if (guest || draft === undefined || !f) return;
    const p = pendingSend();
    if (!p) return;
    clearSend();
    setOpen(check(f).missing[0]?.step ?? 3);
    if (p.send && !check(f).missing.length) void sendForm({ ...f, promote: p.promote });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when the page has its organiser; the send is cleared first
  }, [guest, draft, f]);

  if (draft === undefined || !f) return <div className="p-6" aria-hidden="true"><div className="kd-skel h-80" /></div>;

  const { missing, done } = check(f);
  // The common styles and the chosen ones; a search looks through them all.
  const needle = styleQ.trim().toLowerCase();
  const shownStyles = needle
    ? STYLES.filter((k) => k.includes(needle) || styleLabel(k, lang).toLowerCase().includes(needle))
    : allStyles ? STYLES : STYLES.filter((k) => COMMON_STYLES.includes(k) || f.styles.includes(k));
  const ready = !missing.length && agree;

  const submit = async () => {
    // Before signing in: sign in now; the organiser is made, and the submit is sent once the form is back (`markSend`).
    if (guest) {
      markSend(ready, f.promote);
      writeLocal(f);
      FF.track('wizard_step', { kind: 'signin', role: 'guest' });
      if (kd.requireSignIn(undefined, T.wSignSubmit)) kd.openRolePicker('organizer');
      return;
    }
    if (!ready || busy) return;
    await sendForm(f);
  };
  // "Đẩy tin" asks for advertising: the form opens on the event just sent.
  const boost = () => {
    if (!sent || !id.current) return;
    setSent({ boost: 'busy' });
    location.assign('/studio/ads?event=' + encodeURIComponent(id.current));
  };

  const sums = [
    [f.title.trim(), f.styles.map((k) => styleLabel(k, lang)).join(', ')].filter(Boolean).join(' · '),
    [f.date ? whenShort({ startsOn: f.date, endsOn: f.date, startTime: f.start || null, endTime: f.end || null }, lang) : '', f.venueName].filter(Boolean).join(' · '),
    f.entryMode === 'free' ? T.free
      : int(f.price) ? fill(T.fPrice, { c: '' }).replace(/\s*\(\)/, '') + ' ' + money(int(f.price), currency, lang) : '',
    missing.length ? fill(T.wDone, { n: done.filter(Boolean).length }) : '',
  ];
  const labels = [T.s1, T.s2, T.s3, T.s4];
  /** One step on screen at a time, under the stepper. */
  const step = (n: number, label: string, body: ReactNode) => (open === n ? (
    <section aria-labelledby={'wz-' + n} className="flex flex-col gap-5 pt-6">
      <h2 id={'wz-' + n} className="kd-d3">{label}</h2>
      {body}
    </section>
  ) : null);
  // How far along: the three steps with fields, and sending.
  const progress = (done.filter(Boolean).length + (sent ? 1 : 0)) / 4;
  const stepper = (
    <nav aria-label={T.wSteps} className="mt-4 flex flex-col gap-3">
      <span className="kd-steps-bar" aria-hidden="true"><span style={{ width: Math.round(progress * 100) + '%' }} /></span>
      <ol className="grid grid-cols-4 gap-2">
        {labels.map((label, n) => {
          const ok = n < 3 ? done[n] : !!sent;
          return (
            <li key={n} className="min-w-0">
              <button type="button" aria-current={open === n ? 'step' : undefined} onClick={() => setOpen(n)} className="kd-step">
                <span className="kd-step-dot">{ok && open !== n ? <CheckIcon size={13} weight="bold" aria-hidden="true" /> : n + 1}</span>
                <span className="kd-s max-tab:line-clamp-2 tab:truncate">{label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
  const next = (n: number) => (
    <div className="flex flex-wrap gap-2">
      {n > 0 ? <Button onClick={() => setOpen(n - 1)}>{T.wBack}</Button> : null}
      <Button tone="acc" onClick={() => setOpen(n + 1)}>{T.wNext}</Button>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink lang={lang} />
      <header className="border-b border-line-1">
        <div className="kd-wrap flex h-16 items-center gap-3.5">
          <Logo lang={lang} mark height={24} />
          <span className="kd-hs">{T.wTitle}</span>
          <span className={cx('kd-m kd-ell min-w-0', save.state === 'error' ? 'text-bad normal-case' : 'max-tab:sr-only')} role="status" aria-live="polite">
            {guest ? T.wLocal : save.state === 'saving' ? T.wSaving : save.state === 'saved' ? fill(T.wSaved, { t: save.at ?? '' }) : save.state === 'error' ? fill(T.wNotSaved, { m: save.error ?? '' }) : editable ? T.wDraft : tx(draft?.statusLabel, lang)}
          </span>
          {/* Closing returns where the person came from (the site's "Đăng sự kiện", the dashboard), else the dashboard. */}
          <BackLink href="/studio" className="kd-ib kd-ib-line ml-auto" label={T.wClose}><XIcon size={18} aria-hidden="true" /></BackLink>
        </div>
      </header>

      <main id="main" className="kd-wrap pb-12 pt-7">
        {/* "Đăng sự kiện" posts an event. */}
        <div className="kd-split gap-[clamp(24px,4vw,56px)]">
          <form className="kd-main flex max-w-[720px] flex-col" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
            <div className="flex items-baseline justify-between gap-3 border-b border-line-1 pb-2">
              <h1 className="kd-d2">{draft ? (editable ? T.wNew : T.wEdit) : T.wNew}</h1>
              <span className="kd-m kd-num max-tab:hidden">{fill(T.wDone, { n: done.filter(Boolean).length })}</span>
            </div>
            {draft?.status === 'rejected' && draft.moderation?.reason ? (
              <div className="kd-card mt-4 flex flex-col gap-1 p-4" role="status">
                <Status tone="bad">{fill(T.sentBack, { r: tx(draft.moderation.reason, lang) })}</Status>
                {draft.moderation.message ? <span className="kd-s">{draft.moderation.message}</span> : null}
                {draft.moderation.appeal?.state === 'open' ? <Appeal lang={lang} eventId={draft.id} /> : null}
              </div>
            ) : null}
            {live ? <p className="kd-s mt-4">{T.liveEdit}</p> : null}
            {stepper}

            {step(0, T.s1, (
              <>
                <div className="flex flex-col gap-2">
                  <FieldLabel htmlFor="evName" hint={`${f.title.length} / ${NAME_MAX}`}>{T.fName}</FieldLabel>
                  <Input id="evName" value={f.title} maxLength={Math.max(NAME_MAX, f.title.length)} placeholder={T.fNamePh} onChange={(e) => set({ title: e.target.value })} />
                </div>
                <fieldset className="flex flex-col gap-2">
                  <legend className="kd-flabel mb-2">{T.fGenre}</legend>
                  <Input type="search" value={styleQ} placeholder={T.fGenreFind} aria-label={T.fGenreFind} onChange={(e) => setStyleQ(e.target.value)} />
                  <div className="flex flex-wrap gap-2">
                    {shownStyles.map((x) => {
                      const on = f.styles.includes(x);
                      return <Chip key={x} family="edm" on={on} disabled={!on && f.styles.length >= STYLE_MAX} onClick={() => set({ styles: on ? f.styles.filter((k) => k !== x) : [...f.styles, x] })}>{styleLabel(x, lang)}</Chip>;
                    })}
                    {!styleQ.trim() && !allStyles ? (
                      <button type="button" className="kd-more" onClick={() => setAllStyles(true)}>{fill(T.fGenreMore, { n: STYLES.length - shownStyles.length })}</button>
                    ) : null}
                  </div>
                </fieldset>
                <Upload lang={lang} kind="logo" label={T.fLogo} hint={T.fLogoHint} value={f.logoUrl} onChange={(v) => set({ logoUrl: v })} required />
                <div className="flex flex-col gap-2">
                  <FieldLabel htmlFor="evPage">{T.fEventUrl}</FieldLabel>
                  <Input id="evPage" type="url" inputMode="url" value={f.eventUrl} placeholder={T.fEventUrlPh} invalid={!!f.eventUrl.trim() && !url(f.eventUrl)} onChange={(e) => set({ eventUrl: e.target.value })} />
                  {f.eventUrl.trim() && !url(f.eventUrl) ? <FieldError>{T.fUrlRule}</FieldError> : null}
                </div>
                <div className="flex flex-col gap-2">
                  <FieldLabel htmlFor="evDesc">{T.fDesc} <span className="font-normal text-fg-3">{T.optional}</span></FieldLabel>
                  <TextArea id="evDesc" rows={3} value={f.description} placeholder={T.fDescPh} maxLength={4000} onChange={(e) => set({ description: e.target.value })} />
                </div>
                <Lineup lang={lang} value={f.lineup} onChange={(lineup) => set({ lineup })} />
                <Upload lang={lang} kind="cover" label={T.fCover} hint={T.fCoverHint} value={f.coverUrl} onChange={(v) => set({ coverUrl: v })} />
                {next(0)}
              </>
            ))}

            {step(1, T.s2, (
              <>
                <div className="flex flex-col gap-2">
                  <FieldLabel htmlFor="evDate">{T.fDate}</FieldLabel>
                  {/* One tap for the usual days (persona review, 2026-11-07), in the city's own day by the API's clock. */}
                  {city?.timezone ? (
                    <div className="flex flex-wrap gap-2">
                      {quick(todayIn(city.timezone, FF.now())).map(([label, date, tonight]) => (
                        <Chip key={label} on={f.date === date} onClick={() => set({ date, start: tonight && !f.start ? '22:00' : f.start })}>{label}</Chip>
                      ))}
                    </div>
                  ) : null}
                  <Input id="evDate" type="date" className="kd-num" value={f.date} onChange={(e) => set({ date: e.target.value })} />
                </div>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
                  <div className="flex flex-col gap-2"><FieldLabel htmlFor="evStart">{T.fDoors}</FieldLabel><Input id="evStart" type="time" className="kd-num" value={f.start} onChange={(e) => set({ start: e.target.value })} /></div>
                  <div className="flex flex-col gap-2"><FieldLabel htmlFor="evEnd">{T.fEnd}</FieldLabel><Input id="evEnd" type="time" className="kd-num" value={f.end} onChange={(e) => set({ end: e.target.value })} /></div>
                </div>
                <div className="flex flex-col gap-2">
                  <FieldLabel htmlFor="evCity">{T.fCity}</FieldLabel>
                  <CityPicker lang={lang} id="evCity" placeholder={T.fCityPh} cities={cities} value={f.city} onPick={pickCity} />
                </div>
                <div className="flex flex-col gap-2">
                  <FieldLabel htmlFor="evSearch">{T.fSearch}</FieldLabel>
                  <AddressSearch lang={lang} id="evSearch" placeholder={T.fSearchPh} near={city?.center} onPlace={onPlace} />
                </div>
                <VenueField lang={lang} venues={venues} recent={recent} value={{ id: f.venueId, name: f.venueName }} onChange={(v) => set({ venueId: v.id, venueName: v.name, ...(v.id ? { city: v.city ?? f.city, address: v.address ?? '', lat: v.lat ?? null, lng: v.lng ?? null } : {}) })} />
                {!f.venueId ? (
                  <div className="flex flex-col gap-2">
                    <FieldLabel htmlFor="evArea">{T.fArea}</FieldLabel>
                    <Input id="evArea" value={f.area} maxLength={60} onChange={(e) => set({ area: e.target.value })} />
                  </div>
                ) : null}
                <div className="flex flex-col gap-2">
                  <FieldLabel htmlFor="evAddr">{T.fAddress}</FieldLabel>
                  <Input id="evAddr" value={f.address} maxLength={240} onChange={(e) => set({ address: e.target.value })} />
                </div>
                <div className="flex flex-col gap-2">
                  <FieldLabel htmlFor="evEntryNote">{T.fEntryNote}</FieldLabel>
                  <Input id="evEntryNote" value={f.entryNote} maxLength={200} placeholder={T.fEntryNotePh} onChange={(e) => set({ entryNote: e.target.value })} />
                </div>
                <div className="flex flex-col gap-2">
                  <span className="kd-flabel">{T.fPin}</span>
                  <PinMap lang={lang} city={city} pin={f.lat !== null && f.lng !== null ? { lat: f.lat, lng: f.lng } : null} onPick={onPin} />
                </div>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
                  <div className="flex flex-col gap-2">
                    <FieldLabel htmlFor="evAge">{T.fAge}</FieldLabel>
                    <Select id="evAge" value={f.age} onChange={(e) => set({ age: e.target.value as Form['age'] })}>
                      {AGES.map((a) => <option key={a} value={a}>{a === 'All ages' ? T.allAges : a}</option>)}
                    </Select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <FieldLabel htmlFor="evDress">{T.fDress}</FieldLabel>
                    <Input id="evDress" value={f.dressCode} maxLength={120} onChange={(e) => set({ dressCode: e.target.value })} />
                  </div>
                </div>
                {next(1)}
              </>
            ))}

            {step(2, T.s3, (
              <>
                <Segmented full className="max-w-[360px]" label={T.fMode} value={f.entryMode} onChange={(v) => set({ entryMode: v })} options={[{ value: 'paid', label: T.paid }, { value: 'free', label: T.free }]} />
                {f.entryMode === 'paid' ? (
                  <>
                    <div className="flex max-w-[260px] flex-col gap-2">
                      <FieldLabel htmlFor="evPrice">{fill(T.fPrice, { c: currency === 'VND' ? '₫' : currency })}</FieldLabel>
                      <Input id="evPrice" className="kd-num" inputMode="numeric" value={f.price ? int(f.price).toLocaleString(INTL[lang]) : ''} placeholder="450.000" onChange={(e) => set({ price: e.target.value.replace(/[^0-9]/g, '') })} />
                    </div>
                    <div className="flex flex-col gap-2">
                      <FieldLabel htmlFor="evLink">{T.fTicketUrl}</FieldLabel>
                      <Input id="evLink" type="url" inputMode="url" value={f.ticketUrl} placeholder="https://ticketbox.vn/…" invalid={!!f.ticketUrl.trim() && !url(f.ticketUrl)} onChange={(e) => set({ ticketUrl: e.target.value })} />
                      {f.ticketUrl.trim() && !url(f.ticketUrl) ? <FieldError>{T.fUrlRule}</FieldError> : <span className="kd-s">{T.fTicketNote}</span>}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="border-t border-line-1"><SwitchRow label={T.fRegister} checked={f.register} onChange={(v) => set({ register: v })} /></div>
                    {f.register ? (
                      <div className="flex flex-col gap-2">
                        <FieldLabel htmlFor="evReg">{T.fRegisterUrl}</FieldLabel>
                        <Input id="evReg" type="url" inputMode="url" value={f.ticketUrl} placeholder="https://" invalid={!!f.ticketUrl.trim() && !url(f.ticketUrl)} onChange={(e) => set({ ticketUrl: e.target.value })} />
                        {f.ticketUrl.trim() && !url(f.ticketUrl) ? <FieldError>{T.fUrlRule}</FieldError> : null}
                      </div>
                    ) : null}
                  </>
                )}
                {next(2)}
              </>
            ))}

            {step(3, T.s4, sent ? (
              <Panel role="status" className="flex flex-col gap-3 p-[18px]">
                <Status tone="ok">{T.sent}</Status>
                <span className="kd-h">{fill(T.sentLine, { t: f.title.trim() })}</span>
                <span className="kd-s">{T.sentNote}</span>
                <div className="flex items-center justify-between gap-3 border-t border-line-1 pt-3">
                  <span className="kd-s">{T.boostOffer}</span>
                  {sent.boost === 'open' ? <Status tone="warn">{T.boostAsked}</Status> : <Button size="sm" disabled={sent.boost === 'busy'} onClick={boost}><RocketLaunchIcon size={14} aria-hidden="true" />{T.boost}</Button>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <KdLink className={buttonClass({})} href="/studio">{T.backToDash}</KdLink>
                  <a className={buttonClass({})} href="/studio/new">{T.listAnother}</a>
                </div>
              </Panel>
            ) : !editable && !live ? <span className="kd-s">{T.notEditable}</span> : (
              <>
                {/* The page as people will see it (design v2 phase 16), loaded with the last step. */}
                <ReviewPreview lang={lang} f={f} cities={cities} currency={currency} />
                {/* What the three steps hold, each a step away. */}
                <dl className="flex flex-col border-y border-line-1">
                  {[0, 1, 2].map((n) => (
                    <div key={n} className="kd-lrow min-h-13 gap-3 last:border-b-0">
                      <dt className="kd-m w-28 shrink-0">{labels[n]}</dt>
                      <dd className="flex min-w-0 flex-1 items-center gap-2">
                        <span className="kd-s flex-1 text-fg-2">{sums[n] || '—'}</span>
                        <Button size="sm" tone="ghost" className="-mr-2 shrink-0" onClick={() => setOpen(n)} aria-label={`${T.wEditStep} · ${labels[n]}`}>{T.wEditStep}</Button>
                      </dd>
                    </div>
                  ))}
                </dl>
                {missing.length ? (
                  <Panel role="status" className="flex flex-col gap-2 px-4 py-3.5">
                    <span className="kd-hs flex items-center gap-2"><span className="kd-st kd-warn" aria-hidden="true" />{T.missingHead}</span>
                    {missing.map((m) => (
                      <button key={m.key} type="button" className="kd-more" onClick={() => {
                        setOpen(m.step);
                        // Straight to the field, once its step is open.
                        requestAnimationFrame(() => { const el = document.getElementById(FIELD[m.key]); el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'center' }); });
                      }}>
                        {T[m.key as keyof typeof T]}<ArrowRightIcon size={14} aria-hidden="true" />
                      </button>
                    ))}
                  </Panel>
                ) : null}
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-5 accent-info" />
                  <span className="kd-t">{T.agree}</span>
                </label>
                {live ? null : (
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={!!f.promote}
                      onChange={(e) => {
                        set({ promote: e.target.checked });
                        if (e.target.checked) FF.track('wizard_step', { kind: 'promote', role: guest ? 'guest' : 'organizer' });
                      }}
                      className="mt-0.5 size-5 accent-info"
                    />
                    <span className="kd-t">{T.promoteAfter}</span>
                  </label>
                )}
                <div className="flex flex-wrap items-center gap-3">
                  <Button size="lg" onClick={() => setOpen(2)}>{T.wBack}</Button>
                  {guest
                    // Signing in (and making the organiser) is the submit step's first move.
                    ? <Button tone="acc" size="lg" type="submit" glow>{kd.user ? T.wMakeOrg : T.wSignSubmit}</Button>
                    : <Button tone="acc" size="lg" type="submit" glow disabled={!ready || busy}>{live ? T.saveChanges : T.submit}</Button>}
                  {live || guest ? null : <span className="kd-s">{T.submitNote}</span>}
                </div>
              </>
            ))}
          </form>

          <aside className="kd-side flex max-w-[400px] flex-col gap-3 self-start md:sticky md:top-6" aria-label={T.preview}>
            <span className="kd-m">{T.preview}</span>
            <article className={cx('kd-ev', g('edm'))}>
              <div className="relative">
                <Art title={f.title || T.fNamePh} family="edm" cover={f.coverUrl} />
                <span className="kd-tag kd-tag-glass absolute left-2.5 top-2.5 text-fg-1">{T.justListed}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="kd-h">{f.title.trim() || T.noTitle}</span>
                <span className="kd-s flex min-w-0 items-center gap-1.5">
                  <span className="kd-mk" aria-hidden="true" />
                  <span className="kd-ell">{[f.date ? whenShort({ startsOn: f.date, endsOn: f.date, startTime: f.start || null, endTime: f.end || null }, lang) : T.noDate, f.venueName].filter(Boolean).join(' · ')}</span>
                </span>
                {(() => {
                  const p = int(f.price);
                  if (f.entryMode !== 'free' && !p) return null;
                  return <span className={cx('kd-mb kd-num mt-0.5', f.entryMode === 'free' && 'text-info')}>{f.entryMode === 'free' ? T.free : priceLine({ isFree: false, entryMode: 'paid', priceFrom: p, currency }, lang)}</span>;
                })()}
                {f.styles.length ? <span className="kd-m">{f.styles.map((k) => styleLabel(k, lang)).join(' · ')}</span> : null}
              </div>
            </article>
          </aside>
        </div>
      </main>
    </div>
  );
}
