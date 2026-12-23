'use client';
/**
 * "Tôi": a signed-in person's own places, one list shown in two places: the account menu on a
 * computer (web/chrome.tsx) and the hub at the top of /profile on a phone, where the tab bar's "Tôi"
 * leads. Their saved events, follows and notifications; the workspaces
 * (ui/workspaces.tsx); then the language, settings, feedback and signing out.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { CaretRightIcon, MegaphoneIcon } from '@phosphor-icons/react/ssr';
import { FF } from '@/runtime/ff';
import { COMMON, LANG_NAME, pick, type Lang } from '../copy';
import { CRAFT } from '../craft';
import { inLang } from '../link';
import { useKd } from '../runtime';
import { MenuHeader, MenuItem, MenuSeparator } from '../ui/menu';
import { WorkspaceItems, WorkspaceRows } from '../ui/workspaces';
import { WEB } from './copy';
import dynamic from 'next/dynamic';


/** Loads after the page (growth plan card F): no page carries the install code at boot. */
const InstallRow = dynamic(() => import('../ui/install').then((m) => m.InstallRow), { ssr: false, loading: () => <div className="kd-lrow min-h-13" aria-hidden="true" /> });
import { rememberLang, useChooseHref } from './lang';
import { Flag } from '../ui/flags';

export interface MeCounts { saved: number; handle: string; commission: number }

/** The counts beside "Vé" and "Đã lưu", asked once per page. */
export function useMeCounts(): MeCounts | null {
  const kd = useKd();
  const [me, setMe] = useState<MeCounts | null>(null);
  useEffect(() => {
    if (!kd.user) return;
    FF.once('kd:me', () => FF.maybe(FF.get('/me'), null)).then((r: { counts: { saved: number; commission?: number }; user: { email?: string; phone?: string } } | null) => {
      if (r) setMe({ saved: r.counts.saved, handle: r.user.email || r.user.phone || '', commission: r.counts.commission ?? 0 });
    });
  }, [kd.user]);
  return kd.user ? me : null;
}

interface Place { key: string; label: string; href: string; aside?: number | null }

/** Their own places, in the order of the hub. */
function places(lang: Lang, me: MeCounts | null): Place[] {
  const T = pick(WEB, lang);
  return [
    // Đã lưu is a place of the bar and the tab bar (owner, 2026-10-21), not a row here.
    { key: 'following', label: T.following, href: '/app/following' },
    { key: 'alerts', label: T.alerts, href: '/app/alerts' },
    // Only once a share link has earned something (growth plan card D).
    ...(me?.commission ? [{ key: 'commission', label: T.commission, href: '/app/commission' }] : []),
  ];
}

const feedback = () => window.dispatchEvent(new Event('ff:feedback'));

/** "Quảng cáo": an organiser's promotion in Studio, else the page for brands (owner, 2026-11-30). */
const adsHref = (craft: string | null | undefined, lang: Lang) => (craft === 'organizer' ? '/studio/ads' : inLang('/advertise', lang));
const AD_ICON = <MegaphoneIcon size={20} aria-hidden="true" />;

/** The account menu's items (a computer). */
export function MeMenuItems({ lang, name }: { lang: Lang; name: string }) {
  const kd = useKd();
  const T = pick(WEB, lang);
  const me = useMeCounts();
  return (
    <>
      <MenuHeader>
        <span className="flex flex-col gap-0.5 border-b border-line-1 pb-2.5">
          <span className="kd-hs kd-ell">{name}</span>
          {me?.handle ? <span className="kd-m kd-ell normal-case">{me.handle}</span> : null}
        </span>
      </MenuHeader>
      <MenuItem href={inLang('/profile', lang)}>{T.myProfile}</MenuItem>
      {places(lang, me).map((p) => <MenuItem key={p.key} href={p.href} external aside={p.aside}>{p.label}</MenuItem>)}
      <MenuSeparator />
      <WorkspaceItems lang={lang} current="fan" />
      <MenuSeparator />
      {/* The places the bar leaves to "Tôi" (owner, 2026-10-21). */}
      <MenuItem href={adsHref(kd.session?.craft, lang)} external icon={AD_ICON}>{T.advertise}</MenuItem>
      <MenuItem href="/app/settings" external>{T.settings}</MenuItem>
      <MenuItem onSelect={feedback}>{T.feedback}</MenuItem>
      <MenuItem onSelect={() => kd.signOut()}>{T.signOut}</MenuItem>
    </>
  );
}

function Row({ href, onClick, children, aside, hrefLang, icon }: { href?: string; onClick?: () => void; children: ReactNode; aside?: ReactNode; hrefLang?: string; icon?: ReactNode }) {
  const body = (
    <>
      {icon}
      <span className="kd-h min-w-0 flex-1 kd-ell">{children}</span>
      {aside != null ? <span className="kd-s kd-num">{aside}</span> : null}
      <CaretRightIcon size={16} className="shrink-0 text-fg-3" aria-hidden="true" />
    </>
  );
  return href
    ? <a href={href} hrefLang={hrefLang} onClick={onClick} className="kd-lrow min-h-13">{body}</a>
    : <button type="button" onClick={onClick} className="kd-lrow min-h-13 w-full text-left">{body}</button>;
}

/** The language this page is in, with its flag (ui/flags.tsx): the row leads to the other one. */
function LangAside({ lang }: { lang: Lang }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Flag lang={lang} />
      {LANG_NAME[lang]}
    </span>
  );
}

/** "Tôi" before signing in (design v2 phase 11): what someone can do without an account. */
export function GuestHub({ lang, className }: { lang: Lang; className?: string }) {
  const T = pick(WEB, lang);
  const next: Lang = lang === 'vi' ? 'en' : 'vi';
  const other = useChooseHref(lang, next);
  return (
    <nav aria-label={T.me} className={className}>
      <div className="flex flex-col">
        {/* First, since no button floats over the pages any more (owner, 2026-12-23). */}
        <InstallRow lang={lang} />
        {/* The places the tab bar leaves to "Tôi" (owner, 2026-10-21): Đã lưu, Nghệ sĩ and Blog are tabs. */}
        <Row href={inLang('/advertise', lang)} icon={AD_ICON}>{T.advertise}</Row>
        <Row href="/studio">{T.organisers}</Row>
        <Row href="/studio/new">{T.listEvent}</Row>
        <Row href={other} hrefLang={next} onClick={() => rememberLang(next)} aside={<LangAside lang={lang} />}>{T.language}</Row>
        <Row href={inLang('/about', lang)}>{T.about}</Row>
        <Row href={inLang('/privacy', lang)}>{T.privacy}</Row>
        <Row onClick={feedback}>{T.feedback}</Row>
      </div>
    </nav>
  );
}

/** The hub at the top of /profile: what the account menu holds, as a page (a phone). */
export function MeHub({ lang, className }: { lang: Lang; className?: string }) {
  const kd = useKd();
  const T = pick(WEB, lang);
  const K = pick(CRAFT, lang);
  const me = useMeCounts();
  const next: Lang = lang === 'vi' ? 'en' : 'vi';
  const other = useChooseHref(lang, next);
  return (
    <nav aria-label={T.me} className={className}>
      <div className="flex flex-col">
        <InstallRow lang={lang} />
        {places(lang, me).map((p) => <Row key={p.key} href={p.href} aside={p.aside}>{p.label}</Row>)}
      </div>
      <h2 className="kd-m mb-1 mt-6">{K.workspaces}</h2>
      <div className="flex flex-col">
        <WorkspaceRows lang={lang} current="fan" row={(w) => (
          <Row key={w.key} href={w.href} onClick={w.onSelect} aside={w.current ? T.here : w.aside}>{w.label}</Row>
        )} />
      </div>
      <h2 className="kd-m mb-1 mt-6">{T.more}</h2>
      <div className="flex flex-col">
        {/* What the tab bar leaves to "Tôi" (owner, 2026-10-21); the workspaces above lead to Studio. */}
        <Row href={adsHref(kd.session?.craft, lang)} icon={AD_ICON}>{T.advertise}</Row>
        <Row href="/studio/new">{T.listEvent}</Row>
        <Row href={other} hrefLang={next} onClick={() => rememberLang(next, true)} aside={<LangAside lang={lang} />}>{T.language}</Row>
        <Row href="/app/settings">{T.settings}</Row>
        <Row href={inLang('/about', lang)}>{T.about}</Row>
        <Row href={inLang('/privacy', lang)}>{T.privacy}</Row>
        <Row onClick={feedback}>{T.feedback}</Row>
        <Row onClick={() => kd.signOut()}>{pick(COMMON, lang).signOut}</Row>
      </div>
    </nav>
  );
}
