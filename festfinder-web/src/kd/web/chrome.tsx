'use client';
/**
 * The public site's frame (design v2 phase 1, artboard 03 of the design review): one frame for
 * every public page, the same addresses.
 * - One set of places on both (owner, 2026-10-21): Sự kiện, Bản đồ, Blog, Đã lưu, Tôi, in that order
 *   and with the same icons (PLACES). The map is its own page, /map (owner, 2026-11-30); artists
 *   (/a), Dự án and Nhà tổ chức are in the search sheet and the footer, and "Tôi".
 * - A computer: one bar with the logo, the places, the search field (⌘K or Ctrl+K; an icon below
 *   1200px), the two flags (Vietnamese, English), "Đăng sự kiện" (straight to the wizard) and "Tôi",
 *   the account menu (web/me.tsx).
 * - A phone: the logo and the search on top ("Tìm": a sheet with the search, the other places and the
 *   styles; "Đăng sự kiện" is in "Tôi"), and the same places as a tab bar at the bottom ("Tôi" is
 *   /profile, the hub).
 * - The one-line footer, and the breadcrumbs of a detail page.
 * Styles are filters of the list, not a place: the list's bar and the search sheet offer them.
 */
import { KdLink as Link, inLang } from '../link';
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentType, type FormEvent, type RefObject } from 'react';
import { CaretRightIcon, MagnifyingGlassIcon } from '@phosphor-icons/react/ssr';
import dynamic from 'next/dynamic';
import { FF } from '@/runtime/ff';
import { LANG_NAME, LANGS, fill, pick, type Lang } from '../copy';
import { cx } from '../cx';
import { useKd } from '../runtime';
import { buttonClass, IconButton } from '../ui/actions';
import { Menu } from '../ui/menu';
import { Avatar } from '../ui/parts';
import { Input } from '../ui/forms';
import { installButtonShows } from '../ui/install-gate';
import { Logo } from '../ui/logo';
import { SkipLink } from '../ui/skip-link';
import { TabBar } from '../ui/tabbar';
import { SOCIAL } from '../social';
import { WEB } from './copy';
import { LANG_KEY, rememberLang, useHere } from './lang';

/** Loads after the page: the frame hiding on scroll and full screen on a phone (ui/immersive.tsx). */
const Immersive = dynamic(() => import('../ui/immersive').then((m) => m.Immersive), { ssr: false });

/** Loads after the page: the install button only where it shows (ui/install-gate.ts), the bell only once someone is signed in (ui/bell.tsx). */
const InstallButton = dynamic(() => import('../ui/install-button').then((m) => m.InstallButton), { ssr: false });
const Bell = dynamic(() => import('../ui/bell').then((m) => m.Bell), { ssr: false });

/** The account menu's items (web/me.tsx): loaded once someone is signed in, never for a visitor. */
type MeItems = ComponentType<{ lang: Lang; name: string }>;

/** The flags (lang-switch.tsx): a computer's alone, so a phone's script never carries them; the box keeps their size meanwhile. */
const LangSwitch = dynamic(() => import('./lang-switch').then((m) => m.LangSwitch), { ssr: false, loading: () => <span className="kd-flags w-22" aria-hidden="true" /> });

/** The "Tìm" sheet loads the first time it opens (search-sheet.tsx). */
const SearchSheet = dynamic(() => import('./search-sheet'), { ssr: false });

/** Which place the page is: it marks the nav link and the tab. */
export type WebSection = 'list' | 'map' | 'artists' | 'blog' | 'saved' | 'me' | 'none';

/** Where a style leads: every upcoming event of it (the list), the same events its count counts. Only music styles: price is a filter, not a style. */
export const styleHref = (k: string, lang: Lang = 'vi') => inLang(`/?style=${k}`, lang);

/** Which ways in people use (the design funnel): the nav, the tab bar, the search sheet, the footer. */
export const track = (kind: string, surface: string) => () => FF.track('nav_click', { kind, surface });

/** Whether this is a Mac (⌘K) or not (Ctrl K); the server says ⌘. */
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);
const never = () => () => {};

export function WebNav({ lang, current = 'none' }: { lang: Lang; current?: WebSection }) {
  const kd = useKd();
  const T = pick(WEB, lang);
  const [search, setSearch] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const user = kd.user;
  // Loaded as a component, not with next/dynamic, so the menu opens with its items in place (and the arrow keys find them).
  const [MeMenuItems, setMeMenuItems] = useState<MeItems | null>(null);
  useEffect(() => {
    if (user && !MeMenuItems) void import('./me').then((m) => setMeMenuItems(() => m.MeMenuItems));
  }, [user, MeMenuItems]);
  // Whether the install button shows on this page (a phone, not installed, not put away this week): its code loads only then.
  const [install, setInstall] = useState(false);
  useEffect(() => { if (installButtonShows()) setInstall(true); }, []);

  // ⌘K / Ctrl+K: the bar's field when it is there, else the search sheet.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return;
      e.preventDefault();
      if (field.current && field.current.offsetParent !== null) field.current.focus();
      else setSearch(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // The same places as the phone's tab bar, with the same icons (owner, 2026-10-21); "Tôi" is the account menu at the end.
  const on = placeOf(current);
  return (
    <>
      <SkipLink lang={lang} />
      <header className="kd-nav">
        <div className="kd-wrap flex h-14 items-center gap-2 desk:h-16">
          <Logo lang={lang} height={20} className="mr-2 desk:mr-3" />
          <nav aria-label={T.mainNav} className="hidden items-center gap-0.5 desk:flex">
            {PLACES.filter((p) => p.key !== 'me').map((p) => (
              <Link key={p.key} className="kd-nl" href={inLang(p.href, lang)} prefetch="viewport" aria-current={on === p.key ? 'page' : undefined} onClick={track(p.key, 'nav')}>
                <PlaceIcon k={p.key} size={18} />{T[p.label]}
              </Link>
            ))}
          </nav>
          <NavSearch lang={lang} field={field} />
          <div className="ml-auto flex items-center gap-1.5">
            {/* Search on a phone too (design v2 phase 12, owner 2026-10-18: it left the tab bar); from 1200px the field is in the bar. */}
            <IconButton label={T.search} className="wide:hidden" aria-haspopup="dialog" onClick={() => { track('search', 'nav')(); setSearch(true); }}>
              <MagnifyingGlassIcon size={20} aria-hidden="true" />
            </IconButton>
            {/* On a phone too (persona review, 2026-11-07): a newcomer reading English finds Vietnamese at the top. */}
            <LangSwitch lang={lang} />
            {/* Straight to the wizard (owner, 2026-10-17). Outlined: the page's own action is the one primary on the screen.
                On a phone it lives in "Tôi" and the footer (owner, 2026-10-18): the top is the newcomer's. */}
            <Link className={buttonClass({ size: 'sm' }, 'hidden desk:inline-flex')} href="/studio/new" onClick={track('post', 'nav')}>{T.listEvent}</Link>
            {user ? (
              <div className="hidden desk:block">
              <Menu
                label={T.account}
                align="end"
                trigger={(p) => (
                  <button type="button" {...p} ref={p.ref} aria-label={T.account} className="flex h-11 w-11 items-center justify-center rounded-full">
                    <Avatar name={user.name || user.email || '?'} size={32} acc />
                  </button>
                )}
              >
                {MeMenuItems ? <MeMenuItems lang={lang} name={user.name || T.you} /> : null}
              </Menu>
              </div>
            ) : kd.session === undefined ? (
              <span className="hidden h-11 w-11 desk:block" aria-hidden="true" />
            ) : (
              <button type="button" className={buttonClass({ size: 'sm', tone: 'ghost' }, 'hidden desk:inline-flex')} onClick={() => { track('sign-in', 'nav')(); kd.openSignIn(); }}>{T.signIn}</button>
            )}
          </div>
        </div>
      </header>
      <Immersive />
      <WebTabs lang={lang} current={current} />
      {install ? <InstallButton lang={lang} /> : null}
      {user ? <Bell lang={lang} /> : null}
      {search ?<SearchSheet lang={lang} onClose={() => setSearch(false)} /> : null}
    </>
  );
}

/** The search field in the bar (from 1200px): a search of the list, named by the shortcut that reaches it. */
function NavSearch({ lang, field }: { lang: Lang; field: RefObject<HTMLInputElement | null> }) {
  const T = pick(WEB, lang);
  const [q, setQ] = useState('');
  const mac = useSyncExternalStore(never, isMac, () => true);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = q.trim();
    if (!v) return;
    FF.track('search', { screen: 'nav' });
    location.assign(inLang('/?q=' + encodeURIComponent(v), lang));
  };
  return (
    <form role="search" aria-label={T.search} onSubmit={submit} className="hidden min-w-0 flex-1 justify-center px-6 wide:flex">
      <Input
        ref={field}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={T.searchPh}
        aria-label={T.search}
        aria-keyshortcuts="Meta+K Control+K"
        boxClass="h-10 min-h-0 w-full max-w-md"
        className="text-sm"
        icon={<MagnifyingGlassIcon size={16} className="text-fg-3" aria-hidden="true" />}
        end={<kbd className="kd-kbd" aria-hidden="true">{mac ? '⌘K' : 'Ctrl K'}</kbd>}
      />
    </form>
  );
}

/**
 * The places, in order, on a computer's bar and a phone's tab bar alike (owner, 2026-10-21). Their
 * pages are prefetched as soon as the links are in sight (owner, 2026-10-22); every other link of
 * the site waits until someone reaches for it (kd/link-client.tsx).
 */
const PLACES = [
  { key: 'events', label: 'events', href: '/' },
  { key: 'map', label: 'map', href: '/map' },
  { key: 'blog', label: 'blog', href: '/blog' },
  { key: 'saved', label: 'saved', href: '/saved' },
  { key: 'me', label: 'me', href: '/profile' },
] as const;

/** A place's icon, drawn by CSS (kd.css .kd-pi): no script carries it. */
const PlaceIcon = ({ k, size }: { k: string; size: number }) => <span className={`kd-pi kd-pi-${k}`} style={{ ['--pi' as string]: `${size}px` }} aria-hidden="true" />;

/** Which place a page is. The artist pages (/a) are in no place: they are reached from the search sheet and the footer. */
const placeOf = (current: WebSection) =>
  current === 'list' ? 'events' : current === 'map' || current === 'blog' || current === 'saved' || current === 'me' ? current : '';

/** The phone's tab bar: below 900px, on every public page. The search is at the top. */
function WebTabs({ lang, current }: { lang: Lang; current: WebSection }) {
  const T = pick(WEB, lang);
  return (
    <TabBar
      edge
      label={T.mainNav}
      current={placeOf(current)}
      items={PLACES.map((p) => ({
        key: p.key, label: T[p.label], href: inLang(p.href, lang), icon: <PlaceIcon k={p.key} size={22} />, onClick: track(p.key, 'tabs'), prefetch: 'viewport' as const,
        // The list: a full load, so it reads its address again (a view or filters left on the map).
        ...(p.key === 'events' ? { external: true } : {}),
      }))}
    />
  );
}

/** The languages whose names are in a script of their own, which the page's font files do not carry. */
const OWN_SCRIPT = new Set<Lang>(['th', 'ja']);

/** The one-line footer: the logo, a few links, the other language, the company line. */
export function WebFooter({ lang, otherLang }: { lang: Lang; otherLang?: { href: string; label: string } | null }) {
  const T = pick(WEB, lang);
  const kd = useKd();
  // Every language of this page (design v2 phase 10), each named in itself.
  const here = useHere(lang);
  const at = (l: Lang) => {
    const u = new URL(here, 'http://x');
    if (l === 'vi') u.searchParams.delete('lang');
    else u.searchParams.set('lang', l);
    return u.pathname + u.search;
  };
  // A device that chose before the cookie existed (its storage only): the cookie learns the choice,
  // and the page moves to it once (src/proxy.ts moves every later visit before it is drawn).
  useEffect(() => {
    if (!otherLang || /(?:^|;\s*)ff_lang=/.test(document.cookie)) return;
    let saved: string | null = null;
    try { saved = localStorage.getItem(LANG_KEY); } catch { /* storage blocked */ }
    if (!saved || !(LANGS as readonly string[]).includes(saved)) return;
    rememberLang(saved as Lang);
    if (saved !== lang) location.replace(at(saved as Lang));
  // eslint-disable-next-line react-hooks/exhaustive-deps -- once, for the address the page opened at
  }, [lang, otherLang]);
  const foot = (kind: string) => track(kind, 'footer');
  return (
    <footer className="mt-14 border-t border-line-1 tab:mt-24">
      <div className="kd-wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-6">
        <Logo lang={lang} height={18} />
        <nav aria-label={T.footerNav} className="-mx-2.5 flex flex-wrap items-center gap-0.5">
          <a className="kd-nl" href={inLang('/a', lang)} onClick={foot('artists')}>{T.artists}</a>
          <a className="kd-nl" href="/studio" onClick={foot('organisers')}>{T.forOrganisers}</a>
          <a className="kd-nl" href={inLang('/about', lang)} onClick={foot('about')}>{T.about}</a>
          <a className="kd-nl" href={inLang('/privacy', lang)} onClick={foot('privacy')}>{T.privacy}</a>
          <a className="kd-nl" href={inLang('/advertise', lang)} onClick={foot('advertise')}>{T.advertise}</a>
          {/* Opens the feedback sheet (kd/feedback/widget.tsx). */}
          <button type="button" className="kd-nl" onClick={() => window.dispatchEvent(new Event('ff:feedback'))}>{T.feedback}</button>
          <a className="kd-nl" href="mailto:hello@feestfinder.com">hello@feestfinder.com</a>
          {/* The brand's own channels, linked both ways so search engines read one FeestFinder (kd/social.ts). */}
          <a className="kd-nl" href={SOCIAL.instagram} rel="me noopener" target="_blank" onClick={foot('instagram')}>Instagram</a>
          <a className="kd-nl" href={SOCIAL.facebook} rel="me noopener" target="_blank" onClick={foot('facebook')}>Facebook</a>
          {otherLang ? LANGS.filter((l) => l !== lang).map((l) => (
            OWN_SCRIPT.has(l)
              // Thai and Japanese drawn by kd.css from data-name in the system's face: a page in another language fetches no font for one word.
              ? <a key={l} className="kd-nl kd-own-script" href={at(l)} hrefLang={l} lang={l} aria-label={LANG_NAME[l]} data-name={LANG_NAME[l]} onClick={() => rememberLang(l, !!kd.user)} />
              : <a key={l} className="kd-nl" href={at(l)} hrefLang={l} lang={l} onClick={() => rememberLang(l, !!kd.user)}>{LANG_NAME[l]}</a>
          )) : null}
        </nav>
        <span className="kd-m">{fill(T.company, { y: new Date().getFullYear() })}</span>
      </div>
    </footer>
  );
}

/**
 * Where a detail page sits: its list, then the page ("Sự kiện ở TP.HCM › Ravolution"). The home
 * crumb the search engines get (services/seo.ts) is the logo here; a page one step from home shows none.
 */
