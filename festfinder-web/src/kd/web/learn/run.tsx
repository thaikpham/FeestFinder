'use client';
/**
 * What opens in a sheet (owner, 2026-12-23): a stage's test, the review of what was missed, and "Guess
 * the beat". Loaded when one opens, with the question book (GET /learn/quiz).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { FF } from '@/runtime/ff';
import { fill, pick, tx, type Lang } from '../../copy';
import { cx } from '../../cx';
import { Button } from '../../ui/actions';
import { Sheet } from '../../ui/sheet';
import { useKd } from '../../runtime';
import { BeatGrid } from './beat-grid';
import { PlaySign } from './beat-lab';
import { LEARN_UI } from './copy';
import type { QuizBook } from './data';
import { Question, type Item } from './question';
import { dueIds, missed, needed, passed, pickTest, recalled, rounds } from './rules';
import { change, today, useProgress } from './store';
import { useBeat } from './use-beat';

export type Run = { kind: 'test'; stage: string } | { kind: 'review' } | { kind: 'ear' };

const itemsOf = (l: QuizBook['lessons'][number]): Item[] => [
  ...l.questions.map((x): Item => ({ kind: 'text', ...x })),
  ...(l.ear ? [{ kind: 'ear' as const, name: l.short ? { en: l.short, vi: l.short } : l.title, ...l.ear }] : []),
];

export function RunSheet({ run, lang, onClose }: { run: Run; lang: Lang; onClose: () => void }) {
  const T = pick(LEARN_UI, lang);
  const kd = useKd();
  const [book, setBook] = useState<QuizBook | null>(null);
  useEffect(() => {
    let here = true;
    FF.once('kd:quiz', () => FF.get('/learn/quiz')).then((b: QuizBook) => { if (here) setBook(b); })
      .catch((e: unknown) => { FF.forget('kd:quiz'); if (here) { kd.toast(FF.errorText(e, kd.lang)); onClose(); } });
    return () => { here = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per opening
  }, []);
  return (
    <Sheet wide onClose={onClose} closeLabel={T.close} title={run.kind === 'test' ? T.test : run.kind === 'review' ? T.reviewTitle : T.guess}>
      <div className="kd-run">
        {!book ? null : run.kind === 'ear' ? <Ear book={book} lang={lang} onClose={onClose} /> : <Ask book={book} run={run} lang={lang} onClose={onClose} />}
      </div>
    </Sheet>
  );
}

/** Where one is, a mark per question: right, missed, or still to come. */
const Marks = ({ marks, of }: { marks: boolean[]; of: number }) => (
  <span className="kd-marks" aria-hidden="true">{Array.from({ length: of }, (_, i) => <i key={i} className={cx(marks[i] === true && 'kd-mark-right', marks[i] === false && 'kd-mark-wrong')} />)}</span>
);

function Ask({ book, run, lang, onClose }: { book: QuizBook; run: Extract<Run, { kind: 'test' | 'review' }>; lang: Lang; onClose: () => void }) {
  const T = pick(LEARN_UI, lang);
  const p = useProgress();
  const [round, setRound] = useState(0);
  // Drawn once per round: what is due changes while it is answered.
  const list = useMemo(() => {
    if (run.kind === 'test') return pickTest(book.lessons.filter((l) => l.stage === run.stage).map(itemsOf));
    const all = new Map(book.lessons.flatMap(itemsOf).map((x) => [x.id, x]));
    return dueIds(p, today()).flatMap((id) => all.get(id) ?? []).slice(0, 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- see above
  }, [book, round]);
  const [marks, setMarks] = useState<boolean[]>([]);
  const [at, setAt] = useState(0);
  const right = marks.filter(Boolean).length;
  // The next question takes the focus its button lost.
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { if (at) top.current?.focus(); }, [at]);

  const answered = (item: Item, ok: boolean) => {
    const next = [...marks, ok];
    setMarks(next);
    const over = next.length === list.length;
    const won = run.kind === 'test' && over && passed(next.filter(Boolean).length, list.length);
    change((was, day) => {
      const now = run.kind === 'review' ? recalled(was, item.id, ok, day) : ok ? was : missed(was, item.id, day);
      return won && !now.tests[run.stage] ? { ...now, tests: { ...now.tests, [run.stage]: day } } : now;
    });
    if (over) FF.track('learn_step', run.kind === 'test' ? { kind: 'test', slug: run.stage, outcome: won ? 'passed' : 'failed' } : { kind: 'review' });
  };

  if (at >= list.length) {
    const won = run.kind === 'review' || passed(right, list.length);
    return (
      <Result won={won} score={fill(T.score, { n: right, m: list.length })} note={run.kind === 'review' ? null : won ? T.passed : fill(T.need, { n: needed(list.length) })} marks={marks}>
        {won ? <Button tone="acc" block onClick={onClose}>{T.close}</Button>
          : <Button tone="acc" block onClick={() => { setMarks([]); setAt(0); setRound(round + 1); }}>{T.again}</Button>}
      </Result>
    );
  }
  const item = list[at];
  return (
    <>
      <Marks marks={marks} of={list.length} />
      <div ref={top} tabIndex={-1} className="outline-none"><Question key={round + item.id} item={item} beats={book.beats} lang={lang} once onAnswer={(ok) => answered(item, ok)} /></div>
      <Button tone="acc" block disabled={marks.length <= at} onClick={() => setAt(at + 1)}>{T.next}</Button>
    </>
  );
}

function Result({ won, score, note, marks, children }: { won: boolean; score: string; note: string | null; marks: boolean[]; children: React.ReactNode }) {
  return (
    <>
      <div role="status" className="flex flex-col items-center gap-3 py-6 text-center">
        <span className={cx('kd-seal kd-seal-lg', won && 'kd-seal-on kd-pop')} aria-hidden="true">{marks.filter(Boolean).length}</span>
        <span className="kd-d3">{score}</span>
        {note ? <span className="kd-t">{note}</span> : null}
      </div>
      {children}
    </>
  );
}

/** Ten beats, four names each: the bar is drawn only when asked for. */
function Ear({ book, lang, onClose }: { book: QuizBook; lang: Lang; onClose: () => void }) {
  const T = pick(LEARN_UI, lang);
  const p = useProgress();
  const names = useMemo(() => new Map(book.lessons.flatMap((l) => (l.kind === 'branch' ? [[l.id, l.short ?? tx(l.title, lang)] as const] : []))), [book, lang]);
  const [round, setRound] = useState(0);
  const list = useMemo(() => rounds([...names.keys()]), [names, round]); // eslint-disable-line react-hooks/exhaustive-deps -- a new draw per round
  const [at, setAt] = useState(0);
  const [marks, setMarks] = useState<boolean[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [shown, setShown] = useState(false);
  const { on, toggle, play, stop } = useBeat();
  const next = useRef<HTMLButtonElement>(null);
  const start = useRef<HTMLButtonElement>(null);

  if (at >= list.length) {
    const right = marks.filter(Boolean).length;
    return (
      <Result won={right >= needed(list.length)} score={fill(T.score, { n: right, m: list.length })} note={fill(T.best, { n: Math.max(p.ear, right), m: list.length })} marks={marks}>
        <div className="flex gap-3">
          <Button block onClick={onClose}>{T.close}</Button>
          <Button tone="acc" block onClick={() => { setMarks([]); setAt(0); setPicked(null); setShown(false); setRound(round + 1); }}>{T.again}</Button>
        </div>
      </Result>
    );
  }
  const { key, options } = list[at];
  const beat = book.beats[key];
  const choose = (k: string) => {
    if (picked) return;
    setPicked(k); setShown(true);
    const now = [...marks, k === key];
    setMarks(now);
    if (now.length === list.length) {
      const right = now.filter(Boolean).length;
      change((was) => (right > was.ear ? { ...was, ear: right } : was));
      FF.track('learn_step', { kind: 'ear', value: right });
    }
    requestAnimationFrame(() => next.current?.focus());
  };
  const go = () => {
    const then = list[at + 1];
    setPicked(null); setShown(false); setAt(at + 1);
    // Inside the tap, so the next beat starts by itself.
    if (then) play(then.key, book.beats[then.key]); else stop();
    start.current?.focus();
  };
  return (
    <>
      <Marks marks={marks} of={list.length} />
      <div role="group" aria-labelledby="ear-q" className="flex flex-col gap-4">
        <h3 id="ear-q" className="kd-hs text-center">{T.playing}</h3>
        <div className="flex flex-col items-center gap-4">
          <button type="button" ref={start} className="kd-ear-play" aria-pressed={on === key} aria-label={fill(T.beat, { x: at + 1 })} onClick={() => toggle(key, beat)}><PlaySign /></button>
          <div className="flex h-16 w-full items-center justify-center">
            {shown ? <BeatGrid lanes={beat.lanes} /> : <Button tone="ghost" size="sm" onClick={() => setShown(true)}>{T.look}</Button>}
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-2">
          {options.map((k) => (
            <li key={k}><button type="button" aria-disabled={!!picked} onClick={() => choose(k)}
              className={cx('kd-ans justify-center text-center', picked && k === key && 'kd-ans-right', picked === k && k !== key && 'kd-ans-wrong')}>{names.get(k)}</button></li>
          ))}
        </ul>
        <p role="status" className="kd-s min-h-5 text-center">
          {picked ? <><b className={cx('font-semibold', picked === key ? 'text-ok' : 'text-bad')}>{picked === key ? T.right : T.wrong}.</b> {names.get(key)}, <span className="kd-num">{beat.bpm} BPM</span></> : null}
        </p>
      </div>
      <button type="button" ref={next} className="kd-btn kd-btn-acc kd-btn-block" disabled={!picked} onClick={go}>{T.next}</button>
    </>
  );
}
