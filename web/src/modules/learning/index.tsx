import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Eye, RotateCcw, Search } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import type { Learning, Attempt, Definition } from '../../../shared/schema';
import { api, useCommand, navigate } from '../../lib/api';
import { useLearning } from './api';
import { useSettings } from '../settings/api';
import { PageHeader, Empty, ErrorMessage, Loading, Badge, SectionTitle, formatDate } from '../../components/ui';
import { dueReviews, learningPaths, nextLesson, lessonDefinition } from '../../../shared/workspace';
import { useWorkspace } from '../workspace/api';
import { SaveLesson, LearningPaths, ReviewQueue, ExploreLessons, TopicMasteryBar } from './journey';
import { flushAnswerDraft, MAX_ANSWER_LENGTH, restoreAnswerDraft } from './answer-draft';
import { learningHref, learningRoute, learningViews } from './navigation';
import { ContextFocus } from '../focus/context';

function LessonCard({ lesson, onOpen, status, topicName }: { lesson: Definition; onOpen: () => void; status?: string; topicName?: string }) {
  const tone = status === 'completed' ? 'success' : status === 'started' ? 'info' : '';
  const badgeLabel = status === 'completed' ? 'Practiced' : status === 'started' ? 'In progress' : lesson.format;
  return (
    <button
      className={'lesson-card' + (status === 'started' ? ' lesson-started' : '') + (status === 'completed' ? ' lesson-completed' : '')}
      onClick={onOpen}
    >
      <div className="row-spread">
        <div className="actions">
          <Badge tone={tone}>{badgeLabel}</Badge>
          {topicName && <Badge>{topicName}</Badge>}
        </div>
        <span className="row-meta">{lesson.estimatedMinutes} min</span>
      </div>
      <h3>{lesson.title}</h3>
      <p>{lesson.objective || lesson.objectiveKey}</p>
      <div className="lesson-card-footer">
        <span>
          {status === 'completed' ? 'Revisit lesson' : status === 'started' ? 'Continue lesson' : 'Start lesson'} · {lesson.difficulty}
        </span>
        <ArrowRight size={16} />
      </div>
    </button>
  );
}
export function LearningWidget() {
  const query = useLearning(), workspace = useWorkspace();
  if (query.isPending) return <Loading />;
  if (query.error) return <ErrorMessage error={query.error} />;
  const state = query.data;
  const lesson = nextLesson(state, workspace.data), due = workspace.data ? dueReviews(state, workspace.data).length : null;
  return <><div className="learning-intro"><BookOpen size={20} /><span>One useful step toward your goals</span></div>
    {lesson ? <LessonCard lesson={lesson} status={state.progress.find(p => p.lessonID === lesson.id)?.status} onOpen={() => navigate('/learning?lesson=' + encodeURIComponent(lesson.id))} /> :
      <Empty title="You have explored your available choices.">Open Learning to review your history or restore a dismissed lesson.</Empty>}
    <div className="reading-actions"><a className="text-link" href="#/learning?view=reviews">{due === null ? 'Recall practice' : `${due} reviews due`} →</a><a className="text-link" href="#/learning?view=paths">Explore learning paths →</a></div><ErrorMessage error={workspace.error} /></>;
}

// A small local draft survives route changes and failed network saves. Revision
// checks prevent another tab from silently replacing a saved response.
function useAnswer(lessonID: string, attempt: Attempt | undefined) {
  const settings = useSettings(), client = useQueryClient();
  const key = settings.data ? 'kontrol.answer.' + settings.data.instanceID + '.' + lessonID : null;
  const [answer, setAnswer] = useState<string | null>(null), [error, setError] = useState<Error | null>(null);
  const [latest, setLatest] = useState<Attempt | null>(null);
  const [status, setStatus] = useState('Saved');
  const state = useRef({ text: '', saved: '', revision: 0, ready: false, pending: null as Promise<void> | null });
  useEffect(() => {
    if (!attempt || !key || state.current.ready) return;
    let raw: string | null = null;
    try { raw = localStorage.getItem(key); } catch { /* Server answer remains available. */ }
    state.current = { ...restoreAnswerDraft(attempt, raw), ready: true };
    setAnswer(state.current.text);
    if (state.current.text !== state.current.saved) setStatus('Unsaved draft');
  }, [attempt, key]);
  function edit(text: string) {
    if (!key) return;
    state.current.text = text; setAnswer(text); setStatus('Unsaved draft');
    try { localStorage.setItem(key, JSON.stringify({ text, revision: state.current.revision })); }
    catch { setError(new Error('Browser draft storage is unavailable. Keep this page open until your answer saves.')); }
  }
  async function save(): Promise<void> {
    const s = state.current;
    if (!s.ready || !key) return;
    if (s.text === s.saved && !s.pending) return;
    setStatus('Saving…');
    try {
      await flushAnswerDraft(s, (answer, revision) => api<Attempt>('/learning/' + encodeURIComponent(lessonID) + '/answer', 'PATCH', { answer, revision }), () => {
        setError(null);
        if (s.text === s.saved) {
          try { localStorage.removeItem(key); } catch { /* The server save succeeded. */ }
          setStatus('Saved');
        } else {
          try { localStorage.setItem(key, JSON.stringify({ text: s.text, revision: s.revision })); } catch { /* The visible draft remains in memory. */ }
          setStatus('Unsaved draft');
        }
        void client.invalidateQueries({ queryKey: ['learning'] });
      });
    } catch (error) { setError(error as Error); setStatus('Not saved'); throw error; }
  }
  useEffect(() => {
    if (answer === null || answer === state.current.saved) return;
    const timeout = setTimeout(() => { void save().catch(() => {}); }, 700);
    return () => clearTimeout(timeout);
  }, [answer]);
  useEffect(() => () => { void save().catch(() => {}); }, [key]);
  async function reviewSaved() {
    try {
      const current = await api<Learning>('/learning');
      const found = current.attempts.find(a => a.lessonID === lessonID && !a.completedAt);
      if (!found) throw new Error('This lesson has moved to history. Copy your local draft before opening its saved history.');
      setLatest(found);
    } catch (error) { setError(error as Error); }
  }
  async function resolveDraft(keepLocal: boolean) {
    if (!latest || !key) return;
    state.current.saved = latest.answerDraft; state.current.revision = latest.revision;
    if (!keepLocal) {
      state.current.text = latest.answerDraft; setAnswer(latest.answerDraft); setStatus('Saved');
      try { localStorage.removeItem(key); } catch { /* Server text remains available. */ }
    }
    setLatest(null); setError(null);
    if (keepLocal) await save();
  }
  return { answer, edit, save, error: error ?? settings.error, status, latest, reviewSaved, resolveDraft };
}
function LessonWorkspace({ lessonID, state, close }: { lessonID: string; state: Learning; close: () => void }) {
  const command = useCommand<Attempt>(['learning']), action = useCommand(['learning']);
  const [acknowledged, setAcknowledged] = useState(false);
  const [working, setWorking] = useState(false), performing = useRef(false);
  const progress = state.progress.find(p => p.lessonID === lessonID);
  const historical = progress?.status === 'completed' || progress?.status === 'dismissed';
  const attempts = state.attempts.filter(a => a.lessonID === lessonID);
  const attempt = progress?.status === 'completed' ? attempts.filter(a => a.completedAt).sort((a, b) => b.completedAt!.localeCompare(a.completedAt!))[0] :
    attempts.find(a => !a.completedAt);
  const definition = attempt?.pinnedContent?.definition ??
    state.terminalRecords.find(t => t.lessonID === lessonID)?.dismissalTimeDefinition ??
    (!historical && !attempt ? state.definitions.find(d => d.id === lessonID) : undefined);
  const content = definition ?? attempt?.completedContentSnapshot;
  const draft = useAnswer(lessonID, historical ? undefined : attempt);
  useEffect(() => {
    if (!historical) command.mutate({ path: '/learning/' + encodeURIComponent(lessonID) + '/open' });
  }, [lessonID]);
  async function perform(name: string) {
    if (performing.current) return;
    performing.current = true; setWorking(true);
    try {
      await draft.save();
      await action.mutateAsync({ path: '/learning/' + encodeURIComponent(lessonID) + '/' + name, body: name === 'complete' ? { acknowledged } : {} });
      if (['complete', 'dismiss', 'restore'].includes(name)) close();
    } catch { /* Keep draft and show the mutation error. */ }
    finally { performing.current = false; setWorking(false); }
  }
  if (!content) return <div className="panel"><button className="button secondary" onClick={close}><ArrowLeft size={16} /> Back</button><ErrorMessage error={command.error ?? action.error} />
    <Empty title={historical || attempt ? 'This legacy record has no saved lesson content.' : command.error ? 'This lesson could not be opened.' : 'Opening your lesson…'}>{historical || attempt ? 'Its saved response and history remain preserved. The current definition is not substituted for what you studied.' : command.error ? 'Return to Learning and choose an available lesson.' : 'Your answer will load with its saved lesson version.'}</Empty>
    {attempt && <><h2>Your saved response</h2><pre className="saved-answer">{attempt.answerDraft || 'No response was saved.'}</pre></>}
    {progress?.status === 'dismissed' && <button className="button secondary" disabled={action.isPending} onClick={() => void perform('restore')}>Restore lesson</button>}
  </div>;
  const revealed = !!attempt?.solutionRevealedAt || progress?.status === 'completed';
  return <div className="lesson-workspace"><div className="toolbar"><button className="button secondary" disabled={working} onClick={async () => { try { await draft.save(); close(); } catch { /* Keep current page. */ } }}><ArrowLeft size={16} /> Back to Learning</button>
    <div className="actions"><Badge>{content.format}</Badge><Badge>{content.difficulty}</Badge>{historical && <Badge tone="success">{progress?.status}</Badge>}</div></div>
    <div className="panel lesson-content"><p className="eyebrow">{definition?.topicID ?? 'YOUR LEARNING HISTORY'}{definition && ' / ' + definition.estimatedMinutes + ' MIN'}</p><h1>{content.title}</h1><div className="actions"><SaveLesson lessonID={lessonID} /><ContextFocus kind="lesson" id={lessonID} minutes={definition?.estimatedMinutes} label="Focus on this lesson" /></div>
      <section><h2>The idea</h2><div className="prose-text">{content.explanation}</div></section>
      <section><h2>A worked example</h2><pre className="lesson-code">{content.workedExample}</pre></section>
      <section><h2>Your turn</h2><div className="prose-text">{content.exercise}</div></section>
      {historical ? <section><h2>Your saved response</h2><pre className="saved-answer">{attempt?.answerDraft || 'No response was saved.'}</pre></section> :
        <section><div className="row-spread"><h2>Your response</h2><span className="row-meta" role="status">{draft.answer === null ? 'Loading your saved response…' : draft.status}</span></div>
          <textarea className="answer-input" aria-label="Your lesson response" rows={9} maxLength={MAX_ANSWER_LENGTH} value={draft.answer ?? ''} disabled={draft.answer === null || working} onChange={e => draft.edit(e.target.value)} placeholder="Think it through. This is a space to practice." />
          <ErrorMessage error={draft.error} /><div className="actions"><button className="button secondary" disabled={draft.answer === null || working || draft.status === 'Saving…'} onClick={() => { void draft.save().catch(() => {}); }}>Save response</button>
            {draft.error && <button className="button secondary" disabled={working} onClick={() => void draft.reviewSaved()}>Review saved response</button>}</div>
          {draft.latest && <div className="confirmation"><h3>Currently saved on this Mac</h3><pre className="saved-answer">{draft.latest.answerDraft || 'Empty response'}</pre>
            <p>Your local draft is still in the editor above. Choose which response to keep.</p><div className="actions">
              <button className="button primary" disabled={working || draft.status === 'Saving…'} onClick={() => void draft.resolveDraft(true).catch(() => {})}>Save my draft instead</button>
              <button className="button secondary" disabled={working || draft.status === 'Saving…'} onClick={() => void draft.resolveDraft(false)}>Use saved response</button></div></div>}</section>}
      {revealed ? <section className="solution"><div className="eyebrow">REFERENCE SOLUTION</div><pre className="lesson-code">{content.referenceAnswer}</pre>
        <h3>Self-check</h3><ul>{content.selfCheckCriteria.map((criterion, i) => <li key={i}>{criterion}</li>)}</ul>
        {!historical && <label className="checkbox-label"><input type="checkbox" checked={acknowledged} onChange={e => setAcknowledged(e.target.checked)} /> I have compared my response with the reference and reviewed the criteria.</label>}</section> :
        !historical && <button className="button secondary" onClick={() => void perform('reveal')} disabled={working || draft.answer === null}><Eye size={16} /> Reveal solution</button>}
      <ErrorMessage error={command.error ?? action.error} />
      <div className="lesson-bottom"><div className="actions">{!historical && <>
        <button className="button primary" disabled={!revealed || !acknowledged || working || draft.answer === null} onClick={() => void perform('complete')}><Check size={16} />{working ? 'Saving progress…' : 'Complete lesson'}</button>
        <button className="button secondary" disabled={working || draft.answer === null} onClick={() => void perform('dismiss')}>Dismiss for now</button></>}
        {progress?.status === 'dismissed' && <button className="button primary" disabled={working} onClick={() => void perform('restore')}>Restore lesson</button>}</div>
      </div>
      <p className="footnote">Completion records your own practice. It is not an assessment score.</p>
    </div></div>;
}
export function LearningPage() {
  const query = useLearning(), workspace = useWorkspace();
  const route = learningRoute(window.location.hash), tab = route.view;
  const [searchQuery, setSearchQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<'all' | 'learn' | 'code' | 'design' | 'question'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'practiced'>('all');

  if (query.isPending) return <Loading />;
  if (!query.data) return <ErrorMessage error={query.error} />;
  const state = query.data, suggested = nextLesson(state, workspace.data);
  const currentTopic = state.topics.find(t => t.id === route.topic) ?? state.topics.find(t => t.id === suggested?.topicID) ?? state.topics[0];
  const topicID = currentTopic?.id;
  const changeView = (view: typeof tab) => navigate(learningHref({ view, topic: topicID, explore: route.explore }));
  const open = (lesson: string, lessonTopic?: string) => navigate(learningHref({ ...route, topic: lessonTopic ?? topicID, lesson }));
  if (route.lesson) return <LessonWorkspace key={route.lesson} lessonID={route.lesson} state={state}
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
  const due = workspace.data ? dueReviews(state, workspace.data).length : null;
  const started = suggested && state.progress.some(p => p.lessonID === suggested.id && p.status === 'started');
  const labels = { choices: 'Lessons & Syllabus', paths: 'Mastery plans', reviews: 'Recall practice', history: 'History', concepts: 'Concepts' };

  return (
    <div className="learning-page">
      <PageHeader
        eyebrow="STRUCTURED ENGINEERING MASTERY · 7+ YOE"
        title="Learning"
        description="Master Kotlin, Go, System Design, and Senior Architecture with structured study plans, hands-on design exercises, and spaced recall."
        action={<Badge tone="success">56 lessons · available offline</Badge>}
      />
      <ErrorMessage error={query.error ?? workspace.error} />
      {route.explore && <ExploreLessons state={state} query={route.explore} />}
      <nav className="tabs page-tabs" aria-label="Learning views">
        {learningViews.map(view => (
          <button key={view} type="button" className={tab === view ? 'active' : ''} aria-pressed={tab === view} onClick={() => changeView(view)}>
            {labels[view]}
            {view === 'reviews' && due !== null && due > 0 && <span className="tab-count">{due}</span>}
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
              <p className="muted">{suggested?.objective ?? 'Explore a mastery plan or revisit your saved practice.'}</p>
              <div className="actions">
                {suggested ? (
                  <>
                    <button className="button primary" onClick={() => open(suggested.id, suggested.topicID)}>
                      {started ? 'Continue lesson' : 'Start lesson'}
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
              <RotateCcw size={21} className="accent-text" />
              <p className="eyebrow">MAKE IT STICK</p>
              <h2>{due === null ? 'Recall practice' : due > 0 ? `${due} ${due === 1 ? 'review' : 'reviews'} ready` : 'You’re up to date'}</h2>
              <p className="muted">
                {due ? 'Bring an idea back from memory, then check your understanding.' : 'Completed lessons return here for practice after one day.'}
              </p>
              <button className="text-link" onClick={() => changeView('reviews')}>
                {due ? 'Start a review' : 'View recall practice'}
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

      {!['paths', 'reviews'].includes(tab) && (
        <section className="learning-topics" aria-label="Browse a learning topic">
          <div className="section-title">
            <h2>{tab === 'choices' ? `Active queue · ${currentTopic?.name ?? ''}` : tab === 'history' ? 'Your saved practice' : 'Concept coverage'}</h2>
            <span className="row-meta">{covered} / {concepts.length} concepts practiced</span>
          </div>
          <div className="topic-chips">
            {state.topics.map(t => (
              <button key={t.id} className={t.id === topicID ? 'selected' : ''} aria-pressed={t.id === topicID} onClick={() => navigate(learningHref({ ...route, topic: t.id }))}>
                {t.name}
              </button>
            ))}
          </div>
          <p className="footnote">{currentTopic?.name} · Practice records your progress, not a mastery score.</p>
        </section>
      )}

      {tab === 'paths' && <LearningPaths state={state} />}
      {tab === 'reviews' && <ReviewQueue state={state} />}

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
                title="You’ve completed the active queue in this topic."
                action={
                  <button className="button secondary" onClick={() => changeView('history')}>
                    Revisit saved practice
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
                    : `${currentTopic?.name} — Full 8-lesson mastery progression`}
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
                    {fmt === 'all' ? 'All formats' : fmt}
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
                    {st === 'all' ? 'All status' : st === 'todo' ? 'Unpracticed' : 'Practiced'}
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
                            <Badge>{lesson.format}</Badge>
                            <Badge>{lesson.difficulty}</Badge>
                            {status === 'completed' && <Badge tone="success">Practiced</Badge>}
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
                          {status === 'completed' ? 'Review work' : status === 'started' ? 'Continue' : 'Study'} <ArrowRight size={14} />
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

      {tab === 'history' && <div className="panel"><SectionTitle>Saved practice</SectionTitle>{historyItems.length ? <ul className="simple-list">{historyItems.map(p => {
        const attempt = state.attempts.find(a => a.lessonID === p.lessonID);
        const title = attempt?.pinnedContent?.definition.title ?? attempt?.completedContentSnapshot?.title ?? state.terminalRecords.find(t => t.lessonID === p.lessonID)?.title ?? p.lessonID;
        return <li key={p.lessonID}><button className="list-link" onClick={() => open(p.lessonID)}><strong>{title}</strong><span className="row-meta">{formatDate(p.completedAt ?? p.dismissedAt!)} · Open saved work</span></button><div className="actions">{p.status === 'completed' && lessonDefinition(state, p.lessonID) && <a className="text-link" href={learningHref({ view: 'reviews', topic: topicID, review: p.lessonID })}>Practice recall →</a>}<Badge tone={p.status === 'completed' ? 'success' : ''}>{p.status}</Badge></div></li>;
      })}</ul> : <Empty title="Your practice will live here." action={<button className="button secondary" onClick={() => changeView('choices')}>Choose a lesson</button>}>Completed and dismissed lessons stay in your history.</Empty>}</div>}
      {tab === 'concepts' && <div className="panel"><ul className="simple-list">{concepts.map(c => <li key={c.id}><span>{c.name}</span><Badge tone={practiced.has(c.id) ? 'success' : ''}>{practiced.has(c.id) ? 'Practiced' : 'Not yet practiced'}</Badge></li>)}</ul></div>}
    </div>
  );
}
