'use client';
/**
 * The live parts of the organiser and artist pages. The server renders the profile as anyone
 * sees it; in the browser each part asks the API once more (shared through FF.once), so
 * whether the viewer follows, the follower count and the owner's controls are current.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { ExportIcon } from '@phosphor-icons/react/ssr';
import { FF } from '@/runtime/ff';
import { fill, pick, type Lang, tx } from '../../copy';
import { cx } from '../../cx';
import { count, monthShort } from '../../format';
import { familyOf, g } from '../../genre';
import { KdLink as Link, inLang } from '../../link';
import { useKd } from '../../runtime';
import { buttonClass, IconButton } from '../../ui/actions';
import { DateBlock, Marker, Stat } from '../../ui/parts';
import { Tabs } from '../../ui/shell';
import { MomentsSection } from '../../moments';
import type { Moment } from '../../ui/moments';
import { ClaimButton } from './claim';
import { PROFILE } from './copy';

/** What the page's own API answer says about the viewer. */
export interface Viewer { following: boolean; followers: number; owner: boolean; claimed: boolean; claimPending?: boolean; moments: Moment[] | null }

/** Whose page this is: plain data, so the server page can hand it over. */
export type Source = { kind: 'org' | 'artist'; slug: string };

const READ: Record<Source['kind'], { path: (slug: string) => string; read: (d: any) => Viewer }> = {
  org: {
    path: (slug) => '/organizers/' + encodeURIComponent(slug),
    read: (d) => ({ following: !!d.me?.following, followers: d.stats?.followers ?? 0, owner: !!d.me?.member, claimed: false, moments: d.moments ?? null }),
  },
  artist: {
    path: (slug) => '/artists/' + encodeURIComponent(slug),
    read: (d) => ({ following: !!d.artist?.following, followers: d.artist?.followers ?? 0, owner: !!d.artist?.editable, claimed: !!d.artist?.claimed, claimPending: !!d.artist?.claimPending, moments: d.moments ?? null }),
  },
};

/** The page's API answer, fetched once per page and per person signed in. */
export function useViewer(source: Source): Viewer | null {
  const { path, read } = { path: READ[source.kind].path(source.slug), read: READ[source.kind].read };
  const kd = useKd();
  const [v, setV] = useState<Viewer | null>(null);
  const who = kd.session === undefined ? undefined : kd.user?.id ?? '';
  useEffect(() => {
    if (who === undefined) return;
    let live = true;
    FF.once(`kd:profile:${path}:${who}`, () => FF.maybe(FF.get(path), null)).then((d: unknown) => { if (live && d) setV(read(d)); });
    return () => { live = false; };
  }, [path, read, who]);
  return v;
}

/** Following, as this tab last set it, else as the API said. */
function useFollowing(kind: 'org' | 'art', id: string, v: Viewer | null): [boolean, number] {
  const kd = useKd();
  const key = kind + ':' + id;
  const base = !!v?.following;
  const on = kd.follows.has(key) ? !!kd.follows.get(key) : base;
  const followers = (v?.followers ?? 0) + (on === base ? 0 : on ? 1 : -1);
  return [on, Math.max(0, followers)];
}

export function FollowButton({ lang, kind, id, name, source, className }: {
  lang: Lang; kind: 'org' | 'art'; id: string; name: string; source: Source; className?: string;
}) {
  const kd = useKd();
  const T = pick(PROFILE, lang);
  const v = useViewer(source);
  const [on] = useFollowing(kind, id, v);
  // Nobody follows their own page: "Chỉnh hồ sơ" stands there instead.
  if (v?.owner) return null;
  const toggle = async () => {
    const out = await kd.setFollow(kind, id, !on);
    if (out != null) kd.toast(fill(out ? T.followed : T.unfollowed, { n: name }));
  };
  return (
    // Until the page's own answer is in, whether this person follows is not known yet.
    <button type="button" aria-pressed={on} onClick={toggle} disabled={!v} aria-busy={!v} className={buttonClass({ tone: on ? 'ghost' : 'default' }, cx('min-w-[148px]', className))}>
      {on ? T.following : T.follow}
    </button>
  );
}

/** The follower count, moving with the follow button. */
export function FollowersStat({ lang, kind, id, source, served }: { lang: Lang; kind: 'org' | 'art'; id: string; source: Source; served: number }) {
  const T = pick(PROFILE, lang);
  const v = useViewer(source);
  const [, n] = useFollowing(kind, id, v);
  const shown = v ? n : served;
  return <Stat value={count(shown, lang)} label={shown === 1 ? T.follower : T.followers} />;
}

/** "Chỉnh hồ sơ" for the profile's own people. */
export function OwnerLink({ lang, source, href }: { lang: Lang; source: Source; href: string }) {
  const T = pick(PROFILE, lang);
  const v = useViewer(source);
  if (!v?.owner) return null;
  return <a className={buttonClass({})} href={href}>{T.edit}</a>;
}

export function ShareProfile({ lang, title }: { lang: Lang; title: string }) {
  const kd = useKd();
  const T = pick(PROFILE, lang);
  const share = async () => {
    const url = location.href.split('#')[0];
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title, url }); return; } catch { /* closed: fall back to copying */ }
    }
    try { await navigator.clipboard.writeText(url); kd.toast(T.linkCopied); } catch { kd.toast(url); }
  };
  return (
    <IconButton label={T.share} line onClick={share}>
      <ExportIcon size={20} aria-hidden="true" />
    </IconButton>
  );
}

/** "Bạn là nhà tổ chức / nghệ sĩ này?": sign in, then the role picker offers this listing. */
export function ClaimLink({ lang, kind, name, source }: { lang: Lang; kind: 'organizer' | 'artist'; name: string; source: Source }) {
  const kd = useKd();
  const T = pick(PROFILE, lang);
  const v = useViewer(source);
  if (v && (v.owner || v.claimed)) return null;
  const go = () => {
    // Counted (the design plan's gate for phase 3: "Đây là tôi" leads to more profiles claimed).
    FF.track('role_picker_shown', { role: kind, surface: 'claim' });
    if (!kd.requireSignIn(undefined, T.gateClaim)) return;
    kd.openRolePicker(kind, name);
  };
  return <button type="button" className="kd-nl" onClick={go}>{kind === 'organizer' ? T.isThisYouOrg : T.isThisYouArtist}</button>;
}

/** "Đây là tôi" on an artist's page, which also knows whether this person's claim is already waiting. */
export function ArtistClaim({ lang, name, source }: { lang: Lang; name: string; source: Source }) {
  const v = useViewer(source);
  return <ClaimButton lang={lang} kind="artist" name={name} pending={!!v?.claimPending} />;
}

/**
 * "Nhắc khi có show": a name nobody runs cannot be followed, so a fan asks Smart Alerts to tell
 * them when it plays (PUT /me/alert keeps the list of names).
 */
export function RemindButton({ lang, name }: { lang: Lang; name: string }) {
  const kd = useKd();
  const T = pick(PROFILE, lang);
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => {
    if (!kd.user) { setOn(false); return; }
    FF.maybe(FF.get('/me/alert'), null).then((a: { artists?: string[] } | null) => setOn(!!a?.artists?.includes(name)));
  }, [kd.user, name]);
  const toggle = async () => {
    if (!kd.requireSignIn(undefined, T.gateRemind)) return;
    try {
      const a = await FF.get('/me/alert');
      const artists: string[] = a.artists ?? [];
      const next = on ? artists.filter((x) => x !== name) : [...new Set([...artists, name])].slice(-30);
      await FF.put('/me/alert', { ...a, artists: next });
      setOn(!on);
      kd.toast(fill(on ? T.remindOff : T.remindOn, { n: name }));
    } catch (e) { kd.toast(FF.errorText(e, lang)); }
  };
  return (
    <button type="button" aria-pressed={!!on} onClick={toggle} disabled={on == null} className={buttonClass({ tone: 'default' })}>
      {on ? T.reminding : T.remind}
    </button>
  );
}

/** Upcoming / past: both panels are in the page's HTML; the tabs show one. */
/**
 * A profile's tabs (shows, mixes, the past, about). The address can open one: `#<key>` (a link on the
 * page, "Mix mới nhất" → #mix) or `?<key>=` (a notification's link to a mix, ?mix=<id>).
 */
export function EventTabs({ label, tabs }: { label: string; tabs: { key: string; label: string; count?: number | null; panel: ReactNode }[] }) {
  const [cur, setCur] = useState(tabs[0]?.key ?? '');
  const keys = tabs.map((t) => t.key).join(',');
  useEffect(() => {
    const open = () => {
      const q = new URLSearchParams(location.search);
      const key = keys.split(',').find((k) => location.hash === '#' + k || q.has(k));
      if (!key) return;
      setCur(key);
      requestAnimationFrame(() => document.getElementById(key)?.scrollIntoView({ block: 'start' }));
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, [keys]);
  return (
    <div className="flex flex-col">
      <Tabs label={label} current={cur} onSelect={setCur} items={tabs.map((t) => ({ key: t.key, label: t.label, count: t.count }))} />
      {tabs.map((t) => (
        <div key={t.key} id={t.key} role="tabpanel" aria-label={t.label} hidden={t.key !== cur} className="scroll-mt-36">{t.panel}</div>
      ))}
    </div>
  );
}

export interface PastItem { slug: string; title: string; startsOn: string; venue: string | null; cityLabel?: { vi: string; en: string } | null; genre?: string | null; saveCount?: number }

/** Past events by year, newest first: a date block, the title, where. */
export function PastList({ lang, items, first = 10 }: { lang: Lang; items: PastItem[]; first?: number }) {
  const T = pick(PROFILE, lang);
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, first);
  const years: { y: string; items: PastItem[] }[] = [];
  for (const e of shown) {
    const y = e.startsOn.slice(0, 4);
    if (years.at(-1)?.y !== y) years.push({ y, items: [] });
    years.at(-1)!.items.push(e);
  }
  const month = (iso: string) => monthShort(iso.slice(0, 10), lang);
  return (
    <div className="flex flex-col">
      {years.map((yr) => (
        <section key={yr.y} aria-label={yr.y} className="flex flex-col">
          <span className="kd-m kd-num pb-1.5 pt-4.5">{yr.y}</span>
          {yr.items.map((e) => (
            <Link key={e.slug} href={inLang('/e/' + e.slug, lang)} className={cx('grid min-h-20 grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-4 border-b border-line-1 hover:bg-white/[0.03]', g(familyOf(e.genre)))}>
              <DateBlock day={Number(e.startsOn.slice(8, 10))} bottom={month(e.startsOn)} />
              <span className="flex min-w-0 flex-col gap-1">
                <span className="kd-hs kd-ell">{e.title}</span>
                <span className="kd-s kd-ell flex items-center gap-1.5">
                  {e.genre !== undefined ? <Marker family={familyOf(e.genre)} /> : null}
                  {[e.venue, tx(e.cityLabel, lang)].filter(Boolean).join(' · ')}
                </span>
              </span>
              {e.saveCount ? <span className="kd-s kd-num hidden tab:inline">{fill(T.interested, { n: count(e.saveCount, lang) })}</span> : <span />}
            </Link>
          ))}
        </section>
      ))}
      {!all && items.length > first ? (
        <button type="button" className={buttonClass({ tone: 'ghost', size: 'sm' }, 'mt-3 self-start')} onClick={() => setAll(true)}>{fill(T.allPast, { n: items.length })}</button>
      ) : null}
    </div>
  );
}

/**
 * The profile's moments: the server's copy, then the browser's (fresh for the owner, with their
 * controls). A change drops the page's cached answer, so coming back to the page shows it.
 */
export function ProfileMoments({ lang, source, items, organizerId, className }: { lang: Lang; source: Source; items: Moment[]; organizerId?: string; className?: string }) {
  const kd = useKd();
  const v = useViewer(source);
  const key = `kd:profile:${READ[source.kind].path(source.slug)}:${kd.user?.id ?? ''}`;
  return (
    <MomentsSection lang={lang} as={source.kind === 'org' ? 'organizer' : 'artist'} items={v?.moments ?? items} owner={!!v?.owner}
      organizerId={organizerId} onChange={() => FF.forget(key)} className={className} />
  );
}
