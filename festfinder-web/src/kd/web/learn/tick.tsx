'use client';
/** A lesson's tick, alone in its file: the tree and a lesson's page draw it without the course's lead (progress.tsx). */
import { CheckIcon } from '@phosphor-icons/react/ssr';
import { pick, type Lang } from '../../copy';
import { cx } from '../../cx';
import { LEARN_UI } from './copy';
import { useProgress } from './store';

/** A lesson's tick: empty until it is learnt. `n` stands in its place on a stage's page. */
export function Tick({ id, lang, n, bare }: { id: string; lang: Lang; n?: number; bare?: boolean }) {
  const done = !!useProgress().done[id];
  if (bare && !done) return null;
  return (
    <span className={cx('kd-learnt', done && 'kd-learnt-on', bare && 'kd-learnt-bare')}>
      {done ? <><CheckIcon size={bare ? 12 : 13} weight="bold" aria-hidden="true" /><span className="sr-only">{pick(LEARN_UI, lang).learnt}</span></> : n ? <span className="kd-num" aria-hidden="true">{n}</span> : null}
    </span>
  );
}
