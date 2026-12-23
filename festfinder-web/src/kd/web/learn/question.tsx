'use client';
/**
 * One question of the course: four answers to read, or three beats to tell apart by ear (each drawn
 * too, so it can be answered without sound). In a lesson one may choose until it is right
 * (`onAnswer` says whether the first choice was); in a test or a review (`once`) the first choice stands.
 */
import { CheckIcon } from '@phosphor-icons/react/ssr';
import { useId, useState } from 'react';
import { fill, pick, tx, type Lang, type Pair } from '../../copy';
import { cx } from '../../cx';
import { BeatGrid } from './beat-grid';
import { PlaySign } from './beat-lab';
import { LEARN_UI } from './copy';
import type { Beats, EarAsked } from './data';
import type { Asked } from './rules';
import { useBeat } from './use-beat';

/** What is asked: `name` is the genre an ear question looks for. */
export type Item = ({ kind: 'text' } & Asked) | ({ kind: 'ear'; name: Pair } & EarAsked);

const LETTER = ['A', 'B', 'C', 'D'];

export function Question({ item, beats, lang, once, onAnswer, n }: {
  item: Item; beats: Beats; lang: Lang; once?: boolean; onAnswer: (right: boolean) => void; n?: number;
}) {
  const T = pick(LEARN_UI, lang);
  const [picked, setPicked] = useState<number[]>([]);
  const { on, toggle } = useBeat();
  const title = useId();
  const hit = picked.includes(item.answer);
  const settled = once ? picked.length > 0 : hit;
  const last = picked.at(-1);

  const choose = (i: number) => {
    if (settled || picked.includes(i)) return;
    setPicked([...picked, i]);
    const right = i === item.answer;
    // The lesson counts the first choice, once the right one is found; a test takes the choice as it comes.
    if (once || right) onAnswer(right && !picked.length);
  };
  const look = (i: number) => cx(picked.includes(i) && i !== item.answer && 'kd-ans-wrong', settled && i === item.answer && 'kd-ans-right');
  const sign = (i: number) => (settled && i === item.answer ? <CheckIcon size={16} weight="bold" className="shrink-0 text-ok" aria-hidden="true" /> : null);
  const off = (i: number) => settled || picked.includes(i);

  return (
    <div role="group" aria-labelledby={title} className="flex flex-col gap-3">
      <h3 id={title} className="kd-hs flex gap-2">
        {n ? <span className="kd-num text-fg-3">{n}.</span> : null}
        <span>{item.kind === 'text' ? tx(item.q, lang) : fill(T.which, { b: tx(item.name, lang) })}</span>
      </h3>
      {item.kind === 'text' ? (
        <ul className="grid gap-2 tab:grid-cols-2">
          {item.options.map((o, i) => (
            <li key={i}><button type="button" className={cx('kd-ans', look(i))} aria-disabled={off(i)} onClick={() => choose(i)}><span className="min-w-0 flex-1">{tx(o, lang)}</span>{sign(i)}</button></li>
          ))}
        </ul>
      ) : (
        <ul className="grid gap-2">
          {item.beats.map((key, i) => (
            <li key={key} className={cx('kd-ear', look(i))}>
              <button type="button" className="kd-beat-btn" aria-pressed={on === key} aria-label={fill(T.hear, { b: LETTER[i] })} onClick={() => toggle(key, beats[key])}><PlaySign /></button>
              <BeatGrid lanes={beats[key].lanes} />
              <button type="button" className="kd-ear-pick" aria-disabled={off(i)} onClick={() => choose(i)}>{fill(T.choose, { x: LETTER[i] })}{sign(i)}</button>
            </li>
          ))}
        </ul>
      )}
      <p role="status" className="kd-s min-h-5">
        {last === undefined ? null : last === item.answer
          ? <><b className="font-semibold text-ok">{T.right}.</b> {tx(item.why, lang)}</>
          : <><b className="font-semibold text-bad">{T.wrong}.</b> {settled ? tx(item.why, lang) : null}</>}
      </p>
    </div>
  );
}
