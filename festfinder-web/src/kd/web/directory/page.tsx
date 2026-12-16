/**
 * The artist directory in Kính đêm (not drawn: built from the web nav, the list's filter row and
 * the profile's cover and avatar): /a, /a/style/<style> and /a/city/<city>, each with an English
 * page at ?lang=en. The server renders the head and structured data the API builds
 * (GET /seo/directory/:key), and the first 24 artists as links; filters, search and more
 * artists come in the browser. A filtered address (/a?q=, ?role=, ?style=, ?city=, ?booking=,
 * ?upcoming=) is /a-search (next.config.ts), rendered on request, so a shared link opens on its list.
 */
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { api, apiOr, ApiUnavailable, jsonLdHtml, type DirectorySeo, type Lang } from '@/lib/api';
import { directoryMetadata, loadDir, type DirKey, type DirProps } from '@/components/seo-meta';
import { KdProvider } from '../../runtime';
import { WebNav } from '../chrome';
import { langOf, pick } from '../../copy';
import { DirectoryBrowser } from './browser';
import { DIR } from './copy';
import {
  apiQuery, fromScope, queryOf, readAddress, sameFilters, scopeKey,
  type DirMeta, type DirPage, type Filters, type Scope,
} from './model';
import { InLang } from '@/kd/ui/in-lang';

type Search = Record<string, string | string[] | undefined>;

export async function loadDirectory(scope: Scope, lang: Lang, search?: Search) {
  const [seo, all, meta] = await Promise.all([
    loadDir(scopeKey(scope), lang),
    api<DirPage>('/artists?' + apiQuery(fromScope(scope)), { lang, revalidate: 300 }),
    apiOr<DirMeta>('/meta/discovery', { cities: [], styles: [] }, { revalidate: 300 }),
  ]);
  // An unknown style or city has no page (the API says so for both).
  if (!seo || !all) return null;
  // Only what the filters show goes to the browser.
  const lists: DirMeta = {
    cities: (meta.cities ?? []).map((c) => ({ slug: c.slug, name: c.name })),
    styles: (meta.styles ?? []).map((x) => ({ key: x.key, label: x.label, genre: x.genre })),
  };
  const roles = all.filters?.roles ?? [];
  // The query of /a may name more filters (model.ts, addressOf): the list starts from them.
  let start: Filters = fromScope(scope);
  let first = all;
  if (search) {
    const at = readAddress(scope.unclaimed ? '/a/radar' : '/a', queryOf(search), { roles, meta: lists });
    const out = sameFilters(at, start) ? null : await api<DirPage>('/artists?' + apiQuery(at), { lang });
    if (out) { start = at; first = out; }
  }
  const page: DirPage = { items: first.items, total: first.total, nextOffset: first.nextOffset, filters: { roles }, kinds: first.kinds };
  return { seo, first: page, meta: lists, start };
}

export function DirectoryPage({ data, scope, lang }: {
  data: { seo: DirectorySeo; first: DirPage; meta: DirMeta; start: Filters };
  scope: Scope;
  lang: Lang;
}) {
  return (
    <InLang lang={lang}>
      {/* /a/radar is not the directory search engines read: no structured data there. */}
      {scope.unclaimed ? null : <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(data.seo.jsonLd) }} />}
      <KdProvider lang={lang}>
        <div className="flex min-h-dvh flex-col" lang={lang}>
          <WebNav lang={lang} current="artists" />
          <DirectoryBrowser lang={lang} scope={scope} h1={scope.unclaimed ? pick(DIR, lang).titleUnclaimed : data.seo.page.h1} first={data.first} start={data.start} meta={data.meta} />
        </div>
      </KdProvider>
    </InLang>
  );
}

/**
 * A build-time read that may find the API down. During `next build` the page then renders on
 * request instead of being built without its data; at request time the error stands (api.ts).
 */
export async function whenApiUp<T>(read: () => Promise<T>): Promise<T> {
  return read().catch(async (e: unknown) => {
    if (e instanceof ApiUnavailable && process.env.NEXT_PHASE === 'phase-production-build') await connection();
    throw e;
  });
}

/** The head of a directory page, read the way its list is (whenApiUp). */
export const directoryMetadataRoute = (keyOf: DirKey, lang: Lang) => (props: DirProps) =>
  whenApiUp(() => directoryMetadata(keyOf, lang)(props));

/**
 * A route's page: which list its address names, in one language. `query` reads the address's
 * filters, and `lang` 'query' takes the language from its `?lang=` (/a-search). The signed-out
 * list reads neither: it is built ahead of time and revalidated in the background (ISR).
 */
export const directoryRoute = (scopeOf: (slug?: string) => Scope, lang: Lang | 'query', opts: { query?: boolean } = {}) =>
  async function Page(props: { params: Promise<{ slug?: string }>; searchParams: Promise<Search> }) {
    const scope = scopeOf((await props.params).slug);
    const search = opts.query ? await props.searchParams : undefined;
    const at = lang === 'query' ? langOf(search?.lang) : lang;
    const data = await whenApiUp(() => loadDirectory(scope, at, search));
    if (!data) notFound();
    return <DirectoryPage data={data} scope={scope} lang={at} />;
  };
