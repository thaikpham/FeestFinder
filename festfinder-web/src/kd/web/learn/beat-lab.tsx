'use client';
/**
 * A branch taken apart (owner, 2026-12-23): its beat, a row per part, each a switch, so a newcomer hears
 * what the kick does alone and what the bass adds. The line that runs over the grid is moved by its
 * transform only.
 */
import { useRef, useState } from 'react';
import { FF } from '@/runtime/ff';
import { fill, pick, type Lang } from '../../copy';
import { cx } from '../../cx';
import { BeatRow, PART_NAME } from './beat-grid';
import { LEARN_UI } from './copy';
import type { Beat, Part } from './data';
import { useBeat } from './use-beat';

/** The play sign, a pause while it plays: drawn by kd.css (`kd-psign`), so no icon travels with the page. */
export const PlaySign = () => <span className="kd-psign" aria-hidden="true" />;

export function BeatLab({ id, name, beat, lang }: { id: string; name: string; beat: Beat; lang: Lang }) {
  const T = pick(LEARN_UI, lang);
  const head = useRef<HTMLSpanElement>(null);
  const [muted, setMuted] = useState<ReadonlySet<Part>>(new Set());
  const { on, toggle, mute } = useBeat((step) => {
    const el = head.current;
    if (!el) return;
    el.style.opacity = step === null ? '0' : '1';
    if (step !== null) el.style.transform = `translateX(${step * 100}%)`;
  });
  const flip = (part: Part) => {
    const next = new Set(muted);
    const off = !next.delete(part);
    if (off) next.add(part);
    setMuted(next);
    mute(part, off);
  };
  return (
    <div className="kd-lab">
      <button type="button" className="kd-lab-play" aria-pressed={!!on} onClick={() => { if (!on) FF.track('mix_play', { kind: 'beat', surface: 'lesson', slug: id }); toggle(id, beat, muted); }}>
        <PlaySign />
        <span className="kd-hs">{fill(T.hear, { b: name })}</span>
        <span className="kd-s kd-num ml-auto">{beat.bpm} BPM</span>
      </button>
      <div role="group" aria-label={T.layers} className="kd-lab-rows">
        {beat.lanes.map((l) => (
          <button key={l.part} type="button" aria-pressed={!muted.has(l.part)} onClick={() => flip(l.part)} className={cx('kd-lab-row', muted.has(l.part) && 'kd-lab-off')}>
            <span className="kd-lab-part">{PART_NAME[l.part]}</span>
            <BeatRow steps={l.steps} />
          </button>
        ))}
        <span className="kd-lab-over" aria-hidden="true"><span ref={head} className="kd-lab-head" /></span>
      </div>
    </div>
  );
}

/** One beat to hear beside a line of text: what a branch is mistaken for. */
export function BeatButton({ id, name, beat, lang }: { id: string; name: string; beat: Beat; lang: Lang }) {
  const { on, toggle } = useBeat();
  return (
    <button type="button" className="kd-beat-btn" aria-pressed={on === id} aria-label={fill(pick(LEARN_UI, lang).hear, { b: name })}
      onClick={() => { if (!on) FF.track('mix_play', { kind: 'beat', surface: 'rival', slug: id }); toggle(id, beat); }}>
      <PlaySign />
    </button>
  );
}
