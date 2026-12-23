/**
 * The EDM tree's sound map (the head of /blog; step 2 of the owner's plan, 2026-12-16): every branch a glowing
 * point, its tempo across and its energy up, so two branches of one tempo (techno and trance) part
 * at a glance. A band behind the point is the branch's whole range of tempo. The point plays the
 * branch's classic in place (anthem-play.tsx: nothing loads before that), its link to Apple Music beside
 * the title while it plays; the name leads to the branch. On a phone all fourteen fit the
 * first screen (owner, 2026-12-23). Server HTML, placed by `kd-sound`.
 */
import { PlayIcon } from '@phosphor-icons/react/ssr';
import type { CSSProperties } from 'react';
import type { Lang } from '@/lib/api';
import { fill, pick } from '../../copy';
import { cx } from '../../cx';
import { KdLink as Link } from '../../link';
import { AppleLink } from './anthem';
import { AnthemPlay } from './anthem-play';
import { EDM } from './copy';
import type { Branch } from './data';
import { branchHref } from './tree';

/** The map's own axis, tighter than the bars': what is faster than 200 (hardcore) runs off its edge. */
const FROM = 60;
const TO = 200;
const TICKS = [80, 120, 160, 200];
const at = (bpm: number) => ((Math.min(Math.max(bpm, FROM), TO) - FROM) / (TO - FROM)) * 100;

export function SoundMap({ branches, lang }: { branches: Branch[]; lang: Lang }) {
  const T = pick(EDM, lang);
  const points = branches.filter((b) => b.energy).sort((a, b) => b.energy! - a.energy!);
  if (!points.length) return null;
  return (
    <section aria-labelledby="edm-sound" className="kd-sound flex min-w-0 flex-col gap-2 tab:gap-4">
      <h2 id="edm-sound" className="kd-d3">{T.soundMap}</h2>
      <div className="kd-sound-in">
        <div className="kd-sound-grid" aria-hidden="true">
          {TICKS.map((t) => <span key={t} style={{ left: `${at(t)}%` }}><i className="kd-num">{t === TO ? `${t}+` : t}</i></span>)}
          <b>BPM</b>
        </div>
        <span className="kd-sound-end kd-sound-high" aria-hidden="true">{T.explosive} ↑</span>
        <ol className="kd-sound-points" style={{ '--rows': points.length } as CSSProperties}>
          {points.map((b, i) => {
            const left = at(b.bpm.min);
            const right = at(b.bpm.max);
            const x = (left + right) / 2;
            const name = b.short ?? b.key;
            return (
              <li key={b.key} style={{ '--x': `${x}%`, '--row': i } as CSSProperties}>
                <span className={cx('kd-sound-band', b.bpm.open && 'kd-sound-open')} style={{ left: `${left}%`, width: `${Math.max(right - left, 4)}%` }} aria-hidden="true" />
                {b.anthem?.preview ? (
                  <AnthemPlay src={b.anthem.preview} surface="edm_map" className="kd-sound-dot" credit={<AppleLink a={b.anthem} className="kd-sound-credit" />}>
                    <span aria-hidden="true"><PlayIcon size={12} weight="fill" /></span>
                    <span className="sr-only">{fill(T.hear, { b: name, t: b.anthem.title })}</span>
                  </AnthemPlay>
                ) : null}
                <Link href={branchHref(b.key, lang)} className={cx('kd-sound-name', x > 64 && 'kd-sound-left')}>{name}</Link>
              </li>
            );
          })}
        </ol>
        <span className="kd-sound-end kd-sound-calm" aria-hidden="true">{T.calm} ↓</span>
      </div>
    </section>
  );
}
