import type { Course, Library } from './mobile-library';

export interface Progress {
  course: string;
  last: Record<string, string>;
  read: string[];
  skipped: string[];
  sections: Record<string, number>;
}

export function sequence(course: Course) {
  return course.chapters.flatMap(ch => ch.lessons);
}

export function readProgress(raw: string | null, library: Library): Progress {
  const blank: Progress = { course: library.courses[0].id, last: {}, read: [], skipped: [], sections: {} };
  if (!raw) return blank;
  const input: Progress = JSON.parse(raw);
  if (!Array.isArray(input?.read) || !Array.isArray(input.skipped) || !input.last || !input.sections) {
    throw new Error('Unreadable progress');
  }
  const ids = new Set(library.articles.map(a => a.id));
  blank.read = [...new Set(input.read.filter(id => ids.has(id)))];
  blank.skipped = [...new Set(input.skipped.filter(id => ids.has(id) && !blank.read.includes(id)))];
  for (const course of library.courses) {
    if (input.course === course.id) blank.course = course.id;
    const id = input.last[course.id];
    if (sequence(course).includes(id)) blank.last[course.id] = id;
  }
  for (const article of library.articles) {
    const i = input.sections[article.id];
    if (Number.isInteger(i) && i > 0 && i < article.sections.length) blank.sections[article.id] = i;
  }
  return blank;
}

export function resume(course: Course, progress: Progress) {
  const available = sequence(course).filter(id => !progress.read.includes(id) && !progress.skipped.includes(id));
  return available.includes(progress.last[course.id]) ? progress.last[course.id] : available[0];
}

export function setStatus(state: Progress, id: string, status: 'read' | 'unread' | 'skip'): Progress {
  const read = state.read.filter(key => key !== id);
  const skipped = state.skipped.filter(key => key !== id);
  if (status === 'read') read.push(id);
  if (status === 'skip') skipped.push(id);
  const sections = { ...state.sections };
  if (status === 'read') delete sections[id];
  return { ...state, read, skipped, sections };
}

export interface OfflineCopy { uid: string; savedAt: number; payload: string }
export const offlineWindow = 7 * 24 * 60 * 60 * 1000;

export function permittedOffline(copy: OfflineCopy | undefined, uid: string, now: number) {
  return !!uid && !!copy && copy.uid === uid && now >= copy.savedAt && now - copy.savedAt < offlineWindow;
}
