/**
 * The course as the API tells it (festfinder-backend routes/learn.ts, lib/course.ts): the way through
 * its stages, one lesson, and the question book the browser asks for only when a test, a review or the
 * ear game opens.
 */
import { tx, type Lang, type Pair } from '../../copy';
import type { Asked } from './rules';

export type Part = 'kick' | 'snare' | 'hats' | 'bass' | 'synth';
/** One bar of a branch (lib/beats.ts): sixteen steps a part, `.` a rest. */
export interface Lane { part: Part; voice: string; steps: string }
export interface Beat { bpm: number; swing?: number; root: number; lanes: Lane[] }
export type Beats = Record<string, Beat>;

export interface LessonLink { id: string; kind: 'branch' | 'post'; title: Pair; short: string | null; bpm: number | null }
export interface StageOf { slug: string; n: number; title: Pair }
export interface CourseStage extends StageOf {
  goals: Pair[]; lessons: LessonLink[]; terms: { name: string; desc: Pair }[]; reading: { slug: string; title: Pair; category: string }[];
}
export interface Course { stages: CourseStage[] }

/** Three beats, `answer` the one asked for. */
export interface EarAsked { id: string; beats: string[]; answer: number; why: Pair }
export interface LessonData {
  id: string; kind: 'branch' | 'post'; title: Pair; stage: StageOf; n: number; of: number; next: LessonLink | null;
  lesson: {
    tell: Pair; story: Pair; floor: Pair; artists: string[]; sources: { title: string; url: string }[];
    rivals: { key: string; short: string; diff: Pair }[];
  } | null;
  beats: Beats; questions: Asked[]; ear: EarAsked | null;
}
/** GET /learn/quiz: every question there is, by lesson. */
export interface QuizBook {
  lessons: { id: string; kind: 'branch' | 'post'; stage: string; title: Pair; short: string | null; questions: Asked[]; ear: EarAsked | null }[];
  beats: Beats;
}

/** Where a lesson is read: a branch's page, or a post. */
export const lessonPath = (l: { id: string; kind: 'branch' | 'post' }) => (l.kind === 'branch' ? '/edm/' : '/blog/') + encodeURIComponent(l.id);
export const stagePath = (slug: string) => '/blog/hoc/' + slug;
/** A lesson as a link names it: a branch's short name, else the post's title. */
export const nameOf = (l: LessonLink, lang: Lang) => l.short ?? tx(l.title, lang);
