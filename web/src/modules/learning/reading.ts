import type { Definition, Learning } from '../../../shared/schema';
import { learningPaths, type Workspace } from '../../../shared/workspace';
import { lessonSources } from './lesson-sources';
import { parseExplanation } from './lesson-parser';

/** The reader projects authored teaching content only. Legacy assessment fields stay in storage. */
export function readingContent(content: Pick<Definition, 'title' | 'explanation' | 'workedExample' | 'reading'>) {
  const parsed = parseExplanation(content.explanation);
  const sections: NonNullable<Definition['reading']>['sections'] = content.reading?.sections ?? [
    ...parsed.mechanisms.map(part => ({ heading: part.title, body: part.body })),
    ...parsed.extraParagraphs.map(body => ({ heading: 'Further explanation', body })),
    { heading: 'Example', body: '', code: content.workedExample, diagram: true },
    ...(parsed.boundaryBody ? [{ heading: 'Assumptions and limits', body: parsed.boundaryBody }] : []),
  ];
  return {
    title: content.title,
    introduction: content.reading?.introduction ?? parsed.whyBody,
    explanation: content.explanation,
    // Older imported editions still read as an article. Assessment prompts and
    // answer keys are preserved in storage, never used to construct the chapter.
    sections,
  };
}

/** Reading the revised course never rewrites the edition captured by a past read. */
export function readerEdition(state: Learning, lessonID: string, savedEdition = false) {
  const progress = state.progress.find(p => p.lessonID === lessonID);
  const historical = progress?.status === 'completed' || progress?.status === 'dismissed';
  const attempts = state.attempts.filter(a => a.lessonID === lessonID);
  const attempt = progress?.status === 'completed'
    ? attempts.filter(a => a.completedAt).sort((a, b) => b.completedAt!.localeCompare(a.completedAt!))[0]
    : attempts.find(a => !a.completedAt);
  const savedDefinition = attempt?.pinnedContent?.definition ??
    state.terminalRecords.find(t => t.lessonID === lessonID)?.dismissalTimeDefinition;
  const savedContent = savedDefinition ?? attempt?.completedContentSnapshot ?? undefined;
  const latest = state.definitions.find(d => d.id === lessonID);
  const hasNewEdition = !!(historical && latest?.reading && (!savedDefinition || savedDefinition.contentVersion !== latest.contentVersion));
  const definition = !savedEdition && latest?.reading ? latest : savedDefinition ?? (!historical && !attempt ? latest : undefined);
  return { progress, historical, attempt, definition, content: definition ?? savedContent, hasNewEdition,
    hasSavedContent: !!savedContent };
}

export function readingSequence(state: Learning, workspace: Workspace | undefined, lessonID: string, courseID?: string | null, savedObjective?: string) {
  const current = state.definitions.find(lesson => lesson.id === lessonID);
  const objective = savedObjective ?? current?.objectiveKey;
  const requestedPlan = workspace?.studyPlans.find(plan => plan.id === courseID && plan.lessonIDs.includes(lessonID));
  const requestedTrack = learningPaths.find(path => path.id === courseID && path.objectives.some(key => key === objective));
  const activePlan = workspace?.studyPlans.find(plan => plan.active && plan.lessonIDs.includes(lessonID));
  const activeTrack = learningPaths.find(path => path.id === workspace?.profile.pathID && path.objectives.some(key => key === objective));
  const plan = requestedPlan ?? (!requestedTrack ? activePlan : undefined);
  const track = requestedTrack ?? (!plan ? activeTrack : undefined);
  const lessons = plan ? plan.lessonIDs.flatMap(id => state.definitions.find(lesson => lesson.id === id) ?? [])
    : track ? track.objectives.flatMap(key => state.definitions.find(lesson => lesson.objectiveKey === key) ?? [])
      : state.definitions.filter(lesson => current && lesson.topicID === current.topicID);
  const index = lessons.findIndex(lesson => lesson.id === lessonID);
  const skipped = new Set(state.progress.filter(p => p.status === 'dismissed').map(p => p.lessonID));
  const available = (lesson: Definition) => !skipped.has(lesson.id);
  const chapter = track?.phases.find(phase => phase.objectives.some(key => key === objective))?.title;
  return { chapter, title: plan?.title ?? track?.title, courseID: plan?.id ?? track?.id, lessons, index,
    previous: index > 0 ? lessons.slice(0, index).findLast(available) : undefined,
    next: index >= 0 ? lessons.slice(index + 1).find(available) : undefined };
}

export type PrintLesson = Pick<Definition, 'title' | 'objectiveKey' | 'explanation' | 'workedExample' | 'reading'>
  & Partial<Pick<Definition, 'topicID' | 'provenance'>>;
export type PrintCollection = {
  title: string;
  introduction?: string;
  phases?: readonly { title: string; objectives: readonly string[] }[];
};

/** Copy only authored reading material. A snapshot may lack source metadata. */
export function readingPublication(lessons: readonly PrintLesson[], collection?: PrintCollection) {
  return {
    title: collection?.title,
    introduction: collection?.introduction,
    articles: lessons.map(lesson => ({
      ...readingContent(lesson),
      objectiveKey: lesson.objectiveKey,
      topicID: lesson.topicID,
      chapter: collection?.phases?.find(phase => phase.objectives.includes(lesson.objectiveKey))?.title,
      sources: lessonSources(lesson.provenance?.attribution),
    })),
  };
}
