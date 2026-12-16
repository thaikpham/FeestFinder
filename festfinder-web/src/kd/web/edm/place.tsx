/**
 * Where a style sits in the EDM tree (owner, 2026-12-11), at the head of a genre guide on the blog:
 * its branch (a link to the branch's page) on the shared tempo axis, the branch's classic to play
 * at once, and the branches either side of it, slower and faster. Server HTML from GET /styles;
 * nothing when the style is in no branch (the catch-all `edm`).
 */
import type { Lang } from '@/lib/api';
import { pick, tx } from '../../copy';
import { KdLink as Link } from '../../link';
import { AnthemRow } from './anthem';
import { EDM } from './copy';
import { loadTree } from './data';
import { BpmBar, branchHref } from './tree';

export async function TreePlace({ style, lang }: { style: string; lang: Lang }) {
  const tree = await loadTree(lang).catch(() => null);
  const at = tree?.branches.findIndex((b) => b.styles.some((s) => s.key === style)) ?? -1;
  if (!tree || at < 0) return null;
  const T = pick(EDM, lang);
  const b = tree.branches[at];
  const near = [tree.branches[at - 1], tree.branches[at + 1]].filter(Boolean);
  return (
    <section aria-labelledby="tree-place-h" className="flex max-w-read flex-col gap-3" lang={lang}>
      <h2 id="tree-place-h" className="kd-h">{T.placeInTree}</h2>
      <div className="flex flex-col gap-3 border-y border-line-1 py-4">
        <Link href={branchHref(b.key, lang)} className="kd-hs kd-hit self-start hover:text-info">{tx(b.label, lang)}</Link>
        <BpmBar b={b} />
        {b.anthem ? <AnthemRow a={b.anthem} lang={lang} /> : null}
        {near.length ? (
          <p className="kd-s flex flex-wrap items-center gap-x-3">
            <span>{T.nextTo}</span>
            {near.map((n) => <Link key={n.key} href={branchHref(n.key, lang)} className="kd-hit text-info hover:underline">{tx(n.label, lang)}</Link>)}
          </p>
        ) : null}
      </div>
    </section>
  );
}
