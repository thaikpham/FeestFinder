'use client';
/**
 * /blog's list: the categories as tabs (with their counts), 24 posts at a time. The address keeps
 * the category (?category=); the server renders the first page of all. Under News, the EDM
 * press's latest headlines come first (news.tsx), then the posts.
 */
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { FF } from '@/runtime/ff';
import { pick, type Lang } from '../../copy';
import { cx } from '../../cx';
import { inLang } from '../../link';
import { Button, LinkButton } from '../../ui/actions';
import { Card as Panel } from '../../ui/parts';
import { Tabs } from '../../ui/shell';
import { cardOf, PostCard, type CardPost } from './card';
import { BLOG, CATEGORY_LABEL } from './copy';
import { CATEGORIES, type Category, type PostList } from './model';

// The EDM press's headlines, only under the News tab (few open it; its code loads then).
const NewsFeed = dynamic(() => import('./news').then((m) => m.NewsFeed), { ssr: false, loading: () => <div className="kd-skel h-40" aria-hidden="true" /> });

const query = (c: Category | null, offset = 0) => {
  const q = new URLSearchParams({ limit: '24' });
  if (c) q.set('category', c);
  if (offset) q.set('offset', String(offset));
  return q.toString();
};

export function BlogBrowser({ lang, first }: { lang: Lang; first: PostList<CardPost> }) {
  const T = pick(BLOG, lang);
  const C = pick(CATEGORY_LABEL, lang);
  const [category, setCategory] = useState<Category | null>(null);
  const [list, setList] = useState<PostList<CardPost>>(first);
  const [busy, setBusy] = useState(false);

  // The page's language comes as an argument, so the effect below depends on nothing that changes.
  const load = async (l: Lang, c: Category | null, offset = 0) => {
    setBusy(true);
    const out = (await FF.maybe(FF.get('/posts?' + query(c, offset)), null)) as PostList | null;
    setBusy(false);
    if (!out) return;
    const items = out.items.map((p) => cardOf(p, l));
    setList((cur) => ({ ...out, items: offset ? [...cur.items, ...items] : items }));
  };
  useEffect(() => {
    const c = new URLSearchParams(location.search).get('category') as Category | null;
    if (c && CATEGORIES.includes(c)) {
      setCategory(c);
      void load(lang, c);
      // A link to a category is a link to its posts, under the EDM tree's drawings.
      document.getElementById('posts')?.scrollIntoView();
    }
  }, [lang]);
  const choose = (c: Category | null) => {
    setCategory(c);
    const q = new URLSearchParams();
    if (c) q.set('category', c);
    if (lang !== 'vi') q.set('lang', lang);
    history.replaceState(history.state, '', '/blog' + (q.size ? '?' + q : ''));
    void load(lang, c);
  };
  const total = Object.values(list.categories).reduce((a, b) => a + b, 0);

  return (
    <div className="flex flex-col gap-5">
      <Tabs
        label={T.categories}
        current={category ?? 'all'}
        onSelect={(k) => choose(k === 'all' ? null : (k as Category))}
        items={[{ key: 'all', label: T.all, count: total || null }, ...CATEGORIES.map((k) => ({ key: k, label: C[k], count: list.categories[k] || null }))]}
      />
      {category === 'news' ? <NewsFeed lang={lang} /> : null}
      {category === 'news' && list.items.length ? <h2 className="kd-d3">{T.newsPosts}</h2> : null}
      {list.items.length ? (
        <div className={cx('kd-cards transition-opacity', busy && 'opacity-60')}>
          {list.items.map((p) => <PostCard key={p.id} post={p} />)}
        </div>
      ) : busy ? <div className="kd-skel h-40" aria-hidden="true" /> : (
        <Panel role="status" className="flex flex-wrap items-center justify-between gap-4 p-7">
          <span className="kd-h">{category ? T.empty : T.none}</span>
          {category ? <Button onClick={() => choose(null)}>{T.all}</Button> : <LinkButton href={inLang('/blog/new', lang)}>{T.write}</LinkButton>}
        </Panel>
      )}
      {list.nextOffset != null ? <Button className="self-center" disabled={busy} onClick={() => load(lang, category, list.nextOffset!)}>{T.more}</Button> : null}
    </div>
  );
}
