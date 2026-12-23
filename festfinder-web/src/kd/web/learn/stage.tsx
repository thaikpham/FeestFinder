/**
 * A stage of the course (/blog/hoc/<stage>, in every language; owner, 2026-12-23): what one can do at its
 * end, its lessons in order, its test, the words it brings, what to read and play next, and the stage
 * after it. Server HTML; the lead and the ticks read the device (progress.tsx).
 */
import type { Lang } from '@/lib/api';
import { jsonLdHtml, SITE_URL } from '@/lib/api';
import { fill, pick, tx } from '../../copy';
import { KdLink as Link, inLang } from '../../link';
import { KdProvider } from '../../runtime';
import { buttonClass } from '../../ui/actions';
import { InLang } from '../../ui/in-lang';
import { CATEGORY_LABEL } from '../blog/list-copy';
import { WebNav } from '../chrome';
import { WEB } from '../copy';
import { Crumbs } from '../crumbs';
import { EDM } from '../edm/copy';
import type { Branch } from '../edm/data';
import { LEARN } from './copy';
import { LessonRow, wayOf } from './course';
import { lessonPath, nameOf, stagePath, type Course, type CourseStage } from './data';
import { Lead, StageSeal } from './progress';

export function StagePage({ stage, course, branches, lang }: { stage: CourseStage; course: Course; branches: Branch[]; lang: Lang }) {
  const T = pick(LEARN, lang);
  const C = pick(CATEGORY_LABEL, lang);
  const title = tx(stage.title, lang);
  const tree = pick(EDM, lang).title;
  const next = course.stages.find((s) => s.n === stage.n + 1);
  const of = new Map(branches.map((b) => [b.key, b]));
  const url = (path: string) => SITE_URL + inLang(path, lang);
  return (
    <InLang lang={lang}>
      <KdProvider lang={lang}>
        <div className="flex min-h-dvh flex-col" lang={lang}>
          <WebNav lang={lang} current="blog" />
          <Crumbs width="read" label={pick(WEB, lang).crumbs} items={[{ name: tree, href: inLang('/blog', lang) }, { name: title }]} />
          <main id="main" className="kd-wrap flex flex-1 flex-col pt-4 pb-16 tab:pb-24">
            <div className="mx-auto flex w-full max-w-read flex-col gap-12">
              <header className="flex flex-col gap-5">
                <div className="flex items-center gap-4">
                  <StageSeal slug={stage.slug} n={stage.n} lang={lang} />
                  <h1 className="kd-d1">{title}</h1>
                </div>
                <section aria-labelledby="st-goals" className="flex flex-col gap-2">
                  <h2 id="st-goals" className="kd-h">{T.goals}</h2>
                  <ul className="kd-t flex list-disc flex-col gap-1.5 pl-5">{stage.goals.map((x) => <li key={x.en}>{tx(x, lang)}</li>)}</ul>
                </section>
                <Lead lessons={wayOf(stage.lessons, lang)} stage={stage.slug} lang={lang} />
              </header>

              <section aria-labelledby="st-lessons" className="flex flex-col gap-2">
                <h2 id="st-lessons" className="kd-d3">{T.lessons}</h2>
                <ol className="flex flex-col">{stage.lessons.map((l, i) => <li key={l.id}><LessonRow l={l} n={i + 1} b={of.get(l.id)} lang={lang} /></li>)}</ol>
              </section>

              <section aria-labelledby="st-words" className="flex flex-col gap-4">
                <h2 id="st-words" className="kd-d3">{T.words}</h2>
                <dl className="grid gap-x-8 gap-y-4 tab:grid-cols-2">
                  {stage.terms.map((x) => <div key={x.name} className="flex flex-col gap-0.5 border-t border-line-1 pt-3"><dt className="kd-hs">{x.name}</dt><dd className="kd-t">{tx(x.desc, lang)}</dd></div>)}
                </dl>
              </section>

              {stage.reading.length ? (
                <section aria-labelledby="st-reading" className="flex flex-col gap-2">
                  <h2 id="st-reading" className="kd-d3">{T.reading}</h2>
                  <ul className="flex flex-col">
                    {stage.reading.map((x) => (
                      <li key={x.slug}><Link href={inLang('/blog/' + encodeURIComponent(x.slug), lang)} className="kd-lesson"><span className="kd-hs min-w-0 flex-1">{tx(x.title, lang)}</span><span className="kd-s shrink-0">{C[x.category as keyof typeof C] ?? null}</span></Link></li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {next ? <Link href={inLang(stagePath(next.slug), lang)} className={buttonClass({}, 'self-start')}>{fill(T.nextLesson, { t: tx(next.title, lang) })}</Link> : null}
            </div>
          </main>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml([
            {
              '@context': 'https://schema.org', '@type': 'BreadcrumbList',
              itemListElement: [{ name: 'FeestFinder', path: '/' }, { name: tree, path: '/blog' }, { name: title, path: stagePath(stage.slug) }]
                .map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: url(c.path) })),
            },
            {
              '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url: url(stagePath(stage.slug)), inLanguage: lang, isAccessibleForFree: true,
              educationalLevel: 'Beginner', learningResourceType: 'Course', teaches: stage.goals.map((x) => tx(x, lang)),
              provider: { '@type': 'Organization', name: 'FeestFinder', url: SITE_URL },
              isPartOf: { '@type': 'LearningResource', name: T.title, url: url('/blog') },
              hasPart: stage.lessons.map((l, i) => ({ '@type': 'LearningResource', position: i + 1, name: nameOf(l, lang), url: url(lessonPath(l)) })),
            },
            {
              '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: T.words, inLanguage: lang,
              hasDefinedTerm: stage.terms.map((x) => ({ '@type': 'DefinedTerm', name: x.name, description: tx(x.desc, lang) })),
            },
          ]) }} />
        </div>
      </KdProvider>
    </InLang>
  );
}
