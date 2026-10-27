import type { Definition } from '../../../shared/schema';

export const learningViews = ['choices', 'paths', 'reviews', 'history', 'concepts'] as const;
export type LearningView = typeof learningViews[number];
export interface LearningRoute {
  view: LearningView;
  topic: string | null;
  lesson: string | null;
  review: string | null;
  explore: string | null;
}

export function lessonFormatLabel(format: Definition['format']): string {
  return format === 'question' ? 'case study' : format;
}

export function formatStudyScenario(exercise: string): string {
  return exercise.replace(/\*\*What to write in your response:\*\*/gi, '**Key points to analyze in the walkthrough:**');
}

export function learningRoute(hash: string): LearningRoute {
  const params = new URLSearchParams(hash.split('?')[1]);
  const view = params.get('view');
  return {
    view: params.get('review') ? 'reviews' : learningViews.includes(view as LearningView) ? view as LearningView : 'choices',
    topic: params.get('topic'), lesson: params.get('lesson'), review: params.get('review'), explore: params.get('explore'),
  };
}

export function learningHref(route: Partial<LearningRoute>): string {
  const params = new URLSearchParams();
  if (route.view && route.view !== 'choices') params.set('view', route.view);
  for (const key of ['topic', 'lesson', 'review', 'explore'] as const) if (route[key]) params.set(key, route[key]);
  return '#/learning' + (params.size ? '?' + params.toString() : '');
}
