import type { Learning } from './schema';
import { dueReviews, lessonDefinition, nextLesson, type DailySession, type Workspace } from './workspace';

export function dailySteps(learning: Learning, workspace: Workspace, budget: DailySession['budget'], hasNews: boolean, now: number): DailySession['steps'] {
  const steps: DailySession['steps'] = [];
  let remaining = budget;
  const review = dueReviews(learning, workspace, now)[0];
  if (review) {
    steps.push({ kind: 'review', id: review.lessonID, title: lessonDefinition(learning, review.lessonID)!.title.slice(0, 200), minutes: 3, state: 'ready' });
    remaining -= 3;
  }
  const lesson = nextLesson(learning, workspace);
  // A short session can begin a longer lesson. The UI calls this a practice
  // window, and checking it off never marks the lesson itself complete.
  const readingMinutes = hasNews ? 3 : 0;
  if (lesson && remaining - readingMinutes >= 5) {
    const minutes = Math.min(lesson.estimatedMinutes, remaining - readingMinutes);
    steps.push({ kind: 'lesson', id: lesson.id, title: lesson.title.slice(0, 200), minutes, state: 'ready' });
    remaining -= minutes;
  }
  if (hasNews && remaining >= 3) steps.push({ kind: 'news', id: 'briefing', title: 'Read your short briefing', minutes: Math.min(5, remaining), state: 'ready' });
  return steps;
}
export function dailyStepHref(step: DailySession['steps'][number]): string {
  return step.kind === 'news' ? '#/news' : step.kind === 'review' ? '#/learning?view=reviews&review=' + encodeURIComponent(step.id) : '#/learning?lesson=' + encodeURIComponent(step.id);
}
export function dailyStepDone(step: DailySession['steps'][number], startedAt: string, learning: Learning, workspace: Workspace): boolean {
  if (step.state !== 'ready') return step.state === 'done';
  if (step.kind === 'lesson') return learning.progress.some(p => p.lessonID === step.id && !!p.completedAt && p.completedAt >= startedAt);
  if (step.kind === 'review') return workspace.reviews.some(r => r.lessonID === step.id && r.history.some(h => h.at >= startedAt));
  return false;
}
