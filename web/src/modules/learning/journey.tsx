import { useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Bookmark, Check, Compass, Edit2, Plus, Sparkles, Target, Trash2 } from 'lucide-react';
import {
  dueReviews,
  learningPaths,
  lessonDefinition,
  relatedLessons,
  topicMasterySummary,
  type StudyPlan,
  type StudyPlanDraft,
  type WorkspaceProfile,
} from '../../../shared/workspace';
import type { Definition, Learning } from '../../../shared/schema';
import { Badge, Empty, ErrorMessage, Loading, formatDate } from '../../components/ui';
import { useWorkspace, useWorkspaceCommand } from '../workspace/api';
import { NoteEditor } from '../workspace/notes';
import { learningHref } from './navigation';
import { z } from 'zod';
import { usePersistentDraft, DraftStatus } from '../../lib/persistent-draft';
import { CollectionPicker } from '../workspace/collections';

const recallDraftSchema = z.string().max(20_000);

export function lessonFormatLabel(format: Definition['format']): string {
  return format === 'question' ? 'case study' : format;
}

export function formatStudyScenario(exercise: string): string {
  return exercise.replace(/\*\*What to write in your response:\*\*/gi, '**Key points to analyze in the walkthrough:**');
}

function renderInlineTokens(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={idx} className="lesson-inline-code">{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

export function LessonProse({ text, className = '' }: { text: string; className?: string }) {
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <div className={('prose-text lesson-prose ' + className).trim()}>
      {blocks.map((block, bIdx) => {
        const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
        const groups: (
          | { kind: 'p'; text: string }
          | { kind: 'ul'; items: string[] }
          | { kind: 'ol'; items: string[] }
        )[] = [];
        for (const line of lines) {
          const ulMatch = line.match(/^[-•]\s+(.*)/);
          const olMatch = line.match(/^\d+\.\s+(.*)/);
          if (ulMatch) {
            const last = groups.at(-1);
            if (last?.kind === 'ul') last.items.push(ulMatch[1]);
            else groups.push({ kind: 'ul', items: [ulMatch[1]] });
          } else if (olMatch) {
            const last = groups.at(-1);
            if (last?.kind === 'ol') last.items.push(olMatch[1]);
            else groups.push({ kind: 'ol', items: [olMatch[1]] });
          } else {
            groups.push({ kind: 'p', text: line });
          }
        }
        return (
          <div key={bIdx} className="lesson-prose-block">
            {groups.map((g, gIdx) =>
              g.kind === 'ul' ? (
                <ul key={gIdx} className="lesson-prose-list">
                  {g.items.map((item, i) => (
                    <li key={i}>{renderInlineTokens(item)}</li>
                  ))}
                </ul>
              ) : g.kind === 'ol' ? (
                <ol key={gIdx} className="lesson-prose-list">
                  {g.items.map((item, i) => (
                    <li key={i}>{renderInlineTokens(item)}</li>
                  ))}
                </ol>
              ) : (
                <p key={gIdx}>{renderInlineTokens(g.text)}</p>
              ),
            )}
          </div>
        );
      })}
    </div>
  );
}

export function SaveLesson({ lessonID }: { lessonID: string }) {
  const query = useWorkspace(), command = useWorkspaceCommand(), saved = query.data?.savedLessons.includes(lessonID);
  return (
    <div className="actions">
      <button
        className="text-link"
        aria-pressed={!!saved}
        disabled={!query.data || command.isPending}
        onClick={() => command.mutate({ path: '/lessons/' + encodeURIComponent(lessonID), method: 'PUT', body: { saved: !saved } })}
      >
        <Bookmark size={14} />
        {saved ? 'Saved to library' : 'Save lesson'}
      </button>
      <CollectionPicker item={{ kind: 'lesson', id: lessonID }} />
      <ErrorMessage error={command.error ?? query.error} />
    </div>
  );
}

export function TopicMasteryBar({
  state,
  selectedTopicID,
  onSelectTopic,
}: {
  state: Learning;
  selectedTopicID?: string;
  onSelectTopic: (topicID: string) => void;
}) {
  const workspace = useWorkspace();
  const summaries = topicMasterySummary(state, workspace.data);
  const totalLessons = summaries.reduce((sum, s) => sum + s.totalLessons, 0);
  const totalCompleted = summaries.reduce((sum, s) => sum + s.completedLessons, 0);

  return (
    <section className="panel mastery-matrix-panel" aria-label="Topic mastery overview">
      <div className="section-title">
        <div>
          <p className="eyebrow">ENGINEERING CURRICULUM · 7 TOPICS</p>
          <h2>Topic mastery matrix</h2>
        </div>
        <div className="actions">
          <Badge tone={totalCompleted > 0 ? 'success' : ''}>
            {totalCompleted} / {totalLessons} lessons studied
          </Badge>
        </div>
      </div>
      <div className="mastery-topic-grid">
        {summaries.map(summary => {
          const isSelected = summary.topicID === selectedTopicID;
          const pct = summary.totalLessons ? Math.round((summary.completedLessons / summary.totalLessons) * 100) : 0;
          return (
            <button
              key={summary.topicID}
              type="button"
              className={'mastery-topic-card' + (isSelected ? ' selected' : '')}
              aria-pressed={isSelected}
              onClick={() => onSelectTopic(summary.topicID)}
            >
              <div className="row-spread">
                <strong>{summary.name}</strong>
                <Badge tone={summary.completedLessons === summary.totalLessons && summary.totalLessons > 0 ? 'success' : summary.startedLessons > 0 || summary.completedLessons > 0 ? 'info' : ''}>
                  {summary.completedLessons}/{summary.totalLessons}
                </Badge>
              </div>
              <progress
                className="weekly-progress"
                value={summary.completedLessons}
                max={summary.totalLessons || 1}
                aria-label={`${summary.name} mastery progress`}
              />
              <div className="mastery-topic-meta">
                <span>{summary.practicedConcepts}/{summary.totalConcepts} concepts · {pct}%</span>
                <span>{summary.remainingMinutes > 0 ? `${summary.remainingMinutes}m left` : 'Complete'}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

interface PlanEditorProps {
  state: Learning;
  initialPlan?: StudyPlan | null;
  initialDraft?: StudyPlanDraft | null;
  onClose: () => void;
}

function StudyPlanBuilder({ state, initialPlan, initialDraft, onClose }: PlanEditorProps) {
  const command = useWorkspaceCommand();
  const base: StudyPlanDraft = initialPlan
    ? {
        title: initialPlan.title,
        targetRole: initialPlan.targetRole,
        targetDate: initialPlan.targetDate,
        weeklyTarget: initialPlan.weeklyTarget,
        topicIDs: initialPlan.topicIDs,
        lessonIDs: initialPlan.lessonIDs,
        notes: initialPlan.notes,
        active: initialPlan.active,
      }
    : initialDraft ?? {
        title: 'Japan Senior Backend & System Design Plan',
        targetRole: 'Senior Backend Engineer — Japan (7+ YoE)',
        targetDate: null,
        weeklyTarget: 4,
        topicIDs: ['kotlin', 'architecture', 'design'],
        lessonIDs: state.definitions
          .filter(d => ['kotlin', 'architecture', 'design'].includes(d.topicID))
          .slice(0, 9)
          .map(d => d.id),
        notes: 'Focus on structured concurrency, RFC/Ringi alignment, zero-downtime migrations, and quantitative system design defense.',
        active: true,
      };

  const [title, setTitle] = useState(base.title);
  const [targetRole, setTargetRole] = useState(base.targetRole);
  const [targetDate, setTargetDate] = useState(base.targetDate ?? '');
  const [weeklyTarget, setWeeklyTarget] = useState(base.weeklyTarget);
  const [lessonIDs, setLessonIDs] = useState<string[]>(base.lessonIDs);
  const [notes, setNotes] = useState(base.notes);
  const [active, setActive] = useState(base.active);
  const [filterTopic, setFilterTopic] = useState<string>(base.topicIDs[0] ?? state.topics[0]?.id ?? 'kotlin');

  const completed = new Set(state.progress.filter(p => p.status === 'completed').map(p => p.lessonID));
  const byID = new Map(state.definitions.map(d => [d.id, d]));

  function applyBlueprint(preset: 'japan-kotlin-senior' | 'japan-go-senior' | 'full-topic') {
    if (preset === 'japan-kotlin-senior') {
      const ids = state.definitions
        .filter(d => ['kotlin', 'architecture', 'design'].includes(d.topicID))
        .map(d => d.id);
      setTitle('Japan Senior Kotlin & Architecture Mastery (7+ YoE)');
      setTargetRole('Senior / Staff Backend Engineer — Tokyo');
      setWeeklyTarget(5);
      setLessonIDs(ids);
      setNotes('Master Kotlin coroutines/Flow, Japan RFC/Ringi consensus, JST/JPY ledger boundaries, and distributed system design.');
    } else if (preset === 'japan-go-senior') {
      const ids = state.definitions
        .filter(d => ['go', 'design', 'architecture', 'perf'].includes(d.topicID))
        .map(d => d.id);
      setTitle('Japan Senior Go & Distributed Systems Mastery (7+ YoE)');
      setTargetRole('Senior Go / Platform Engineer — Tokyo');
      setWeeklyTarget(5);
      setLessonIDs(ids);
      setNotes('Master Go concurrency & leak diagnosis, tail-latency budgets, idempotent APIs, and Tokyo production architecture.');
    } else {
      const topic = state.topics.find(t => t.id === filterTopic);
      const ids = state.definitions.filter(d => d.topicID === filterTopic).map(d => d.id);
      setTitle(`Master ${topic?.name ?? filterTopic} — Complete Track`);
      setTargetRole('Senior Software Engineer');
      setWeeklyTarget(4);
      setLessonIDs(ids);
    }
  }

  function toggleLesson(id: string) {
    setLessonIDs(current => (current.includes(id) ? current.filter(item => item !== id) : [...current, id]));
  }

  function addTopicLessons(topicID: string, onlyUnpracticed: boolean) {
    const matching = state.definitions
      .filter(d => d.topicID === topicID && (!onlyUnpracticed || !completed.has(d.id)))
      .map(d => d.id);
    setLessonIDs(current => Array.from(new Set([...current, ...matching])));
  }

  function moveLesson(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= lessonIDs.length) return;
    setLessonIDs(current => {
      const copy = [...current];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim() || !lessonIDs.length) return;
    const derivedTopics = Array.from(new Set(lessonIDs.map(id => byID.get(id)?.topicID).filter((t): t is string => !!t)));
    const payload: StudyPlanDraft = {
      title: title.trim(),
      targetRole: targetRole.trim(),
      targetDate: targetDate.trim() || null,
      weeklyTarget: Math.max(1, Math.min(21, Number(weeklyTarget) || 4)),
      topicIDs: derivedTopics.length ? derivedTopics : ['kotlin'],
      lessonIDs,
      notes,
      active,
    };
    try {
      if (initialPlan) {
        await command.mutateAsync({
          path: '/study-plans/' + encodeURIComponent(initialPlan.id),
          method: 'PUT',
          body: { ...payload, expectedRecordRevision: initialPlan.revision },
        });
      } else {
        await command.mutateAsync({
          path: '/study-plans',
          method: 'POST',
          body: payload,
        });
      }
      onClose();
    } catch {
      /* Preserve form state on validation or conflict error. */
    }
  }

  const topicLessons = state.definitions.filter(d => d.topicID === filterTopic);
  const selectedDefinitions = lessonIDs.map(id => byID.get(id)).filter((d): d is Definition => !!d);
  const totalMinutes = selectedDefinitions.reduce((sum, d) => sum + d.estimatedMinutes, 0);
  const remainingCount = selectedDefinitions.filter(d => !completed.has(d.id)).length;
  const estWeeks = Math.max(1, Math.ceil(remainingCount / Math.max(1, weeklyTarget)));

  return (
    <form className="panel editor study-plan-builder" onSubmit={event => void submit(event)}>
      <div className="section-title">
        <div>
          <p className="eyebrow">{initialPlan ? 'EDIT STUDY PLAN' : 'CREATE CUSTOM MASTERY PLAN'}</p>
          <h2>{initialPlan ? `Editing: ${initialPlan.title}` : 'Design your engineering study plan'}</h2>
        </div>
        <button type="button" className="button secondary" onClick={onClose}>
          Cancel
        </button>
      </div>

      <div className="plan-blueprint-bar">
        <span className="row-meta">Quick 1-click blueprints:</span>
        <button type="button" className="button secondary" onClick={() => applyBlueprint('japan-kotlin-senior')}>
          <Sparkles size={14} /> Japan Senior: Kotlin + Arch + Design (24 lessons)
        </button>
        <button type="button" className="button secondary" onClick={() => applyBlueprint('japan-go-senior')}>
          <Sparkles size={14} /> Japan Senior: Go + Systems + Perf (32 lessons)
        </button>
        <button type="button" className="button secondary" onClick={() => applyBlueprint('full-topic')}>
          <Target size={14} /> All 8 in current topic ({state.topics.find(t => t.id === filterTopic)?.name})
        </button>
      </div>

      <div className="form-grid">
        <label>
          Plan title
          <input
            required
            maxLength={160}
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g., Japan Senior Kotlin & Distributed Systems Plan"
          />
        </label>
        <label>
          Target role / career goal
          <input
            maxLength={160}
            value={targetRole}
            onChange={e => setTargetRole(e.target.value)}
            placeholder="e.g., Senior Backend Engineer — Tokyo (7+ YoE)"
          />
        </label>
      </div>

      <div className="form-grid">
        <label>
          Weekly pace (lessons / week)
          <input
            type="number"
            min={1}
            max={21}
            required
            value={weeklyTarget}
            onChange={e => setWeeklyTarget(Number(e.target.value))}
          />
        </label>
        <label>
          Target completion date (optional, YYYY-MM-DD)
          <input
            type="date"
            value={targetDate}
            onChange={e => setTargetDate(e.target.value)}
          />
        </label>
      </div>

      <div className="study-plan-picker-grid">
        <div className="study-plan-catalog">
          <div className="row-spread">
            <h3>1. Choose lessons by topic</h3>
            <div className="actions">
              <button type="button" className="text-link" onClick={() => addTopicLessons(filterTopic, false)}>
                + Add all {topicLessons.length} in topic
              </button>
              <button type="button" className="text-link" onClick={() => addTopicLessons(filterTopic, true)}>
                + Add unpracticed
              </button>
            </div>
          </div>
          <div className="topic-chips">
            {state.topics.map(t => (
              <button
                key={t.id}
                type="button"
                className={t.id === filterTopic ? 'selected' : ''}
                aria-pressed={t.id === filterTopic}
                onClick={() => setFilterTopic(t.id)}
              >
                {t.name}
              </button>
            ))}
          </div>
          <ul className="plan-catalog-list">
            {topicLessons.map(lesson => {
              const checked = lessonIDs.includes(lesson.id);
              const isDone = completed.has(lesson.id);
              return (
                <li key={lesson.id} className={checked ? 'selected' : ''}>
                  <label className="checkbox-label">
                    <input type="checkbox" checked={checked} onChange={() => toggleLesson(lesson.id)} />
                    <div>
                      <strong>{lesson.title}</strong>
                      <div className="row-meta">
                        {lessonFormatLabel(lesson.format)} · {lesson.difficulty} · {lesson.estimatedMinutes} min
                        {isDone ? ' · Studied' : ''}
                      </div>
                    </div>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="study-plan-sequence">
          <div className="row-spread">
            <h3>2. Ordered plan syllabus ({selectedDefinitions.length} lessons)</h3>
            {selectedDefinitions.length > 0 && (
              <button type="button" className="text-link" onClick={() => setLessonIDs([])}>
                Clear all
              </button>
            )}
          </div>
          <p className="row-meta">
            {totalMinutes} total min · {remainingCount} unpracticed · ~{estWeeks} {estWeeks === 1 ? 'week' : 'weeks'} at {weeklyTarget}/wk
          </p>
          {selectedDefinitions.length ? (
            <ol className="plan-sequence-list">
              {selectedDefinitions.map((lesson, idx) => (
                <li key={lesson.id}>
                  <span className="plan-seq-title">
                    <strong>{idx + 1}. {lesson.title}</strong>
                    <span className="row-meta">
                      {state.topics.find(t => t.id === lesson.topicID)?.name} · {lesson.estimatedMinutes}m
                    </span>
                  </span>
                  <div className="actions">
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={`Move ${lesson.title} up`}
                      disabled={idx === 0}
                      onClick={() => moveLesson(idx, -1)}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={`Move ${lesson.title} down`}
                      disabled={idx === selectedDefinitions.length - 1}
                      onClick={() => moveLesson(idx, 1)}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={`Remove ${lesson.title}`}
                      onClick={() => toggleLesson(lesson.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <Empty title="No lessons selected yet.">Pick a blueprint above or select lessons from any topic on the left.</Empty>
          )}
        </div>
      </div>

      <label>
        Study notes, interview targets & focus reminders
        <textarea
          rows={3}
          maxLength={4000}
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="e.g., Prepare concrete 7-YoE production examples for each architecture trade-off and practice verbalizing capacity math."
        />
      </label>

      <label className="checkbox-label">
        <input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} />
        Set as my active study plan (prioritizes the next unpracticed lesson on Learning & Today)
      </label>

      <ErrorMessage error={command.error} />
      <div className="actions">
        <button type="submit" className="button primary" disabled={command.isPending || !title.trim() || !lessonIDs.length}>
          <Check size={16} />
          {command.isPending ? 'Saving plan…' : initialPlan ? 'Save study plan' : 'Create study plan'}
        </button>
        <button type="button" className="button secondary" onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function LearningPaths({ state }: { state: Learning }) {
  const query = useWorkspace(), command = useWorkspaceCommand();
  const [project, setProject] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'japan-career' | 'topic-mastery' | 'custom'>('all');
  const [creating, setCreating] = useState(false);
  const [editingPlan, setEditingPlan] = useState<StudyPlan | null>(null);
  const [clonedDraft, setClonedDraft] = useState<StudyPlanDraft | null>(null);

  const completed = new Set(state.progress.filter(p => p.status === 'completed').map(p => p.lessonID));
  const started = new Set(state.progress.filter(p => p.status === 'started').map(p => p.lessonID));
  const byID = new Map(state.definitions.map(d => [d.id, d]));

  function choose(pathID: WorkspaceProfile['pathID']) {
    if (query.data) {
      command.mutate({
        path: '/profile',
        method: 'PUT',
        body: { profile: { ...query.data.profile, pathID }, expectedProfile: query.data.profile },
      });
    }
  }

  function customizeTrack(path: typeof learningPaths[number]) {
    const lessons = path.objectives.flatMap(objective => state.definitions.find(d => d.objectiveKey === objective) ?? []);
    setEditingPlan(null);
    setClonedDraft({
      title: `${path.title} (Custom)`,
      targetRole: path.level.includes('Senior') ? 'Senior Backend Engineer — Japan (7+ YoE)' : 'Software Engineer',
      targetDate: null,
      weeklyTarget: query.data?.profile.weeklyTarget ?? 4,
      topicIDs: [...path.focusTopics],
      lessonIDs: lessons.map(d => d.id),
      notes: path.japanNote,
      active: true,
    });
    setCreating(true);
  }

  function togglePlanActive(plan: StudyPlan) {
    command.mutate({
      path: '/study-plans/' + encodeURIComponent(plan.id),
      method: 'PUT',
      body: {
        title: plan.title,
        targetRole: plan.targetRole,
        targetDate: plan.targetDate,
        weeklyTarget: plan.weeklyTarget,
        topicIDs: plan.topicIDs,
        lessonIDs: plan.lessonIDs,
        notes: plan.notes,
        active: !plan.active,
        expectedRecordRevision: plan.revision,
      },
    });
  }

  function deletePlan(plan: StudyPlan) {
    command.mutate({
      path: '/study-plans/' + encodeURIComponent(plan.id),
      method: 'DELETE',
      body: { expectedRecordRevision: plan.revision },
    });
  }

  const studyPlans = query.data?.studyPlans ?? [];
  const filteredPaths = learningPaths.filter(path => {
    if (filter === 'japan-career') return path.category === 'japan-career';
    if (filter === 'topic-mastery') return path.category === 'topic-mastery';
    if (filter === 'custom') return false;
    return true;
  });

  return (
    <>
      <ErrorMessage error={query.error ?? command.error} />

      <div className="panel mastery-planner-header">
        <div className="row-spread">
          <div>
            <p className="eyebrow">STRUCTURED MASTERY ROADMAPS · 7+ YOE JAPAN PREP</p>
            <h2>Mastery tracks & custom study planner</h2>
            <p className="muted">
              Follow a phased mastery roadmap for Kotlin, Go, System Design, or Japan Senior Backend loops — or assemble your own multi-topic study plan with weekly pacing.
            </p>
          </div>
          <div className="actions">
            <button
              type="button"
              className="button primary"
              onClick={() => {
                setEditingPlan(null);
                setClonedDraft(null);
                setCreating(true);
              }}
            >
              <Plus size={16} /> Create custom study plan
            </button>
          </div>
        </div>

        <div className="topic-chips">
          <button type="button" className={filter === 'all' ? 'selected' : ''} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
            All plans ({learningPaths.length + studyPlans.length})
          </button>
          <button
            type="button"
            className={filter === 'japan-career' ? 'selected' : ''}
            aria-pressed={filter === 'japan-career'}
            onClick={() => setFilter('japan-career')}
          >
            Japan Senior Career · 7+ YoE ({learningPaths.filter(p => p.category === 'japan-career').length})
          </button>
          <button
            type="button"
            className={filter === 'topic-mastery' ? 'selected' : ''}
            aria-pressed={filter === 'topic-mastery'}
            onClick={() => setFilter('topic-mastery')}
          >
            Topic Mastery ({learningPaths.filter(p => p.category === 'topic-mastery').length})
          </button>
          <button
            type="button"
            className={filter === 'custom' ? 'selected' : ''}
            aria-pressed={filter === 'custom'}
            onClick={() => setFilter('custom')}
          >
            My Custom Plans ({studyPlans.length})
          </button>
        </div>
      </div>

      {(creating || editingPlan) && (
        <StudyPlanBuilder
          state={state}
          initialPlan={editingPlan}
          initialDraft={clonedDraft}
          onClose={() => {
            setCreating(false);
            setEditingPlan(null);
            setClonedDraft(null);
          }}
        />
      )}

      {(filter === 'all' || filter === 'custom') && studyPlans.length > 0 && (
        <div className="custom-plans-section">
          <div className="section-title">
            <h2>My custom study plans</h2>
            <Badge tone="info">{studyPlans.length} saved</Badge>
          </div>
          <div className="path-grid">
            {studyPlans.map(plan => {
              const lessons = plan.lessonIDs.map(id => byID.get(id)).filter((d): d is Definition => !!d);
              const doneCount = lessons.filter(d => completed.has(d.id)).length;
              const nextInPlan = lessons.find(d => !completed.has(d.id));
              const remainingMin = lessons.filter(d => !completed.has(d.id)).reduce((sum, d) => sum + d.estimatedMinutes, 0);
              const weeksLeft = Math.max(1, Math.ceil((lessons.length - doneCount) / Math.max(1, plan.weeklyTarget)));

              return (
                <section className={'panel learning-path' + (plan.active ? ' selected-path' : '')} key={plan.id}>
                  <div className="section-title">
                    <div>
                      <div className="actions">
                        <Badge tone={plan.active ? 'info' : ''}>{plan.active ? 'Active study plan' : 'Custom study plan'}</Badge>
                        {plan.targetRole && <Badge>{plan.targetRole}</Badge>}
                      </div>
                      <h2>{plan.title}</h2>
                    </div>
                    <Badge tone={doneCount === lessons.length && lessons.length > 0 ? 'success' : ''}>
                      {doneCount} / {lessons.length} practiced
                    </Badge>
                  </div>

                  {plan.notes && <p className="muted">{plan.notes}</p>}

                  <div className="plan-pacing-bar">
                    <span>Pace: <strong>{plan.weeklyTarget} lessons/wk</strong></span>
                    <span>Remaining: <strong>{remainingMin} min</strong> (~{weeksLeft} {weeksLeft === 1 ? 'wk' : 'wks'})</span>
                    {plan.targetDate && <span>Target: <strong>{plan.targetDate}</strong></span>}
                  </div>

                  <progress
                    className="weekly-progress"
                    value={doneCount}
                    max={lessons.length || 1}
                    aria-label={plan.title + ' progress'}
                  />

                  <ol className="path-lessons">
                    {lessons.map(lesson => {
                      const isDone = completed.has(lesson.id);
                      const isStarted = started.has(lesson.id);
                      return (
                        <li key={lesson.id}>
                          <a href={learningHref({ view: 'paths', lesson: lesson.id, topic: lesson.topicID })}>
                            <span>
                              <strong>{lesson.title}</strong>
                              <span className="row-meta"> · {state.topics.find(t => t.id === lesson.topicID)?.name} · {lessonFormatLabel(lesson.format)}</span>
                            </span>
                            <span className="row-meta">
                              {isDone ? 'Studied · revisit' : isStarted ? 'In progress · continue' : `${lesson.estimatedMinutes} min`}
                            </span>
                          </a>
                        </li>
                      );
                    })}
                  </ol>

                  <div className="actions">
                    {nextInPlan && (
                      <a
                        className="button primary"
                        href={learningHref({ view: 'paths', lesson: nextInPlan.id, topic: nextInPlan.topicID })}
                      >
                        Continue: {nextInPlan.title} <ArrowRight size={15} />
                      </a>
                    )}
                    <button
                      type="button"
                      className="button secondary"
                      aria-pressed={plan.active}
                      disabled={command.isPending}
                      onClick={() => togglePlanActive(plan)}
                    >
                      {plan.active ? 'Active · pause plan' : 'Set as active plan'}
                    </button>
                    <button
                      type="button"
                      className="button secondary"
                      onClick={() => {
                        setCreating(false);
                        setClonedDraft(null);
                        setEditingPlan(plan);
                      }}
                    >
                      <Edit2 size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="text-link"
                      disabled={command.isPending}
                      onClick={() => deletePlan(plan)}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}

      {filter === 'custom' && studyPlans.length === 0 && !creating && (
        <div className="panel">
          <Empty
            title="You haven’t created a custom study plan yet."
            action={
              <button type="button" className="button primary" onClick={() => setCreating(true)}>
                <Plus size={16} /> Create custom study plan
              </button>
            }
          >
            Combine Kotlin, Go, System Design, Architecture & Japan interview topics into a personalized schedule with weekly targets.
          </Empty>
        </div>
      )}

      {filteredPaths.length > 0 && (
        <div className="path-grid">
          {filteredPaths.map(path => {
            const lessons = path.objectives.flatMap(objective => state.definitions.find(d => d.objectiveKey === objective) ?? []);
            const active = query.data?.profile.pathID === path.id;
            const doneCount = lessons.filter(d => completed.has(d.id)).length;
            const remainingMinutes = lessons.filter(d => !completed.has(d.id)).reduce((sum, d) => sum + d.estimatedMinutes, 0);
            const nextInTrack = lessons.find(d => !completed.has(d.id));

            return (
              <section className={'panel learning-path' + (active ? ' selected-path' : '')} key={path.id}>
                <div className="section-title">
                  <div>
                    <div className="actions">
                      <Badge tone={path.category === 'japan-career' ? 'info' : ''}>
                        {path.category === 'japan-career' ? 'Japan Career Track' : 'Topic Mastery'}
                      </Badge>
                      <Badge>{path.level}</Badge>
                    </div>
                    <h2>{path.title}</h2>
                  </div>
                  <Badge tone={doneCount === lessons.length && lessons.length > 0 ? 'success' : ''}>
                    {doneCount} / {lessons.length} practiced
                  </Badge>
                </div>

                <p className="muted">{path.description}</p>
                {path.japanNote && (
                  <p className="japan-career-note">
                    <Compass size={15} /> <span>{path.japanNote}</span>
                  </p>
                )}

                <div className="plan-pacing-bar">
                  <span>Topics: <strong>{path.focusTopics.map(id => state.topics.find(t => t.id === id)?.name ?? id).join(', ')}</strong></span>
                  <span>Remaining: <strong>{remainingMinutes} min</strong></span>
                </div>

                <progress
                  className="weekly-progress"
                  value={doneCount}
                  max={lessons.length || 1}
                  aria-label={path.title + ' progress'}
                />

                <div className="path-phases">
                  {path.phases.map(phase => {
                    const phaseLessons = phase.objectives.flatMap(
                      objective => state.definitions.find(d => d.objectiveKey === objective) ?? [],
                    );
                    const phaseDone = phaseLessons.filter(d => completed.has(d.id)).length;
                    return (
                      <div className="path-phase-block" key={phase.title}>
                        <div className="row-spread">
                          <h3>{phase.title}</h3>
                          <span className="row-meta">{phaseDone}/{phaseLessons.length} practiced</span>
                        </div>
                        <p className="row-meta">{phase.summary}</p>
                        <ol className="path-lessons">
                          {phaseLessons.map(lesson => (
                            <li key={lesson.id}>
                              <a href={learningHref({ view: 'paths', lesson: lesson.id, topic: lesson.topicID })}>
                                <span>
                                  {lesson.title}
                                  <span className="row-meta"> · {lessonFormatLabel(lesson.format)} · {lesson.difficulty}</span>
                                </span>
                                <span className="row-meta">
                                  {completed.has(lesson.id)
                                    ? 'Studied · revisit lesson'
                                    : started.has(lesson.id)
                                      ? 'In progress · continue'
                                      : lesson.estimatedMinutes + ' min'}
                                </span>
                              </a>
                            </li>
                          ))}
                        </ol>
                      </div>
                    );
                  })}
                </div>

                {lessons.length < path.objectives.length && (
                  <p className="footnote">Some steps are unavailable in this imported catalog.</p>
                )}

                <div className="actions">
                  {nextInTrack && (
                    <a
                      className="button primary"
                      href={learningHref({ view: 'paths', lesson: nextInTrack.id, topic: nextInTrack.topicID })}
                    >
                      {doneCount > 0 ? 'Continue track' : 'Start first lesson'} <ArrowRight size={15} />
                    </a>
                  )}
                  <button
                    className={'button ' + (active ? 'secondary' : nextInTrack ? 'secondary' : 'primary')}
                    aria-pressed={active}
                    disabled={!query.data || command.isPending}
                    onClick={() => choose(active ? null : path.id)}
                  >
                    {active ? 'Following · stop following' : 'Follow this path'}
                  </button>
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => customizeTrack(path)}
                  >
                    <Sparkles size={14} /> Customize as my plan
                  </button>
                  <button
                    className="text-link"
                    aria-expanded={project === path.id}
                    onClick={() => setProject(project === path.id ? null : path.id)}
                  >
                    Apply it in a capstone project
                  </button>
                </div>

                {project === path.id && (
                  <div className="practice-project">
                    <h3>Put it into practice</h3>
                    <NoteEditor
                      project={{ title: path.title + ' — capstone project', body: path.project }}
                      onClose={() => setProject(null)}
                    />
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}

export function ReviewQueue({ state }: { state: Learning }) {
  const query = useWorkspace(), command = useWorkspaceCommand();
  const [selected, setSelected] = useState<string | null>(new URLSearchParams(window.location.hash.split('?')[1]).get('review'));
  const [revealed, setRevealed] = useState(false), [message, setMessage] = useState('');
  const draft = usePersistentDraft('recall.' + (selected ?? 'none'), '', 'recall', recallDraftSchema);
  const response = draft.value;
  // Pin the exercise while writing, even if another tab changes the due queue.
  useEffect(() => {
    if (!selected && query.data) setSelected(dueReviews(state, query.data)[0]?.lessonID ?? null);
  }, [selected, query.data, state]);
  if (query.isPending) return <Loading />;
  if (!query.data) return <ErrorMessage error={query.error} />;
  const due = dueReviews(state, query.data), id = selected;
  const lesson = id && state.progress.some(p => p.lessonID === id && p.status === 'completed') ? lessonDefinition(state, id) : undefined;
  async function review(rating: 'again' | 'okay' | 'confident') {
    if (!lesson || !draft.ready || command.isPending) return;
    try {
      const result = await command.mutateAsync({ path: '/reviews/' + encodeURIComponent(lesson.id), body: { rating, response } });
      setMessage('Review saved. Next review: ' + formatDate(result.reviews.find(r => r.lessonID === lesson.id)!.nextAt) + '.');
      draft.accept('', 'recall'); setSelected(null); setRevealed(false);
    } catch { /* Keep recall answer until the review is saved. */ }
  }
  return <><div className="panel"><div className="section-title"><h2>Practice remembering</h2><Badge>{due.length} reviews due</Badge></div>
    <p className="muted">Recall the idea in your own words, compare with the reference, then choose when to revisit it. Your original answer and completion stay unchanged.</p>
    {message && <p className="success-text" role="status">{message}</p>}
    <ErrorMessage error={query.error ?? command.error} />
    {lesson ? <div className="review-exercise"><h3>{lesson.title}</h3><LessonProse text={lesson.exercise} className="lesson-exercise-callout" />
      <label>Your recall response<textarea rows={5} maxLength={20_000} disabled={command.isPending || !draft.ready} value={response} onChange={e => draft.edit(e.target.value)} placeholder="Explain the idea as if you were teaching it to someone." /></label><DraftStatus draft={draft} pending={command.isPending} />
      {!revealed ? <button className="button secondary" disabled={!draft.ready || !response.trim()} onClick={() => setRevealed(true)}>Compare with reference</button> : <><pre className="lesson-code">{lesson.referenceAnswer}</pre><ul>{lesson.selfCheckCriteria.map(item => <li key={item}>{item}</li>)}</ul>
        <p className="footnote">How did recall feel? This is your self-assessment, not a score.</p><div className="actions">{(['again', 'okay', 'confident'] as const).map(rating => <button className="button secondary" key={rating} disabled={!draft.ready || !response.trim() || command.isPending} onClick={() => void review(rating)}>{({ again: 'Review tomorrow', okay: 'Review in 3 days', confident: 'Confident · space it out' })[rating]}</button>)}</div></>}
    </div> : !selected && due.length ? <Loading /> : <Empty title={selected ? 'This lesson is not available for recall.' : 'You’re up to date.'} action={<a className="button secondary" href={learningHref({ view: selected ? 'reviews' : 'choices' })}>{selected ? 'Return to the review queue' : 'Explore your next lesson'} →</a>}>{selected ? 'Recall needs a completed lesson with its original content saved. Your historical work is still in History.' : 'Completed lessons enter the review queue after one day. You can revisit any completed lesson from History.'}</Empty>}
  </div>{due.length > 1 && <div className="panel"><h3>Coming up</h3><ul className="simple-list">{due.filter(r => r.lessonID !== id).map(r => <li key={r.lessonID}><span>{lessonDefinition(state, r.lessonID)?.title}</span><span className="row-meta">Due {formatDate(r.dueAt)}</span></li>)}</ul></div>}</>;
}

export function ExploreLessons({ state, query }: { state: Learning; query: string }) {
  const lessons = relatedLessons(state, query);
  return <div className="panel"><p className="eyebrow">FROM YOUR WORKSPACE</p><h2>Explore: {query}</h2>
    <p className="muted">Suggestions from the existing catalog based on matching topics and lesson descriptions.</p>
    {lessons.length ? <ul className="simple-list">{lessons.map(lesson => <li key={lesson.id}><a className="text-link" href={'#/learning?lesson=' + encodeURIComponent(lesson.id)}>{lesson.title} →</a><Badge>{lesson.estimatedMinutes} min</Badge></li>)}</ul> : <Empty title="No matching lessons yet.">This topic is not covered by the current catalog. Save a note or choose a different learning path.</Empty>}
  </div>;
}
