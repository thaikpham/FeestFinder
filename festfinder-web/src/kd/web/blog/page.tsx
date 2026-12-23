/**
 * /blog (in every language): a landing page (owner, 2026-12-16) where a new raver learns the genres
 * (owner, 2026-12-23): the EDM tree with the course beside it (web/learn), then the posts about music
 * styles, news, playlists, DJ skills, clubs and cafés. Rendered on the server; the category tabs come in the
 * browser. A post is a page of its own in post-page.tsx, so neither sends the other's parts.
 */
import type { Metadata } from 'next';
import { apiOr, type Lang } from '@/lib/api';
import { pick } from '../../copy';
import { inLang } from '../../link';
import { KdProvider } from '../../runtime';
import { InLang } from '../../ui/in-lang';
import { Accordion } from '../../ui/parts';
import { WebNav } from '../chrome';
import { BlogBrowser } from './browser';
import { cardOf } from './card';
import { BLOG, CATEGORY_LABEL } from './copy';
import { CATEGORIES, readIn, say, type PostList } from './model';
import { loadTree } from '../edm/data';
import { head } from '../edm/head';
import { TreeMap } from '../edm/map';
import { TreeTerms } from '../edm/tree';
import { CourseBlock } from '../learn/course';
import { loadCourse } from '../learn/load';

const enc = encodeURIComponent;
const EMPTY: PostList = { items: [], total: 0, categories: { styles: 0, news: 0, playlist: 0, dj: 0, venues: 0 }, nextOffset: null };

export function blogMetadata(lang: Lang): Metadata {
  const T = pick(BLOG, lang);
  return head('/blog', T.metaTitle, T.metaDesc, lang);
}

/** Every published post, for the index under the cards: a crawler reaches each from here, the cards show 24 at a time. */
async function everyPost(lang: Lang): Promise<PostList['items']> {
  const all: PostList['items'] = [];
  for (let offset: number | null = 0; offset != null && offset < 1000;) {
    const page: PostList = await apiOr<PostList>(`/posts?limit=48&offset=${offset}`, EMPTY, { lang, revalidate: 120 });
    all.push(...page.items);
    offset = page.nextOffset;
  }
  return all;
}

/** Every post's title by category, folded (owner, 2026-12-23: the blog is there to be found). */
function PostIndex({ posts, lang }: { posts: PostList['items']; lang: Lang }) {
  const C = pick(CATEGORY_LABEL, lang);
  if (!posts.length) return null;
  return (
    <Accordion className="mt-8" summary={<h2 className="kd-h">{pick(BLOG, lang).newsPosts}</h2>} aside={posts.length}>
      <div className="flex flex-col gap-8">
        {CATEGORIES.map((k) => ({ k, list: posts.filter((p) => p.category.key === k) })).filter((x) => x.list.length).map(({ k, list }) => (
          <section key={k} aria-label={C[k]} className="flex flex-col gap-2">
            <h3 className="kd-hs">{C[k]}</h3>
            <ul className="kd-post-index">
              {list.map((p) => {
                const l = readIn(p, lang);
                return <li key={p.slug}><a href={inLang(`/blog/${enc(p.slug)}`, lang)} lang={l === lang ? undefined : l}>{say(p.title, l)}</a></li>;
              })}
            </ul>
          </section>
        ))}
      </div>
    </Accordion>
  );
}

export async function BlogPage({ lang }: { lang: Lang }) {
  const T = pick(BLOG, lang);
  // The posts come without the tree when it cannot answer, and the other way round.
  const [got, posts, tree, course] = await Promise.all([
    apiOr<PostList>('/posts?limit=24', EMPTY, { lang, revalidate: 120 }),
    everyPost(lang),
    loadTree(lang).catch(() => null),
    loadCourse(lang).catch(() => null),
  ]);
  // Each card's words in this page's language, nothing more: the browser gets only what it draws.
  const first = { ...got, items: got.items.map((p) => cardOf(p, lang)) };
  return (
    <InLang lang={lang}>
      <KdProvider lang={lang}>
        <div className="flex min-h-dvh flex-col" lang={lang}>
          <WebNav lang={lang} current="blog" />
          <main id="main" className="kd-wrap flex flex-col pt-3 pb-16 tab:pt-8 tab:pb-24">
            {/* Read, not shown (owner, 2026-12-23): the tree leads the page. It says what the page is about, as its title does. */}
            <h1 className="sr-only">{T.metaTitle.replace(' | FeestFinder', '')}</h1>
            {/* On a computer the tree and the course share the first screen, the posts under them; on a phone one after the other. */}
            <div className="grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              {tree ? <TreeMap branches={tree.branches} lang={lang} /> : null}
              {course?.stages.length ? <CourseBlock course={course} branches={tree?.branches ?? []} lang={lang} /> : null}
              <div id="posts" className="min-w-0 scroll-mt-20 lg:col-span-2"><BlogBrowser lang={lang} first={first} /><PostIndex posts={posts} lang={lang} /></div>
            </div>
            {tree ? <TreeTerms tree={tree} lang={lang} /> : null}
          </main>
        </div>
      </KdProvider>
    </InLang>
  );
}
