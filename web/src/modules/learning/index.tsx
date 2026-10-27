import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Columns2, Compass, Search, Target } from 'lucide-react';
import type { Learning, Attempt, Definition } from '../../../shared/schema';
import { useCommand, navigate } from '../../lib/api';
import { useLearning } from './api';
import { PageHeader, Empty, ErrorMessage, Loading, Badge, SectionTitle, formatDate } from '../../components/ui';
import { learningPaths, nextLesson, lessonDefinition } from '../../../shared/workspace';
import { useWorkspace } from '../workspace/api';
import {
  SaveLesson,
  LearningPaths,
  ExploreLessons,
  TopicMasteryBar,
} from './journey';
import { learningHref, learningRoute, lessonFormatLabel, type LearningView } from './navigation';
import {
  StructuredExplanationView,
  StructuredWorkedExampleView,
  StructuredScenarioView,
  StructuredReferenceSolutionView,
} from './structured-lesson';
import { LessonArchitectureDiagram } from './diagrams';
import { parseExplanation } from './lesson-parser';
import { ContextFocus } from '../focus/context';

const visibleLearningViews: readonly LearningView[] = ['choices', 'paths', 'history', 'concepts'];

function LessonCard({ lesson, onOpen, status, topicName }: { lesson: Definition; onOpen: () => void; status?: string; topicName?: string }) {
  const tone = status === 'completed' ? 'success' : status === 'started' ? 'info' : '';
  const badgeLabel = status === 'completed' ? 'Studied' : status === 'started' ? 'In progress' : lessonFormatLabel(lesson.format);
  const parsed = parseExplanation(lesson.explanation);
  return (
    <button
      className={'lesson-card' + (status === 'started' ? ' lesson-started' : '') + (status === 'completed' ? ' lesson-completed' : '')}
      onClick={onOpen}
    >
      <div className="row-spread">
        <div className="actions">
          <Badge tone={tone}>{badgeLabel}</Badge>
          {topicName && <Badge>{topicName}</Badge>}
          <Badge>{lesson.difficulty}</Badge>
        </div>
        <span className="row-meta">{lesson.estimatedMinutes} min read</span>
      </div>
      <h3>{lesson.title}</h3>
      <p>{lesson.objective || lesson.objectiveKey}</p>
      {parsed.mechanisms.length > 0 && (
        <div className="lesson-card-pillars">
          {parsed.mechanisms.slice(0, 3).map(m => (
            <span key={m.index} className="lesson-card-pillar-chip">
              {m.title}
            </span>
          ))}
        </div>
      )}
      <div className="lesson-card-footer">
        <span className="lesson-card-features">
          <span>{parsed.mechanisms.length || 3} principles</span>
          <span>·</span>
          <span>Diagram</span>
          <span>·</span>
          <span>Code &amp; Case Study</span>
        </span>
        <span className="lesson-card-cta">
          {status === 'completed' ? 'Revisit' : status === 'started' ? 'Continue' : 'Study'} <ArrowRight size={15} />
        </span>
      </div>
    </button>
  );
}
export function LearningWidget() {
  const query = useLearning(), workspace = useWorkspace();
  if (query.isPending) return <Loading />;
  if (query.error) return <ErrorMessage error={query.error} />;
  const state = query.data;
  const lesson = nextLesson(state, workspace.data);
  const completedCount = state.progress.filter(p => p.status === 'completed').length;
  const totalCount = state.definitions.length;
  const startedCount = state.progress.filter(p => p.status === 'started').length;
  const activeCustomPlan = workspace.data?.studyPlans?.find(p => p.active);
  const activeTrack = learningPaths.find(p => p.id === workspace.data?.profile.pathID);
  const topicName = lesson ? state.topics.find(t => t.id === lesson.topicID)?.name : undefined;
  return (
    <>
      <div className="row-spread learning-intro">
        <span className="actions">
          <BookOpen size={18} />
          <span>{activeCustomPlan ? `Active plan: ${activeCustomPlan.title}` : activeTrack ? `Track: ${activeTrack.title}` : 'Engineering Study & Mastery'}</span>
        </span>
        <div className="actions">
          <Badge>{completedCount} / {totalCount} studied</Badge>
          {startedCount > 0 && <Badge tone="info">{startedCount} active</Badge>}
        </div>
      </div>
      <div className="progress-track widget-progress-bar" aria-hidden="true">
        <span style={{ width: (totalCount ? (completedCount / totalCount) * 100 : 0) + '%' }} />
      </div>
      {lesson ? (
        <LessonCard
          lesson={lesson}
          topicName={topicName}
          status={state.progress.find(p => p.lessonID === lesson.id)?.status}
          onOpen={() => navigate('/learning?lesson=' + encodeURIComponent(lesson.id))}
        />
      ) : (
        <Empty title="You have explored your available choices.">Open Learning to review your study history or restore a dismissed lesson.</Empty>
      )}
      <div className="reading-actions">
        <a className="text-link" href="#/learning?view=paths">Mastery plans →</a>
        <a className="text-link" href="#/learning">Full syllabus ({totalCount}) →</a>
        <a className="text-link" href="#/learning?view=history">Study history →</a>
      </div>
      <ErrorMessage error={workspace.error} />
    </>
  );
}

function LessonWorkspace({
  lessonID,
  state,
  close,
  onSelectLesson,
}: {
  lessonID: string;
  state: Learning;
  close: () => void;
  onSelectLesson: (id: string, topicID?: string) => void;
}) {
  const command = useCommand<Attempt>(['learning']), action = useCommand(['learning']);
  const workspace = useWorkspace();
  const [splitLayout, setSplitLayout] = useState(false);
  const [checkedCriteria, setCheckedCriteria] = useState<Record<number, boolean>>({});
  const [working, setWorking] = useState(false), performing = useRef(false);

  const progress = state.progress.find(p => p.lessonID === lessonID);
  const historical = progress?.status === 'completed' || progress?.status === 'dismissed';
  const attempts = state.attempts.filter(a => a.lessonID === lessonID);
  const attempt = progress?.status === 'completed'
    ? attempts.filter(a => a.completedAt).sort((a, b) => b.completedAt!.localeCompare(a.completedAt!))[0]
    : attempts.find(a => !a.completedAt);
  const definition = attempt?.pinnedContent?.definition ??
    state.terminalRecords.find(t => t.lessonID === lessonID)?.dismissalTimeDefinition ??
    (!historical && !attempt ? state.definitions.find(d => d.id === lessonID) : undefined);
  const content = definition ?? attempt?.completedContentSnapshot;

  useEffect(() => {
    setCheckedCriteria({});
    if (!historical) command.mutate({ path: '/learning/' + encodeURIComponent(lessonID) + '/open' });
  }, [lessonID]);

  // Compute sequence context (active custom study plan -> followed track -> current topic syllabus)
  const activeCustomPlan = workspace.data?.studyPlans?.find(p => p.active && p.lessonIDs.includes(lessonID));
  const activeTrack = learningPaths.find(
    p => p.id === workspace.data?.profile.pathID && p.objectives.some(obj => obj === definition?.objectiveKey),
  );
  const sequenceLessons: Definition[] = activeCustomPlan
    ? activeCustomPlan.lessonIDs.flatMap(id => state.definitions.find(d => d.id === id) ?? [])
    : activeTrack
      ? activeTrack.objectives.flatMap(obj => state.definitions.find(d => d.objectiveKey === obj) ?? [])
      : state.definitions.filter(d => d.topicID === (definition?.topicID ?? state.topics[0]?.id));
  const sequenceTitle = activeCustomPlan
    ? `Active plan: ${activeCustomPlan.title}`
    : activeTrack
      ? `Track: ${activeTrack.title}`
      : `Topic: ${state.topics.find(t => t.id === definition?.topicID)?.name ?? definition?.topicID ?? 'Syllabus'}`;
  const currentIndex = sequenceLessons.findIndex(d => d.id === lessonID);
  const prevLesson = currentIndex > 0 ? sequenceLessons[currentIndex - 1] : undefined;
  const nextSeqLesson = currentIndex >= 0 && currentIndex < sequenceLessons.length - 1 ? sequenceLessons[currentIndex + 1] : undefined;

  function jumpToLesson(target: Definition) {
    if (working) return;
    onSelectLesson(target.id, target.topicID);
  }

  function scrollToSection(sectionId: string) {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function toggleCriterion(index: number) {
    setCheckedCriteria(prev => ({ ...prev, [index]: !prev[index] }));
  }

  async function perform(name: string, goNextAfter = false) {
    if (performing.current) return;
    performing.current = true; setWorking(true);
    try {
      await action.mutateAsync({
        path: '/learning/' + encodeURIComponent(lessonID) + '/' + name,
        body: name === 'complete' ? { acknowledged: true } : {},
      });
      if (goNextAfter && nextSeqLesson) {
        onSelectLesson(nextSeqLesson.id, nextSeqLesson.topicID);
      } else if (['complete', 'dismiss', 'restore'].includes(name)) {
        close();
      }
    } catch { /* Show the mutation error. */ }
    finally { performing.current = false; setWorking(false); }
  }

  if (!content) return <div className="panel"><button className="button secondary" onClick={close}><ArrowLeft size={16} /> Back</button><ErrorMessage error={command.error ?? action.error} />
    <Empty title={historical || attempt ? 'This legacy record has no saved lesson content.' : command.error ? 'This lesson could not be opened.' : 'Opening your lesson…'}>{historical || attempt ? 'Its saved history remains preserved. The current definition is not substituted for what you studied.' : command.error ? 'Return to Learning and choose an available lesson.' : 'Loading lesson study guide…'}</Empty>
    {attempt?.answerDraft && <><h2>Saved notes</h2><pre className="saved-answer">{attempt.answerDraft}</pre></>}
    {progress?.status === 'dismissed' && <button className="button secondary" disabled={action.isPending} onClick={() => void perform('restore')}>Restore lesson</button>}
  </div>;

  const topicName = state.topics.find(t => t.id === definition?.topicID)?.name ?? definition?.topicID ?? 'YOUR LEARNING HISTORY';
  const checkedCount = content.selfCheckCriteria.filter((_, i) => checkedCriteria[i]).length;

  return (
    <div className={'lesson-workspace' + (splitLayout ? ' lesson-workspace-split' : ' lesson-workspace-editorial')}>
      <div className="toolbar">
        <div className="actions">
          <button
            className="button secondary"
            disabled={working}
            onClick={close}
          >
            <ArrowLeft size={16} /> Back to Learning
          </button>
          {currentIndex >= 0 && (
            <span className="lesson-seq-pill">
              {sequenceTitle} · <strong>{currentIndex + 1} / {sequenceLessons.length}</strong>
            </span>
          )}
        </div>
        <div className="actions">
          {prevLesson && (
            <button type="button" className="button secondary" disabled={working} onClick={() => jumpToLesson(prevLesson)}>
              ← Prev
            </button>
          )}
          {nextSeqLesson && (
            <button type="button" className="button secondary" disabled={working} onClick={() => jumpToLesson(nextSeqLesson)}>
              Next →
            </button>
          )}
          <button
            type="button"
            className="button secondary"
            aria-pressed={splitLayout}
            onClick={() => setSplitLayout(v => !v)}
          >
            <Columns2 size={14} />
            {splitLayout ? 'Editorial flow' : 'Split view'}
          </button>
          <Badge>{lessonFormatLabel(content.format)}</Badge>
          <Badge>{content.difficulty}</Badge>
          {progress?.status === 'completed' && <Badge tone="success">Studied</Badge>}
          {progress?.status === 'dismissed' && <Badge>Dismissed</Badge>}
        </div>
      </div>

      <header className="panel lesson-header-panel">
        <div className="row-spread">
          <p className="eyebrow">
            {topicName.toUpperCase()}
            {definition && ` · ${definition.estimatedMinutes} MIN READ · ${definition.objectiveKey}`}
          </p>
          <div className="actions">
            <SaveLesson lessonID={lessonID} />
            <ContextFocus kind="lesson" id={lessonID} minutes={definition?.estimatedMinutes} label="Focus on this lesson" />
          </div>
        </div>
        <h1>{content.title}</h1>
        {definition?.objective && (
          <div className="lesson-objective-banner">
            <Target size={17} className="accent-text" />
            <div>
              <strong>Learning Objective: </strong>
              <span>{definition.objective}</span>
            </div>
          </div>
        )}
        <nav className="lesson-chapter-nav" aria-label="Lesson chapters">
          <button type="button" onClick={() => scrollToSection('lesson-ch-model')}>
            <span className="chapter-nav-num">01</span>
            <span>Core Model</span>
          </button>
          <button type="button" onClick={() => scrollToSection('lesson-ch-diagram')}>
            <span className="chapter-nav-num">02</span>
            <span>Architecture Diagram</span>
          </button>
          <button type="button" onClick={() => scrollToSection('lesson-ch-code')}>
            <span className="chapter-nav-num">03</span>
            <span>Code Comparison</span>
          </button>
          <button type="button" onClick={() => scrollToSection('lesson-ch-casestudy')}>
            <span className="chapter-nav-num">04</span>
            <span>Case Study &amp; Solution</span>
          </button>
          <button type="button" onClick={() => scrollToSection('lesson-ch-takeaways')}>
            <span className="chapter-nav-num">05</span>
            <span>Takeaways ({content.selfCheckCriteria.length})</span>
          </button>
        </nav>
      </header>

      <div className={splitLayout ? 'lesson-workbench-grid' : 'lesson-editorial-stack'}>
        <div className="lesson-study-column">
          <section id="lesson-ch-model" className="panel lesson-chapter-card">
            <div className="lesson-chapter-head">
              <div className="lesson-chapter-badge">CHAPTER 01</div>
              <div>
                <div className="eyebrow">CORE ENGINEERING MODEL</div>
                <h2>Mental model &amp; production principles</h2>
              </div>
            </div>
            <StructuredExplanationView explanation={content.explanation} />
          </section>

          <section id="lesson-ch-diagram" className="panel lesson-chapter-card">
            <div className="lesson-chapter-head">
              <div className="lesson-chapter-badge">CHAPTER 02</div>
              <div>
                <div className="eyebrow">SYSTEM TOPOLOGY &amp; DATA FLOW</div>
                <h2>Visual architecture &amp; failure trace</h2>
              </div>
            </div>
            <LessonArchitectureDiagram
              objectiveKey={definition?.objectiveKey}
              title={content.title}
              topicID={definition?.topicID}
              explanation={content.explanation}
            />
          </section>

          <section id="lesson-ch-code" className="panel lesson-chapter-card">
            <div className="lesson-chapter-head">
              <div className="lesson-chapter-badge">CHAPTER 03</div>
              <div>
                <div className="eyebrow">PRODUCTION CODE PATTERNS</div>
                <h2>Worked example &amp; anti-pattern comparison</h2>
              </div>
            </div>
            <StructuredWorkedExampleView
              workedExample={content.workedExample}
              topicID={definition?.topicID}
            />
          </section>
        </div>

        <div className="lesson-practice-column">
          <section id="lesson-ch-casestudy" className="panel lesson-chapter-card">
            <div className="lesson-chapter-head">
              <div className="lesson-chapter-badge">CHAPTER 04</div>
              <div>
                <div className="eyebrow">PRODUCTION CASE STUDY &amp; SOLUTION WALKTHROUGH</div>
                <h2>Real-world scenario &amp; reference implementation</h2>
              </div>
            </div>
            <StructuredScenarioView exercise={content.exercise} />
            <div className="case-study-solution-divider">
              <span>REFERENCE IMPLEMENTATION &amp; ARCHITECTURAL WALKTHROUGH</span>
            </div>
            <StructuredReferenceSolutionView
              referenceAnswer={content.referenceAnswer}
              topicID={definition?.topicID}
            />
          </section>

          <section id="lesson-ch-takeaways" className="panel lesson-chapter-card lesson-takeaways-card">
            <div className="row-spread">
              <div className="lesson-chapter-head">
                <div className="lesson-chapter-badge">CHAPTER 05</div>
                <div>
                  <div className="eyebrow">KEY TAKEAWAYS &amp; INVARIANTS</div>
                  <h2>Production review checklist</h2>
                </div>
              </div>
              <Badge tone={checkedCount === content.selfCheckCriteria.length ? 'success' : ''}>
                {checkedCount} / {content.selfCheckCriteria.length} reviewed
              </Badge>
            </div>
            <p className="muted lesson-takeaways-intro">
              Click each production invariant as you verify how it applies in the code and walkthrough above:
            </p>
            <ul className="interactive-takeaways-list">
              {content.selfCheckCriteria.map((criterion, i) => {
                const isChecked = !!checkedCriteria[i] || progress?.status === 'completed';
                return (
                  <li key={i}>
                    <button
                      type="button"
                      className={'takeaway-check-item' + (isChecked ? ' checked' : '')}
                      aria-pressed={isChecked}
                      onClick={() => toggleCriterion(i)}
                    >
                      <span className="takeaway-check-box">
                        {isChecked ? <Check size={14} /> : <span>0{i + 1}</span>}
                      </span>
                      <span className="takeaway-check-text">{criterion}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {attempt?.answerDraft?.trim() && (
              <div className="saved-notes-block">
                <div className="eyebrow">SAVED NOTES</div>
                <h3>Your previous response</h3>
                <pre className="saved-answer">{attempt.answerDraft}</pre>
              </div>
            )}

            <ErrorMessage error={command.error ?? action.error} />
            <div className="lesson-bottom">
              <div className="actions">
                {!historical && (
                  <>
                    <button
                      className="button primary"
                      disabled={working}
                      onClick={() => void perform('complete', false)}
                    >
                      <Check size={16} />
                      {working ? 'Saving progress…' : 'Mark as studied'}
                    </button>
                    {nextSeqLesson && (
                      <button
                        className="button secondary"
                        disabled={working}
                        onClick={() => void perform('complete', true)}
                      >
                        Mark studied &amp; next lesson <ArrowRight size={15} />
                      </button>
                    )}
                    <button
                      className="button secondary"
                      disabled={working}
                      onClick={() => void perform('dismiss')}
                    >
                      Dismiss for now
                    </button>
                  </>
                )}
                {progress?.status === 'completed' && nextSeqLesson && (
                  <button
                    type="button"
                    className="button primary"
                    disabled={working}
                    onClick={() => jumpToLesson(nextSeqLesson)}
                  >
                    Next lesson: {nextSeqLesson.title} <ArrowRight size={15} />
                  </button>
                )}
                {progress?.status === 'dismissed' && (
                  <button className="button primary" disabled={working} onClick={() => void perform('restore')}>
                    Restore lesson
                  </button>
                )}
              </div>
              {nextSeqLesson && (
                <div className="lesson-next-preview">
                  <span className="row-meta">Up next in sequence:</span>
                  <button
                    type="button"
                    className="text-link"
                    disabled={working}
                    onClick={() => jumpToLesson(nextSeqLesson)}
                  >
                    {nextSeqLesson.title} <ArrowRight size={13} />
                  </button>
                </div>
              )}
            </div>
            <p className="footnote">
              {progress?.status === 'completed' && progress.completedAt
                ? `Studied on ${formatDate(progress.completedAt)}. Revisit any time to refresh your mental model.`
                : 'Study the concept cards, architecture diagram, code comparison, and production walkthrough above, then mark the lesson as studied.'}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
export function LearningPage() {
  const query = useLearning(), workspace = useWorkspace();
  const route = learningRoute(window.location.hash), tab = route.view === 'reviews' ? 'choices' : route.view;
  const [searchQuery, setSearchQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<'all' | 'learn' | 'code' | 'design' | 'question'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'practiced'>('all');

  if (query.isPending) return <Loading />;
  if (!query.data) return <ErrorMessage error={query.error} />;
  const state = query.data, suggested = nextLesson(state, workspace.data);
  const currentTopic = state.topics.find(t => t.id === route.topic) ?? state.topics.find(t => t.id === suggested?.topicID) ?? state.topics[0];
  const topicID = currentTopic?.id;
  const changeView = (view: LearningView) => navigate(learningHref({ view, topic: topicID, explore: route.explore }));
  const open = (lesson: string, lessonTopic?: string) => navigate(learningHref({ ...route, topic: lessonTopic ?? topicID, lesson }));
  if (route.lesson) return <LessonWorkspace key={route.lesson} lessonID={route.lesson} state={state}
    onSelectLesson={(id, nextTopic) => open(id, nextTopic)}
    close={() => navigate(learningHref({ ...route, lesson: null }))} />;

  const choices = state.slots.filter(s => s.topicID === topicID).sort((a, b) => a.slotIndex - b.slotIndex).flatMap(slot => {
    const lesson = state.attempts.find(a => a.lessonID === slot.lessonID && !a.completedAt)?.pinnedContent?.definition ?? state.definitions.find(d => d.id === slot.lessonID);
    return lesson ? [lesson] : [];
  });

  const activeCustomPlan = workspace.data?.studyPlans?.find(p => p.active);
  const activeTrack = learningPaths.find(p => p.id === workspace.data?.profile.pathID);

  const searchLower = searchQuery.trim().toLowerCase();
  const syllabusSource = searchLower
    ? state.definitions.filter(
        d =>
          d.title.toLowerCase().includes(searchLower) ||
          d.objective.toLowerCase().includes(searchLower) ||
          d.objectiveKey.toLowerCase().includes(searchLower),
      )
    : state.definitions.filter(d => d.topicID === topicID);

  const filteredSyllabus = syllabusSource.filter(lesson => {
    if (formatFilter !== 'all' && lesson.format !== formatFilter) return false;
    const status = state.progress.find(p => p.lessonID === lesson.id)?.status;
    if (statusFilter === 'todo' && status === 'completed') return false;
    if (statusFilter === 'practiced' && status !== 'completed') return false;
    return true;
  });

  const historyItems = state.progress.filter(p => ['completed', 'dismissed'].includes(p.status)).filter(p => {
    const definition = lessonDefinition(state, p.lessonID);
    const savedTopic = definition?.topicID ?? state.terminalRecords.find(t => t.lessonID === p.lessonID)?.topicID;
    return !savedTopic || savedTopic === topicID;
  }).sort((a, b) => (b.completedAt ?? b.dismissedAt ?? '').localeCompare(a.completedAt ?? a.dismissedAt ?? ''));
  const subtopics = new Set(state.subtopics.filter(s => s.topicID === topicID).map(s => s.id));
  const concepts = state.concepts.filter(c => subtopics.has(c.subtopicID));
  const practiced = new Set(state.attempts.filter(a => a.completedAt).flatMap(a => a.pinnedContent?.definition.conceptIDs ?? a.completedContentSnapshot?.conceptIDs ?? [])
    .concat(state.terminalRecords.filter(t => state.progress.some(p => p.lessonID === t.lessonID && p.status === 'completed')).flatMap(t => t.conceptIDs ?? [])));
  const covered = concepts.filter(c => practiced.has(c.id)).length;
  const totalStudied = state.progress.filter(p => p.status === 'completed').length;
  const started = suggested && state.progress.some(p => p.lessonID === suggested.id && p.status === 'started');
  const labels = { choices: 'Lessons & Syllabus', paths: 'Mastery plans', reviews: 'Recall practice', history: 'Study history', concepts: 'Concepts' };

  return (
    <div className="learning-page">
      <PageHeader
        eyebrow="STRUCTURED ENGINEERING MASTERY · 7+ YOE"
        title="Learning"
        description="Study Kotlin, Go, System Design, and Senior Architecture with structured study plans, production code patterns, and case-study walkthroughs."
        action={<Badge tone="success">56 lessons · available offline</Badge>}
      />
      <ErrorMessage error={query.error ?? workspace.error} />
      {route.explore && <ExploreLessons state={state} query={route.explore} />}
      <nav className="tabs page-tabs" aria-label="Learning views">
        {visibleLearningViews.map(view => (
          <button key={view} type="button" className={tab === view ? 'active' : ''} aria-pressed={tab === view} onClick={() => changeView(view)}>
            {labels[view]}
          </button>
        ))}
      </nav>

      {tab === 'choices' && (
        <>
          <div className="learning-overview">
            <section className="panel learning-next">
              <div className="row-spread">
                <p className="eyebrow">{started ? 'PICK UP WHERE YOU LEFT OFF' : 'YOUR NEXT STEP'}</p>
                {(activeCustomPlan || activeTrack) && (
                  <Badge tone="info">
                    {activeCustomPlan ? `Plan: ${activeCustomPlan.title}` : `Track: ${activeTrack?.title}`}
                  </Badge>
                )}
              </div>
              <h2>{suggested?.title ?? 'Find your next direction'}</h2>
              <p className="muted">{suggested?.objective ?? 'Explore a mastery plan or revisit your study history.'}</p>
              <div className="actions">
                {suggested ? (
                  <>
                    <button className="button primary" onClick={() => open(suggested.id, suggested.topicID)}>
                      {started ? 'Continue studying' : 'Study lesson'}
                      <ArrowRight size={16} />
                    </button>
                    <button className="button secondary" onClick={() => changeView('paths')}>
                      {activeCustomPlan || activeTrack ? 'Manage study plan' : 'Choose mastery plan'}
                    </button>
                    <span className="row-meta">
                      {state.topics.find(t => t.id === suggested.topicID)?.name} · {suggested.difficulty} · {suggested.estimatedMinutes} min
                    </span>
                  </>
                ) : (
                  <button className="button primary" onClick={() => changeView('paths')}>
                    Explore mastery plans
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </section>
            <section className="panel learning-recall">
              <Compass size={21} className="accent-text" />
              <p className="eyebrow">STUDY PROGRESS</p>
              <h2>{totalStudied} of {state.definitions.length} lessons studied</h2>
              <p className="muted">
                {practiced.size} of {state.concepts.length} engineering concepts covered across all 7 topics.
              </p>
              <button className="text-link" onClick={() => changeView('paths')}>
                {activeCustomPlan || activeTrack ? 'View active study plan' : 'Explore mastery plans'}
                <ArrowRight size={14} />
              </button>
            </section>
          </div>

          <TopicMasteryBar
            state={state}
            selectedTopicID={topicID}
            onSelectTopic={id => navigate(learningHref({ ...route, topic: id }))}
          />
        </>
      )}

      {tab !== 'paths' && (
        <section className="learning-topics" aria-label="Browse a learning topic">
          <div className="section-title">
            <h2>{tab === 'choices' ? `Active study queue · ${currentTopic?.name ?? ''}` : tab === 'history' ? 'Your study history' : 'Concept coverage'}</h2>
            <span className="row-meta">{covered} / {concepts.length} concepts studied</span>
          </div>
          <div className="topic-chips">
            {state.topics.map(t => (
              <button key={t.id} className={t.id === topicID ? 'selected' : ''} aria-pressed={t.id === topicID} onClick={() => navigate(learningHref({ ...route, topic: t.id }))}>
                {t.name}
              </button>
            ))}
          </div>
          <p className="footnote">{currentTopic?.name} · Complete lessons at your own pace to track your study coverage.</p>
        </section>
      )}

      {tab === 'paths' && <LearningPaths state={state} />}

      {tab === 'choices' && (
        <>
          <div className="lesson-grid">
            {choices.map(lesson => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                onOpen={() => open(lesson.id, lesson.topicID)}
                status={state.progress.find(p => p.lessonID === lesson.id)?.status}
              />
            ))}
          </div>
          {!choices.length && (
            <div className="panel">
              <Empty
                title="You’ve studied the active queue in this topic."
                action={
                  <button className="button secondary" onClick={() => changeView('history')}>
                    Revisit study history
                  </button>
                }
              >
                Use the complete syllabus below to revisit any lesson or choose another topic above.
              </Empty>
            </div>
          )}

          <section className="panel syllabus-explorer" aria-label="Complete topic syllabus">
            <div className="section-title">
              <div>
                <p className="eyebrow">COMPLETE TOPIC SYLLABUS</p>
                <h2>
                  {searchLower
                    ? `Search results across all topics (${filteredSyllabus.length})`
                    : `${currentTopic?.name} — Full 8-lesson study progression`}
                </h2>
              </div>
              <div className="syllabus-search-box">
                <Search size={15} />
                <input
                  type="search"
                  aria-label="Search lessons across topics"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search Kotlin, Go, RFC, idempotency, SLO…"
                />
              </div>
            </div>

            <div className="syllabus-filter-row">
              <div className="topic-chips">
                {(['all', 'learn', 'code', 'design', 'question'] as const).map(fmt => (
                  <button
                    key={fmt}
                    type="button"
                    className={formatFilter === fmt ? 'selected' : ''}
                    aria-pressed={formatFilter === fmt}
                    onClick={() => setFormatFilter(fmt)}
                  >
                    {fmt === 'all' ? 'All formats' : lessonFormatLabel(fmt)}
                  </button>
                ))}
              </div>
              <div className="topic-chips">
                {(['all', 'todo', 'practiced'] as const).map(st => (
                  <button
                    key={st}
                    type="button"
                    className={statusFilter === st ? 'selected' : ''}
                    aria-pressed={statusFilter === st}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st === 'all' ? 'All status' : st === 'todo' ? 'To study' : 'Studied'}
                  </button>
                ))}
              </div>
            </div>

            {filteredSyllabus.length > 0 ? (
              <ol className="syllabus-list">
                {filteredSyllabus.map((lesson, index) => {
                  const status = state.progress.find(p => p.lessonID === lesson.id)?.status;
                  const topicLabel = state.topics.find(t => t.id === lesson.topicID)?.name;
                  return (
                    <li key={lesson.id} className={'syllabus-row' + (status === 'completed' ? ' practiced' : status === 'started' ? ' started' : '')}>
                      <div className="syllabus-row-main">
                        <span className="syllabus-index">{index + 1}</span>
                        <div>
                          <div className="actions">
                            <strong>{lesson.title}</strong>
                            {searchLower && topicLabel && <Badge>{topicLabel}</Badge>}
                            <Badge>{lessonFormatLabel(lesson.format)}</Badge>
                            <Badge>{lesson.difficulty}</Badge>
                            {status === 'completed' && <Badge tone="success">Studied</Badge>}
                            {status === 'started' && <Badge tone="info">In progress</Badge>}
                          </div>
                          <p className="muted">{lesson.objective}</p>
                        </div>
                      </div>
                      <div className="actions">
                        <span className="row-meta">{lesson.estimatedMinutes} min</span>
                        <button
                          type="button"
                          className={'button ' + (status === 'started' ? 'primary' : 'secondary')}
                          onClick={() => open(lesson.id, lesson.topicID)}
                        >
                          {status === 'completed' ? 'Revisit lesson' : status === 'started' ? 'Continue' : 'Study'} <ArrowRight size={14} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <Empty title="No lessons match your current filters.">Clear the search query or switch format/status filters above.</Empty>
            )}
          </section>
        </>
      )}

      {tab === 'history' && <div className="panel"><SectionTitle>Study history</SectionTitle>{historyItems.length ? <ul className="simple-list">{historyItems.map(p => {
        const attempt = state.attempts.find(a => a.lessonID === p.lessonID);
        const title = attempt?.pinnedContent?.definition.title ?? attempt?.completedContentSnapshot?.title ?? state.terminalRecords.find(t => t.lessonID === p.lessonID)?.title ?? p.lessonID;
        return <li key={p.lessonID}><button className="list-link" onClick={() => open(p.lessonID)}><strong>{title}</strong><span className="row-meta">{formatDate(p.completedAt ?? p.dismissedAt!)} · Open lesson</span></button><div className="actions"><Badge tone={p.status === 'completed' ? 'success' : ''}>{p.status === 'completed' ? 'Studied' : p.status}</Badge></div></li>;
      })}</ul> : <Empty title="Your study history will live here." action={<button className="button secondary" onClick={() => changeView('choices')}>Choose a lesson</button>}>Completed and dismissed lessons stay in your history.</Empty>}</div>}
      {tab === 'concepts' && <div className="panel"><ul className="simple-list">{concepts.map(c => <li key={c.id}><span>{c.name}</span><Badge tone={practiced.has(c.id) ? 'success' : ''}>{practiced.has(c.id) ? 'Studied' : 'To study'}</Badge></li>)}</ul></div>}
    </div>
  );
}
