import { Suspense, useEffect, useState } from 'react';
import {
  ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, BookOpen, BriefcaseBusiness, Check, Eye, EyeOff, Rss,
  SlidersHorizontal, RotateCcw, Timer,
} from 'lucide-react';
import { defaultLayout, type Layout } from '../../shared/schema';
import { dayKey } from '../../shared/dates';
import { canonicalURL, nextLesson, layoutPresets, learningPaths } from '../../shared/workspace';
import { learningHref } from '../modules/learning/navigation';
import { useCommand } from '../lib/api';
import { useSettings } from '../modules/settings/api';
import { useLearning } from '../modules/learning/api';
import { useJobs } from '../modules/jobs/api';
import { useNews, useBriefingStories } from '../modules/news/api';
import { useWorkspace } from '../modules/workspace/api';
import { useFocus, useFocusStatus } from '../modules/focus/api';
import { QuickCapture } from '../modules/workspace/notes';
import { WeeklyReview } from '../modules/workspace/weekly';
import { ErrorMessage, Loading, Empty, ModuleBoundary, PageHeader } from '../components/ui';
import { modules } from './modules';
import { DailySession } from './DailySession';
import { GoalCourseList, goalCourses, difficultyLabel } from '../modules/learning/course-progress';

/** Four numbers that answer "where do I stand this week?" — each links to its page. */
function AtAGlance() {
  const learning = useLearning(), workspace = useWorkspace(), news = useNews(), focus = useFocus(), focusStatus = useFocusStatus();
  const stories = useBriefingStories(news.data, workspace.data);
  const unread = stories.filter(s => !workspace.data?.articles.some(a => canonicalURL(a.article.url) === canonicalURL(s.lead.url) && a.readAt)).length;
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - (weekStart.getDay() + 6) % 7);
  weekStart.setHours(0, 0, 0, 0);
  const readThisWeek = learning.data?.progress.filter(p => p.completedAt && Date.parse(p.completedAt) >= weekStart.getTime()).length ?? 0;
  const activePlan = workspace.data?.studyPlans?.find(p => p.active);
  const weeklyTarget = activePlan?.weeklyTarget ?? workspace.data?.profile.weeklyTarget ?? 3;
  const focusedToday = Math.floor((focus.data?.sessions ?? []).filter(s => s.endedAt && dayKey(new Date(s.endedAt)) === dayKey())
    .reduce((sum, s) => sum + s.accumulatedActiveSeconds, 0) / 60);
  const activeFocus = focusStatus.data?.active;
  const tracked = workspace.data?.jobs.filter(j => j.stage !== 'archived') ?? [];
  const due = tracked.filter(j => j.followUpOn && j.followUpOn <= dayKey() && j.stage !== 'offer').length;
  const items = [
    { id: 'learning', icon: BookOpen, label: 'Lessons this week', value: `${readThisWeek}`, unit: `of ${weeklyTarget}`, href: '#/learning' },
    { id: 'news', icon: Rss, label: 'Unread stories', value: String(unread), unit: `of ${stories.length}`, href: '#/news' },
    { id: 'focus', icon: Timer, label: activeFocus ? 'Focus now' : 'Focused today', value: activeFocus ? (activeFocus.state === 'running' ? 'On' : 'Paused') : `${focusedToday}`, unit: activeFocus ? '' : 'min', href: '#/focus' },
    { id: 'jobs', icon: BriefcaseBusiness, label: due ? 'Follow-ups due' : 'Applications', value: String(due || tracked.length), unit: due ? `of ${tracked.length} active` : 'active', href: due ? '#/jobs?view=tracker&due=1' : '#/jobs' },
  ];
  return <section className="today-stats" aria-label="This week at a glance">
    {items.map(item => <a key={item.id} href={item.href} className={'today-stat tone-' + item.id}>
      <span className="today-stat-label"><item.icon size={14} aria-hidden="true" />{item.label}</span>
      <span className="today-stat-value">{item.value}{item.unit && <small>{item.unit}</small>}</span>
    </a>)}
  </section>;
}

/** The next concrete step in each primary area, as one compact list. */
function UpNext() {
  const learning = useLearning(), workspace = useWorkspace(), news = useNews(), jobs = useJobs();
  const lesson = learning.data ? nextLesson(learning.data, workspace.data) : undefined;
  const activeCourse = workspace.data?.studyPlans?.find(p => p.active) ?? learningPaths.find(p => p.id === workspace.data?.profile.pathID);
  const lessonStarted = !!lesson && !!learning.data?.progress.some(p => p.lessonID === lesson.id && p.status === 'started');
  const stories = useBriefingStories(news.data, workspace.data);
  const unread = stories.filter(s => !workspace.data?.articles.some(a => canonicalURL(a.article.url) === canonicalURL(s.lead.url) && a.readAt)).length;
  const followups = workspace.data?.jobs.filter(j => j.followUpOn && j.followUpOn <= dayKey() && !['archived', 'offer'].includes(j.stage)) ?? [];
  const matches = jobs.data?.matches.filter(job => (!job.expiresAt || Date.parse(job.expiresAt) > Date.now()) && !workspace.data?.jobs.some(j => canonicalURL(j.job.url) === canonicalURL(job.url))) ?? [];
  const items = [
    {
      id: 'learning', icon: BookOpen, label: lessonStarted ? 'Continue reading' : 'Next lesson',
      title: lesson?.title ?? 'Choose a course or a topic',
      detail: lesson ? `${lesson.estimatedMinutes} min · ${difficultyLabel(lesson.difficulty)}` : 'Browse the catalog',
      href: lesson ? learningHref({ lesson: lesson.id, topic: lesson.topicID, course: activeCourse?.id }) : '#/learning',
      pending: learning.isPending, error: learning.error,
    },
    {
      id: 'news', icon: Rss, label: 'Briefing',
      title: stories[0]?.lead.title ?? 'Build a briefing around your interests',
      detail: stories.length ? `${unread} of ${stories.length} stories unread` : 'Add interests or feeds',
      href: stories.length ? '#/news' : '#/news?view=discover',
      pending: news.isPending, error: news.error,
    },
    {
      id: 'jobs', icon: BriefcaseBusiness, label: followups.length ? 'Follow-ups due' : 'Opportunities',
      title: followups[0] ? `${followups[0].job.title} · ${followups[0].job.company}` : matches[0] ? `${matches[0].title} · ${matches[0].company}` : 'Find and save your next role',
      detail: followups.length ? `${followups.length} due today or earlier` : matches.length ? `${matches.length} matches to review` : 'Set up CV matching',
      href: followups.length ? '#/jobs?view=tracker&due=1' : '#/jobs',
      pending: jobs.isPending, error: jobs.error,
    },
  ];
  return <section className="panel today-next" aria-labelledby="today-next-title">
    <h2 id="today-next-title">Up next</h2>
    <ul className="today-next-list">{items.map(item => <li key={item.id}>
      <a href={item.href} className={'today-next-item tone-' + item.id}>
        <span className="today-next-icon"><item.icon size={16} aria-hidden="true" /></span>
        <span className="today-next-copy">
          <span className="today-next-label">{item.label}</span>
          <strong>{item.pending ? 'Loading…' : item.title}</strong>
          <span className="today-next-detail">{item.error ? 'Open to check the latest status' : item.detail}</span>
        </span>
        <ArrowRight size={15} className="today-next-arrow" aria-hidden="true" />
      </a>
    </li>)}</ul>
  </section>;
}

/** Reading progress toward the stated goal: deeper computer science and backend knowledge. */
function GoalProgress() {
  const learning = useLearning(), workspace = useWorkspace();
  if (!learning.data) return null;
  const followedID = workspace.data?.studyPlans.find(plan => plan.active)?.id ?? workspace.data?.profile.pathID;
  return <section className="today-section" aria-labelledby="today-goal-title">
    <div className="today-section-head">
      <div><h2 id="today-goal-title">Courses for your goal</h2><p>Reading progress on the courses that move you toward it.</p></div>
      <a className="text-link" href="#/learning?view=paths">All courses <ArrowRight size={14} /></a>
    </div>
    <GoalCourseList courses={goalCourses(learning.data, workspace.data)} followedID={followedID} />
  </section>;
}

export function Dashboard() {
  const settings = useSettings(), command = useCommand(['settings']);
  const workspace = useWorkspace();
  const [customizing, setCustomizing] = useState(window.location.hash.includes('customize=1'));
  const [showHidden, setShowHidden] = useState(false);
  const [draft, setDraft] = useState<Layout | null>(null);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const savedLayout = settings.data?.layout ?? defaultLayout;
  const layout = draft ?? savedLayout;
  const date = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const goal = workspace.data?.profile.goal;

  function move(index: number, direction: number) {
    const next = [...layout];
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    setDraft(next);
  }

  async function save(nextLayout = layout) {
    try {
      await command.mutateAsync({ path: '/settings/layout', method: 'PUT', body: nextLayout });
      setCustomizing(false);
      setDraft(null);
      history.replaceState(null, '', '#/');
    } catch { /* Keep layout edits. */ }
  }

  const hiddenCount = layout.filter(w => !w.visible).length;
  const displayedWidgets = showHidden || customizing ? layout : layout.filter(w => w.visible);
  const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const configuredZones = workspace.data?.profile.timeZones ?? [];

  return <div className="today-page">
    <PageHeader
      eyebrow={date}
      title={greeting}
      description={goal || 'Read the next lesson and catch up on what changed in your field.'}
      action={<a className="button secondary" href="#/settings"><SlidersHorizontal size={15} /> Goals &amp; interests</a>}
    />

    <AtAGlance />

    <div className="today-overview">
      <DailySession />
      <UpNext />
    </div>

    <GoalProgress />

    <section className="today-section" aria-labelledby="today-modules-title">
      <div className="today-section-head">
        <div><h2 id="today-modules-title">Modules</h2><p>Live previews from each part of your workspace.</p></div>
        <div className="actions">
          {hiddenCount > 0 && !customizing && <button type="button" className="text-link" onClick={() => setShowHidden(!showHidden)}>
            {showHidden ? <EyeOff size={14} /> : <Eye size={14} />}{showHidden ? 'Hide hidden modules' : `Show ${hiddenCount} hidden`}
          </button>}
          <button type="button" className={'button compact-btn ' + (customizing ? 'primary' : 'secondary')} onClick={() => { setDraft(null); setCustomizing(!customizing); }}>
            <SlidersHorizontal size={14} />{customizing ? 'Done' : 'Customize'}
          </button>
        </div>
      </div>

      <ErrorMessage error={settings.error} />
      {customizing && <div className="panel layout-editor">
        <div className="section-title">
          <div><h3>Arrange modules</h3><p className="muted">Show what you need, choose a width, and put priorities first.</p></div>
          <button className="text-link" onClick={() => setDraft(defaultLayout)}><RotateCcw size={14} /> Reset</button>
        </div>
        <div className="actions layout-presets">
          <span className="row-meta">Presets</span>
          {(['balanced', 'learning', 'job-search'] as const).map(preset => (
            <button key={preset} className="button secondary compact-btn" onClick={() => setDraft(structuredClone(layoutPresets[preset]))}>
              {preset === 'job-search' ? 'Job search' : preset === 'learning' ? 'Learning' : 'Balanced'}
            </button>
          ))}
        </div>
        <ol className="layout-list">
          {layout.map((item, index) => {
            const module = modules.find(m => m.id === item.id)!;
            return <li key={item.id}>
              <label className="checkbox-label">
                <input type="checkbox" checked={item.visible} onChange={e => setDraft(layout.map(w => w.id === item.id ? { ...w, visible: e.target.checked } : w))} />
                <module.icon size={16} />
                <span>{module.title}</span>
              </label>
              <div className="actions">
                <select aria-label={module.title + ' widget width'} value={item.width}
                  onChange={e => setDraft(layout.map(w => w.id === item.id ? { ...w, width: e.target.value as 'normal' | 'wide' } : w))}>
                  <option value="normal">Half width</option>
                  <option value="wide">Full width</option>
                </select>
                <button className="icon-button" aria-label={'Move ' + module.title + ' earlier'} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={15} /></button>
                <button className="icon-button" aria-label={'Move ' + module.title + ' later'} disabled={index === layout.length - 1} onClick={() => move(index, 1)}><ArrowDown size={15} /></button>
              </div>
            </li>;
          })}
        </ol>
        <ErrorMessage error={command.error} />
        <div className="actions">
          <button className="button primary" disabled={command.isPending} onClick={() => void save()}><Check size={15} /> Save layout</button>
          <button className="button secondary" disabled={command.isPending} onClick={() => { setDraft(null); setCustomizing(false); }}>Cancel</button>
        </div>
      </div>}

      {settings.isPending ? <Loading /> : displayedWidgets.length ? <div className="dashboard-grid">
        {displayedWidgets.map(item => {
          const module = modules.find(m => m.id === item.id)!;
          return <section key={item.id} className={'widget tone-' + item.id + (item.width === 'wide' ? ' widget-wide' : '') + (item.visible ? '' : ' is-hidden')}
            aria-labelledby={'widget-title-' + item.id}>
            <header className="widget-header">
              <span className="widget-icon"><module.icon size={16} aria-hidden="true" /></span>
              <div className="widget-header-title">
                <h2 id={'widget-title-' + item.id}>{module.widgetTitle}</h2>
                {!item.visible && <span className="badge">Hidden</span>}
              </div>
              <a className="icon-button" href={'#/' + module.id} aria-label={'Open ' + module.title} title={'Open ' + module.title}><ArrowUpRight size={16} /></a>
            </header>
            <div className="widget-body">
              <ModuleBoundary><Suspense fallback={<Loading />}><module.widget /></Suspense></ModuleBoundary>
            </div>
          </section>;
        })}
      </div> : <div className="panel">
        <Empty title="All modules are hidden." action={<div className="actions centered">
          <button className="button secondary" onClick={() => setShowHidden(true)}><Eye size={15} /> Show hidden modules</button>
          <button className="button secondary" onClick={() => setCustomizing(true)}><SlidersHorizontal size={15} /> Customize</button>
        </div>}>Their pages and data are still available from the sidebar.</Empty>
      </div>}
    </section>

    <section className="today-section" aria-label="Notes, clocks and weekly review">
      <div className="today-utilities">
        <QuickCapture />
        <section className="panel world-clocks-panel" aria-labelledby="clocks-title">
          <div className="section-title">
            <h2 id="clocks-title">World clocks</h2>
            <a className="text-link" href="#/settings">Edit</a>
          </div>
          <ul className="world-clocks">
            <li className="clock-card">
              <span className="clock-label">Local</span>
              <strong>{now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</strong>
              <span className="row-meta">{now.toLocaleDateString(undefined, { weekday: 'short' })} · {localZone}</span>
            </li>
            {configuredZones.map(zone => <li className="clock-card" key={zone.label + zone.zone}>
              <span className="clock-label">{zone.label}</span>
              <strong>{now.toLocaleTimeString(undefined, { timeZone: zone.zone, hour: '2-digit', minute: '2-digit' })}</strong>
              <span className="row-meta">{now.toLocaleDateString(undefined, { timeZone: zone.zone, weekday: 'short' })} · {zone.zone}</span>
            </li>)}
          </ul>
          {!configuredZones.length && <p className="footnote">Add up to three clocks, such as Tokyo, in <a className="text-link" href="#/settings">Settings</a>.</p>}
        </section>
      </div>
      <WeeklyReview />
    </section>
  </div>;
}
