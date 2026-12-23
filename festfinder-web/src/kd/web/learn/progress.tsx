'use client';
/**
 * The parts of the course that know this device (store.ts): a stage's seal and count, and the
 * lead (how far one is, the next lesson, the ear game, what is due). Each holds its size before the
 * browser has read what is kept, so nothing moves. A lesson's tick is in tick.tsx.
 */
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { fill, pick, type Lang } from '../../copy';
import { cx } from '../../cx';
import { Button, LinkButton } from '../../ui/actions';
import { LEARN_UI } from './copy';
import type { Run } from './run';
import { dueIds } from './rules';
import { today, useProgress } from './store';

const RunSheet = dynamic(() => import('./run').then((m) => m.RunSheet), { ssr: false });

/** A stage's seal: its number, stamped once its test is passed, and how many of its lessons are learnt. */
export function StageSeal({ slug, n, lang }: { slug: string; n: number; lang: Lang }) {
  const on = !!useProgress().tests[slug];
  return <span className={cx('kd-seal', on && 'kd-seal-on')}><span className="kd-num" aria-hidden="true">{n}</span>{on ? <span className="sr-only">{pick(LEARN_UI, lang).passed}</span> : null}</span>;
}
export function StageCount({ ids }: { ids: string[] }) {
  const p = useProgress();
  return <>{ids.filter((id) => p.done[id]).length}/{ids.length}</>;
}

export interface Way { id: string; name: string; href: string }

/** Over the whole course on /blog, or over one stage (`stage`) on its page: there the test comes once its lessons are learnt. */
export function Lead({ lessons, stage, lang }: { lessons: Way[]; stage?: string; lang: Lang }) {
  const T = pick(LEARN_UI, lang);
  const p = useProgress();
  const [run, setRun] = useState<Run | null>(null);
  const done = lessons.filter((l) => p.done[l.id]).length;
  const next = lessons.find((l) => !p.done[l.id]);
  const due = dueIds(p, today()).length;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="kd-way"><span style={{ transform: `scaleX(${lessons.length ? done / lessons.length : 0})` }} /></span>
        <span className="kd-s kd-num shrink-0">{fill(T.progress, { n: done, m: lessons.length })}</span>
      </div>
      <div className="flex flex-wrap gap-3">
        {next ? <LinkButton tone="acc" glow href={next.href}>{done ? fill(T.resume, { t: next.name }) : T.start}</LinkButton> : null}
        {stage ? <Button tone={next ? 'default' : 'acc'} onClick={() => setRun({ kind: 'test', stage })}>{T.test}</Button>
          : <Button onClick={() => setRun({ kind: 'ear' })}>{T.guess}</Button>}
        {!stage && due ? <Button tone="ghost" onClick={() => setRun({ kind: 'review' })}>{fill(T.review, { n: due })}</Button> : null}
      </div>
      {run ? <RunSheet run={run} lang={lang} onClose={() => setRun(null)} /> : null}
    </div>
  );
}
