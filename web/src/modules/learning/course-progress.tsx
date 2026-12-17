import { ArrowRight } from 'lucide-react';
import type { Definition, Learning } from '../../../shared/schema';
import { learningPaths, nextInSequence, orderedLessons, type Workspace } from '../../../shared/workspace';
import { learningHref } from './navigation';

/** Courses that serve the learner's stated goal: deeper computer science and backend foundations. */
export const GOAL_COURSE_IDS = ['architecture-foundations', 'computer-science-backend', 'backend-deep-dives'] as const;

export interface CourseProgress {
  id: string;
  title: string;
  description: string;
  lessons: Definition[];
  read: number;
  skipped: number;
  totalMinutes: number;
  remainingMinutes: number;
  next: Definition | undefined;
  started: boolean;
}

export function courseProgress(state: Learning, course: { id: string; title: string; description?: string; objectives?: readonly string[]; lessonIDs?: readonly string[] }): CourseProgress {
  const completed = new Set(state.progress.filter(p => p.status === 'completed').map(p => p.lessonID));
  const lessons = orderedLessons(state, course);
  const skipped = new Set(state.progress.filter(p => p.status === 'dismissed').map(p => p.lessonID));
  const unread = lessons.filter(lesson => !completed.has(lesson.id) && !skipped.has(lesson.id));
  const startedIDs = new Set(state.progress.filter(p => p.status === 'started').map(p => p.lessonID));
  return {
    id: course.id, title: course.title, description: course.description ?? '', lessons,
    read: lessons.filter(l => completed.has(l.id)).length,
    skipped: lessons.filter(l => skipped.has(l.id)).length,
    totalMinutes: lessons.reduce((sum, lesson) => sum + lesson.estimatedMinutes, 0),
    remainingMinutes: unread.reduce((sum, lesson) => sum + lesson.estimatedMinutes, 0),
    next: nextInSequence(state, lessons),
    started: lessons.some(lesson => completed.has(lesson.id) || startedIDs.has(lesson.id)),
  };
}

/** "45 min", "1 h", "3 h 20 min". */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) return minutes + ' min';
  const hours = Math.floor(minutes / 60), rest = minutes % 60;
  return hours + ' h' + (rest ? ' ' + rest + ' min' : '');
}

export function difficultyLabel(difficulty: Definition['difficulty']): string {
  return difficulty[0].toUpperCase() + difficulty.slice(1);
}

export function ProgressBar({ value, total, label }: { value: number; total: number; label: string }) {
  const percent = total ? Math.round(value / total * 100) : 0;
  return <span className="reading-progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={value}
    aria-valuetext={`${value} of ${total} lessons read`}>
    <span className="reading-progress-fill" style={{ width: percent + '%' }} />
  </span>;
}

/** The followed course (if any) and the goal courses, each with reading progress and the next lesson. */
export function goalCourses(state: Learning, workspace: Workspace | undefined): CourseProgress[] {
  const followed = workspace?.studyPlans.find(plan => plan.active) ?? learningPaths.find(path => path.id === workspace?.profile.pathID);
  const ids = [...(followed ? [followed.id] : []), ...GOAL_COURSE_IDS.filter(id => id !== followed?.id)];
  return ids.flatMap(id => {
    const plan = workspace?.studyPlans.find(p => p.id === id);
    if (plan) return [courseProgress(state, { id: plan.id, title: plan.title, description: plan.notes, lessonIDs: plan.lessonIDs })];
    const path = learningPaths.find(p => p.id === id);
    return path ? [courseProgress(state, path)] : [];
  });
}

export function GoalCourseList({ courses, followedID }: { courses: CourseProgress[]; followedID?: string | null }) {
  return <ul className="goal-course-list">{courses.map(course => {
    const done = course.read === course.lessons.length && course.read > 0;
    const percent = course.lessons.length ? Math.round(course.read / course.lessons.length * 100) : 0;
    return <li key={course.id} className={'goal-course' + (course.id === followedID ? ' is-followed' : '')}>
      <div className="goal-course-heading">
        <a href={learningHref({ view: 'paths', course: course.id })}><strong>{course.title}</strong></a>
        {course.id === followedID && <span className="badge info">Following</span>}
      </div>
      <div className="goal-course-progress">
        <ProgressBar value={course.read} total={course.lessons.length} label={course.title + ' reading progress'} />
        <span className="row-meta">{percent}% · {course.read} of {course.lessons.length} read{course.skipped > 0 && ` · ${course.skipped} skipped`}{course.remainingMinutes > 0 && ` · ${formatMinutes(course.remainingMinutes)} left`}</span>
      </div>
      {course.next ? <a className="goal-course-next" href={learningHref({ lesson: course.next.id, topic: course.next.topicID, course: course.id })}>
        <span className="goal-course-next-label">{course.started ? 'Next' : 'Start with'}</span>
        <span className="goal-course-next-title">{course.next.title}</span>
        <ArrowRight size={15} aria-hidden="true" />
      </a> : <span className="row-meta goal-course-done">{done ? 'Every lesson in this course is read.' : course.skipped ? 'Remaining lessons are skipped. Restore them in History.' : 'No lessons available in this catalog.'}</span>}
    </li>;
  })}</ul>;
}

/** Both design syllabuses share a shelf entry. Saved links still identify the exact route. */
export function designRoute(requested?: string | null, followed?: string | null, introductory = false) {
  const selected = [requested, followed].find(id => id === 'system-design' || id === 'design-mastery');
  const id = selected ?? (introductory ? 'system-design' : 'design-mastery');
  return learningPaths.find(path => path.id === id)!;
}

/** The tab counts the same authored cards that the unfiltered course list renders. */
export function courseShelf(filter: typeof learningPaths[number]['category'] | 'all' | 'custom' = 'all',
  requested?: string | null, followed?: string | null) {
  const design = designRoute(requested, followed, filter === 'japan-career');
  const paths = learningPaths.filter(path => {
    if (filter === 'custom') return false;
    if (path.id === 'system-design' || path.id === 'design-mastery') return path.id === design.id;
    // This course belongs both with introductory backend material and with subject courses.
    if (filter === 'japan-career' && path.id === 'architecture-foundations') return true;
    return filter === 'all' || path.category === filter;
  }).sort((a, b) => Number(b.id === followed) - Number(a.id === followed));
  return { design, paths };
}
