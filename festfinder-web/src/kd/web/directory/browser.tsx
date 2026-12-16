'use client';
/**
 * The artist directory's list: search, then role, style and city, "taking bookings" and
 * "playing soon", then the artists, next show first (the API's order: who plays soonest, then
 * the fuller profile, then the name; never follower counts), 24 at a time.
 *
 * The address follows the choices (model.ts): a style or a city alone moves to its own page's
 * address, which is a new history entry, as the legacy screen did; typing only replaces it.
 * Back and forward read the address again.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { CaretDownIcon, MagnifyingGlassIcon, MicrophoneStageIcon, XIcon } from '@phosphor-icons/react/ssr';
import { FF } from '@/runtime/ff';
import { fill, langOf, pick, type Lang, type Pair, tx } from '../../copy';
import { cx } from '../../cx';
import { count } from '../../format';
import { familyOf, type Family } from '../../genre';
import { inLang, KdLink } from '../../link';
import { useKd } from '../../runtime';
import { Button, buttonClass, Chip } from '../../ui/actions';
import { Tabs } from '../../ui/shell';
import { Input } from '../../ui/forms';
import { Menu, MenuItem } from '../../ui/menu';
import { Card as Panel, Marker } from '../../ui/parts';
import { styleHref } from '../chrome';
import { Crumbs } from '../crumbs';
import { WEB } from '../copy';
import { ArtistCard } from './card';
import { DIR } from './copy';
import {
  addressOf, apiQuery, fromScope, isFiltered, NO_FILTERS, PAGE, pathOf, readAddress, sameFilters, titleOf,
  type DirMeta, type DirPage, type Filters, type Scope,
} from './model';

const text = (v: Pair | null | undefined, lang: Lang) => (v ? tx(v, lang) || v.vi || v.en || '' : '');

/** A directory address: /a, /a/style/<style> or /a/city/<city>. */
const DIRECTORY_PATH = /^\/a(\/(style|city)\/[^/]+|\/radar)?\/?$/;

type List = Pick<DirPage, 'items' | 'total' | 'nextOffset' | 'kinds'>;

export function DirectoryBrowser({ lang, scope, h1, first, start, meta }: {
  lang: Lang;
  /** The page the server rendered: all artists, one style's or one city's. */
  scope: Scope;
  /** That page's heading, as the API words it. */
  h1: string;
  /** The first artists under `start`. */
  first: DirPage;
  /** The filters the server rendered: the scope's, or what the query of /a names. */
  start: Filters;
  meta: DirMeta;
}) {
  const T = pick(DIR, lang);
  const W = pick(WEB, lang);
  const kd = useKd();
  const { toast } = kd;
  const roles = useMemo(() => first.filters?.roles ?? [], [first.filters]);
  const initial = useMemo(() => fromScope({ style: scope.style, city: scope.city, unclaimed: scope.unclaimed }), [scope.style, scope.city, scope.unclaimed]);
  const [f, setF] = useState<Filters>(start);
  const [q, setQ] = useState(start.q);
  const [list, setList] = useState<List>({ items: first.items, total: first.total, nextOffset: first.nextOffset, kinds: first.kinds });
  const [busy, setBusy] = useState(false);
  const seq = useRef(0);
  const current = useRef(f);
  current.current = f;
  const typing = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async (next: Filters, offset = 0, had?: List) => {
    const n = ++seq.current;
    setBusy(true);
    try {
      let out = (await FF.get('/artists?' + apiQuery(next, offset))) as DirPage;
      if (n !== seq.current) return;
      // The list changed since its first page (a cached page, new artists): the next page would
      // not follow on, so read it again from the top, as far as it will now go.
      if (offset && had && out.total !== had.total) {
        out = (await FF.get('/artists?' + apiQuery(next, 0, Math.min(60, had.items.length + PAGE)))) as DirPage;
        if (n !== seq.current) return;
        offset = 0;
      }
      setList((cur) => {
        if (!offset) return { items: out.items, total: out.total, nextOffset: out.nextOffset, kinds: out.kinds };
        const known = new Set(cur.items.map((a) => a.id));
        return { items: [...cur.items, ...out.items.filter((a) => !known.has(a.id))], total: out.total, nextOffset: out.nextOffset, kinds: out.kinds };
      });
    } catch (e) {
      if (n === seq.current) toast(FF.errorText(e, lang));
    } finally {
      if (n === seq.current) setBusy(false);
    }
  }, [toast, lang]);

  // The list follows the address. Next keeps this page's state across a link back to it (its key
  // has no query) and across a trip to another page and back (a hidden Activity), so on mount, on
  // coming back, and whenever the server renders the page again, read the address: when the
  // server's artists are its list, take them as they came; else ask for them.
  const served = useRef(first);
  // Next re-renders with the props of its first load when a link leads back to this page, so the
  // path is what says the address changed.
  const pathname = usePathname();
  useEffect(() => {
    const fresh = served.current !== first;
    served.current = first;
    const at = readAddress(location.pathname, location.search, { roles, meta });
    if (sameFilters(at, start) && (fresh || !sameFilters(at, current.current))) {
      seq.current++;
      setF(at);
      setQ(at.q);
      setBusy(false);
      setList({ items: first.items, total: first.total, nextOffset: first.nextOffset, kinds: first.kinds });
      return;
    }
    if (sameFilters(at, current.current)) return;
    setF(at);
    setQ(at.q);
    void load(at);
  }, [first, start, roles, meta, load, pathname]);

  // Back and forward between the directory's own addresses.
  useEffect(() => {
    const onPop = () => {
      if (!DIRECTORY_PATH.test(location.pathname)) return;
      const at = readAddress(location.pathname, location.search, { roles, meta });
      if (sameFilters(at, current.current)) return;
      setF(at);
      setQ(at.q);
      void load(at);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [roles, meta, load]);

  useEffect(() => () => { if (typing.current) clearTimeout(typing.current); }, []);

  /** New filters: the address, then the list. A click on a filter is a step back can undo; typing is not. */
  const apply = (next: Filters, how: 'push' | 'replace') => {
    if (sameFilters(next, current.current)) return;
    setF(next);
    const to = addressOf(next, lang);
    if (to !== location.pathname + location.search) {
      if (how === 'push' && pathOf(next) !== location.pathname) history.pushState(null, '', to);
      else history.replaceState(null, '', to);
    }
    void load(next);
  };

  // A link to another directory address on this page (the breadcrumb, the nav's "Nghệ sĩ") is a
  // change of filters here: Next would keep this page as it is and only change the address.
  const applyRef = useRef(apply);
  applyRef.current = apply;
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !DIRECTORY_PATH.test(url.pathname)) return;
      // The other language is a page of its own.
      if (langOf(url.searchParams.get('lang')) !== lang) return;
      e.preventDefault();
      e.stopPropagation();
      applyRef.current(readAddress(url.pathname, url.search, { roles, meta }), 'push');
      window.scrollTo({ top: 0 });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [lang, roles, meta]);

  const change = (patch: Partial<Filters>) => {
    const next = { ...current.current, ...patch };
    if (patch.role !== undefined || patch.style !== undefined || patch.city !== undefined) {
      FF.track('directory_filter', { role: next.role, style: next.style, city: next.city });
    }
    apply(next, 'push');
  };

  const search = (value: string) => {
    const v = value.trim().slice(0, 80);
    if (v === current.current.q) return;
    if (v) FF.track('search', { screen: 'artists' });
    apply({ ...current.current, q: v }, 'replace');
  };

  const onType = (value: string) => {
    setQ(value);
    if (typing.current) clearTimeout(typing.current);
    typing.current = setTimeout(() => search(value), 300);
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (typing.current) clearTimeout(typing.current);
    search(q);
  };

  const clear = () => {
    if (typing.current) clearTimeout(typing.current);
    setQ('');
    apply({ ...NO_FILTERS }, 'push');
  };

  const title = sameFilters(f, initial) ? h1 : titleOf(f, lang, meta);
  const filtered = isFiltered(f);
  const own = pathOf(f);
  const crumbs = [
    { name: 'FeestFinder', href: inLang('/', lang) },
    own === '/a' ? { name: T.crumb } : { name: T.crumb, href: inLang('/a', lang) },
    ...(own === '/a' ? [] : [{ name: title }]),
  ];

  const style = meta.styles.find((s) => s.key === f.style);
  const pageStyle = meta.styles.find((s) => s.key === scope.style);
  const styleFamily = style ? familyOf(style.genre) : null;
  const role = roles.find((r) => r.key === f.role);
  const city = meta.cities.find((c) => c.slug === f.city);
  // The grid's first picture is the page's largest: it loads first, with high priority, and React preloads it.
  const eagerId = list.items.find((a) => a.imageUrl ?? a.coverUrl)?.id;

  return (
    <>
      <Crumbs label={W.crumbs} items={crumbs} />
      <main id="main" className="kd-wrap flex flex-col gap-5 pt-2 pb-16 tab:pb-24" aria-labelledby="dir-title">
        <div className="kd-sec">
          <div className="flex min-w-0 flex-col gap-1.5">
            <h1 id="dir-title" className="kd-d2">{title}</h1>
            {/* /a/style/<style>: the one link the header keeps, to that style's nights on the home page. */}
            {pageStyle ? <KdLink href={styleHref(pageStyle.key, lang)} className="kd-hit w-fit text-info hover:underline">{`${W.events} ${text(pageStyle.label, lang)}`}</KdLink> : null}
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 tab:w-auto">
          {/* An artist not listed yet starts their own profile (the role picker; signing in first). */}
          <button type="button" className={buttonClass({ size: 'sm' }, 'shrink-0')} onClick={() => { FF.track('role_picker_shown', { role: 'artist', surface: 'directory' }); if (kd.requireSignIn(undefined, T.iAmArtist)) kd.openRolePicker('artist'); }}>{T.iAmArtist}</button>
          <form role="search" onSubmit={onSubmit} className="min-w-0 flex-1 tab:w-[340px] tab:flex-none">
            <Input
              type="search"
              name="q"
              value={q}
              onChange={(e) => onType(e.target.value)}
              maxLength={80}
              placeholder={T.search}
              aria-label={T.search}
              icon={<MagnifyingGlassIcon size={18} aria-hidden="true" />}
            />
          </form>
          </div>
        </div>

        {/* Who runs the profile, as tabs with their counts (design v2 phase 3): the artists who run theirs (D13),
            the names from lineups and Radar nobody runs yet, and those taking bookings. */}
        <Tabs
          label={T.sources}
          current={f.unclaimed ? 'radar' : f.booking ? 'booking' : 'owned'}
          items={[
            { key: 'owned', label: T.tabOwned, count: list.kinds && !f.booking ? list.kinds.owned : null, href: addressOf({ ...f, unclaimed: false, booking: false }, lang) },
            { key: 'radar', label: T.tabRadar, count: list.kinds && !f.booking ? list.kinds.unclaimed + list.kinds.radar : null, href: addressOf({ ...f, unclaimed: true, booking: false }, lang) },
            { key: 'booking', label: T.available, href: addressOf({ ...f, unclaimed: false, booking: true }, lang) },
          ]}
        />

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={T.filters}>
          {roles.length ? (
            <PickChip label={T.role} on={!!role} value={role ? text(role.label, lang) : T.anyRole}>
              <MenuItem checked={!f.role} onSelect={() => change({ role: '' })}>{T.anyRole}</MenuItem>
              {roles.map((r) => (
                <MenuItem key={r.key} checked={f.role === r.key} onSelect={() => change({ role: r.key })}>{text(r.label, lang)}</MenuItem>
              ))}
            </PickChip>
          ) : null}
          {meta.styles.length ? (
            <PickChip
              label={T.style}
              on={!!style}
              value={style ? text(style.label, lang) : T.anyStyle}
              lead={styleFamily && styleFamily !== 'free' ? <Marker family={styleFamily} /> : null}
            >
              <MenuItem checked={!f.style} onSelect={() => change({ style: '' })}>{T.anyStyle}</MenuItem>
              {meta.styles.map((s) => {
                const fam: Family = familyOf(s.genre);
                return (
                  <MenuItem key={s.key} checked={f.style === s.key} icon={fam !== 'free' ? <Marker family={fam} /> : undefined} onSelect={() => change({ style: s.key })}>
                    {text(s.label, lang)}
                  </MenuItem>
                );
              })}
            </PickChip>
          ) : null}
          {meta.cities.length ? (
            <PickChip label={T.city} on={!!city} value={city ? text(city.name, lang) : T.anyCity}>
              <MenuItem checked={!f.city} onSelect={() => change({ city: '' })}>{T.anyCity}</MenuItem>
              {meta.cities.map((c) => (
                <MenuItem key={c.slug} checked={f.city === c.slug} onSelect={() => change({ city: c.slug })}>{text(c.name, lang)}</MenuItem>
              ))}
            </PickChip>
          ) : null}
          <Chip on={f.soon} onClick={() => change({ soon: !f.soon })}>
            <MicrophoneStageIcon size={16} aria-hidden="true" />{T.upcoming}
          </Chip>
          {filtered ? <button type="button" className="kd-more ml-1" onClick={clear}><XIcon size={14} aria-hidden="true" />{T.clear}</button> : null}
        </div>

        {list.items.length ? (
          <ul className={cx('kd-dir-cards mt-2 transition-opacity', busy && 'opacity-60')} aria-label={T.results} aria-busy={busy}>
            {list.items.map((a) => <li key={a.id} className="min-w-0"><ArtistCard a={a} lang={lang} eager={a.id === eagerId} /></li>)}
          </ul>
        ) : busy ? (
          <div className="kd-skel h-40" aria-hidden="true" />
        ) : (
          <Panel role="status" className="flex flex-wrap items-center justify-between gap-4 p-7">
            <span className="kd-h">{T.empty}</span>
            {/* A name searched in the directory may be one nobody runs yet. */}
            {!f.unclaimed && f.q && list.kinds && list.kinds.unclaimed + list.kinds.radar > 0 ? (
              <KdLink href={addressOf({ ...f, unclaimed: true }, lang)} className="kd-more">{fill(T.sameNames, { n: count(list.kinds.unclaimed + list.kinds.radar, lang) })}</KdLink>
            ) : filtered ? <Button onClick={clear}>{T.clear}</Button> : null}
          </Panel>
        )}
        {list.nextOffset != null && list.items.length ? (
          <Button className="self-center" disabled={busy} onClick={() => load(f, list.nextOffset!, list)}>{T.more}</Button>
        ) : null}
      </main>
    </>
  );
}

/**
 * A filter as a dropdown chip that shows its choice: on (paper) once something is chosen. It is
 * named "Phong cách: Techno"; a long list scrolls inside the menu.
 */
function PickChip({ label, on, value, lead, children }: { label: string; on: boolean; value: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <Menu
      label={label}
      trigger={(p, open) => (
        <button type="button" {...p} ref={p.ref} aria-label={`${label}: ${value}`} className={cx('kd-chip', (on || open) && 'kd-chip-on')}>
          {lead}{value}
          <CaretDownIcon size={14} className="kd-chev" aria-hidden="true" />
        </button>
      )}
    >
      <div className="flex max-h-[min(60vh,420px)] flex-col gap-0.5 overflow-y-auto">{children}</div>
    </Menu>
  );
}
