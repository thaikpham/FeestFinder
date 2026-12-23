/**
 * A branch of the EDM tree (/edm/<branch> and its languages; owner, 2026-12-11), a lesson of the course
 * (web/learn, owner 2026-12-23): its name, tempo and words, the one action (its coming nights, the home
 * list narrowed to it with ?branch=), its styles, its classic, how to know it, its beat to take apart,
 * its sub-genres (one that is a style of its own leads to that style's nights), its questions and the
 * next lesson, then its next nights, the artists who play it and two branches to try next, its kin in
 * the tree. Server HTML; the cards are the list's and the directory's.
 */
import type { Lang } from '@/lib/api';
import { jsonLdHtml, SITE_URL } from '@/lib/api';
import { fill, pick, tx } from '../../copy';
import { count } from '../../format';
import { KdLink as Link, inLang } from '../../link';
import { KdProvider } from '../../runtime';
import type { Card } from '../../types';
import { buttonClass } from '../../ui/actions';
import { InLang } from '@/kd/ui/in-lang';
import { EventCard } from '../card';
import { CARD } from '../card-fit';
import { WebNav } from '../chrome';
import { WEB } from '../copy';
import { Crumbs } from '../crumbs';
import { ArtistCard } from '../directory/card';
import type { DirArtist } from '../directory/model';
import { EDM } from './copy';
import type { Branch } from './data';
import { BpmBar, branchHref, styleHref, treeHref } from './tree';
import { AnthemCard, AnthemRow } from './anthem';
import { LEARN } from '../learn/copy';
import { stagePath, type CourseStage, type LessonData } from '../learn/data';
import { LessonBody, LessonFoot } from '../learn/lesson';

export const nightsHref = (key: string, lang: Lang) => inLang('/?branch=' + key, lang);

export function BranchPage({ b, next, nights, artists, lesson, stage, lang }: {
  b: Branch; next: Branch[]; nights: { items: Card[]; total: number }; artists: DirArtist[]; lesson: LessonData | null; stage: CourseStage | null; lang: Lang;
}) {
  const T = pick(EDM, lang);
  const W = pick(WEB, lang);
  const name = tx(b.label, lang);
  const here = '/edm/' + b.key;
  const lead = b.styles[0] ?? null;
  // Its way here: the tree, its stage of the course, itself.
  const trail = [
    { name: T.title, href: treeHref(lang) },
    ...(stage ? [{ name: fill(pick(LEARN, lang).stage, { n: stage.n }) + ': ' + tx(stage.title, lang), href: inLang(stagePath(stage.slug), lang) }] : []),
  ];

  return (
    <InLang lang={lang}>
      <KdProvider lang={lang}>
        <div className="flex min-h-dvh flex-col" lang={lang}>
          <WebNav lang={lang} />
          <Crumbs label={W.crumbs} items={[...trail, { name }]} />
          <main id="main" className="kd-wrap flex flex-1 flex-col gap-12 pt-4 pb-16 tab:pb-24">
            <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
            <header className="flex min-w-0 max-w-read flex-col gap-4">
              <h1 className="kd-d1">{name}</h1>
              <BpmBar b={b} />
              <p className="kd-t">{tx(b.desc, lang)}</p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {b.nights ? (
                  <Link className={buttonClass({ tone: 'acc', glow: true })} href={nightsHref(b.key, lang)}>{fill(T.seeNights, { n: count(b.nights, lang) })}</Link>
                ) : (
                  <span className="kd-s">{T.noNights}</span>
                )}
                {b.guide ? <Link className={buttonClass({ tone: 'default' })} href={inLang('/blog/' + b.guide.slug, lang)}>{T.guide}</Link> : null}
              </div>
              {b.styles.length > 1 ? (
                <ul aria-label={T.styles} className="flex flex-wrap gap-2">
                  {b.styles.map((s) => (
                    <li key={s.key}>
                      <Link className="kd-chip" href={styleHref(s.key, lang)}>
                        {tx(s.label, lang)}
                        {s.nights ? <span className="kd-chip-n">{count(s.nights, lang)}</span> : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </header>

            {b.anthem ? <AnthemCard a={b.anthem} lang={lang} /> : null}
            </div>

            {lesson ? <LessonBody d={lesson} name={b.short ?? name} lang={lang} /> : null}

            <section aria-labelledby="edm-subs" className="flex flex-col gap-4">
              <h2 id="edm-subs" className="kd-d3">{T.subGenres}</h2>
              <ul className="kd-cards">
                {b.subs.map((s) => {
                  const body = (
                    <>
                      <h3 className="kd-h">{s.name}</h3>
                      <p className="kd-s">{tx(s.desc, lang)}</p>
                    </>
                  );
                  return (
                    <li key={s.name} className="min-w-0">
                      {s.style ? (
                        <Link href={styleHref(s.style, lang)} className="kd-card flex h-full flex-col gap-1.5 p-4 hover:text-info">{body}</Link>
                      ) : (
                        <div className="flex h-full flex-col gap-1.5 border-t border-line-1 pt-4">{body}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>

            {lesson && stage ? <LessonFoot d={lesson} name={{ en: b.short ?? b.label.en, vi: b.short ?? b.label.vi }} stage={stage} lang={lang} wide /> : null}

            {nights.items.length ? (
              <section aria-labelledby="edm-nights" className="flex flex-col gap-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h2 id="edm-nights" className="kd-d3">{T.comingNights}</h2>
                  {nights.total > nights.items.length ? <Link className="kd-more kd-hit" href={nightsHref(b.key, lang)}>{T.seeAll}</Link> : null}
                </div>
                <div className="kd-cards">
                  {nights.items.map((e) => <EventCard key={e.id} e={e} lang={lang} fit={CARD} />)}
                </div>
              </section>
            ) : null}

            {artists.length ? (
              <section aria-labelledby="edm-artists" className="flex flex-col gap-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h2 id="edm-artists" className="kd-d3">{T.artists}</h2>
                  {lead ? <Link className="kd-more kd-hit" href={inLang('/a/style/' + lead.key, lang)}>{fill(T.allArtists, { s: tx(lead.label, lang) })}</Link> : null}
                </div>
                <ul className="kd-dir-cards">
                  {artists.map((a) => <li key={a.id} className="min-w-0"><ArtistCard a={a} lang={lang} /></li>)}
                </ul>
              </section>
            ) : null}

            {next.length ? (
              <section aria-labelledby="edm-next" className="flex flex-col gap-4">
                <h2 id="edm-next" className="kd-d3">{fill(T.ifYouLike, { b: b.short ?? name })}</h2>
                <ul className="grid gap-x-12 gap-y-6 md:grid-cols-2">
                  {next.map((x) => (
                    <li key={x.key} className="flex min-w-0 flex-col gap-3 border-t border-line-1 pt-4">
                      <Link href={branchHref(x.key, lang)} className="group flex flex-col gap-2">
                        <h3 className="kd-hs group-hover:text-info">{tx(x.label, lang)}</h3>
                        <BpmBar b={x} />
                      </Link>
                      {x.anthem ? <AnthemRow a={x.anthem} lang={lang} /> : null}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </main>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml([
            {
              '@context': 'https://schema.org', '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'FeestFinder', item: SITE_URL + inLang('/', lang) },
                ...[...trail, { name, href: branchHref(b.key, lang) }].map((c, i) => ({ '@type': 'ListItem', position: i + 2, name: c.name, item: SITE_URL + c.href })),
              ],
            },
            {
              '@context': 'https://schema.org', '@type': 'DefinedTermSet', name, description: tx(b.desc, lang), url: SITE_URL + branchHref(b.key, lang), inLanguage: lang,
              hasDefinedTerm: b.subs.map((s) => ({ '@type': 'DefinedTerm', name: s.name, description: tx(s.desc, lang) })),
            },
            ...(b.anthem ? [{
              '@context': 'https://schema.org', '@type': 'MusicRecording', name: b.anthem.title, datePublished: String(b.anthem.year),
              byArtist: { '@type': 'MusicGroup', name: b.anthem.artist }, url: 'https://www.youtube.com/watch?v=' + b.anthem.youtube,
              description: tx(b.anthem.why, lang), genre: name,
            }] : []),
            ...(nights.items.length ? [{
              '@context': 'https://schema.org', '@type': 'ItemList', name: T.comingNights,
              itemListElement: nights.items.map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE_URL + inLang('/e/' + e.slug, lang) })),
            }] : []),
          ]) }} />
        </div>
      </KdProvider>
    </InLang>
  );
}
