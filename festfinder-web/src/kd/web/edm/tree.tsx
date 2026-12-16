/**
 * The EDM tree (/edm and its languages; owner, 2026-12-11): the fourteen branches of electronic
 * music as a climb in tempo, slowest first. Each row is its branch's page, with its tempo drawn on
 * one axis for all of them, its coming nights (and tonight's) and its styles, each a link to the
 * home list narrowed to it, and its classic, a line that plays it under the row (anthem-play.tsx, the
 * one part with a script; YouTube loads only on play).
 */
import type { Lang } from '@/lib/api';
import { jsonLdHtml, SITE_URL } from '@/lib/api';
import { fill, pick, tx } from '../../copy';
import { count } from '../../format';
import { KdLink as Link, inLang } from '../../link';
import { KdProvider } from '../../runtime';
import { Status } from '../../ui/parts';
import { InLang } from '@/kd/ui/in-lang';
import { WebFooter, WebNav } from '../chrome';
import { WEB } from '../copy';
import { EDM } from './copy';
import { bpmSpan, bpmText, type Branch, type Tree } from './data';
import { cx } from '../../cx';
import { AnthemRow } from './anthem';

export const branchHref = (key: string, lang: Lang) => inLang('/edm/' + key, lang);
export const styleHref = (key: string, lang: Lang) => inLang('/?style=' + encodeURIComponent(key), lang);

/** A branch's tempo on the shared axis, and its number. */
export function BpmBar({ b, className }: { b: Branch; className?: string }) {
  const { left, width } = bpmSpan(b.bpm);
  return (
    <div className={cx('flex items-center gap-3', className)}>
      <div className="relative h-1 min-w-0 flex-1 rounded-full bg-line-1" aria-hidden="true">
        <div className="absolute inset-y-0 rounded-full bg-info" style={{ left: `${left}%`, width: `${width}%` }} />
      </div>
      <span className="kd-s kd-num shrink-0">{bpmText(b.bpm)} BPM</span>
    </div>
  );
}

export function TreePage({ tree, lang }: { tree: Tree; lang: Lang }) {
  const T = pick(EDM, lang);
  const W = pick(WEB, lang);
  const otherLang = lang === 'vi' ? { href: '/edm?lang=en', label: W.english } : { href: '/edm', label: W.vietnamese };
  const url = (l: Lang) => SITE_URL + inLang('/edm', l);

  return (
    <InLang lang={lang}>
      <KdProvider lang={lang}>
        <div className="flex min-h-dvh flex-col" lang={lang}>
          <WebNav lang={lang} />
          <main id="main" className="kd-wrap flex flex-1 flex-col pt-10">
            <h1 className="kd-d1">{T.title}</h1>
            <ol aria-label={T.branches} className="mt-8 flex flex-col border-t border-line-1">
              {tree.branches.map((b) => {
                const id = 'edm-' + b.key;
                return (
                  <li key={b.key} className="flex flex-col gap-3 border-b border-line-1 py-5" aria-labelledby={id}>
                    <Link href={branchHref(b.key, lang)} className="group flex flex-col gap-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <h2 id={id} className={cx('kd-d3 group-hover:text-info', !b.nights && 'text-fg-3')}>{tx(b.label, lang)}</h2>
                        <span className="flex items-baseline gap-3">
                          {b.tonight ? <Status tone="live">{fill(T.tonight, { n: count(b.tonight, lang) })}</Status> : null}
                          <span className={cx('kd-h kd-num', b.nights ? 'text-info' : 'text-fg-3')}>
                            {b.nights ? fill(T.nights, { n: count(b.nights, lang) }) : T.noNights}
                          </span>
                        </span>
                      </div>
                      <p className="kd-t max-w-read">{tx(b.desc, lang)}</p>
                      <BpmBar b={b} className="max-w-read" />
                    </Link>
                    {b.anthem ? <AnthemRow a={b.anthem} lang={lang} /> : null}
                    {b.styles.length > 1 ? (
                      <ul aria-label={T.styles} className="flex flex-wrap gap-2">
                        {b.styles.map((s) => (
                          <li key={s.key}>
                            <Link className="kd-chip" href={styleHref(s.key, lang)}>
                              {tx(s.label, lang)}
                              {s.nights ? <span className="kd-chip-n">{count(s.nights, lang)}</span> : null}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </main>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml({
            '@context': 'https://schema.org', '@type': 'CollectionPage', name: T.title, url: url(lang), inLanguage: lang,
            mainEntity: {
              '@type': 'DefinedTermSet', name: T.title,
              hasDefinedTerm: tree.branches.map((b) => ({
                '@type': 'DefinedTerm', name: tx(b.label, lang), description: tx(b.desc, lang), url: SITE_URL + branchHref(b.key, lang),
              })),
            },
          }) }} />
          <div className="mt-auto pt-12"><WebFooter lang={lang} otherLang={otherLang} /></div>
        </div>
      </KdProvider>
    </InLang>
  );
}
