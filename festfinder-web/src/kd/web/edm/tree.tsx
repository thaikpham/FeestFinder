/**
 * The EDM tree on the blog (owner, 2026-12-11, at the head of /blog since 2026-12-16; /edm redirects
 * there): the two drawings over the posts, the sound map (sound-map.tsx) and the family tree
 * (family.tsx), and under the posts the fourteen branches as a climb in tempo, slowest first, each a
 * card that opens its page: its name, its coming nights (and tonight's), its words and its tempo on
 * one axis for all of them.
 */
import type { Lang } from '@/lib/api';
import { jsonLdHtml, SITE_URL } from '@/lib/api';
import { fill, pick, tx } from '../../copy';
import { count } from '../../format';
import { KdLink as Link, inLang } from '../../link';
import { Status } from '../../ui/parts';
import { cx } from '../../cx';
import { EDM } from './copy';
import { bpmSpan, bpmText, type Branch, type Tree } from './data';

/** The tree's place, at the head of the blog. */
export const treeHref = (lang: Lang) => inLang('/blog', lang);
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

/** The branches under the posts, and the tree as a set of terms for search engines. */
export function Branches({ tree, lang }: { tree: Tree; lang: Lang }) {
  const T = pick(EDM, lang);
  return (
    <section aria-labelledby="edm-branches" className="flex flex-col gap-5">
      <h2 id="edm-branches" className="kd-d3">{T.branches}</h2>
      <ol aria-labelledby="edm-branches" className="kd-cards">
        {tree.branches.map((b) => (
          <li key={b.key} className="min-w-0">
            <Link href={branchHref(b.key, lang)} className="group flex h-full flex-col gap-2 border-t border-line-1 pt-4">
              <h3 className="kd-h group-hover:text-info">{tx(b.label, lang)}</h3>
              <span className="flex flex-wrap items-baseline gap-x-3">
                <span className={cx('kd-s kd-num', b.nights ? 'text-info' : 'text-fg-3')}>{b.nights ? fill(T.nights, { n: count(b.nights, lang) }) : T.noNights}</span>
                {b.tonight ? <Status tone="live">{fill(T.tonight, { n: count(b.tonight, lang) })}</Status> : null}
              </span>
              <p className="kd-s">{tx(b.desc, lang)}</p>
              <BpmBar b={b} className="mt-auto pt-1" />
            </Link>
          </li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml({
        '@context': 'https://schema.org', '@type': 'CollectionPage', name: T.title, url: SITE_URL + treeHref(lang), inLanguage: lang,
        mainEntity: {
          '@type': 'DefinedTermSet', name: T.title,
          hasDefinedTerm: tree.branches.map((b) => ({
            '@type': 'DefinedTerm', name: tx(b.label, lang), description: tx(b.desc, lang), url: SITE_URL + branchHref(b.key, lang),
          })),
        },
      }) }} />
    </section>
  );
}
