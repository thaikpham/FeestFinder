'use client';
/**
 * The steps for installing FeestFinder (growth plan card F, decisions D17 and D18): the sheet that the
 * "Cài ứng dụng" row in "Tôi" opens (no button floats over the pages: owner, 2026-12-23). Three numbered steps
 * for each browser, each over a drawing of the browser's own control (owner, 2026-11-30, after Storyrush's
 * sheet: the toolbar with Share raised, the menu's row, the dialog's button), in the theme's tokens: Chrome's own prompt where it has one
 * (promptInstall), else ⋮ › "Thêm vào màn hình chính"; Share › "Thêm vào MH chính" on an iPhone; "Mở trong
 * Chrome" or "Mở trong Safari" inside another app's browser.
 */
import { useEffect, useState } from 'react';
import { BookOpenIcon, CaretLeftIcon, CaretRightIcon, CopyIcon, DotsThreeIcon, DotsThreeVerticalIcon, DownloadSimpleIcon, ExportIcon, MagnifyingGlassIcon, PlusSquareIcon } from '@phosphor-icons/react/ssr';
import type { ReactNode } from 'react';
import { promptInstall } from '@/runtime/pwa';
import { pick, type Lang } from '../copy';
import { LinkButton } from './actions';
import { isInstalled } from './install-gate';
import { Sheet } from './sheet';

export type Platform = 'ios' | 'ios-chrome' | 'ios-webview' | 'android' | 'android-webview' | 'desktop';

/** The browsers inside Zalo, Facebook, Messenger, Instagram, TikTok and the like: none of them installs. */
const IN_APP = /FBAN|FBAV|FB_IAB|Instagram|Zalo|Line\/|Messenger|TikTok|musical_ly|BytedanceWebview|Snapchat|Twitter|GSA\//i;

/** Which steps fit this browser. */
export function platformOf(ua: string): Platform {
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1);
  if (ios) return IN_APP.test(ua) ? 'ios-webview' : /CriOS|FxiOS|EdgiOS/.test(ua) ? 'ios-chrome' : 'ios';
  if (/Android/.test(ua)) return IN_APP.test(ua) || /; wv\)/.test(ua) ? 'android-webview' : 'android';
  return 'desktop';
}

/** Safari's own version ("Version/26.0"): from 26 the Share button sits behind "•••". */
export const safariVersion = (ua: string) => Number(/Version\/(\d+)/.exec(ua)?.[1] ?? 0);

const COPY = {
  title: { en: 'Add FeestFinder to Home Screen', vi: 'Thêm FeestFinder vào Màn hình chính' },
  row: { en: 'Install the app', vi: 'Cài ứng dụng' },
  installed: { en: 'Installed', vi: 'Đã cài' },
  close: { en: 'Close', vi: 'Đóng' },
  iosShare: { en: 'Tap Share in the toolbar', vi: 'Chạm Chia sẻ trên thanh công cụ' },
  iosMore: { en: 'Tap ••• then Share', vi: 'Chạm ••• rồi Chia sẻ' },
  iosChromeShare: { en: 'Tap Share in the address bar', vi: 'Chạm Chia sẻ trên thanh địa chỉ' },
  iosAdd: { en: 'Choose “Add to Home Screen”', vi: 'Chọn “Thêm vào MH chính”' },
  add: { en: 'Tap Add', vi: 'Chạm Thêm' },
  androidMenu: { en: 'Tap ⋮ at the top', vi: 'Chạm ⋮ ở góc trên' },
  androidAdd: { en: 'Choose “Install app” or “Add to Home screen”', vi: 'Chọn “Cài đặt ứng dụng” hoặc “Thêm vào màn hình chính”' },
  install: { en: 'Tap Install', vi: 'Chạm Cài đặt' },
  androidWebview: { en: 'Open in Chrome to install', vi: 'Mở trong Chrome để cài' },
  openChrome: { en: 'Open in Chrome', vi: 'Mở trong Chrome' },
  desktopMenu: { en: 'Open the browser’s menu', vi: 'Mở menu của trình duyệt' },
  desktopAdd: { en: 'Choose “Install FeestFinder”', vi: 'Chọn “Cài đặt FeestFinder”' },
  webview: { en: 'Open in Safari to install', vi: 'Mở trong Safari để cài' },
  pushNote: { en: 'Once installed, notifications work', vi: 'Cài xong, thông báo hoạt động' },
  // The browser's own words, as its controls show them in the drawings.
  mFind: { en: 'Find on Page', vi: 'Tìm trên trang' },
  mAddHome: { en: 'Add to Home Screen', vi: 'Thêm vào MH chính' },
  mCancel: { en: 'Cancel', vi: 'Hủy' },
  mAdd: { en: 'Add', vi: 'Thêm' },
  mInstallApp: { en: 'Install app', vi: 'Cài đặt ứng dụng' },
  mInstall: { en: 'Install', vi: 'Cài đặt' },
  mInstallFf: { en: 'Install FeestFinder', vi: 'Cài đặt FeestFinder' },
};

type Copy = { [K in keyof typeof COPY]: string };

/** The control a step asks for, raised out of the drawing. */
const Raised = ({ children, wide }: { children: ReactNode; wide?: boolean }) => (
  <span className={`flex h-11 items-center justify-center gap-2 rounded-btn bg-inverse text-on-inverse shadow-lg ${wide ? 'w-full justify-between px-4' : 'w-14'}`}>{children}</span>
);
const Faded = ({ children }: { children: ReactNode }) => <span className="flex items-center justify-center text-fg-3 opacity-60">{children}</span>;

/** The browser's bar: Safari's toolbar, or the address bar with Share or ⋮ at its end. */
function BarShot({ platform, ua }: { platform: Platform; ua: string }) {
  const host = typeof location === 'undefined' ? 'feestfinder.com' : location.host;
  if (platform === 'ios' && safariVersion(ua) < 26) {
    return (
      <span className="flex h-12 items-center justify-around rounded-btn bg-surface-1 px-2">
        <Faded><CaretLeftIcon size={20} /></Faded><Faded><CaretRightIcon size={20} /></Faded>
        <Raised><ExportIcon size={22} /></Raised>
        <Faded><BookOpenIcon size={20} /></Faded><Faded><CopyIcon size={20} /></Faded>
      </span>
    );
  }
  const End = platform === 'ios' ? DotsThreeIcon : platform === 'ios-chrome' ? ExportIcon : DotsThreeVerticalIcon;
  return (
    <span className="flex h-12 items-center gap-2 rounded-btn bg-surface-1 pl-4 pr-1">
      <span className="kd-s min-w-0 flex-1 truncate text-fg-2">{host}</span>
      <Raised><End size={22} /></Raised>
    </span>
  );
}

/** The share sheet's or the menu's rows: the one to choose raised under a faded one. */
function MenuShot({ platform, T }: { platform: Platform; T: Copy }) {
  const apple = platform === 'ios' || platform === 'ios-chrome';
  return (
    <span className="flex flex-col gap-2 rounded-btn bg-surface-1 p-2">
      <span className="flex h-9 items-center justify-between px-4 text-fg-3 opacity-60"><span className="kd-s">{T.mFind}</span><MagnifyingGlassIcon size={18} /></span>
      <Raised wide>
        <span className="text-base font-medium text-on-inverse">{apple ? T.mAddHome : platform === 'android' ? T.mInstallApp : T.mInstallFf}</span>
        {apple ? <PlusSquareIcon size={20} /> : <DownloadSimpleIcon size={20} />}
      </Raised>
    </span>
  );
}

/** The last dialog: Cancel, its title, and the button that adds. */
function DialogShot({ platform, T }: { platform: Platform; T: Copy }) {
  const apple = platform === 'ios' || platform === 'ios-chrome';
  return (
    <span className="flex h-12 items-center gap-3 rounded-btn bg-surface-1 pl-4 pr-1">
      <span className="kd-s text-info">{T.mCancel}</span>
      <span className="kd-s min-w-0 flex-1 truncate text-center font-medium text-fg-1">{apple ? T.mAddHome : T.mInstallApp}</span>
      <span className="flex h-11 items-center rounded-btn bg-inverse px-4 font-semibold text-on-inverse shadow-lg">{apple ? T.mAdd : T.mInstall}</span>
    </span>
  );
}

/** Whether this window is the installed app; null until the page is drawn, so the server and the first paint agree. */
function useInstalled() {
  const [installed, setInstalled] = useState<boolean | null>(null);
  useEffect(() => {
    const update = () => setInstalled(isInstalled());
    update();
    window.addEventListener('ff:installed', update);
    return () => window.removeEventListener('ff:installed', update);
  }, []);
  return installed;
}

export function InstallSheet({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const T = pick(COPY, lang);
  const ua = navigator.userAgent;
  const platform = platformOf(ua);
  const first = platform === 'ios' ? (safariVersion(ua) >= 26 ? T.iosMore : T.iosShare)
    : platform === 'ios-chrome' ? T.iosChromeShare : platform === 'android' ? T.androidMenu : T.desktopMenu;
  const apple = platform === 'ios' || platform === 'ios-chrome';
  const steps: [string, ReactNode][] = [
    [first, <BarShot key="bar" platform={platform} ua={ua} />],
    [apple ? T.iosAdd : platform === 'android' ? T.androidAdd : T.desktopAdd, <MenuShot key="menu" platform={platform} T={T} />],
    [apple ? T.add : T.install, <DialogShot key="dialog" platform={platform} T={T} />],
  ];
  // An app's own browser cannot install: Chrome opens the same page (Android's intent link).
  const inChrome = typeof location === 'undefined' ? '' : `intent://${location.host}${location.pathname}${location.search}#Intent;scheme=https;package=com.android.chrome;end`;
  return (
    <Sheet title={T.title} closeLabel={T.close} onClose={onClose}>
      {platform === 'ios-webview' ? (
        <p className="kd-t pb-4">{T.webview}</p>
      ) : platform === 'android-webview' ? (
        <div className="flex flex-col items-start gap-3 pb-4">
          <p className="kd-t">{T.androidWebview}</p>
          <LinkButton href={inChrome} external tone="acc">{T.openChrome}</LinkButton>
        </div>
      ) : (
        <>
          <ol className="flex flex-col gap-4 pb-4">
            {steps.map(([text, shot], i) => (
              <li key={i} className="flex flex-col gap-2">
                <span className="flex items-center gap-3">
                  <span className="kd-num flex size-8 shrink-0 items-center justify-center rounded-full bg-inverse font-semibold text-on-inverse">{i + 1}</span>
                  <span className="kd-t min-w-0">{text}</span>
                </span>
                <span aria-hidden="true" className="ml-11 block rounded-card bg-surface-2 p-3">{shot}</span>
              </li>
            ))}
          </ol>
          {platform === 'ios' ? <p className="kd-s pb-4">{T.pushNote}</p> : null}
        </>
      )}
    </Sheet>
  );
}

const ICON = <DownloadSimpleIcon size={20} className="shrink-0 text-info" aria-hidden="true" />;

/** "Cài ứng dụng" in "Tôi": the steps or the prompt; "Đã cài" in the installed app. */
export function InstallRow({ lang, className }: { lang: Lang; className?: string }) {
  const T = pick(COPY, lang);
  const installed = useInstalled();
  const [sheet, setSheet] = useState(false);
  // The row's room from the start, so what is under it never moves.
  if (installed === null) return <div className={className ?? 'kd-lrow min-h-13'} aria-hidden="true" />;
  if (installed) {
    return <div className={className ?? 'kd-lrow min-h-13'}>{ICON}<span className="kd-h min-w-0 flex-1 kd-ell">{T.row}</span><span className="kd-s">{T.installed}</span></div>;
  }
  return (
    <>
      <button type="button" className={className ?? 'kd-lrow min-h-13 w-full text-left'} onClick={async () => { if (!(await promptInstall())) setSheet(true); }}>
        {ICON}
        <span className="kd-h min-w-0 flex-1 kd-ell">{T.row}</span>
        <CaretRightIcon size={16} className="shrink-0 text-fg-3" aria-hidden="true" />
      </button>
      {sheet ? <InstallSheet lang={lang} onClose={() => setSheet(false)} /> : null}
    </>
  );
}
