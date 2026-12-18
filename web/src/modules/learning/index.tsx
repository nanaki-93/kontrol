import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Circle, CircleDot, Compass, History, Library, Search, SkipForward } from 'lucide-react';
import type { Learning, Attempt, Definition } from '../../../shared/schema';
import { useCommand, navigate } from '../../lib/api';
import { useLearning } from './api';
import { PageHeader, Empty, ErrorMessage, Loading, formatDate } from '../../components/ui';
import { learningPaths, nextLesson, lessonDefinition } from '../../../shared/workspace';
import { useWorkspace } from '../workspace/api';
import { SaveLesson, LearningPaths, ExploreLessons } from './journey';
import { learningHref, learningRoute, learningViews, type LearningView } from './navigation';
import { PrintReading, printingReading } from './print';
import { LessonProse, StructuredWorkedExampleView } from './structured-lesson';
import { LessonArchitectureDiagram } from './diagrams';
import { hiragameHome, japaneseReading } from './hiragame';
import { lessonSources } from './lesson-sources';
import { readingContent, readingSequence, readerEdition } from './reading';
import { GoalCourseList, courseShelf, difficultyLabel, formatMinutes, goalCourses } from './course-progress';
import { ContextFocus } from '../focus/context';

type Status = 'completed' | 'started' | undefined;

const sectionStorageKey = (lessonID: string) => 'kontrol:lesson-section:' + lessonID;

function readSavedSection(lessonID: string, sectionCount: number): number | null {
  try {
    const raw = window.localStorage.getItem(sectionStorageKey(lessonID));
    if (!raw) return null;
    const idx = Number.parseInt(raw, 10);
    return Number.isInteger(idx) && idx > 0 && idx < sectionCount ? idx : null;
  } catch {
    return null;
  }
}

function clearSavedSection(lessonID: string) {
  try { window.localStorage.removeItem(sectionStorageKey(lessonID)); } catch { /* Ignore storage errors */ }
}

/** Read / in progress / unread, shown the same way in every Learning list. */
export function LessonStatusIcon({ status }: { status: Status | string }) {
  if (status === 'dismissed') return <SkipForward size={18} className="lesson-status is-skipped" aria-label="Skipped" />;
  if (status === 'completed') return <CheckCircle2 size={18} className="lesson-status is-read" aria-label="Read" />;
  if (status === 'started') return <CircleDot size={18} className="lesson-status is-started" aria-label="In progress" />;
  return <Circle size={18} className="lesson-status is-unread" aria-label="Unread" />;
}

/** A titled block on the Learning page. Every section uses the same heading pattern so they read as distinct. */
function LearnSection({ id, icon: Icon, title, description, action, children, className = '' }: {
  id: string; icon: React.ElementType; title: string; description?: ReactNode; action?: ReactNode; children: ReactNode; className?: string;
}) {
  return <section className={'learn-section ' + className} aria-labelledby={id}>
    <header className="learn-section-head">
      <span className="learn-section-icon" aria-hidden="true"><Icon size={16} /></span>
      <div className="learn-section-title">
        <h2 id={id}>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="learn-section-action">{action}</div>}
    </header>
    {children}
  </section>;
}

function LessonCard({ lesson, onOpen, status, topicName }: { lesson: Definition; onOpen: () => void; status?: string; topicName?: string }) {
  return <button className="lesson-card" onClick={onOpen}>
    <span className="lesson-card-meta"><LessonStatusIcon status={status} />{topicName}<span aria-hidden="true">·</span>{lesson.estimatedMinutes} min</span>
    <strong className="lesson-card-title">{lesson.title}</strong>
    <span className="lesson-card-objective">{lesson.objective}</span>
    <span className="text-link">{status === 'completed' ? 'Read again' : status === 'started' ? 'Continue reading' : 'Start reading'} <ArrowRight size={14} /></span>
  </button>;
}

export function LearningWidget() {
  const query = useLearning(), workspace = useWorkspace();
  if (query.isPending) return <Loading />;
  if (!query.data) return <ErrorMessage error={query.error} />;
  const state = query.data, lesson = nextLesson(state, workspace.data);
  const course = workspace.data?.studyPlans?.find(p => p.active) ?? learningPaths.find(p => p.id === workspace.data?.profile.pathID);
  return <>
    {course && <p className="row-meta widget-context">Following · {course.title}</p>}
    {lesson ? <LessonCard lesson={lesson} topicName={state.topics.find(t => t.id === lesson.topicID)?.name}
      status={state.progress.find(p => p.lessonID === lesson.id)?.status}
      onOpen={() => navigate(learningHref({ lesson: lesson.id, topic: lesson.topicID, course: course?.id }))} />
      : <Empty title="Choose your next lesson.">Browse a topic or follow a course.</Empty>}
    <div className="reading-actions"><a className="text-link" href="#/learning">All lessons</a><a className="text-link" href="#/learning?view=paths">Courses</a></div>
    <ErrorMessage error={query.error ?? workspace.error} />
  </>;
}

function LessonWorkspace({ lessonID, courseID, routeView, state, close, backLabel, onSelectLesson }: {
  lessonID: string; courseID: string | null; routeView: LearningView; state: Learning; close: () => void; backLabel: string;
  onSelectLesson: (id: string, topicID?: string, course?: string) => void;
}) {
  const command = useCommand<Attempt>(['learning']), action = useCommand(['learning']);
  const workspace = useWorkspace();
  const [working, setWorking] = useState(false), performing = useRef(false);
  const [savedEdition, setSavedEdition] = useState(false);
  const markedStarted = useRef(false);
  const [activeSection, setActiveSection] = useState(0);
  const [savedSection, setSavedSection] = useState<number | null>(null);
  const { progress, historical, attempt, definition, content, hasNewEdition, hasSavedContent } = readerEdition(state, lessonID, savedEdition);

  const sectionCount = content ? readingContent(content).sections.length : 0;

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setActiveSection(0);
    setSavedSection(!historical && sectionCount > 0 ? readSavedSection(lessonID, sectionCount) : null);
  }, [lessonID]);

  // Delay marking an unread lesson as "started" until the reader scrolls or lingers 10 s,
  // so quick peeks never hijack "Continue reading" across Today and Learning.
  useEffect(() => {
    if (historical) return;
    if (progress?.status === 'started') {
      markedStarted.current = true;
      command.mutate({ path: '/learning/' + encodeURIComponent(lessonID) + '/open' });
      return;
    }
    markedStarted.current = false;
    const markStarted = () => {
      if (markedStarted.current || printingReading()) return;
      markedStarted.current = true;
      command.mutate({ path: '/learning/' + encodeURIComponent(lessonID) + '/open' });
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
    const onScroll = () => { if (window.scrollY > 260) markStarted(); };
    const timer = window.setTimeout(markStarted, 10_000);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [lessonID, historical]);

  useEffect(() => {
    if (!content) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (printingReading()) return;
      const threshold = Math.max(150, window.innerHeight * 0.3);
      let current = 0;
      for (let i = 0; i < sectionCount; i++) {
        const el = document.getElementById('lesson-section-' + i);
        if (el && el.getBoundingClientRect().top <= threshold) current = i;
      }
      setActiveSection(current);
      if (!historical && current > 0) {
        try { window.localStorage.setItem(sectionStorageKey(lessonID), String(current)); } catch { /* Ignore storage errors */ }
      }
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [lessonID, sectionCount, historical, !!content]);

  const { title: sequenceTitle, chapter, courseID: sequenceID, lessons: sequence, index, previous, next } =
    readingSequence(state, workspace.data, lessonID, courseID, definition?.objectiveKey ?? content?.objectiveKey);
  const select = (lesson: Definition) => { if (!performing.current) onSelectLesson(lesson.id, lesson.topicID, sequenceID); };

  const titleByName = useMemo(() => {
    const map = new Map<string, Definition>();
    for (const d of state.definitions) if (d.id !== lessonID) map.set(d.title, d);
    return map;
  }, [state.definitions, lessonID]);

  const resolveTitleHref = (title: string): string | undefined => {
    const target = titleByName.get(title);
    if (!target) return undefined;
    const inCourse = sequence.some(item => item.id === target.id);
    return learningHref({ view: routeView, lesson: target.id, topic: target.topicID, course: inCourse ? sequenceID : undefined });
  };

  async function perform(name: 'complete' | 'dismiss' | 'restore' | 'reset') {
    if (performing.current) return;
    performing.current = true; setWorking(true);
    try {
      await action.mutateAsync({ path: '/learning/' + encodeURIComponent(lessonID) + '/' + name, body: {} });
      if (name === 'complete' || name === 'reset') {
        clearSavedSection(lessonID);
        setSavedSection(null);
      }
      if (name === 'reset' || name === 'dismiss') close();
    } catch { /* Keep the lesson visible and show the action error. */ }
    finally { performing.current = false; setWorking(false); }
  }

  if (!content) return <div className="lesson-reader">
    <div className="reader-topbar"><button className="text-link" onClick={close}><ArrowLeft size={15} /> {backLabel}</button></div>
    <ErrorMessage error={command.error ?? action.error} />
    <Empty title={historical || attempt ? 'This record has no saved lesson content.' : command.error ? 'This lesson could not be opened.' : 'Opening your lesson…'}>
      {historical || attempt ? 'Your saved history is retained. The current lesson is not substituted for its missing historical text.' : command.error ? 'Return to Learning and choose a lesson.' : undefined}
    </Empty>
    {attempt?.answerDraft && <details className="reader-disclosure"><summary>Previously saved notes</summary><pre className="saved-answer">{attempt.answerDraft}</pre></details>}
    {progress?.status === 'dismissed' && <button className="button secondary" disabled={working} onClick={() => void perform('restore')}>Restore lesson</button>}
  </div>;

  const reading = readingContent(content);
  const japanese = japaneseReading(content.objectiveKey);
  const sources = lessonSources(definition?.provenance?.attribution);
  const topic = state.topics.find(t => t.id === definition?.topicID)?.name;
  const isRead = progress?.status === 'completed';
  const jump = (sectionIndex: number) => document.getElementById('lesson-section-' + sectionIndex)?.scrollIntoView({ behavior: 'auto', block: 'start' });
  return <article className="lesson-reader">
    <div className="reader-topbar">
      <button className="text-link reader-back" disabled={working} onClick={close}><ArrowLeft size={15} /> {backLabel}</button>
      {index >= 0 && sequence.length > 1 && <span className="reader-position" aria-label={`Lesson ${index + 1} of ${sequence.length}`}>
        Lesson {index + 1} of {sequence.length}
      </span>}
    </div>
    <header className="reader-header">
      {sequenceTitle && <p className="reader-kicker">{sequenceTitle}</p>}
      <h1>{reading.title}</h1>
      <p className="reader-meta">
        {[chapter ?? topic, definition && `${definition.estimatedMinutes} min read`,
          isRead ? (progress?.completedAt ? 'Read ' + formatDate(progress.completedAt) : 'Read')
            : progress?.status === 'dismissed' ? 'Skipped' : ''].filter(Boolean).join(' · ')}
      </p>
      {hasNewEdition && <p className="reader-notice">{savedEdition ? 'Saved edition from your reading history.' : 'Current course edition. Your earlier reading record is retained.'}</p>}
    </header>
    {reading.introduction && <LessonProse text={reading.introduction} className="reader-lead" resolveTitleHref={resolveTitleHref} />}
    {savedSection !== null && savedSection > 0 && savedSection < reading.sections.length && <div className="reader-resume-row">
      <button type="button" className="reader-resume-pill" onClick={() => { jump(savedSection); setSavedSection(null); }}>
        <span>Resume at {String(savedSection + 1).padStart(2, '0')} · {reading.sections[savedSection].heading}</span>
        <ArrowRight size={14} aria-hidden="true" />
      </button>
    </div>}
    {reading.sections.length > 3 && <details className="reader-contents">
      <summary><span>In this lesson</span><span className="row-meta">{reading.sections.length} sections</span></summary>
      <ol>{reading.sections.map((section, sectionIndex) => <li key={sectionIndex}
        className={sectionIndex === activeSection ? 'is-active' : sectionIndex < activeSection ? 'is-past' : ''}>
        <button type="button" onClick={() => jump(sectionIndex)}><span className="reader-contents-num">{String(sectionIndex + 1).padStart(2, '0')}</span>{section.heading}</button>
      </li>)}</ol>
    </details>}
    {reading.sections.map((section, sectionIndex) => <section
      className={'reader-section' + (sectionIndex === activeSection ? ' is-active' : sectionIndex < activeSection ? ' is-past' : '')}
      id={'lesson-section-' + sectionIndex} key={sectionIndex}
      aria-labelledby={'lesson-section-title-' + sectionIndex}>
      <header className="reader-section-head">
        <span className="reader-section-num" aria-hidden="true">{String(sectionIndex + 1).padStart(2, '0')}</span>
        <h2 id={'lesson-section-title-' + sectionIndex}>{section.heading}</h2>
      </header>
      {section.body && <LessonProse text={section.body} resolveTitleHref={resolveTitleHref} />}
      {section.code && <div className="reader-figure"><StructuredWorkedExampleView workedExample={section.code} topicID={definition?.topicID} /></div>}
      {section.diagram && <div className="reader-figure" aria-label="Lesson diagram">
        <LessonArchitectureDiagram objectiveKey={definition?.objectiveKey ?? content.objectiveKey} title={reading.title}
          topicID={definition?.topicID} explanation={reading.explanation} />
      </div>}
    </section>)}
    {sources.length > 0 && <details className="reader-disclosure"><summary>Sources</summary><ul>{sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>)}</ul></details>}
    <ErrorMessage error={command.error ?? action.error} />
    <footer className="reader-footer">
      <nav className="reader-navigation" aria-label="Lesson navigation">
        {previous && <button className="text-link" disabled={working} onClick={() => select(previous)}>
          <ArrowLeft size={15} /> Previous<span>{previous.title}</span>
        </button>}
        {next && <button className="text-link reader-forward" disabled={working} onClick={() => select(next)}>
          Next <ArrowRight size={15} /><span>{next.title}</span>
        </button>}
      </nav>
      <div className="reader-state">
        {!historical ? <button className="button secondary" disabled={working} onClick={() => void perform('complete')}>
          {working ? 'Saving…' : 'Mark as read'}
        </button> : isRead ? <span role="status"><CheckCircle2 size={15} /> Read</span>
          : <button className="text-link" disabled={working} onClick={() => void perform('restore')}>Restore lesson</button>}
        {!next && <button className="text-link" onClick={close}>{backLabel}</button>}
      </div>
      <details className="reader-disclosure reader-options"><summary>Lesson options</summary>
        <div className="reader-options-body">
          <ContextFocus kind="lesson" id={lessonID} minutes={definition?.estimatedMinutes} label="Start focus timer" />
          <SaveLesson lessonID={lessonID} />
          <PrintReading lessons={[content]} />
          <a className="text-link" href={japanese?.href ?? hiragameHome} rel="noopener noreferrer" target="_blank">
            {japanese ? japanese.label + ' · Hiragame' : 'Japanese with Hiragame'} ↗
          </a>
          {hasNewEdition && hasSavedContent && <button className="text-link" onClick={() => setSavedEdition(value => !value)}>
            {savedEdition ? 'Read current course edition' : 'Read saved edition'}
          </button>}
          {progress?.status === 'started' && <button className="text-link" disabled={working} onClick={() => void perform('reset')}>Mark as unread</button>}
          {!historical && <button className="text-link" disabled={working} onClick={() => void perform('dismiss')}><SkipForward size={14} /> Skip this lesson for now</button>}
          {attempt?.answerDraft?.trim() && <details><summary>Previously saved notes</summary><pre className="saved-answer">{attempt.answerDraft}</pre></details>}
        </div>
      </details>
    </footer>
  </article>;
}

/** One catalog row: status, title, objective and reading time. */
function LessonRow({ lesson, status, context, onOpen }: { lesson: Definition; status: Status | string; context?: string; onOpen: () => void }) {
  return <li className={'lesson-row' + (status === 'completed' ? ' is-read' : status === 'started' ? ' is-started' : '')}>
    <button className="lesson-row-button" onClick={onOpen}>
      <LessonStatusIcon status={status} />
      <span className="lesson-row-main">
        <strong>{lesson.title}</strong>
        <span className="lesson-row-objective">{lesson.objective}</span>
        {context && <span className="lesson-row-context">{context}</span>}
      </span>
      <span className="lesson-row-meta">
        <span>{lesson.estimatedMinutes} min</span>
        <span className="lesson-row-level">{difficultyLabel(lesson.difficulty)}</span>
      </span>
    </button>
  </li>;
}

export function LearningPage() {
  const query = useLearning(), workspace = useWorkspace();
  const route = learningRoute(window.location.hash);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'unread' | 'read'>('all');
  if (query.isPending) return <Loading />;
  if (!query.data) return <ErrorMessage error={query.error} />;
  const state = query.data, suggested = nextLesson(state, workspace.data);
  const statusOf = (id: string) => state.progress.find(p => p.lessonID === id)?.status;
  const suggestedStarted = !!suggested && statusOf(suggested.id) === 'started';
  const allTopics = route.topic === 'all';
  const topic = allTopics ? undefined : state.topics.find(t => t.id === route.topic) ?? state.topics.find(t => t.id === suggested?.topicID) ?? state.topics[0];
  const open = (lesson: string, topicID?: string, course?: string) => navigate(learningHref({ ...route, lesson, topic: topicID ?? topic?.id, course: course ?? route.course }));
  if (route.lesson) return <LessonWorkspace key={route.lesson + ':' + route.course} lessonID={route.lesson} courseID={route.course} routeView={route.view} state={state}
    close={() => navigate(learningHref({ ...route, lesson: null }))} onSelectLesson={open}
    backLabel={route.view === 'paths' ? 'Back to courses' : route.view === 'history' ? 'Back to history' : 'Back to lessons'} />;
  const changeView = (view: LearningView) => navigate(learningHref({ view, topic: allTopics ? 'all' : topic?.id }));
  const activeCourse = workspace.data?.studyPlans?.find(p => p.active) ?? learningPaths.find(p => p.id === workspace.data?.profile.pathID);
  const searchLower = search.trim().toLowerCase();
  const currentIDs = new Set(state.definitions.map(d => d.id));
  const readCount = state.progress.filter(p => p.status === 'completed' && currentIDs.has(p.lessonID)).length;

  const matchScore = (lesson: Definition): number => {
    if (!searchLower) return 1;
    const meta = (lesson.title + ' ' + lesson.objective + ' ' + lesson.subtopicID + ' ' + lesson.objectiveKey).toLowerCase();
    if (meta.includes(searchLower)) return 2;
    const body = lesson.reading
      ? [lesson.reading.introduction, ...lesson.reading.sections.flatMap(s => [s.heading, s.body, s.code ?? ''])].join(' ').toLowerCase()
      : lesson.explanation.toLowerCase();
    return body.includes(searchLower) ? 1 : 0;
  };

  const scoredLessons = state.definitions
    .map(lesson => {
      if (!searchLower && !allTopics && lesson.topicID !== topic?.id) return null;
      const read = statusOf(lesson.id) === 'completed';
      if (status === 'unread' && statusOf(lesson.id) === 'dismissed') return null;
      if (status !== 'all' && (status === 'read' ? !read : read)) return null;
      const score = matchScore(lesson);
      return score > 0 ? { lesson, score } : null;
    })
    .filter((entry): entry is { lesson: Definition; score: number } => entry !== null);

  if (searchLower) scoredLessons.sort((a, b) => b.score - a.score);
  const lessons = scoredLessons.map(entry => entry.lesson);

  const history = state.progress.filter(p => ['completed', 'dismissed'].includes(p.status))
    .sort((a, b) => (b.completedAt ?? b.dismissedAt ?? '').localeCompare(a.completedAt ?? a.dismissedAt ?? ''));
  const labels: Record<LearningView, string> = { choices: 'Lessons', paths: 'Courses', history: 'History' };
  const counts: Record<LearningView, number | null> = { choices: null, paths: courseShelf().paths.length + (workspace.data?.studyPlans.length ?? 0), history: history.length };

  // Group the catalog the way it is authored: by subtopic inside a topic, by topic across all topics.
  const groups: { id: string; title: string; lessons: Definition[] }[] = [];
  if (!searchLower) {
    for (const lesson of lessons) {
      const key = allTopics ? lesson.topicID : lesson.subtopicID;
      let group = groups.find(g => g.id === key);
      if (!group) {
        group = { id: key, title: (allTopics ? state.topics.find(t => t.id === key)?.name : state.subtopics.find(s => s.id === key)?.name) ?? 'Other lessons', lessons: [] };
        groups.push(group);
      }
      group.lessons.push(lesson);
    }
  }
  const topicCount = (id: string) => state.definitions.filter(d => d.topicID === id).length;
  const renderRow = (lesson: Definition) => <LessonRow key={lesson.id} lesson={lesson} status={statusOf(lesson.id)} onOpen={() => open(lesson.id, lesson.topicID)}
    context={searchLower ? [state.topics.find(t => t.id === lesson.topicID)?.name, state.subtopics.find(s => s.id === lesson.subtopicID)?.name].filter(Boolean).join(' · ') : undefined} />;

  return <div className="learning-page">
    <PageHeader title="Learning" description={`${state.definitions.length} lessons across ${state.topics.length} topics · ${readCount} read. Follow a course, or browse by topic.`} />
    <ErrorMessage error={query.error ?? workspace.error} />
    <nav className="tabs page-tabs" aria-label="Learning views">{learningViews.map(view => <button key={view} className={route.view === view ? 'active' : ''}
      aria-pressed={route.view === view} onClick={() => changeView(view)}>{labels[view]}{counts[view] !== null && <span className="tab-count">{counts[view]}</span>}</button>)}</nav>
    {route.explore && <ExploreLessons state={state} query={route.explore} />}
    {route.view === 'paths' && <LearningPaths state={state} courseID={route.course} />}
    {route.view === 'choices' && <>
      {suggested && <section className="learn-continue" aria-label={suggestedStarted ? 'Continue reading' : 'Up next'}>
        <div className="learn-continue-copy">
          <p className="learn-continue-kicker"><BookOpen size={14} aria-hidden="true" />{suggestedStarted ? 'Continue reading' : 'Up next'}{activeCourse ? <span> · {activeCourse.title}</span> : null}</p>
          <h2>{suggested.title}</h2>
          <p className="learn-continue-objective">{suggested.objective}</p>
          <p className="row-meta">{state.topics.find(t => t.id === suggested.topicID)?.name} · {difficultyLabel(suggested.difficulty)} · {suggested.estimatedMinutes} min read</p>
        </div>
        <button className="button primary" onClick={() => open(suggested.id, suggested.topicID, activeCourse?.id)}>{suggestedStarted ? 'Continue reading' : 'Start reading'} <ArrowRight size={15} /></button>
      </section>}

      <LearnSection id="learning-goal-title" icon={Compass} title="Courses for your goal" className="tone-goal"
        description="Ordered reading toward deeper computer science and backend knowledge."
        action={<a className="text-link" href={learningHref({ view: 'paths' })}>All courses <ArrowRight size={14} /></a>}>
        <GoalCourseList courses={goalCourses(state, workspace.data)} followedID={activeCourse?.id} />
      </LearnSection>

      <LearnSection id="learning-catalog-title" icon={Library} title="Lesson catalog" className="tone-catalog"
        description="Every lesson, grouped by topic and subject.">
        <div className="learn-filters">
          <div className="topic-chips" role="group" aria-label="Topic">
            <button type="button" className={allTopics ? 'selected' : ''} aria-pressed={allTopics}
              onClick={() => navigate(learningHref({ view: 'choices', topic: 'all' }))}>All <span className="chip-count">{state.definitions.length}</span></button>
            {state.topics.map(t => <button type="button" key={t.id} className={!allTopics && topic?.id === t.id ? 'selected' : ''} aria-pressed={!allTopics && topic?.id === t.id}
              onClick={() => navigate(learningHref({ view: 'choices', topic: t.id }))}>{t.name} <span className="chip-count">{topicCount(t.id)}</span></button>)}
          </div>
          <div className="learn-filter-row">
            <label className="learn-search"><span className="sr-only">Search lessons</span><Search size={15} aria-hidden="true" />
              <input type="search" placeholder="Search all lessons" value={search} onChange={event => setSearch(event.target.value)} /></label>
            <div className="segmented" role="group" aria-label="Reading status">
              {(['all', 'unread', 'read'] as const).map(value => <button key={value} type="button" aria-pressed={status === value} className={status === value ? 'active' : ''}
                onClick={() => setStatus(value)}>{value === 'all' ? 'All' : value === 'unread' ? 'Unread' : 'Read'}</button>)}
            </div>
          </div>
        </div>
        <p className="learn-results">{searchLower ? `Results for “${search.trim()}” across all topics` : allTopics ? 'All topics' : topic?.name} · {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'} · {formatMinutes(lessons.reduce((sum, lesson) => sum + lesson.estimatedMinutes, 0))} of reading</p>
        {!lessons.length ? <Empty title="No lessons match.">Try another topic, search, or status.</Empty>
          : searchLower ? <ol className="lesson-list">{lessons.map(renderRow)}</ol>
            : <div className="lesson-groups">{groups.map(group => <div className="lesson-group" key={group.id}>
              <h3 className="lesson-group-title">{group.title}<span>{group.lessons.length}</span></h3>
              <ol className="lesson-list">{group.lessons.map(renderRow)}</ol>
            </div>)}</div>}
      </LearnSection>
    </>}
    {route.view === 'history' && <LearnSection id="learning-history-title" icon={History} title="Reading history"
      description="Lessons you have read or skipped, most recent first.">
      {history.length ? <ol className="lesson-list">{history.map(progress => {
        const saved = lessonDefinition(state, progress.lessonID);
        const title = saved?.title ?? state.attempts.find(a => a.lessonID === progress.lessonID)?.completedContentSnapshot?.title ??
          state.terminalRecords.find(t => t.lessonID === progress.lessonID)?.title ?? progress.lessonID;
        const read = progress.status === 'completed';
        return <li key={progress.lessonID} className={'lesson-row' + (read ? ' is-read' : ' is-skipped')}>
          <button className="lesson-row-button" onClick={() => open(progress.lessonID, saved?.topicID)}>
            {read ? <LessonStatusIcon status="completed" /> : <SkipForward size={18} className="lesson-status is-skipped" aria-label="Skipped" />}
            <span className="lesson-row-main"><strong>{title}</strong>
              <span className="lesson-row-context">{[state.topics.find(t => t.id === saved?.topicID)?.name, read ? 'Read' : 'Skipped'].filter(Boolean).join(' · ')}</span></span>
            <span className="lesson-row-meta"><span>{formatDate(progress.completedAt ?? progress.dismissedAt!)}</span></span>
          </button>
        </li>;
      })}</ol> : <Empty title="Your reading history will appear here.">Open a lesson to get started.</Empty>}
    </LearnSection>}
  </div>;
}
