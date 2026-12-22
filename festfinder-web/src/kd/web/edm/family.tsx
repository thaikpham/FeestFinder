/**
 * The EDM tree's family tree (the head of /blog; step 2 of the owner's plan, 2026-12-16): the genre each branch
 * began with, decade under decade, and the lines from the ones it grew out of (festfinder-backend
 * lib/lineage.ts, which names its sources). Each genre leads to its branch; pointing at one, or
 * reaching it with the keyboard, lights the lines it came by. Server HTML and SVG, no script: the
 * lines stretch with the width, the rows keep their height (`kd-fam` in kd.css).
 */
import type { Lang } from '@/lib/api';
import { fill, pick, tx } from '../../copy';
import { KdLink as Link } from '../../link';
import { EDM } from './copy';
import type { Branch, Origin } from './data';
import { branchHref } from './tree';

/** Each genre's row and lane (percent of the width), set by hand so no line runs behind another genre. */
const SPOT: Record<string, { row: number; x: number }> = {
  retro: { row: 0, x: 50 },
  downtempo: { row: 0, x: 84 },
  breaks: { row: 1, x: 16 },
  house: { row: 1, x: 50 },
  'global-bass': { row: 2, x: 16 },
  techno: { row: 2, x: 84 },
  'drum-and-bass': { row: 3, x: 16 },
  hardcore: { row: 3, x: 50 },
  trance: { row: 3, x: 84 },
  'uk-garage': { row: 4, x: 16 },
  hardstyle: { row: 4, x: 50 },
  psytrance: { row: 4, x: 84 },
  dubstep: { row: 5, x: 16 },
  'future-bass': { row: 6, x: 16 },
};
/** Where a line that skips a row passes it, per "parent>child": one lane per row skipped. */
const VIA: Record<string, number[]> = {
  'breaks>drum-and-bass': [37],
  'house>trance': [62],
  'house>uk-garage': [44, 33],
  'drum-and-bass>dubstep': [33],
};
const PITCH = 98;
const TOP = 26;
const BOX = 58;
const topOf = (row: number) => TOP + row * PITCH;

function line(parent: string, child: string): string {
  const a = SPOT[parent];
  const b = SPOT[child];
  const points: [number, number][] = [[a.x, topOf(a.row) + BOX]];
  (VIA[`${parent}>${child}`] ?? []).forEach((x, i) => {
    const y = topOf(a.row + 1 + i);
    points.push([x, y], [x, y + BOX]);
  });
  points.push([b.x, topOf(b.row)]);
  return points.slice(1).reduce((d, [x, y], i) => {
    const [px, py] = points[i];
    const mid = (py + y) / 2;
    return `${d}C${px} ${mid} ${x} ${mid} ${x} ${y}`;
  }, `M${points[0][0]} ${points[0][1]}`);
}

type Placed = Branch & { origin: Origin };

export function FamilyTree({ branches, lang }: { branches: Branch[]; lang: Lang }) {
  const T = pick(EDM, lang);
  const placed = branches.filter((b): b is Placed => !!b.origin && !!SPOT[b.key])
    .sort((a, b) => SPOT[a.key].row - SPOT[b.key].row || SPOT[a.key].x - SPOT[b.key].x);
  if (!placed.length) return null;
  const nameOf = new Map(placed.map((b) => [b.key, b.origin.name]));
  const decades = [...new Set(placed.map((b) => b.origin.decade))].sort((a, b) => a - b);
  const height = topOf(Math.max(...placed.map((b) => SPOT[b.key].row))) + BOX;
  return (
    <section aria-labelledby="edm-family" className="flex min-w-0 flex-col gap-4">
      <h2 id="edm-family" className="kd-d3">{T.family}</h2>
      <ol className="kd-fam" style={{ height }}>
        {decades.map((d) => {
          const here = placed.filter((b) => b.origin.decade === d);
          return (
            <li key={d}>
              <h3 className="kd-fam-decade kd-num" style={{ top: topOf(SPOT[here[0].key].row) - TOP }}>{d}s</h3>
              <ul>
                {here.map((b) => {
                  const from = b.origin.from.filter((p) => nameOf.has(p));
                  const { row, x } = SPOT[b.key];
                  return (
                    <li key={b.key} className="kd-fam-one">
                      {from.length ? (
                        <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true">
                          {from.map((p) => <path key={p} d={line(p, b.key)} />)}
                        </svg>
                      ) : null}
                      <Link href={branchHref(b.key, lang)} className="kd-fam-box" style={{ top: topOf(row), left: `${x}%`, height: BOX }}>
                        <span className="kd-fam-name">{b.origin.name}</span>
                        <span className="kd-fam-place">{tx(b.origin.place, lang)}</span>
                        <span className="sr-only">
                          {[...(b.short && b.short !== b.origin.name ? [b.short] : []), ...(from.length ? [fill(T.from, { g: from.map((p) => nameOf.get(p)).join(', ') })] : [])].join(', ')}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
