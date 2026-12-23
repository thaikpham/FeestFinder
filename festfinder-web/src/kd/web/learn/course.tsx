/**
 * The course on /blog, beside the EDM tree (owner, 2026-12-23): how far one is and the next lesson, then
 * its stages, each folded over its lessons (a branch with its coming nights) and a link to its own page.
 * Server HTML with every lesson a link; only the ticks and the lead know the device (progress.tsx).
 */
import { ArrowRightIcon } from '@phosphor-icons/react/ssr';
import type { Lang } from '@/lib/api';
import { fill, pick, tx } from '../../copy';
import { count } from '../../format';
import { KdLink as Link, inLang } from '../../link';
import { Accordion } from '../../ui/parts';
import { EDM } from '../edm/copy';
import { bpmText, type Branch } from '../edm/data';
import { LEARN } from './copy';
import { lessonPath, nameOf, stagePath, type Course, type LessonLink } from './data';
import { Lead, StageCount, StageSeal, type Way } from './progress';
import { Tick } from './tick';

export const wayOf = (lessons: LessonLink[], lang: Lang): Way[] => lessons.map((l) => ({ id: l.id, name: nameOf(l, lang), href: inLang(lessonPath(l), lang) }));

/** A lesson's row: its tick, its name, and of a branch its coming nights and its tempo. */
export function LessonRow({ l, n, b, lang }: { l: LessonLink; n?: number; b?: Branch; lang: Lang }) {
  return (
    <Link href={inLang(lessonPath(l), lang)} className="kd-lesson">
      <Tick id={l.id} lang={lang} n={n} />
      <span className="kd-hs min-w-0 flex-1">{nameOf(l, lang)}</span>
      {b?.nights ? <span className="kd-s kd-num shrink-0 text-info">{fill(pick(EDM, lang).nights, { n: count(b.nights, lang) })}</span> : null}
      {b ? <span className="kd-s kd-num shrink-0">{bpmText(b.bpm)} BPM</span> : null}
    </Link>
  );
}

export function CourseBlock({ course, branches, lang }: { course: Course; branches: Branch[]; lang: Lang }) {
  const T = pick(LEARN, lang);
  const of = new Map(branches.map((b) => [b.key, b]));
  return (
    <section id="hoc" aria-labelledby="learn-h" className="flex min-w-0 scroll-mt-20 flex-col gap-4">
      <h2 id="learn-h" className="kd-d3">{T.title}</h2>
      <Lead lessons={course.stages.flatMap((s) => wayOf(s.lessons, lang))} lang={lang} />
      <div className="border-t border-line-1">
        {course.stages.map((s, i) => (
          <Accordion key={s.slug} open={i === 0} aside={<StageCount ids={s.lessons.map((l) => l.id)} />}
            summary={<span className="flex items-center gap-3"><StageSeal slug={s.slug} n={s.n} lang={lang} /><h3 className="kd-hs">{tx(s.title, lang)}</h3></span>}>
            <ol className="flex flex-col">
              {s.lessons.map((l) => <li key={l.id}><LessonRow l={l} b={of.get(l.id)} lang={lang} /></li>)}
            </ol>
            <Link href={inLang(stagePath(s.slug), lang)} className="kd-more kd-hit mt-3 inline-flex items-center gap-1">{fill(T.stage, { n: s.n })}: {tx(s.title, lang)}<ArrowRightIcon size={14} aria-hidden="true" /></Link>
          </Accordion>
        ))}
      </div>
    </section>
  );
}
