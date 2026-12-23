/** The routes of the course's stages (app/(kd)/blog/hoc), a page of its own per language (?lang=, rewritten in next.config.ts), and their head. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { whenApiUp, type Lang } from '@/lib/api';
import { fill, pick, tx } from '../../copy';
import { loadTree } from '../edm/data';
import { head } from '../edm/head';
import { LEARN } from './copy';
import { stagePath } from './data';
import { loadCourse } from './load';
import { StagePage } from './stage';

type Props = { params: Promise<{ stage: string }> };
const find = async (slug: string, lang: Lang) => {
  const course = await whenApiUp(() => loadCourse(lang));
  const stage = course?.stages.find((s) => s.slug === slug);
  return course && stage ? { course, stage } : null;
};

export async function stageParams() {
  const course = await loadCourse('vi').catch(() => null);
  return (course?.stages ?? []).map((s) => ({ stage: s.slug }));
}

export const stageMetadata = (lang: Lang) => async ({ params }: Props): Promise<Metadata> => {
  const got = await find((await params).stage, lang);
  const T = pick(LEARN, lang);
  if (!got) return { title: T.title };
  const { stage } = got;
  return head(stagePath(stage.slug), fill(T.stageTitle, { s: tx(stage.title, lang), n: stage.n }), stage.goals.map((g) => tx(g, lang)).join('. ') + '.', lang);
};

export const stageRoute = (lang: Lang) => async function Page({ params }: Props) {
  const got = await find((await params).stage, lang);
  if (!got) notFound();
  const tree = await loadTree(lang).catch(() => null);
  return <StagePage {...got} branches={tree?.branches ?? []} lang={lang} />;
};
