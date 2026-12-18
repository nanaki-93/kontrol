import type { LessonVisual } from '../src/modules/learning/lesson-visuals';
import type { Definition } from '../shared/schema';

export interface Article {
  id: string;
  title: string;
  minutes: number;
  objectiveKey: string;
  introduction: string;
  sections: NonNullable<Definition['reading']>['sections'];
  visual: LessonVisual;
  japanese?: { href: string; label: string };
  sources: { url: string; label: string }[];
}
export interface Course {
  id: string;
  title: string;
  introduction: string;
  chapters: { title: string; lessons: string[] }[];
}
export interface Library { format: 1; version: number; courses: Course[]; articles: Article[] }

export function parseLibrary(value: unknown): Library {
  if (typeof value !== 'string') throw new Error('Missing library');
  const data: Library = JSON.parse(value);
  if (data?.format !== 1 || !Number.isInteger(data.version) || !Array.isArray(data.courses) ||
    !data.courses.length || !Array.isArray(data.articles) || !data.articles.length) throw new Error('Unsupported library');
  const ids = new Set(data.articles.map(a => a.id));
  const used = new Set<string>();
  for (const c of data.courses) {
    if (!c.id || !c.title || !c.chapters.length) throw new Error('Empty course');
    for (const chapter of c.chapters) {
      if (!chapter.lessons.length) throw new Error('Empty chapter');
      for (const id of chapter.lessons) {
        if (!ids.has(id)) throw new Error('Unknown lesson');
        used.add(id);
      }
    }
  }
  if (ids.size !== data.articles.length || ids.size !== used.size) throw new Error('Invalid course coverage');
  for (const a of data.articles) {
    if (a.japanese && !/^https:\/\/hiragame-f25ba\.web\.app\/hiragame\/lesson\?lessonId=lesson-[a-z-]+$/.test(a.japanese.href)) {
      throw new Error('Invalid Japanese lesson link');
    }
    if (!a.id || !a.title || !a.sections.length || !a.visual.nodes.length ||
      a.sources.some(s => !/^https?:\/\//.test(s.url))) throw new Error('Invalid article');
  }
  return data;
}
