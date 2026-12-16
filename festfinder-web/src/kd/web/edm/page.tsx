/**
 * The routes of the EDM tree (app/(kd)/edm): /edm and /edm/<branch>, each with a page of its own
 * per language (?lang=en|th|ja|id, rewritten in next.config.ts), and their heads.
 */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { api, apiOr, type Lang } from '@/lib/api';
import { everyLang } from '@/components/seo-meta';
import { fill, pick, tx } from '../../copy';
import type { Card } from '../../types';
import type { DirPage } from '../directory/model';
import { BranchPage } from './branch';
import { EDM } from './copy';
import { loadTree } from './data';
import { TreePage } from './tree';

type BranchProps = { params: Promise<{ branch: string }> };

const at = (path: string, lang: Lang) => (lang === 'vi' ? path : path + '?lang=' + lang);
const OG_LOCALE: Record<Lang, string> = { vi: 'vi_VN', en: 'en_US', th: 'th_TH', ja: 'ja_JP', id: 'id_ID' };

function head(path: string, title: string, description: string, lang: Lang): Metadata {
  const url = at(path, lang);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: everyLang(path) },
    openGraph: { type: 'website', url, siteName: 'FeestFinder', title, description, locale: OG_LOCALE[lang], images: [{ url: '/ui/assets/og.png', alt: 'FeestFinder' }] },
  };
}

export function treeMetadata(lang: Lang): Metadata {
  const T = pick(EDM, lang);
  return head('/edm', T.metaTitle, T.metaDesc, lang);
}

export async function TreeRoute({ lang }: { lang: Lang }) {
  const tree = await loadTree(lang);
  if (!tree) throw new Error('The EDM tree did not answer');
  return <TreePage tree={tree} lang={lang} />;
}

/** The branches the build renders ahead; any other key is rendered on its first visit, or 404s. */
export async function branchParams() {
  const tree = await api<{ branches: { key: string }[] }>('/styles', { revalidate: 60 }).catch(() => null);
  return (tree?.branches ?? []).map((b) => ({ branch: b.key }));
}

export const branchMetadata = (lang: Lang) => async ({ params }: BranchProps): Promise<Metadata> => {
  const key = (await params).branch;
  const b = (await loadTree(lang))?.branches.find((x) => x.key === key);
  if (!b) return { title: pick(EDM, lang).title };
  return head('/edm/' + key, fill(pick(EDM, lang).branchTitle, { b: tx(b.label, lang) }), tx(b.desc, lang), lang);
};

export const branchRoute = (lang: Lang) => async function Page({ params }: BranchProps) {
  const key = (await params).branch;
  if (!/^[a-z-]{2,40}$/.test(key)) notFound();
  const tree = await loadTree(lang);
  const b = tree?.branches.find((x) => x.key === key);
  if (!b) notFound();
  const [nights, artists] = await Promise.all([
    apiOr<{ items: Card[]; total: number }>(`/events?time=all&upcoming=true&limit=6&branch=${key}`, { items: [], total: 0 }, { lang }),
    apiOr<DirPage | null>(`/artists?branch=${key}&limit=6`, null, { lang, revalidate: 300 }),
  ]);
  return <BranchPage b={b} nights={nights} artists={artists?.items ?? []} lang={lang} />;
};
