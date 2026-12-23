'use client';
/**
 * The questions at the end of a lesson: all answered right, the lesson is learnt (rules.ts), kept on
 * this device; one missed at the first try comes back in a review.
 */
import { CheckIcon } from '@phosphor-icons/react/ssr';
import { useRef, useState } from 'react';
import { FF } from '@/runtime/ff';
import { pick, type Lang } from '../../copy';
import { cx } from '../../cx';
import { LEARN_UI } from './copy';
import type { Beats } from './data';
import { Question, type Item } from './question';
import { learnt, missed } from './rules';
import { change, useProgress } from './store';

export function LessonQuiz({ id, items, beats, lang, wide }: { id: string; items: Item[]; beats: Beats; lang: Lang; wide?: boolean }) {
  const T = pick(LEARN_UI, lang);
  const p = useProgress();
  const right = useRef(new Set<string>());
  const [finished, setFinished] = useState(false);
  const answered = (item: Item, first: boolean) => {
    right.current.add(item.id);
    const all = right.current.size === items.length;
    change((was, today) => {
      const now = first ? was : missed(was, item.id, today);
      return all ? learnt(now, id, today) : now;
    });
    if (all) { setFinished(true); FF.track('learn_step', { kind: 'lesson', slug: id }); }
  };
  return (
    <div className={cx('grid gap-x-16 gap-y-5', wide && 'lg:grid-cols-2')}>
      {items.map((item, i) => <Question key={item.id} item={item} n={i + 1} beats={beats} lang={lang} onAnswer={(first) => answered(item, first)} />)}
      <p role="status" className={cx('kd-hs flex min-h-6 items-center gap-2', wide && 'lg:col-span-2')}>
        {finished || p.done[id] ? <><span className="kd-learnt kd-learnt-on kd-pop" aria-hidden="true"><CheckIcon size={13} weight="bold" /></span>{T.done}</> : null}
      </p>
    </div>
  );
}
