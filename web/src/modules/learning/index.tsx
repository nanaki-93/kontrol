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
  const activeCustomPlan = workspace.data?.studyPlans?.find(p => p.active);
  const activeTrack = learningPaths.find(p => p.id === workspace.data?.profile.pathID);
  const topicName = lesson ? state.topics.find(t => t.id === lesson.topicID)?.name : undefined;
  return (
    <>
      <div className="row-spread learning-intro">
        <span className="actions">
          <BookOpen size={20} />
          <span>{activeCustomPlan ? `Active plan: ${activeCustomPlan.title}` : activeTrack ? `Track: ${activeTrack.title}` : 'One useful step toward your goals'}</span>
        </span>
        {due !== null && due > 0 && <Badge tone="warning">{due} due</Badge>}
      </div>
      {lesson ? (
        <LessonCard
          lesson={lesson}
          topicName={topicName}
          status={state.progress.find(p => p.lessonID === lesson.id)?.status}
          onOpen={() => navigate('/learning?lesson=' + encodeURIComponent(lesson.id))}
        />
      ) : (
        <Empty title="You have explored your available choices.">Open Learning to review your history or restore a dismissed lesson.</Empty>
      )}
      <div className="reading-actions">
        <a className="text-link" href="#/learning?view=reviews">{due === null ? 'Recall practice' : `${due} reviews due`} →</a>
        <a className="text-link" href="#/learning?view=paths">Mastery plans & study planner →</a>
      </div>
      <ErrorMessage error={workspace.error} />
    </>
  );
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
const ANSWER_OUTLINES = [
  { label: '+ Trade-offs & failure modes', snippet: '## Trade-offs & Failure Modes\n- Chosen approach & why:\n- Main alternative rejected:\n- Degraded / failure behavior:\n' },
  { label: '+ Capacity & latency math', snippet: '## Quantitative Bounds\n- Peak throughput / QPS:\n- Latency budget (p95 / p99):\n- Storage / memory footprint:\n' },
  { label: '+ Concurrency & cancellation', snippet: '## Concurrency & Cancellation Invariants\n- Ownership / scope boundary:\n- Cancellation & deadline propagation:\n- Backpressure / resource cap:\n' },
  { label: '+ Rollout & rollback guardrails', snippet: '## Rollout & Verification\n- Expand / shadow-read step:\n- SLO / error-budget abort trigger:\n- Instant rollback path:\n' },
] as const;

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
  const [acknowledged, setAcknowledged] = useState(false);
  const [checkedCriteria, setCheckedCriteria] = useState<number[]>([]);
  const [splitLayout, setSplitLayout] = useState(true);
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
  const draft = useAnswer(lessonID, historical ? undefined : attempt);

  useEffect(() => {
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

  async function jumpToLesson(target: Definition) {
    if (working) return;
    try {
      await draft.save();
    } catch {
      /* Allow navigation if draft cannot be flushed or is clean. */
    }
    onSelectLesson(target.id, target.topicID);
  }

  async function perform(name: string, goNextAfter = false) {
    if (performing.current) return;
    performing.current = true; setWorking(true);
    try {
      await draft.save();
      await action.mutateAsync({
        path: '/learning/' + encodeURIComponent(lessonID) + '/' + name,
        body: name === 'complete' ? { acknowledged: true } : {},
      });
      if (goNextAfter && nextSeqLesson) {
        onSelectLesson(nextSeqLesson.id, nextSeqLesson.topicID);
      } else if (['complete', 'dismiss', 'restore'].includes(name)) {
        close();
      }
    } catch { /* Keep draft and show the mutation error. */ }
    finally { performing.current = false; setWorking(false); }
  }

  function toggleCriterion(index: number, total: number) {
    setCheckedCriteria(current => {
      const next = current.includes(index) ? current.filter(i => i !== index) : [...current, index];
      if (next.length === total && total > 0) setAcknowledged(true);
      return next;
    });
  }

  function checkAllCriteria(total: number) {
    setCheckedCriteria(Array.from({ length: total }, (_, i) => i));
    setAcknowledged(true);
  }

  function insertOutline(snippet: string) {
    if (draft.answer === null || working) return;
    const current = draft.answer.trimEnd();
    draft.edit(current ? `${current}\n\n${snippet}` : snippet);
  }

  if (!content) return <div className="panel"><button className="button secondary" onClick={close}><ArrowLeft size={16} /> Back</button><ErrorMessage error={command.error ?? action.error} />
    <Empty title={historical || attempt ? 'This legacy record has no saved lesson content.' : command.error ? 'This lesson could not be opened.' : 'Opening your lesson…'}>{historical || attempt ? 'Its saved response and history remain preserved. The current definition is not substituted for what you studied.' : command.error ? 'Return to Learning and choose an available lesson.' : 'Your answer will load with its saved lesson version.'}</Empty>
    {attempt && <><h2>Your saved response</h2><pre className="saved-answer">{attempt.answerDraft || 'No response was saved.'}</pre></>}
    {progress?.status === 'dismissed' && <button className="button secondary" disabled={action.isPending} onClick={() => void perform('restore')}>Restore lesson</button>}
  </div>;

  const revealed = !!attempt?.solutionRevealedAt || progress?.status === 'completed';
  const topicName = state.topics.find(t => t.id === definition?.topicID)?.name ?? definition?.topicID ?? 'YOUR LEARNING HISTORY';

  return (
    <div className={'lesson-workspace' + (splitLayout ? ' lesson-workspace-split' : '')}>
      <div className="toolbar">
        <div className="actions">
          <button
            className="button secondary"
            disabled={working}
            onClick={async () => {
              try { await draft.save(); close(); } catch { /* Keep current page. */ }
            }}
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
            <button type="button" className="button secondary" disabled={working} onClick={() => void jumpToLesson(prevLesson)}>
              ← Prev
            </button>
          )}
          {nextSeqLesson && (
            <button type="button" className="button secondary" disabled={working} onClick={() => void jumpToLesson(nextSeqLesson)}>
              Next →
            </button>
          )}
          <button
            type="button"
            className="button secondary"
            aria-pressed={splitLayout}
            onClick={() => setSplitLayout(v => !v)}
          >
            {splitLayout ? 'Single column' : 'Split workbench'}
          </button>
          <Badge>{content.format}</Badge>
          <Badge>{content.difficulty}</Badge>
          {historical && <Badge tone="success">{progress?.status}</Badge>}
        </div>
      </div>

      <div className="panel lesson-header-panel">
        <div className="row-spread">
          <p className="eyebrow">
            {topicName.toUpperCase()}
            {definition && ` · ${definition.estimatedMinutes} MIN · ${definition.objectiveKey}`}
          </p>
          <div className="actions">
            <SaveLesson lessonID={lessonID} />
            <ContextFocus kind="lesson" id={lessonID} minutes={definition?.estimatedMinutes} label="Focus on this lesson" />
          </div>
        </div>
        <h1>{content.title}</h1>
        {definition?.objective && <p className="lesson-objective-lead">{definition.objective}</p>}
      </div>

      <div className={splitLayout ? 'lesson-workbench-grid' : 'lesson-single-stack'}>
        <div className="panel lesson-content lesson-study-column">
          <section>
            <div className="eyebrow">STEP 1 · CORE ENGINEERING MODEL</div>
            <h2>The idea</h2>
            <div className="prose-text">{content.explanation}</div>
          </section>
          <section>
            <div className="eyebrow">STEP 2 · PRODUCTION PATTERN</div>
            <h2>A worked example</h2>
            <pre className="lesson-code">{content.workedExample}</pre>
          </section>
          <section>
            <div className="eyebrow">STEP 3 · SCENARIO & PROMPT</div>
            <h2>Your turn</h2>
            <div className="prose-text lesson-exercise-callout">{content.exercise}</div>
          </section>
        </div>

        <div className="panel lesson-content lesson-practice-column">
          {historical ? (
            <section>
              <h2>Your saved response</h2>
              <pre className="saved-answer">{attempt?.answerDraft || 'No response was saved.'}</pre>
            </section>
          ) : (
            <section>
              <div className="row-spread">
                <div>
                  <div className="eyebrow">STEP 4 · ACTIVE PRACTICE</div>
                  <h2>Your response</h2>
                </div>
                <span className="row-meta" role="status">
                  {draft.answer === null ? 'Loading your saved response…' : draft.status}
                </span>
              </div>

              <div className="answer-template-bar" aria-label="Insert answer outline">
                <span className="row-meta">Insert structure:</span>
                {ANSWER_OUTLINES.map(outline => (
                  <button
                    key={outline.label}
                    type="button"
                    className="template-chip"
                    disabled={draft.answer === null || working}
                    onClick={() => insertOutline(outline.snippet)}
                  >
                    {outline.label}
                  </button>
                ))}
              </div>

              <textarea
                className="answer-input"
                aria-label="Your lesson response"
                rows={splitLayout ? 12 : 9}
                maxLength={MAX_ANSWER_LENGTH}
                value={draft.answer ?? ''}
                disabled={draft.answer === null || working}
                onChange={e => draft.edit(e.target.value)}
                onKeyDown={e => {
                  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
                    e.preventDefault();
                    void draft.save().catch(() => {});
                  } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    e.preventDefault();
                    if (!revealed) void perform('reveal');
                    else if (acknowledged) void perform('complete');
                  }
                }}
                placeholder="Write your code, design trade-offs, failure modes, or quantitative assumptions here. (Cmd/Ctrl+S to save, Cmd/Ctrl+Enter to reveal/complete)"
              />
              <ErrorMessage error={draft.error} />
              <div className="actions">
                <button
                  className="button secondary"
                  disabled={draft.answer === null || working || draft.status === 'Saving…'}
                  onClick={() => { void draft.save().catch(() => {}); }}
                >
                  Save response
                </button>
                {!revealed && (
                  <button
                    className="button primary"
                    onClick={() => void perform('reveal')}
                    disabled={working || draft.answer === null}
                  >
                    <Eye size={16} /> Reveal reference solution
                  </button>
                )}
                {draft.error && (
                  <button className="button secondary" disabled={working} onClick={() => void draft.reviewSaved()}>
                    Review saved response
                  </button>
                )}
              </div>
              {draft.latest && (
                <div className="confirmation">
                  <h3>Currently saved on this Mac</h3>
                  <pre className="saved-answer">{draft.latest.answerDraft || 'Empty response'}</pre>
                  <p>Your local draft is still in the editor above. Choose which response to keep.</p>
                  <div className="actions">
                    <button
                      className="button primary"
                      disabled={working || draft.status === 'Saving…'}
                      onClick={() => void draft.resolveDraft(true).catch(() => {})}
                    >
                      Save my draft instead
                    </button>
                    <button
                      className="button secondary"
                      disabled={working || draft.status === 'Saving…'}
                      onClick={() => void draft.resolveDraft(false)}
                    >
                      Use saved response
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {revealed && (
            <section className="solution">
              <div className="eyebrow">REFERENCE SOLUTION</div>
              <pre className="lesson-code">{content.referenceAnswer}</pre>
              <div className="row-spread">
                <h3>Self-check criteria ({checkedCriteria.length}/{content.selfCheckCriteria.length})</h3>
                {!historical && checkedCriteria.length < content.selfCheckCriteria.length && (
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => checkAllCriteria(content.selfCheckCriteria.length)}
                  >
                    Check all & acknowledge
                  </button>
                )}
              </div>
              <ul className="self-check-list">
                {content.selfCheckCriteria.map((criterion, i) => {
                  const isChecked = historical || acknowledged || checkedCriteria.includes(i);
                  return (
                    <li key={i}>
                      {!historical ? (
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleCriterion(i, content.selfCheckCriteria.length)}
                          />
                          <span>{criterion}</span>
                        </label>
                      ) : (
                        <span>{criterion}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
              {!historical && (
                <label className="checkbox-label self-check-confirm">
                  <input
                    type="checkbox"
                    checked={acknowledged}
                    onChange={e => setAcknowledged(e.target.checked)}
                  />
                  <strong>I have compared my response with the reference and reviewed the criteria.</strong>
                </label>
              )}
            </section>
          )}

          <ErrorMessage error={command.error ?? action.error} />
          <div className="lesson-bottom">
            <div className="actions">
              {!historical && (
                <>
                  <button
                    className="button primary"
                    disabled={!revealed || !acknowledged || working || draft.answer === null}
                    onClick={() => void perform('complete', false)}
                  >
                    <Check size={16} />
                    {working ? 'Saving progress…' : 'Complete lesson'}
                  </button>
                  {nextSeqLesson && (
                    <button
                      className="button secondary"
                      disabled={!revealed || !acknowledged || working || draft.answer === null}
                      onClick={() => void perform('complete', true)}
                    >
                      Complete & next lesson <ArrowRight size={15} />
                    </button>
                  )}
                  <button
                    className="button secondary"
                    disabled={working || draft.answer === null}
                    onClick={() => void perform('dismiss')}
                  >
                    Dismiss for now
                  </button>
                </>
              )}
              {progress?.status === 'dismissed' && (
                <button className="button primary" disabled={working} onClick={() => void perform('restore')}>
                  Restore lesson
                </button>
              )}
            </div>
          </div>
          <p className="footnote">Completion records your own practice. It is not an assessment score.</p>
        </div>
      </div>
    </div>
  );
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
