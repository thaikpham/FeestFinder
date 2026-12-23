/**
 * What the EDM tree's pages share (owner, 2026-12-11; at the head of /blog since 2026-12-16, /edm
 * redirects there): its addresses, a branch's tempo on one axis for all of them, and the tree as a set
 * of terms for search engines. The drawing is map.tsx; the branches in learning order, web/learn/course.tsx.
 */
import type { Lang } from '@/lib/api';
import { jsonLdHtml, SITE_URL } from '@/lib/api';
import { pick, tx } from '../../copy';
import { cx } from '../../cx';
import { inLang } from '../../link';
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

/** The tree as a set of terms, for search engines: each branch, what it is and its page. */
export function TreeTerms({ tree, lang }: { tree: Tree; lang: Lang }) {
  const T = pick(EDM, lang);
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml({
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: T.title, url: SITE_URL + treeHref(lang), inLanguage: lang,
      mainEntity: {
        '@type': 'DefinedTermSet', name: T.title,
        hasDefinedTerm: tree.branches.map((b) => ({
          '@type': 'DefinedTerm', name: tx(b.label, lang), description: tx(b.desc, lang), url: SITE_URL + branchHref(b.key, lang),
        })),
      },
    }) }} />
  );
}
