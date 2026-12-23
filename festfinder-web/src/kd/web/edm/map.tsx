/**
 * The EDM tree, one drawing (owner, 2026-12-23: the sound map and the family tree were too alike): a row
 * per branch, the oldest on top, decade under decade; across, its tempo, with a band for its whole range.
 * The lines are its family: each runs from the genre it grew out of. A point is larger and brighter the
 * more explosive the branch, and plays its classic in place (anthem-play.tsx: nothing loads before that,
 * its link to Apple Music on the title's line while it plays); the name leads to the branch, a lesson of
 * the course, ticked once learnt. Pointing at a row, reaching it with the keyboard or playing it lights
 * the lines it came by. On a phone all fourteen fit the first screen. Server HTML and SVG (`kd-tree`).
 */
import { PlayIcon } from '@phosphor-icons/react/ssr';
import type { CSSProperties } from 'react';
import type { Lang } from '@/lib/api';
import { fill, pick, tx } from '../../copy';
import { cx } from '../../cx';
import { KdLink as Link } from '../../link';
import { Tick } from '../learn/tick';
import { AppleLink } from './anthem';
import { AnthemPlay } from './anthem-play';
import { EDM } from './copy';
import type { Branch, Origin } from './data';
import { branchHref } from './tree';

/** The drawing's own axis, tighter than the bars': what is faster than 200 (hardcore) runs off its edge. */
const FROM = 60;
const TO = 200;
const TICKS = [80, 120, 160, 200];
const at = (bpm: number) => ((Math.min(Math.max(bpm, FROM), TO) - FROM) / (TO - FROM)) * 100;
const middle = (b: Branch) => (at(b.bpm.min) + at(b.bpm.max)) / 2;

type Drawn = Branch & { origin: Origin; row: number };

export function TreeMap({ branches, lang }: { branches: Branch[]; lang: Lang }) {
  const T = pick(EDM, lang);
  const rows = branches.filter((b): b is Drawn => !!b.origin && b.row !== undefined).sort((a, b) => a.row - b.row);
  if (!rows.length) return null;
  const spot = new Map(rows.map((b, i) => [b.key, { x: middle(b), y: i + 0.5, name: b.origin.name }]));
  const line = (from: string, to: string) => {
    const [a, b] = [spot.get(from)!, spot.get(to)!];
    const bend = (b.y - a.y) / 2;
    return `M${a.x} ${a.y}C${a.x} ${a.y + bend} ${b.x} ${b.y - bend} ${b.x} ${b.y}`;
  };
  const decades = [...new Set(rows.map((b) => b.origin.decade))];
  return (
    <section aria-labelledby="edm-tree" className="kd-tree flex min-w-0 flex-col gap-2 tab:gap-4">
      <h2 id="edm-tree" className="kd-d3">{T.title}</h2>
      <div className="kd-tree-in" style={{ '--rows': rows.length } as CSSProperties}>
        <div className="kd-tree-grid" aria-hidden="true">
          {TICKS.map((t) => <span key={t} style={{ left: `${at(t)}%` }}><i className="kd-num">{t === TO ? `${t}+` : t === TICKS[0] ? `${t} BPM` : t}</i></span>)}
        </div>
        <ol>
          {decades.map((d) => (
            <li key={d}>
              <h3 className="kd-tree-decade kd-num">{d}s</h3>
              <ul>
                {rows.filter((b) => b.origin.decade === d).map((b) => {
                  const from = b.origin.from.filter((p) => spot.has(p));
                  const name = b.short ?? b.key;
                  const left = at(b.bpm.min);
                  const born = b.origin.name === name ? '' : b.origin.name;
                  return (
                    <li key={b.key} className="kd-tree-row">
                      {from.length ? <svg viewBox={`0 0 100 ${rows.length}`} preserveAspectRatio="none" aria-hidden="true">{from.map((p) => <path key={p} d={line(p, b.key)} />)}</svg> : null}
                      <Link href={branchHref(b.key, lang)} className="kd-tree-name">
                        <span className="flex items-center gap-1.5">{name}<Tick id={b.key} lang={lang} bare /></span>
                        <span className="kd-tree-born">{[born, tx(b.origin.place, lang)].filter(Boolean).join(', ')}</span>
                        {from.length ? <span className="sr-only">{fill(T.from, { g: from.map((p) => spot.get(p)!.name).join(', ') })}</span> : null}
                      </Link>
                      <span className="kd-tree-plot" style={{ '--x': `${middle(b)}%`, '--e': (b.energy ?? 7) / rows.length } as CSSProperties}>
                        <span className="kd-tree-track" aria-hidden="true"><span className={cx('kd-tree-band', b.bpm.open && 'kd-tree-open')} style={{ left: `${left}%`, width: `${Math.max(at(b.bpm.max) - left, 4)}%` }} /></span>
                        {b.anthem?.preview ? (
                          <AnthemPlay src={b.anthem.preview} surface="edm_map" className="kd-tree-dot" credit={<AppleLink a={b.anthem} className="kd-tree-credit" />}>
                            <span aria-hidden="true"><PlayIcon size={10} weight="fill" /></span>
                            <span className="sr-only">{fill(T.hear, { b: name, t: b.anthem.title })}</span>
                          </AnthemPlay>
                        ) : null}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
        <p className="kd-tree-key" aria-hidden="true"><i />{T.calm}<i />{T.explosive}</p>
      </div>
    </section>
  );
}
