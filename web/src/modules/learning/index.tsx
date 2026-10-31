import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { Learning, Attempt, Definition } from '../../../shared/schema';
import { useCommand, navigate } from '../../lib/api';
import { useLearning } from './api';
import { PageHeader, Empty, ErrorMessage, Loading, Badge, formatDate } from '../../components/ui';
import { learningPaths, nextLesson, lessonDefinition } from '../../../shared/workspace';
import { useWorkspace } from '../workspace/api';
import { SaveLesson, LearningPaths, ExploreLessons, LessonProse } from './journey';
import { learningHref, learningRoute, learningViews, type LearningView } from './navigation';
import { StructuredWorkedExampleView } from './structured-lesson';
import { LessonArchitectureDiagram } from './diagrams';
import { lessonSources } from './lesson-sources';
import { readingContent, readingSequence, readerEdition } from './reading';
import { GoalCourseList, difficultyLabel, formatMinutes, goalCourses } from './course-progress';

function LessonCard({ lesson, onOpen, status, topicName }: { lesson: Definition; onOpen: () => void; status?: string; topicName?: string }) {
  return <button className="lesson-card lesson-reading-card" onClick={onOpen}>
    <span className="row-meta">{topicName ? topicName + ' · ' : ''}{lesson.estimatedMinutes} min{status === 'completed' ? ' · Read' : status === 'started' ? ' · In progress' : ''}</span>
    <h3>{lesson.title}</h3>
    <p>{lesson.objective}</p>
    <span className="text-link">{status === 'completed' ? 'Read again' : status === 'started' ? 'Continue reading' : 'Read lesson'} <ArrowRight size={14} /></span>
  </button>;
}

export function LearningWidget() {
  const query = useLearning(), workspace = useWorkspace();
  if (query.isPending) return <Loading />;
  if (!query.data) return <ErrorMessage error={query.error} />;
  const state = query.data, lesson = nextLesson(state, workspace.data);
  const course = workspace.data?.studyPlans?.find(p => p.active) ?? learningPaths.find(p => p.id === workspace.data?.profile.pathID);
  return <>
    {course && <p className="muted">{course.title}</p>}
    {lesson ? <LessonCard lesson={lesson} topicName={state.topics.find(t => t.id === lesson.topicID)?.name}
      status={state.progress.find(p => p.lessonID === lesson.id)?.status}
      onOpen={() => navigate(learningHref({ lesson: lesson.id, topic: lesson.topicID, course: course?.id }))} />
      : <Empty title="Choose your next lesson.">Browse a topic or follow a course.</Empty>}
    <div className="reading-actions"><a className="text-link" href="#/learning">All lessons →</a><a className="text-link" href="#/learning?view=paths">Courses →</a></div>
    <ErrorMessage error={query.error ?? workspace.error} />
  </>;
}

function LessonWorkspace({ lessonID, courseID, state, close, onSelectLesson }: {
  lessonID: string; courseID: string | null; state: Learning; close: () => void;
  onSelectLesson: (id: string, topicID?: string, course?: string) => void;
}) {
  const command = useCommand<Attempt>(['learning']), action = useCommand(['learning']);
  const workspace = useWorkspace();
  const [working, setWorking] = useState(false), performing = useRef(false);
  const [savedEdition, setSavedEdition] = useState(false);
  const { progress, historical, attempt, definition, content, hasNewEdition, hasSavedContent } = readerEdition(state, lessonID, savedEdition);

  useEffect(() => {
    if (!historical) command.mutate({ path: '/learning/' + encodeURIComponent(lessonID) + '/open' });
  }, [lessonID]);

  const { title: sequenceTitle, courseID: sequenceID, lessons: sequence, index, previous, next } =
    readingSequence(state, workspace.data, lessonID, courseID, definition?.objectiveKey ?? content?.objectiveKey);
  const select = (lesson: Definition) => { if (!performing.current) onSelectLesson(lesson.id, lesson.topicID, sequenceID); };

  async function perform(name: 'complete' | 'dismiss' | 'restore', advance = false) {
    if (performing.current) return;
    performing.current = true; setWorking(true);
    try {
      await action.mutateAsync({ path: '/learning/' + encodeURIComponent(lessonID) + '/' + name,
        body: {} });
      if (advance && next) onSelectLesson(next.id, next.topicID, sequenceID);
      else if (name !== 'restore') close();
    } catch { /* Keep the lesson visible and show the action error. */ }
    finally { performing.current = false; setWorking(false); }
  }

  if (!content) return <div className="lesson-reader">
    <button className="text-link" onClick={close}><ArrowLeft size={15} /> Back to lessons</button>
    <ErrorMessage error={command.error ?? action.error} />
    <Empty title={historical || attempt ? 'This record has no saved lesson content.' : command.error ? 'This lesson could not be opened.' : 'Opening your lesson…'}>
      {historical || attempt ? 'Your saved history is retained. The current lesson is not substituted for its missing historical text.' : command.error ? 'Return to Learning and choose a lesson.' : undefined}
    </Empty>
    {attempt?.answerDraft && <details className="lesson-reader-details"><summary>Previously saved notes</summary><pre className="saved-answer">{attempt.answerDraft}</pre></details>}
    {progress?.status === 'dismissed' && <button className="button secondary" disabled={working} onClick={() => void perform('restore')}>Restore lesson</button>}
  </div>;

  const reading = readingContent(content);
  const sources = lessonSources(definition?.provenance?.attribution);
  const topic = state.topics.find(t => t.id === definition?.topicID)?.name;
  return <article className="lesson-reader">
    <div className="lesson-reader-top">
      <button className="text-link" disabled={working} onClick={close}><ArrowLeft size={15} /> Back to Learning</button>
      {index >= 0 && <span className="row-meta">{index + 1} of {sequence.length}</span>}
    </div>
    <header className="lesson-reader-header">
      {sequenceTitle && <p className="row-meta">{sequenceTitle}</p>}
      <h1>{reading.title}</h1>
      <p className="row-meta">{topic}{definition && ` · ${difficultyLabel(definition.difficulty)} · ${definition.estimatedMinutes} min read`}{progress?.status === 'completed' ? ' · Read' : ''}</p>
      {hasNewEdition && <p className="row-meta">{savedEdition ? 'Saved edition from your reading history.' : 'Current course edition. Your earlier reading record is retained.'}</p>}
    </header>
    {reading.introduction && <LessonProse text={reading.introduction} className="lesson-reader-introduction" />}
    {reading.sections.length > 3 && <details className="lesson-reader-details lesson-reader-contents"><summary>In this lesson</summary>
      <ol>{reading.sections.map((section, sectionIndex) => <li key={sectionIndex}><button type="button" className="text-link"
        onClick={() => document.getElementById('lesson-section-' + sectionIndex)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{section.heading}</button></li>)}</ol>
    </details>}
    {reading.sections.map((section, sectionIndex) => <section className="lesson-reader-section" id={'lesson-section-' + sectionIndex} key={sectionIndex}>
      <h2>{section.heading}</h2>
      {section.body && <LessonProse text={section.body} />}
      {section.code && <StructuredWorkedExampleView workedExample={section.code} topicID={definition?.topicID} />}
      {section.diagram && <div className="lesson-reader-visual" aria-label="Lesson diagram">
        <LessonArchitectureDiagram objectiveKey={definition?.objectiveKey ?? content.objectiveKey} title={reading.title}
          topicID={definition?.topicID} explanation={reading.explanation} />
      </div>}
    </section>)}
    {sources.length > 0 && <details className="lesson-reader-details"><summary>Sources</summary><ul>{sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>)}</ul></details>}
    <ErrorMessage error={command.error ?? action.error} />
    <footer className="lesson-reader-footer">
      <div className="lesson-reader-navigation">
        {previous ? <button className="button secondary" disabled={working} onClick={() => select(previous)}><ArrowLeft size={15} /> Previous</button> : <span />}
        {!historical ? <button className="button primary" disabled={working} onClick={() => void perform('complete', !!next)}>
          {working ? 'Saving…' : next ? 'Mark as read & continue' : 'Mark as read'}{next && <ArrowRight size={15} />}
        </button> : progress?.status === 'dismissed' ? <button className="button secondary" disabled={working} onClick={() => void perform('restore')}>Restore lesson</button>
          : next && <button className="button primary" disabled={working} onClick={() => select(next)}>Next lesson <ArrowRight size={15} /></button>}
      </div>
      {progress?.completedAt && <p className="row-meta">Read on {formatDate(progress.completedAt)}</p>}
      <details className="lesson-reader-details lesson-reader-options"><summary>Lesson options</summary>
        <SaveLesson lessonID={lessonID} />
        {hasNewEdition && hasSavedContent && <button className="text-link" onClick={() => setSavedEdition(value => !value)}>
          {savedEdition ? 'Read current course edition' : 'Read saved edition'}
        </button>}
        {!historical && <button className="text-link" disabled={working} onClick={() => void perform('dismiss')}>Skip this lesson for now</button>}
        {attempt?.answerDraft?.trim() && <details><summary>Previously saved notes</summary><pre className="saved-answer">{attempt.answerDraft}</pre></details>}
      </details>
    </footer>
  </article>;
}

export function LearningPage() {
  const query = useLearning(), workspace = useWorkspace();
  const route = learningRoute(window.location.hash);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'unread' | 'read'>('all');
  if (query.isPending) return <Loading />;
  if (!query.data) return <ErrorMessage error={query.error} />;
  const state = query.data, suggested = nextLesson(state, workspace.data);
  const suggestedStarted = !!suggested && state.progress.some(p => p.lessonID === suggested.id && p.status === 'started');
  const allTopics = route.topic === 'all';
  const topic = allTopics ? undefined : state.topics.find(t => t.id === route.topic) ?? state.topics.find(t => t.id === suggested?.topicID) ?? state.topics[0];
  const open = (lesson: string, topicID?: string, course?: string) => navigate(learningHref({ ...route, lesson, topic: topicID ?? topic?.id, course: course ?? route.course }));
  if (route.lesson) return <LessonWorkspace key={route.lesson + ':' + route.course} lessonID={route.lesson} courseID={route.course} state={state}
    close={() => navigate(learningHref({ ...route, lesson: null }))} onSelectLesson={open} />;
  const changeView = (view: LearningView) => navigate(learningHref({ view, topic: allTopics ? 'all' : topic?.id }));
  const activeCourse = workspace.data?.studyPlans?.find(p => p.active) ?? learningPaths.find(p => p.id === workspace.data?.profile.pathID);
  const searchLower = search.trim().toLowerCase();
  const lessons = state.definitions.filter(lesson => {
    if (searchLower ? !(lesson.title + ' ' + lesson.objective + ' ' + lesson.subtopicID + ' ' + lesson.objectiveKey).toLowerCase().includes(searchLower) : !allTopics && lesson.topicID !== topic?.id) return false;
    const read = state.progress.some(p => p.lessonID === lesson.id && p.status === 'completed');
    return status === 'all' || (status === 'read' ? read : !read);
  });
  const history = state.progress.filter(p => ['completed', 'dismissed'].includes(p.status))
    .sort((a, b) => (b.completedAt ?? b.dismissedAt ?? '').localeCompare(a.completedAt ?? a.dismissedAt ?? ''));
  const labels = { choices: 'Lessons', paths: 'Courses', history: 'History' };
  return <div className="learning-page learning-reading-page">
    <PageHeader title="Learning" description={`${state.definitions.length} lessons across ${state.topics.length} topics, ${state.progress.filter(p => p.status === 'completed').length} read. Follow a course, or browse by topic.`} />
    <ErrorMessage error={query.error ?? workspace.error} />
    <nav className="tabs page-tabs" aria-label="Learning views">{learningViews.map(view => <button key={view} className={route.view === view ? 'active' : ''}
      aria-pressed={route.view === view} onClick={() => changeView(view)}>{labels[view]}</button>)}</nav>
    {route.explore && <ExploreLessons state={state} query={route.explore} />}
    {route.view === 'paths' && <LearningPaths state={state} courseID={route.course} />}
    {route.view === 'choices' && <>
      {suggested && (suggestedStarted || activeCourse) && <section className="learning-continue panel" aria-label="Next lesson">
        <div><p className="row-meta">{suggestedStarted ? 'Continue reading' : 'Up next'}{activeCourse ? ' · ' + activeCourse.title : ''}</p><h2>{suggested.title}</h2>
          <p className="row-meta">{state.topics.find(t => t.id === suggested.topicID)?.name} · {difficultyLabel(suggested.difficulty)} · {suggested.estimatedMinutes} min read</p></div>
        <button className="button primary" onClick={() => open(suggested.id, suggested.topicID, activeCourse?.id)}>{suggestedStarted ? 'Continue reading' : 'Start reading'} <ArrowRight size={15} /></button>
      </section>}
      <section className="learning-goal panel" aria-labelledby="learning-goal-title">
        <div className="section-title"><h2 id="learning-goal-title">Courses for your goal</h2>
          <a className="text-link" href={learningHref({ view: 'paths' })}>All courses <ArrowRight size={14} /></a></div>
        <GoalCourseList courses={goalCourses(state, workspace.data)} followedID={activeCourse?.id} />
      </section>
      <section className="learning-catalog" aria-label="Lesson catalog">
        <div className="learning-catalog-controls">
          <label>Topic<select value={allTopics ? 'all' : topic?.id ?? ''} onChange={event => navigate(learningHref({ view: 'choices', topic: event.target.value }))}>
            <option value="all">All topics ({state.definitions.length})</option>
            {state.topics.map(t => <option key={t.id} value={t.id}>{t.name} ({state.definitions.filter(d => d.topicID === t.id).length})</option>)}</select></label>
          <label>Search<input type="search" placeholder="Find a lesson" value={search} onChange={event => setSearch(event.target.value)} /></label>
          <label>Status<select value={status} onChange={event => setStatus(event.target.value as typeof status)}><option value="all">All lessons</option><option value="unread">Unread</option><option value="read">Read</option></select></label>
        </div>
        <p className="row-meta">{searchLower ? 'Search results' : allTopics ? 'All topics' : topic?.name} · {lessons.length} lessons · {formatMinutes(lessons.reduce((sum, lesson) => sum + lesson.estimatedMinutes, 0))} of reading</p>
        {lessons.length ? <ol className="reading-lesson-list">{lessons.map(lesson => {
          const progress = state.progress.find(p => p.lessonID === lesson.id);
          const subtopic = state.subtopics.find(s => s.id === lesson.subtopicID)?.name;
          return <li key={lesson.id} className={progress?.status === 'completed' ? 'is-read' : undefined}><button className="list-link" onClick={() => open(lesson.id, lesson.topicID)}>
            <strong>{lesson.title}</strong>
            <span className="reading-lesson-objective">{lesson.objective}</span>
            <span className="row-meta">{searchLower || allTopics ? state.topics.find(t => t.id === lesson.topicID)?.name + ' · ' : ''}{subtopic ? subtopic + ' · ' : ''}{difficultyLabel(lesson.difficulty)} · {lesson.estimatedMinutes} min{progress?.status === 'completed' ? ' · Read' : progress?.status === 'started' ? ' · In progress' : ''}</span>
          </button>{progress?.status === 'completed' ? <CheckCircle2 size={16} aria-hidden="true" className="reading-lesson-done" /> : <ArrowRight size={15} aria-hidden="true" />}</li>;
        })}</ol> : <Empty title="No lessons match.">Try another topic, search, or status.</Empty>}
      </section>
    </>}
    {route.view === 'history' && <section className="learning-catalog">
      <h2>Reading history</h2>
      {history.length ? <ul className="reading-lesson-list">{history.map(progress => {
        const saved = lessonDefinition(state, progress.lessonID);
        const title = saved?.title ?? state.attempts.find(a => a.lessonID === progress.lessonID)?.completedContentSnapshot?.title ??
          state.terminalRecords.find(t => t.lessonID === progress.lessonID)?.title ?? progress.lessonID;
        return <li key={progress.lessonID}><button className="list-link" onClick={() => open(progress.lessonID, saved?.topicID)}><strong>{title}</strong>
          <span className="row-meta">{formatDate(progress.completedAt ?? progress.dismissedAt!)} · {progress.status === 'completed' ? 'Read' : 'Skipped'}</span></button><Badge>{progress.status === 'completed' ? 'Read' : 'Skipped'}</Badge></li>;
      })}</ul> : <Empty title="Your reading history will appear here.">Open a lesson to get started.</Empty>}
    </section>}
  </div>;
}
