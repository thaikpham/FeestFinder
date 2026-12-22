'use client';
import { CaretDownIcon } from '@phosphor-icons/react/ssr';
import { FF } from '@/runtime/ff';
import { LANG_NAME, LANGS, pick, type Lang } from '../copy';
import { useKd } from '../runtime';
import { Flag } from '../ui/flags';
import { Menu, MenuItem } from '../ui/menu';
import { WEB } from './copy';
import { chooseHref } from '../lang-default';
import { OWN_SCRIPT, rememberLang } from './lang';

/**
 * The language switch (owner, 2026-12-16): one button with the flag of the language this page is in;
 * it opens every language as an iPhone's menu does, a tick before the chosen one, its flag at the
 * end. Choosing one opens this page in it and keeps the choice for every visit after (`?setlang=`:
 * src/proxy.ts; web/lang.ts rememberLang).
 */
export function LangSwitch({ lang }: { lang: Lang }) {
  const T = pick(WEB, lang);
  const kd = useKd();
  const choose = (to: Lang) => {
    if (to === lang) return;
    FF.track('nav_click', { kind: 'lang', surface: 'nav' });
    rememberLang(to, !!kd.user);
    // The address as it is now: a screen may have rewritten it since it was drawn (a collection of /saved).
    location.assign(chooseHref(location.pathname + location.search, to));
  };
  return (
    <Menu
      label={T.language}
      align="end"
      className="kd-lang"
      trigger={(p) => (
        <button type="button" {...p} ref={p.ref} aria-label={`${T.language}: ${LANG_NAME[lang]}`} className="kd-lang-btn">
          <Flag lang={lang} />
          <CaretDownIcon size={12} weight="bold" className="kd-chev text-fg-3" aria-hidden="true" />
        </button>
      )}
    >
      {LANGS.map((l) => (
        <MenuItem key={l} checked={l === lang} icon={<Flag lang={l} />} onSelect={() => choose(l)}>
          {OWN_SCRIPT.has(l) ? <span lang={l} className="kd-own-script" data-name={LANG_NAME[l]} /> : <span lang={l}>{LANG_NAME[l]}</span>}
        </MenuItem>
      ))}
    </Menu>
  );
}
