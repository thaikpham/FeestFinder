/**
 * The routes of the EDM tree's branches (app/(kd)/edm): /edm/<branch>, with a page of its own per
 * language (?lang=, rewritten in next.config.ts), and its head. The tree itself opens /blog.
 */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { apiOr, whenApiUp, type Lang } from '@/lib/api';
import { fill, pick, tx } from '../../copy';
import type { Card } from '../../types';
import type { DirPage } from '../directory/model';
import { BranchPage } from './branch';
import { EDM } from './copy';
import { kinOf, loadTree } from './data';
import { head } from './head';
import { loadCourse, loadLesson } from '../learn/load';

type BranchProps = { params: Promise<{ branch: string }> };

/** The branches the build renders ahead; any other key is rendered on its first visit, or 404s. */
export async function branchParams() {
  const tree = await loadTree('vi').catch(() => null);
  return (tree?.branches ?? []).map((b) => ({ branch: b.key }));
}

export const branchMetadata = (lang: Lang) => async ({ params }: BranchProps): Promise<Metadata> => {
  const key = (await params).branch;
  const b = (await whenApiUp(() => loadTree(lang))).branches.find((x) => x.key === key);
  if (!b) return { title: pick(EDM, lang).title };
  return head('/edm/' + key, fill(pick(EDM, lang).branchTitle, { b: tx(b.label, lang) }), tx(b.desc, lang), lang);
};

export const branchRoute = (lang: Lang) => async function Page({ params }: BranchProps) {
  const key = (await params).branch;
  if (!/^[a-z-]{2,40}$/.test(key)) notFound();
  const tree = await whenApiUp(() => loadTree(lang));
  const b = tree.branches.find((x) => x.key === key);
  if (!b) notFound();
  const [nights, artists, course, lesson] = await Promise.all([
    apiOr<{ items: Card[]; total: number }>(`/events?time=all&upcoming=true&limit=6&branch=${key}`, { items: [], total: 0 }, { lang }),
    apiOr<DirPage | null>(`/artists?branch=${key}&limit=6`, null, { lang, revalidate: 300 }),
    loadCourse(lang).catch(() => null),
    loadLesson(key, lang).catch(() => null),
  ]);
  return <BranchPage b={b} next={kinOf(tree.branches, b)} nights={nights} artists={artists?.items ?? []}
    lesson={lesson} stage={course?.stages.find((s) => s.slug === lesson?.stage.slug) ?? null} lang={lang} />;
};
