import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Bookmark, Check, CheckCircle2, ChevronDown, Circle, CircleDot, GraduationCap, ListChecks, Plus, Sparkles, Target, Trash2 } from 'lucide-react';
import {
  learningPaths,
  relatedLessons,
  type StudyPlan,
  type StudyPlanDraft,
  type WorkspaceProfile,
} from '../../../shared/workspace';
import type { Definition, Learning } from '../../../shared/schema';
import { Badge, Empty, ErrorMessage } from '../../components/ui';
import { useWorkspace, useWorkspaceCommand } from '../workspace/api';
import { learningHref, lessonFormatLabel } from './navigation';
import { parseLessonProseBlocks } from './lesson-parser';
import { courseProgress, designRoute, formatMinutes } from './course-progress';
import { CollectionPicker } from '../workspace/collections';


type TitleResolver = (title: string) => string | undefined;

function renderCodeRuns(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith('`') && part.endsWith('`') && part.length > 2
      ? <code key={idx} className="lesson-inline-code">{part.slice(1, -1)}</code>
      : part,
  );
}

function renderInlineTokens(text: string, resolveTitleHref?: TitleResolver) {
  // **bold**, `code`, and *emphasis* (single asterisks that hug a word, so "a * b" stays literal).
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|(?<![*\w])\*(?![\s*])[^*\n]+?(?<![\s*])\*(?![*\w]))/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{renderCodeRuns(part.slice(2, -2))}</strong>;
    }
    if (part.length > 2 && part.startsWith('*') && part.endsWith('*') && !part.startsWith('**')) {
      const inner = part.slice(1, -1);
      const href = resolveTitleHref?.(inner);
      if (href) return <a key={idx} href={href} className="lesson-xref">{renderCodeRuns(inner)}</a>;
      return <em key={idx}>{renderCodeRuns(inner)}</em>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={idx} className="lesson-inline-code">{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

export function LessonProse({ text, className = '', resolveTitleHref }: {
  text: string;
  className?: string;
  resolveTitleHref?: TitleResolver;
}) {
  const blocks = parseLessonProseBlocks(text);
  return (
    <div className={('prose-text lesson-prose ' + className).trim()}>
      {blocks.map((groups, bIdx) => (
        <div key={bIdx} className="lesson-prose-block">
          {groups.map((g, gIdx) =>
            g.kind === 'ul' ? (
              <ul key={gIdx} className="lesson-prose-list">
                {g.items.map((item, i) => (
                  <li key={i}>{renderInlineTokens(item, resolveTitleHref)}</li>
                ))}
              </ul>
            ) : g.kind === 'ol' ? (
              <ol key={gIdx} className="lesson-prose-list">
                {g.items.map((item, i) => (
                  <li key={i}>{renderInlineTokens(item, resolveTitleHref)}</li>
                ))}
              </ol>
            ) : g.kind === 'h3' ? (
              <h3 key={gIdx} className="lesson-subheading">{renderInlineTokens(g.text, resolveTitleHref)}</h3>
            ) : g.kind === 'callout' ? (
              <aside key={gIdx} className="lesson-callout">
                {g.paragraphs.map((p, i) => (
                  <p key={i}>{renderInlineTokens(p, resolveTitleHref)}</p>
                ))}
              </aside>
            ) : g.kind === 'table' ? (
              <div key={gIdx} className="lesson-table-wrap">
                <table className="lesson-table">
                  <thead>
                    <tr>
                      {g.headers.map((header, i) => (
                        <th key={i} style={{ textAlign: g.alignments[i] }}>{renderInlineTokens(header, resolveTitleHref)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {g.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} style={{ textAlign: g.alignments[cIdx] }}>{renderInlineTokens(cell, resolveTitleHref)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p key={gIdx}>{renderInlineTokens(g.text, resolveTitleHref)}</p>
            ),
          )}
        </div>
      ))}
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

interface PlanEditorProps {
  state: Learning;
  initialPlan?: StudyPlan | null;
  initialDraft?: StudyPlanDraft | null;
  onClose: () => void;
}

const MAX_PLAN_LESSONS = 60;

function StudyPlanBuilder({ state, initialPlan, initialDraft, onClose }: PlanEditorProps) {
  const command = useWorkspaceCommand();
  const base: StudyPlanDraft = initialPlan
    ? {
        title: initialPlan.title,
        targetRole: initialPlan.targetRole,
        targetDate: initialPlan.targetDate,
        weeklyTarget: initialPlan.weeklyTarget,
        topicIDs: initialPlan.topicIDs,
        lessonIDs: initialPlan.lessonIDs.slice(0, MAX_PLAN_LESSONS),
        notes: initialPlan.notes,
        active: initialPlan.active,
      }
    : initialDraft ?? {
        title: 'Custom reading plan',
        targetRole: '',
        targetDate: null,
        weeklyTarget: 4,
        topicIDs: [],
        lessonIDs: [],
        notes: '',
        active: true,
      };

  const [title, setTitle] = useState(base.title);
  const [targetRole, setTargetRole] = useState(base.targetRole);
  const [targetDate, setTargetDate] = useState(base.targetDate ?? '');
  const [weeklyTarget, setWeeklyTarget] = useState(base.weeklyTarget);
  const [lessonIDs, setLessonIDs] = useState<string[]>(base.lessonIDs.slice(0, MAX_PLAN_LESSONS));
  const [notes, setNotes] = useState(base.notes);
  const [active, setActive] = useState(base.active);
  const [filterTopic, setFilterTopic] = useState<string>(base.topicIDs[0] ?? state.topics[0]?.id ?? 'kotlin');

  const completed = new Set(state.progress.filter(p => p.status === 'completed').map(p => p.lessonID));
  const byID = new Map(state.definitions.map(d => [d.id, d]));

  function applyBlueprint(preset: 'kotlin-services' | 'go-services' | 'full-topic') {
    if (preset === 'full-topic') {
      const topic = state.topics.find(t => t.id === filterTopic);
      setTitle(`${topic?.name ?? filterTopic} reading plan`);
      setLessonIDs(state.definitions.filter(d => d.topicID === filterTopic).map(d => d.id).slice(0, MAX_PLAN_LESSONS));
      setNotes('');
    } else {
      const path = learningPaths.find(path => path.id === (preset === 'kotlin-services' ? 'kotlin-mastery' : 'go-production'))!;
      setTitle(path.title);
      setLessonIDs(path.objectives.flatMap(key => state.definitions.find(d => d.objectiveKey === key)?.id ?? []).slice(0, MAX_PLAN_LESSONS));
      setNotes(path.description);
    }
    setTargetRole('');
    setWeeklyTarget(4);
  }

  function toggleLesson(id: string) {
    setLessonIDs(current => {
      if (current.includes(id)) return current.filter(item => item !== id);
      if (current.length >= MAX_PLAN_LESSONS) return current;
      return [...current, id];
    });
  }

  function addTopicLessons(topicID: string, onlyUnread: boolean) {
    const matching = state.definitions
      .filter(d => d.topicID === topicID && (!onlyUnread || !completed.has(d.id)))
      .map(d => d.id);
    setLessonIDs(current => Array.from(new Set([...current, ...matching])).slice(0, MAX_PLAN_LESSONS));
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
      weeklyTarget: Math.max(1, Math.min(20, Number(weeklyTarget) || 4)),
      topicIDs: derivedTopics.length ? derivedTopics : ['kotlin'],
      lessonIDs: lessonIDs.slice(0, MAX_PLAN_LESSONS),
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
          <p className="eyebrow">{initialPlan ? 'EDIT STUDY PLAN' : 'CREATE READING PLAN'}</p>
          <h2>{initialPlan ? `Editing: ${initialPlan.title}` : 'Choose your reading sequence'}</h2>
        </div>
        <button type="button" className="button secondary" onClick={onClose}>
          Cancel
        </button>
      </div>

      <div className="plan-blueprint-bar">
        <span className="row-meta">Start from a course:</span>
        <button type="button" className="button secondary" onClick={() => applyBlueprint('kotlin-services')}>
          <Sparkles size={14} /> Kotlin services
        </button>
        <button type="button" className="button secondary" onClick={() => applyBlueprint('go-services')}>
          <Sparkles size={14} /> Go production engineering
        </button>
        <button type="button" className="button secondary" onClick={() => applyBlueprint('full-topic')}>
          <Target size={14} /> All lessons in current topic ({state.topics.find(t => t.id === filterTopic)?.name})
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
            placeholder="e.g., Understanding backend services"
          />
        </label>
        <label>
          Learning interest (optional)
          <input
            maxLength={160}
            value={targetRole}
            onChange={e => setTargetRole(e.target.value)}
            placeholder="e.g., How reliable services manage concurrent work"
          />
        </label>
      </div>

      <div className="form-grid">
        <label>
          Weekly pace (lessons / week)
          <input
            type="number"
            min={1}
            max={20}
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
                + Add unread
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
              const atLimit = !checked && lessonIDs.length >= MAX_PLAN_LESSONS;
              return (
                <li key={lesson.id} className={checked ? 'selected' : ''}>
                  <label className="checkbox-label">
                    <input type="checkbox" checked={checked} disabled={atLimit} onChange={() => toggleLesson(lesson.id)} />
                    <div>
                      <strong>{lesson.title}</strong>
                      <div className="row-meta">
                        {lessonFormatLabel(lesson.format)} · {lesson.difficulty} · {lesson.estimatedMinutes} min
                        {isDone ? ' · Read' : ''}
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
            <h3>2. Ordered plan syllabus ({selectedDefinitions.length} / {MAX_PLAN_LESSONS} lessons)</h3>
            {selectedDefinitions.length > 0 && (
              <button type="button" className="text-link" onClick={() => setLessonIDs([])}>
                Clear all
              </button>
            )}
          </div>
          <p className="row-meta">
            {totalMinutes} total min · {remainingCount} unread · ~{estWeeks} {estWeeks === 1 ? 'week' : 'weeks'} at {weeklyTarget}/wk
            {selectedDefinitions.length >= MAX_PLAN_LESSONS && ' · At the 60-lesson limit for one plan'}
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
        Reading notes (optional)
        <textarea
          rows={3}
          maxLength={4000}
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="e.g., Start with data ownership, then follow the request through the database."
        />
      </label>

      <label className="checkbox-label">
        <input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} />
        Set as my active study plan (prioritizes the next unread lesson on Learning & Today)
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

/** "Chapter 2 · Title" → { number: 2, title: "Title" }; other titles keep their text. */
function chapterParts(title: string, index: number) {
  const match = title.match(/^(?:chapter|phase)\s*(\d+)\s*[·:.\-–]\s*(.+)$/i);
  return match ? { number: Number(match[1]), title: match[2] } : { number: index + 1, title };
}

function CourseRing({ read, total }: { read: number; total: number }) {
  const percent = total ? Math.round(read / total * 100) : 0;
  return <span className={'course-ring' + (total && read === total ? ' is-complete' : '')} style={{ '--p': percent } as React.CSSProperties} aria-hidden="true">
    {total && read === total ? <Check size={15} /> : <span>{percent}<small>%</small></span>}
  </span>;
}

const courseFilters = [
  { id: 'all', label: 'All' },
  { id: 'japan-career', label: 'Backend foundations' },
  { id: 'topic-mastery', label: 'By topic' },
  { id: 'custom', label: 'My plans' },
] as const;

export function LearningPaths({ state, courseID }: { state: Learning; courseID?: string | null }) {
  const query = useWorkspace(), command = useWorkspaceCommand();
  const [filter, setFilter] = useState<typeof courseFilters[number]['id']>('all');
  const [creating, setCreating] = useState(false);
  const [editingPlan, setEditingPlan] = useState<StudyPlan | null>(null);
  const [clonedDraft, setClonedDraft] = useState<StudyPlanDraft | null>(null);
  const completed = new Set(state.progress.filter(p => p.status === 'completed').map(p => p.lessonID));
  const skipped = new Set(state.progress.filter(p => p.status === 'dismissed').map(p => p.lessonID));
  const started = new Set(state.progress.filter(p => p.status === 'started').map(p => p.lessonID));
  const studyPlans = query.data?.studyPlans ?? [];
  const profile = query.data?.profile;

  function choose(pathID: WorkspaceProfile['pathID']) {
    if (profile) command.mutate({ path: '/profile', method: 'PUT', body: { profile: { ...profile, pathID }, expectedProfile: profile } });
  }
  function customizeTrack(path: typeof learningPaths[number]) {
    setEditingPlan(null);
    setClonedDraft({ title: path.title + ' (Custom)', targetRole: '', targetDate: null,
      weeklyTarget: profile?.weeklyTarget ?? 4, topicIDs: [...path.focusTopics],
      lessonIDs: path.objectives.flatMap(key => state.definitions.find(d => d.objectiveKey === key)?.id ?? []), notes: '', active: true });
    setCreating(true);
  }
  function togglePlanActive(plan: StudyPlan) {
    command.mutate({ path: '/study-plans/' + encodeURIComponent(plan.id), method: 'PUT', body: {
      title: plan.title, targetRole: plan.targetRole, targetDate: plan.targetDate, weeklyTarget: plan.weeklyTarget,
      topicIDs: plan.topicIDs, lessonIDs: plan.lessonIDs, notes: plan.notes, active: !plan.active, expectedRecordRevision: plan.revision,
    } });
  }
  const design = designRoute(courseID, profile?.pathID, filter === 'japan-career');
  const paths = learningPaths.filter(path => {
    if (filter === 'custom') return false;
    if (path.id === 'system-design' || path.id === 'design-mastery') return path.id === design.id;
    return filter === 'all' || path.category === filter;
  })
    .sort((a, b) => Number(b.id === profile?.pathID) - Number(a.id === profile?.pathID));
  const lessonList = (lessons: readonly Definition[], id: string) => <ol className="course-lessons">{lessons.map(lesson => {
    const status = skipped.has(lesson.id) ? 'is-skipped' : completed.has(lesson.id) ? 'is-read' : started.has(lesson.id) ? 'is-started' : '';
    return <li key={lesson.id} className={status}>
      <a href={learningHref({ view: 'paths', course: id, lesson: lesson.id, topic: lesson.topicID })}>
        {completed.has(lesson.id) ? <CheckCircle2 size={16} className="lesson-status is-read" aria-label="Read" />
          : started.has(lesson.id) ? <CircleDot size={16} className="lesson-status is-started" aria-label="In progress" />
            : <Circle size={16} className="lesson-status is-unread" aria-label="Unread" />}
        <span className="course-lesson-title">{lesson.title}</span>
        <span className="course-lesson-meta">{skipped.has(lesson.id) && 'Skipped · '}{lesson.estimatedMinutes} min</span>
      </a>
    </li>;
  })}</ol>;
  const showPlans = filter === 'all' || filter === 'custom';

  return <div className="courses-view">
    <ErrorMessage error={query.error ?? command.error} />
    <div className="courses-toolbar">
      <div className="segmented" role="group" aria-label="Show courses">
        {courseFilters.map(option => <button key={option.id} type="button" aria-pressed={filter === option.id} className={filter === option.id ? 'active' : ''}
          onClick={() => setFilter(option.id)}>{option.label}</button>)}
      </div>
      <button className="button secondary" onClick={() => { setEditingPlan(null); setClonedDraft(null); setCreating(true); }}><Plus size={15} /> New reading plan</button>
    </div>
    {(creating || editingPlan) && <StudyPlanBuilder state={state} initialPlan={editingPlan} initialDraft={clonedDraft}
      onClose={() => { setCreating(false); setEditingPlan(null); setClonedDraft(null); }} />}

    {showPlans && (studyPlans.length > 0 || filter === 'custom') && <section className="learn-section" aria-labelledby="my-plans-title">
      <header className="learn-section-head">
        <span className="learn-section-icon" aria-hidden="true"><ListChecks size={16} /></span>
        <div className="learn-section-title"><h2 id="my-plans-title">My reading plans</h2><p>Sequences you assembled yourself.</p></div>
      </header>
      {studyPlans.length ? <div className="course-list">{studyPlans.map(plan => {
        const { lessons, next, read: readCount, started: hasStarted } = courseProgress(state, plan);
        return <details key={plan.id} className={'course-card' + (plan.active ? ' is-followed' : '')} open={plan.id === courseID || (!courseID && plan.active)}>
          <summary className="course-card-summary">
            <CourseRing read={readCount} total={lessons.length} />
            <span className="course-card-main">
              <span className="course-card-title-row"><strong>{plan.title}</strong>{plan.active && <span className="badge info">Active plan</span>}<span className="badge">Custom</span></span>
              <span className="row-meta">{lessons.length} lessons · {readCount} read{plan.weeklyTarget ? ` · ${plan.weeklyTarget} per week` : ''}</span>
            </span>
            <ChevronDown size={18} className="course-card-chevron" aria-hidden="true" />
          </summary>
          <div className="course-card-body">
            {next && <div className="actions"><a className="button primary" href={learningHref({ view: 'paths', course: plan.id, lesson: next.id, topic: next.topicID })}>{hasStarted ? 'Continue reading' : 'Start reading'} <ArrowRight size={15} /></a></div>}
            {lessonList(lessons, plan.id)}
            <details className="reader-disclosure"><summary>Plan options</summary>
              {plan.notes && <LessonProse text={plan.notes} />}
              <div className="actions">
                <button className="button secondary" disabled={command.isPending} onClick={() => togglePlanActive(plan)}>{plan.active ? 'Stop following' : 'Follow this plan'}</button>
                <button className="button secondary" onClick={() => { setCreating(false); setClonedDraft(null); setEditingPlan(plan); }}>Edit plan</button>
                <button className="text-link" disabled={command.isPending} onClick={() => command.mutate({ path: '/study-plans/' + encodeURIComponent(plan.id), method: 'DELETE', body: { expectedRecordRevision: plan.revision } })}>Delete plan</button>
              </div>
            </details>
          </div>
        </details>;
      })}</div> : <Empty title="No custom plans yet.">Use New reading plan to choose your own lesson sequence.</Empty>}
    </section>}

    {paths.length > 0 && <section className="learn-section" aria-labelledby="courses-title">
      <header className="learn-section-head">
        <span className="learn-section-icon" aria-hidden="true"><GraduationCap size={16} /></span>
        <div className="learn-section-title"><h2 id="courses-title">Courses</h2><p>Each course follows a chapter sequence. Shared lessons count everywhere you read them.</p></div>
      </header>
      <div className="course-list">{paths.map(path => {
        const { lessons, next, read: readCount, remainingMinutes: remaining, started: hasStarted } = courseProgress(state, path);
        const active = profile?.pathID === path.id;
        return <details key={path.id} className={'course-card' + (active ? ' is-followed' : '')} open={path.id === courseID || (!courseID && active)}>
          <summary className="course-card-summary">
            <CourseRing read={readCount} total={lessons.length} />
            <span className="course-card-main">
              <span className="course-card-title-row"><strong>{path.title}</strong>{active && <span className="badge info">Following</span>}</span>
              <span className="course-card-description">{path.description}</span>
              <span className="row-meta">{lessons.length} lessons · {path.phases.length} chapters · {readCount} read{remaining ? ` · ${formatMinutes(remaining)} left` : ''}</span>
            </span>
            <ChevronDown size={18} className="course-card-chevron" aria-hidden="true" />
          </summary>
          <div className="course-card-body">
            {path.id === design.id && <nav className="design-routes" aria-label="System Design reading length">
              {(['system-design', 'design-mastery'] as const).map(id => <a key={id}
                aria-current={path.id === id ? 'page' : undefined}
                href={learningHref({ view: 'paths', course: id })}>
                {id === 'system-design' ? 'Introduction · 9 lessons' : 'Full course · 25 lessons'}
              </a>)}
            </nav>}
            <p className="course-card-intro">{path.introduction}</p>
            <div className="actions">
              {next && <a className="button primary" href={learningHref({ view: 'paths', course: path.id, lesson: next.id, topic: next.topicID })}>{hasStarted ? 'Continue reading' : 'Start reading'} <ArrowRight size={15} /></a>}
              {!active && <button className="button secondary" disabled={command.isPending} onClick={() => choose(path.id)}>Follow course</button>}
            </div>
            <details className="reader-disclosure"><summary>Before you begin</summary><p>{path.assumedKnowledge}</p></details>
            <ol className="course-chapters">{path.phases.map((phase, phaseIndex) => {
              const phaseLessons = phase.objectives.flatMap(key => state.definitions.find(d => d.objectiveKey === key) ?? []);
              const phaseRead = phaseLessons.filter(d => completed.has(d.id)).length;
              const chapter = chapterParts(phase.title, phaseIndex);
              const complete = phaseLessons.length > 0 && phaseRead === phaseLessons.length;
              return <li key={phase.title} className={'course-chapter' + (complete ? ' is-complete' : '')}>
                <details open={!!next && phaseLessons.some(d => d.id === next.id)}>
                  <summary>
                    <span className="course-chapter-num">{complete ? <Check size={13} /> : chapter.number}</span>
                    <span className="course-chapter-title"><span className="course-chapter-label">Chapter {chapter.number}</span>{chapter.title}</span>
                    <span className="course-chapter-count">{phaseRead} / {phaseLessons.length}</span>
                  </summary>
                  <p className="course-chapter-summary">{phase.summary}</p>
                  {lessonList(phaseLessons, path.id)}
                </details>
              </li>;
            })}</ol>
            {lessons.length < path.objectives.length && <p className="footnote">Some lessons are unavailable in this imported catalog.</p>}
            <details className="reader-disclosure"><summary>Course options</summary>
              <p className="muted">{path.japanNote}</p>
              <div className="actions"><button className="button secondary" onClick={() => customizeTrack(path)}>Customize sequence</button>
                {active && <button className="text-link" disabled={command.isPending} onClick={() => choose(null)}>Stop following</button>}
              </div>
            </details>
          </div>
        </details>;
      })}</div>
    </section>}
  </div>;
}

export function ExploreLessons({ state, query }: { state: Learning; query: string }) {
  const lessons = relatedLessons(state, query);
  return <div className="panel"><p className="eyebrow">FROM YOUR WORKSPACE</p><h2>Explore: {query}</h2>
    <p className="muted">Suggestions from the existing catalog based on matching topics and lesson descriptions.</p>
    {lessons.length ? <ul className="simple-list">{lessons.map(lesson => <li key={lesson.id}><a className="text-link" href={'#/learning?lesson=' + encodeURIComponent(lesson.id)}>{lesson.title} →</a><Badge>{lesson.estimatedMinutes} min</Badge></li>)}</ul> : <Empty title="No matching lessons yet.">This topic is not covered by the current catalog. Save a note or choose a different learning path.</Empty>}
  </div>;
}
