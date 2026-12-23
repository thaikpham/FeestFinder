/**
 * What the course adds to a branch's page and to a post that is a lesson (owner, 2026-12-23): how to
 * know the genre, its beat to take apart, where it came from, what it is mistaken for, its floor
 * (`LessonBody`), then the questions and the way on (`LessonFoot`). Drawn on the server from
 * GET /learn/<id>; only the beats and the questions carry a script.
 */
import { ArrowRightIcon } from '@phosphor-icons/react/ssr';
import type { Lang } from '@/lib/api';
import { fill, pick, tx, type Pair } from '../../copy';
import { cx } from '../../cx';
import { KdLink as Link, inLang } from '../../link';
import { buttonClass } from '../../ui/actions';
import { BeatButton, BeatLab } from './beat-lab';
import { LEARN } from './copy';
import { lessonPath, nameOf, stagePath, type CourseStage, type LessonData } from './data';
import { LessonQuiz } from './lesson-quiz';
import { loadCourse, loadLesson } from './load';
import type { Item } from './question';
import { Tick } from './tick';

export function LessonBody({ d, name, lang }: { d: LessonData; name: string; lang: Lang }) {
  const T = pick(LEARN, lang);
  const x = d.lesson;
  if (!x) return null;
  return (
    <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
      <section aria-labelledby="ls-tell" className="flex min-w-0 flex-col gap-4">
        <h2 id="ls-tell" className="kd-d3">{T.tell}</h2>
        <p className="kd-t text-fg-1">{tx(x.tell, lang)}</p>
        <BeatLab id={d.id} name={name} beat={d.beats[d.id]} lang={lang} />
      </section>

      <section aria-labelledby="ls-rivals" className="flex min-w-0 flex-col gap-2">
        <h2 id="ls-rivals" className="kd-d3">{T.rivals}</h2>
        <ul className="flex flex-col">
          {x.rivals.map((r) => (
            <li key={r.key} className="flex items-start gap-3 border-b border-line-1 py-4">
              <BeatButton id={r.key} name={r.short} beat={d.beats[r.key]} lang={lang} />
              <div className="flex min-w-0 flex-col gap-1">
                <h3><Link href={inLang('/edm/' + r.key, lang)} className="kd-hs kd-hit inline-block hover:text-info">{r.short}</Link></h3>
                <p className="kd-t">{tx(r.diff, lang)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ls-story" className="flex min-w-0 max-w-read flex-col gap-3">
        <h2 id="ls-story" className="kd-d3">{T.story}</h2>
        <p className="kd-t">{tx(x.story, lang)}</p>
        <p className="kd-s flex flex-wrap gap-x-3">
          <span>{T.sources}</span>
          {x.sources.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noopener" className="kd-hit underline underline-offset-2 hover:text-fg-1">Wikipedia: {s.title}</a>)}
        </p>
      </section>

      <section aria-labelledby="ls-floor" className="flex min-w-0 max-w-read flex-col gap-3">
        <h2 id="ls-floor" className="kd-d3">{T.floor}</h2>
        <p className="kd-t">{tx(x.floor, lang)}</p>
        <p className="kd-t"><span className="text-fg-3">{T.first}: </span><span className="text-fg-1">{x.artists.join(', ')}</span></p>
      </section>
    </div>
  );
}

/** The questions, then the stage's lessons with the ones learnt ticked, and the next one. `wide`: on a page as wide as the screen, two questions side by side. */
export function LessonFoot({ d, name, stage, lang, wide }: { d: LessonData; name: Pair; stage: CourseStage; lang: Lang; wide?: boolean }) {
  const T = pick(LEARN, lang);
  const items: Item[] = [...d.questions.map((x): Item => ({ kind: 'text', ...x })), ...(d.ear ? [{ kind: 'ear' as const, name, ...d.ear }] : [])];
  // Only the beats the questions play go to the browser with them.
  const beats = Object.fromEntries((d.ear?.beats ?? []).map((k) => [k, d.beats[k]]));
  return (
    <section aria-labelledby="ls-quiz" className="flex min-w-0 flex-col gap-5" lang={lang}>
      <h2 id="ls-quiz" className="kd-d3">{T.quiz}</h2>
      <LessonQuiz id={d.id} items={items} beats={beats} lang={lang} wide={wide} />
      <nav aria-labelledby="ls-stage" className="flex flex-col items-start gap-4 border-t border-line-1 pt-5">
        <Link id="ls-stage" href={inLang(stagePath(stage.slug), lang)} className="kd-hs kd-hit self-start hover:text-info">{fill(T.stage, { n: stage.n })}: {tx(stage.title, lang)}</Link>
        <ul className="flex flex-wrap gap-2">
          {stage.lessons.map((l) => (
            <li key={l.id} className="min-w-0"><Link href={inLang(lessonPath(l), lang)} className={cx('kd-chip', l.id === d.id && 'kd-chip-on')} aria-current={l.id === d.id ? 'page' : undefined}><Tick id={l.id} lang={lang} bare />{nameOf(l, lang)}</Link></li>
          ))}
        </ul>
        {d.next ? (
          <Link href={inLang(lessonPath(d.next), lang)} className={buttonClass({}, 'self-start')}>{fill(T.nextLesson, { t: nameOf(d.next, lang) })}<ArrowRightIcon size={16} aria-hidden="true" /></Link>
        ) : null}
      </nav>
    </section>
  );
}

/** A post's part in the course, when it has one: a read of the course alone when it has not. */
export async function PostLesson({ slug, lang }: { slug: string; lang: Lang }) {
  const [course, d] = await Promise.all([loadCourse(lang).catch(() => null), loadLesson(slug, lang).catch(() => null)]);
  const stage = course?.stages.find((s) => s.slug === d?.stage.slug);
  return d && stage ? <LessonFoot d={d} name={d.title} stage={stage} lang={lang} /> : null;
}
