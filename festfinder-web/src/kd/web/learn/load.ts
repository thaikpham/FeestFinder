/** The course's reads on the server (data.ts holds their shapes). Null when the API is from before the course: a page then stands without it. */
import { api, type Lang } from '@/lib/api';
import type { Course, LessonData } from './data';

export const loadCourse = (lang: Lang) => api<Course>('/learn', { lang, revalidate: 60 });
/** A lesson, only when the course has it: a post that is no lesson asks nothing more. */
export async function loadLesson(id: string, lang: Lang): Promise<LessonData | null> {
  const course = await loadCourse(lang);
  return course?.stages.some((s) => s.lessons.some((l) => l.id === id)) ? api<LessonData>('/learn/' + encodeURIComponent(id), { lang, revalidate: 60 }) : null;
}
