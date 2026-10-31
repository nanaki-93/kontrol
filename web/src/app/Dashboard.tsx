import { Suspense, useEffect, useState } from 'react';
import {
  ArrowDown, ArrowUp, ArrowUpRight, BookOpen, BriefcaseBusiness, Check, Rss,
  SlidersHorizontal, RotateCcw, Plus, Timer, Sparkles, Library, Globe, Maximize2, Minimize2, Palette,
} from 'lucide-react';
import { defaultLayout, type Layout, type WidgetID } from '../../shared/schema';
import { dayKey } from '../../shared/dates';
import { canonicalURL, nextLesson, layoutPresets, learningPaths } from '../../shared/workspace';
import { useCommand } from '../lib/api';
import { useSettings } from '../modules/settings/api';
import { useLearning } from '../modules/learning/api';
import { useJobs } from '../modules/jobs/api';
import { useNews, useBriefingStories } from '../modules/news/api';
import { useWorkspace } from '../modules/workspace/api';
import { useFocus, useFocusStatus } from '../modules/focus/api';
import { useProjects } from '../modules/projects/api';
import { QuickCapture } from '../modules/workspace/notes';
import { WeeklyReview } from '../modules/workspace/weekly';
import { Badge, ErrorMessage, Loading, Empty, ModuleBoundary, PageHeader } from '../components/ui';
import { modules } from './modules';
import { DailySession } from './DailySession';
import { VibeStudioPanel } from './vibes';
import { GoalCourseList, goalCourses, difficultyLabel } from '../modules/learning/course-progress';

function PersonalPulse() {
  const learning = useLearning(), workspace = useWorkspace(), news = useNews(), jobs = useJobs();
  const focus = useFocus(), focusStatus = useFocusStatus(), projects = useProjects();

  const stories = useBriefingStories(news.data, workspace.data);
  const unread = stories.filter(s => !workspace.data?.articles.some(a => canonicalURL(a.article.url) === canonicalURL(s.lead.url) && a.readAt)).length;
  const enabledInterests = news.data?.discovery.preferences.interests.filter(i => i.enabled).length ?? 0;
  const enabledFeeds = news.data?.preferences.feeds.filter(f => f.isEnabled).length ?? 0;

  const completedLessons = learning.data?.progress.filter(p => p.status === 'completed').length ?? 0;
  const totalLessons = learning.data?.definitions.length ?? 56;
  const activeCustomPlan = workspace.data?.studyPlans?.find(p => p.active);
  const activeTrack = learningPaths.find(p => p.id === workspace.data?.profile.pathID);
  const totalTopics = learning.data?.topics.length ?? 7;

  const now = new Date(), weekStart = new Date(now);
  weekStart.setDate(weekStart.getDate() - (weekStart.getDay() + 6) % 7);
  weekStart.setHours(0, 0, 0, 0);
  const practicedThisWeek = learning.data?.progress.filter(p => p.completedAt && Date.parse(p.completedAt) >= weekStart.getTime()).length ?? 0;
  const weeklyTarget = workspace.data?.profile.weeklyTarget ?? 3;

  const history = (focus.data?.sessions ?? []).filter(s => s.endedAt);
  const todayFocusMin = Math.floor(history.filter(s => dayKey(new Date(s.endedAt!)) === dayKey()).reduce((sum, s) => sum + s.accumulatedActiveSeconds, 0) / 60);
  const activeFocus = focusStatus.data?.active;

  const matches = jobs.data?.matches.filter(job => (!job.expiresAt || Date.parse(job.expiresAt) > Date.now()) && !workspace.data?.jobs.some(j => canonicalURL(j.job.url) === canonicalURL(job.url))) ?? [];
  const trackedJobs = workspace.data?.jobs.filter(j => j.stage !== 'archived') ?? [];
  const followups = workspace.data?.jobs.filter(j => j.followUpOn && j.followUpOn <= dayKey() && !['archived', 'offer'].includes(j.stage)) ?? [];

  const savedArticles = workspace.data?.articles.filter(a => a.savedAt).length ?? 0;
  const notesCount = workspace.data?.notes.length ?? 0;
  const projectsCount = projects.data?.length ?? 0;
  const collectionsCount = workspace.data?.collections.length ?? 0;

  const cards = [
    {
      id: 'news',
      tone: 'news',
      eyebrow: 'NEWS & BRIEFING',
      icon: Rss,
      value: String(stories.length),
      unit: unread > 0 ? `${unread} unread` : 'all read',
      meta: `${enabledInterests} interests · ${enabledFeeds} feeds`,
      href: '#/news',
    },
    {
      id: 'learning',
      tone: 'learning',
      eyebrow: 'LEARNING',
      icon: BookOpen,
      value: `${completedLessons}`,
      unit: `of ${totalLessons} read`,
      meta: `${practicedThisWeek} of ${weeklyTarget} weekly goal`,
      href: '#/learning',
    },
    {
      id: 'recall',
      tone: 'recall',
      eyebrow: 'COURSES',
      icon: Sparkles,
      value: String(learningPaths.length + (workspace.data?.studyPlans.length ?? 0)),
      unit: 'courses',
      meta: activeCustomPlan ? activeCustomPlan.title : activeTrack ? activeTrack.title : `${totalTopics} topics · none followed yet`,
      href: '#/learning?view=paths',
    },
    {
      id: 'focus',
      tone: 'focus',
      eyebrow: 'FOCUS & ATTENTION',
      icon: Timer,
      value: `${todayFocusMin}m`,
      unit: activeFocus ? (activeFocus.state === 'running' ? 'running now' : 'paused') : 'focused today',
      meta: `${history.length} completed sessions`,
      href: '#/focus',
    },
    {
      id: 'jobs',
      tone: 'jobs',
      eyebrow: 'CAREER & ROLES',
      icon: BriefcaseBusiness,
      value: String(matches.length),
      unit: 'matched offers',
      meta: followups.length ? `${followups.length} follow-ups due` : `${trackedJobs.length} active applications`,
      href: followups.length ? '#/jobs?view=tracker&due=1' : '#/jobs',
    },
    {
      id: 'library',
      tone: 'library',
      eyebrow: 'LIBRARY & PROJECTS',
      icon: Library,
      value: String(savedArticles + notesCount),
      unit: 'saved items',
      meta: `${projectsCount} projects · ${collectionsCount} goals`,
      href: '#/library',
    },
  ];

  return (
    <section className="stats-grid pulse-grid" aria-label="Workspace overview metrics">
      {cards.map(card => (
        <a key={card.id} href={card.href} className={`stat-card stat-card-${card.tone}`}>
          <div className="row-spread">
            <span className="eyebrow">{card.eyebrow}</span>
            <span className="stat-icon-wrap"><card.icon size={16} aria-hidden="true" /></span>
          </div>
          <div className="stat-value">
            {card.value}
            <span>{card.unit}</span>
          </div>
          <p>
            <span>{card.meta}</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </p>
        </a>
      ))}
    </section>
  );
}

/** Reading progress toward the stated goal: the Japan move and deeper backend knowledge. */
function GoalProgress() {
  const learning = useLearning(), workspace = useWorkspace();
  if (!learning.data) return null;
  const followedID = workspace.data?.studyPlans.find(plan => plan.active)?.id ?? workspace.data?.profile.pathID;
  const courses = goalCourses(learning.data, workspace.data);
  return <section className="panel today-goal" aria-labelledby="today-goal-title">
    <div className="section-title">
      <div><span className="eyebrow">YOUR GOAL</span><h2 id="today-goal-title">Backend engineer in Japan</h2></div>
      <a className="text-link" href="#/learning?view=paths">All courses <ArrowUpRight size={14} /></a>
    </div>
    <GoalCourseList courses={courses} followedID={followedID} />
  </section>;
}

function TodayActions() {
  const learning = useLearning(), workspace = useWorkspace(), news = useNews(), jobs = useJobs();
  const lesson = learning.data ? nextLesson(learning.data, workspace.data) : undefined;
  const stories = useBriefingStories(news.data, workspace.data);
  const unread = stories.filter(s => !workspace.data?.articles.some(a => canonicalURL(a.article.url) === canonicalURL(s.lead.url) && a.readAt)).length;
  const followups = workspace.data?.jobs.filter(j => j.followUpOn && j.followUpOn <= dayKey() && !['archived', 'offer'].includes(j.stage)) ?? [];
  const matches = jobs.data?.matches.filter(job => (!job.expiresAt || Date.parse(job.expiresAt) > Date.now()) && !workspace.data?.jobs.some(j => canonicalURL(j.job.url) === canonicalURL(job.url))) ?? [];
  const actions = [
    {
      label: 'NEWS BRIEFING',
      tone: 'news',
      icon: Rss,
      title: stories[0]?.lead.title ?? 'Discover stories across your topics & feeds',
      detail: stories.length ? `${stories.length} curated stories · ${unread} unread` : 'Build a briefing around your interests',
      route: stories.length ? 'news' : 'news?view=discover',
      action: stories.length ? 'Read today’s briefing' : 'Find relevant stories',
      pending: news.isPending,
      error: news.error,
    },
    {
      label: 'NEXT LEARNING STEP',
      tone: 'learning',
      icon: BookOpen,
      title: lesson?.title,
      detail: lesson ? `${lesson.estimatedMinutes} min read · ${difficultyLabel(lesson.difficulty)}` : 'Choose a topic or follow a course',
      route: lesson ? 'learning?lesson=' + encodeURIComponent(lesson.id) : 'learning',
      action: lesson ? 'Read the next lesson' : 'Choose a lesson',
      pending: learning.isPending,
      error: learning.error,
    },
    {
      label: 'CAREER & OPPORTUNITIES',
      tone: 'jobs',
      icon: BriefcaseBusiness,
      title: matches[0] ? `${matches[0].title} · ${matches[0].company}` : 'CV-matched roles & application tracker',
      detail: followups.length ? `${followups.length} due today or earlier` : matches.length ? `${matches.length} matches to review` : 'Find and save your next role',
      route: followups.length ? 'jobs?view=tracker&due=1' : 'jobs',
      action: followups.length ? 'Review follow-ups' : 'Explore opportunities',
      pending: jobs.isPending,
      error: jobs.error,
    },
  ];
  return <>
    <ErrorMessage error={workspace.error ?? learning.error ?? news.error ?? jobs.error} />
    <nav className="today-actions" aria-label="Your next actions">
      {actions.map(item => (
        <a href={'#/' + item.route} className={`today-action today-action-primary today-action-${item.tone}`} key={item.label}>
          <span className="today-action-icon-badge"><item.icon className="today-action-icon" size={20} aria-hidden="true" /></span>
          <span className="today-action-copy">
            <span className="eyebrow">{item.label}</span>
            <strong>{item.action}</strong>
            {item.title && <span className="today-action-preview">{item.title}</span>}
            <span className="today-action-detail">
              {item.pending || workspace.isPending ? 'Loading your next step…' : item.error || workspace.error ? 'Open to check the latest status' : item.detail}
            </span>
          </span>
          <ArrowUpRight className="today-action-arrow" size={16} aria-hidden="true" />
        </a>
      ))}
    </nav>
  </>;
}

export function Dashboard() {
  const settings = useSettings(), command = useCommand(['settings']);
  const workspace = useWorkspace();
  const [customizing, setCustomizing] = useState(window.location.hash.includes('customize=1'));
  const [showVibeStudio, setShowVibeStudio] = useState(false);
  const [showAllWidgets, setShowAllWidgets] = useState(true);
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
  const timeGreeting = hour < 12 ? 'Good morning.' : hour < 18 ? 'Good afternoon.' : 'Good evening.';
  const greeting = workspace.data?.profile.goal || 'Read the next lesson, keep the move to Japan on track, and catch up on what changed in your field.';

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
      setShowAllWidgets(nextLayout.every(w => w.visible));
      history.replaceState(null, '', '#/');
    } catch { /* Keep layout edits. */ }
  }

  function toggleWidgetWidth(id: WidgetID) {
    const next = layout.map(w => w.id === id ? { ...w, width: (w.width === 'wide' ? 'normal' : 'wide') as 'normal' | 'wide' } : w);
    setDraft(next);
    void command.mutateAsync({ path: '/settings/layout', method: 'PUT', body: next }).then(() => setDraft(null)).catch(() => {});
  }

  const displayedWidgets = showAllWidgets ? layout : layout.filter(w => w.visible);
  const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const configuredZones = workspace.data?.profile.timeZones ?? [];

  return <>
    <PageHeader
      eyebrow={`${date.toUpperCase()} · PERSONAL DASHBOARD`}
      title={`${timeGreeting} Here is what matters today.`}
      description={greeting}
      action={
        <div className="actions">
          <a className="button secondary" href="#/news"><Rss size={16} /> Newsroom</a>
          <a className="button secondary" href="#/library"><Library size={16} /> Saved library</a>
          <button
            type="button"
            className={'button ' + (showVibeStudio ? 'primary' : 'secondary')}
            onClick={() => setShowVibeStudio(!showVibeStudio)}
          >
            <Palette size={16} />{showVibeStudio ? 'Close Vibe Studio' : 'Vibes & Styles'}
          </button>
          <button
            className={'button ' + (customizing ? 'primary' : 'secondary')}
            onClick={() => { setDraft(null); setCustomizing(!customizing); }}
          >
            <SlidersHorizontal size={16} />{customizing ? 'Close customization' : 'Customize layout'}
          </button>
        </div>
      }
    />

    {showVibeStudio && <VibeStudioPanel onClose={() => setShowVibeStudio(false)} />}

    <GoalProgress />

    <PersonalPulse />

    <div className="dashboard-spotlight-section">
      <div className="dashboard-divider">
        <div>
          <span className="eyebrow">PRIORITY SPOTLIGHT</span>
          <span className="dashboard-count">News, Learning &amp; Career</span>
        </div>
        <span className="row-meta">Jump straight into your primary activities.</span>
      </div>
      <TodayActions />
    </div>

    <DailySession />

    <div className="dashboard-divider">
      <div>
        <span className="eyebrow">ACTIVE WORKSPACE MODULES</span>
        <span className="dashboard-count">{displayedWidgets.length} of {layout.length} modules shown</span>
      </div>
      <div className="actions">
        {layout.some(w => !w.visible) && (
          <button
            type="button"
            className={'button compact-btn ' + (showAllWidgets ? 'primary' : 'secondary')}
            onClick={() => setShowAllWidgets(!showAllWidgets)}
          >
            {showAllWidgets ? 'Showing all 5 modules' : 'Show all 5 modules'}
          </button>
        )}
        <button
          type="button"
          className="text-link"
          onClick={() => { setDraft(null); setCustomizing(!customizing); }}
        >
          <SlidersHorizontal size={14} /> Arrange widgets
        </button>
      </div>
    </div>

    <ErrorMessage error={settings.error} />
    {customizing && (
      <section className="panel layout-editor">
        <div className="section-title">
          <h2>Arrange your workspace.</h2>
          <button className="text-link" onClick={() => setDraft(defaultLayout)}><RotateCcw size={14} /> Reset layout</button>
        </div>
        <p className="muted">Show what you need. Change the size. Put your priorities first.</p>
        <div className="actions layout-presets">
          <span className="row-meta">Start with a preset:</span>
          {(['balanced', 'learning', 'job-search'] as const).map(preset => (
            <button key={preset} className="button secondary" onClick={() => setDraft(structuredClone(layoutPresets[preset]))}>
              {preset === 'job-search' ? 'Job search' : preset === 'learning' ? 'Learning' : 'Balanced (All 5)'}
            </button>
          ))}
        </div>
        <ol className="layout-list">
          {layout.map((item, index) => {
            const module = modules.find(m => m.id === item.id)!;
            return (
              <li key={item.id}>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={item.visible}
                    onChange={e => setDraft(layout.map(w => w.id === item.id ? { ...w, visible: e.target.checked } : w))}
                  />
                  <module.icon size={17} />
                  <span>{module.title}</span>
                </label>
                <div className="actions">
                  <select
                    aria-label={module.title + ' widget width'}
                    value={item.width}
                    onChange={e => setDraft(layout.map(w => w.id === item.id ? { ...w, width: e.target.value as 'normal' | 'wide' } : w))}
                  >
                    <option value="normal">Half width</option>
                    <option value="wide">Full width</option>
                  </select>
                  <button className="icon-button" aria-label={'Move ' + module.title + ' earlier'} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={15} /></button>
                  <button className="icon-button" aria-label={'Move ' + module.title + ' later'} disabled={index === layout.length - 1} onClick={() => move(index, 1)}><ArrowDown size={15} /></button>
                </div>
              </li>
            );
          })}
        </ol>
        <ErrorMessage error={command.error} />
        <div className="actions">
          <button className="button primary" disabled={command.isPending} onClick={() => void save()}><Check size={16} /> Save layout</button>
          <button className="button secondary" disabled={command.isPending} onClick={() => { setDraft(null); setCustomizing(false); }}>Cancel</button>
        </div>
      </section>
    )}

    {settings.isPending ? <Loading /> : (
      <div className="dashboard-grid">
        {displayedWidgets.map(item => {
          const module = modules.find(m => m.id === item.id)!;
          const isWide = item.width === 'wide';
          return (
            <section key={item.id} className={'widget widget-' + item.id + (isWide ? ' widget-wide' : '')}>
              <header className="widget-header">
                <div className="widget-header-title">
                  <span className={'widget-icon-badge widget-icon-' + item.id}><module.icon size={17} /></span>
                  <div>
                    <h2>{module.widgetTitle}</h2>
                    <span className="widget-subtitle">{module.description}</span>
                  </div>
                </div>
                <div className="actions">
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={isWide ? `Make ${module.title} half width` : `Make ${module.title} full width`}
                    title={isWide ? 'Switch to half width' : 'Expand to full width'}
                    onClick={() => toggleWidgetWidth(item.id)}
                  >
                    {isWide ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                  </button>
                  <a className="icon-button" href={'#/' + module.id} aria-label={'Open ' + module.title} title={'Open ' + module.title}>
                    <ArrowUpRight size={18} />
                  </a>
                </div>
              </header>
              <div className="widget-body">
                <ModuleBoundary><Suspense fallback={<Loading />}><module.widget /></Suspense></ModuleBoundary>
              </div>
            </section>
          );
        })}
      </div>
    )}

    {!displayedWidgets.length && (
      <div className="panel">
        <Empty
          title="A blank canvas, by choice."
          action={
            <div className="actions centered">
              <button className="button primary" onClick={() => setShowAllWidgets(true)}><Plus size={16} /> Show all 5 widgets</button>
              <button className="button secondary" onClick={() => setCustomizing(true)}><SlidersHorizontal size={16} /> Customize layout</button>
            </div>
          }
        >
          Bring back a widget whenever you need it. Your data and feature pages are still here.
        </Empty>
      </div>
    )}

    <div className="today-utilities">
      <QuickCapture />
      <section className="panel world-clocks-panel">
        <div className="section-title">
          <div>
            <p className="eyebrow"><Globe size={12} /> GLOBAL TIME ZONES</p>
            <h2>Across time zones</h2>
          </div>
          <a className="text-link" href="#/settings">Edit clocks →</a>
        </div>
        <div className="world-clocks">
          <div className="clock-card clock-card-local">
            <div className="row-spread">
              <span className="clock-label">Local time</span>
              <Badge tone="info">{localZone}</Badge>
            </div>
            <strong>{now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</strong>
            <span className="row-meta">{now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
          </div>
          {configuredZones.map(zone => (
            <div className="clock-card" key={zone.label + zone.zone}>
              <div className="row-spread">
                <span className="clock-label">{zone.label}</span>
                <Badge>{zone.zone}</Badge>
              </div>
              <strong>{now.toLocaleTimeString(undefined, { timeZone: zone.zone, hour: '2-digit', minute: '2-digit' })}</strong>
              <span className="row-meta">{now.toLocaleDateString(undefined, { timeZone: zone.zone, weekday: 'short', month: 'short', day: 'numeric' })}</span>
            </div>
          ))}
        </div>
        {!configuredZones.length && (
          <p className="footnote">Add additional world clocks (e.g. Tokyo, London, Berlin) for the places where you collaborate or apply in <a className="text-link" href="#/settings">Settings</a>.</p>
        )}
      </section>
    </div>

    <WeeklyReview />

    <footer className="dashboard-footer">
      <span><i className="status-dot" /> LOCAL PERSONAL WORKSPACE</span>
      <span>News · Learning · Focus · Jobs · Projects · Library</span>
      <span>KONTROL / 0.2</span>
    </footer>
  </>;
}
