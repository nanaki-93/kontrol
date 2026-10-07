import type { Session } from './schema';
export function focusHref(session: Session): string | null {
  if (session.linkedLessonID) return '#/learning?lesson=' + encodeURIComponent(session.linkedLessonID);
  if (session.linkedJobID) return '#/jobs?view=tracker&job=' + encodeURIComponent(session.linkedJobID);
  return null;
}
