import { lazy, memo, Suspense, useEffect, useState } from 'react';
import { LayoutDashboard, Settings2, ArrowUpRight, Command, Library, Timer, Rss, Sparkles, Palette, Shuffle } from 'lucide-react';
import { Dashboard } from './Dashboard';
import { modules } from './modules';
import { useSettings } from '../modules/settings/api';
import { useFocusStatus } from '../modules/focus/api';
import { Loading, ModuleBoundary } from '../components/ui';
import { useWorkspace } from '../modules/workspace/api';
import { useLearning } from '../modules/learning/api';
import { useNews, useBriefingStories } from '../modules/news/api';
import { useJobs } from '../modules/jobs/api';
import { useProjects } from '../modules/projects/api';
import { canonicalURL } from '../../shared/workspace';
import { dayKey } from '../../shared/dates';
import { useAppearance, VibeStudioPanel } from './vibes';

const SettingsPage = lazy(() => import('../modules/settings').then(m => ({ default: m.SettingsPage })));
const LibraryPage = lazy(() => import('../modules/workspace/library').then(m => ({ default: m.LibraryPage })));
const FocusWidget = lazy(() => import('../modules/focus').then(m => ({ default: m.FocusWidget })));
const RoutedPage = memo(function RoutedPage({ route, hash }: { route: string; hash: string }) {
  const module = modules.find(m => m.id === route);
  return <ModuleBoundary key={hash}><Suspense fallback={<Loading />}>
    {!route ? <Dashboard key={hash} /> : route === 'settings' ? <SettingsPage /> : route === 'library' ? <LibraryPage /> : module ? <module.page key={hash} /> :
      <div className="panel empty"><h1>This page is not in your workspace.</h1><a className="button secondary" href="#/">Back to dashboard</a></div>}
  </Suspense></ModuleBoundary>;
});

export function App() {
  const [hash, setHash] = useState(window.location.hash || '#/');
  const { vibe, surface, backdrop, currentVibe, cycleVibe } = useAppearance();
  const settings = useSettings(), focus = useFocusStatus(), workspace = useWorkspace();
  const learning = useLearning(), news = useNews(), jobs = useJobs(), projects = useProjects();
  const [showFocus, setShowFocus] = useState(false);
  const [showVibeStudio, setShowVibeStudio] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const onHash = () => setHash(window.location.hash || '#/');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const route = hash.replace(/^#\/?/, '').split('?')[0];
  const module = modules.find(m => m.id === route);
  const active = focus.data?.active;
  const pageTitle = module?.title ?? (route === 'settings' ? 'Settings' : route === 'library' ? 'Saved library' : 'Today');

  useEffect(() => { document.title = 'Kontrol — ' + pageTitle; }, [pageTitle]);

  const stories = useBriefingStories(news.data, workspace.data);
  const unreadNews = stories.filter(s => !workspace.data?.articles.some(a => canonicalURL(a.article.url) === canonicalURL(s.lead.url) && a.readAt)).length;
  const completedLessons = learning.data?.progress.filter(p => p.status === 'completed').length ?? 0;
  const totalLessons = learning.data?.definitions.length ?? 56;
  const startedLessons = learning.data?.progress.filter(p => p.status === 'started').length ?? 0;
  const savedCount = (workspace.data?.articles.filter(a => a.savedAt).length ?? 0) +
    (workspace.data?.notes.length ?? 0) +
    (workspace.data?.savedLessons.length ?? 0) +
    (workspace.data?.jobs.length ?? 0);
  const jobBadge = (jobs.data?.matches.length ?? 0) + (workspace.data?.jobs.length ?? 0);
  const projectCount = projects.data?.length ?? 0;

  function navBadge(id: string) {
    if (id === 'news' && stories.length > 0) return <span className="nav-badge nav-badge-news">{unreadNews > 0 ? `${unreadNews} new` : stories.length}</span>;
    if (id === 'learning' && (startedLessons > 0 || completedLessons > 0)) {
      return <span className="nav-badge nav-badge-learning">{startedLessons > 0 ? `${startedLessons} active` : `${completedLessons}/${totalLessons}`}</span>;
    }
    if (id === 'jobs' && jobBadge > 0) return <span className="nav-badge">{jobBadge}</span>;
    if (id === 'projects' && projectCount > 0) return <span className="nav-badge">{projectCount}</span>;
    return null;
  }

  return <div
    data-theme={vibe}
    data-surface={surface}
    data-backdrop={backdrop}
    className={'app-shell ' + (settings.data?.preferences.textSize === 'large' ? 'large-text ' : '') + (settings.data?.preferences.reduceMotion === 'reduce' ? 'reduce-motion' : '')}
  >
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>Skip to content</a>
    <aside className="sidebar">
      <div className="sidebar-brand-row">
        <a className="brand" href="#/" aria-label="Kontrol dashboard">
          <span className="brand-mark" aria-hidden="true">K<span>↗</span></span>
          <span className="brand-text">kontrol<span className="brand-period">.</span></span>
        </a>
        <span className="brand-tag">{currentVibe.badge.toUpperCase()}</span>
      </div>
      <div className="workspace-label">
        <span className={'status-dot ' + (settings.error ? 'offline' : '')} />
        <span>Personal activity &amp; news hub</span>
      </div>
      <nav aria-label="Main navigation">
        <p className="nav-label">COMMAND CENTER</p>
        <a href="#/" className={'priority-nav ' + (!route ? 'active' : '')} aria-current={!route ? 'page' : undefined}>
          <LayoutDashboard size={18} />
          <span>Today Hub</span>
          <span className="nav-tick">↗</span>
        </a>
        {modules.filter(m => ['news', 'learning'].includes(m.id)).sort(a => a.id === 'news' ? -1 : 1).map(m => (
          <a href={'#/' + m.id} key={m.id} className={'priority-nav nav-item-' + m.id + ' ' + (route === m.id ? 'active' : '')} aria-current={route === m.id ? 'page' : undefined}>
            <m.icon size={18} />
            <span>{m.id === 'news' ? 'News & Briefing' : m.title}</span>
            {navBadge(m.id)}
          </a>
        ))}
        <p className="nav-label module-label">ACTIVITIES &amp; TOOLS</p>
        {['focus', 'jobs', 'projects'].map(id => modules.find(m => m.id === id)!).map(m => (
          <a href={'#/' + m.id} key={m.id} className={'nav-item-' + m.id + ' ' + (route === m.id ? 'active' : '')} aria-current={route === m.id ? 'page' : undefined}>
            <m.icon size={18} />
            <span>{m.title}</span>
            {m.id === 'focus' && active ? <i className="status-dot" title="Focus timer active" /> : navBadge(m.id)}
          </a>
        ))}
        <a href="#/library" className={'nav-item-library ' + (route === 'library' ? 'active' : '')} aria-current={route === 'library' ? 'page' : undefined}>
          <Library size={18} />
          <span>Saved library</span>
          {savedCount > 0 && <span className="nav-badge">{savedCount}</span>}
        </a>
      </nav>
      <div className="sidebar-bottom">
        {active && (
          <a className="active-session" href="#/focus">
            <span className="eyebrow"><span className="status-dot" /> FOCUS {active.state === 'paused' ? 'PAUSED' : 'IN PROGRESS'}</span>
            <strong>{active.linkedTitleSnapshot ?? 'Deep work session'}</strong>
            <span>Open focus timer <ArrowUpRight size={14} /></span>
          </a>
        )}
        <div className="sidebar-focus-card">
          <div className="row-spread">
            <span className="eyebrow"><Sparkles size={11} /> CURRENT FOCUS</span>
            <a className="text-link" href="#/settings">Edit</a>
          </div>
          <p className="sidebar-goal-text">{workspace.data?.profile.goal || 'Read daily briefings, practice core concepts, and track personal goals.'}</p>
        </div>
        <a className={'settings-nav ' + (route === 'settings' ? 'active' : '')} href="#/settings" aria-current={route === 'settings' ? 'page' : undefined}>
          <Settings2 size={18} />
          <span>Settings &amp; Backup</span>
        </a>
        <div className="local-status">
          <span className={'status-dot ' + (settings.error || settings.isPending ? 'offline' : '')} />
          <span>{settings.isPending ? 'Connecting…' : settings.error ? 'Server unavailable' : 'Local SQLite · Ready'}</span>
          <Command size={13} />
        </div>
      </div>
    </aside>
    <div className="main-shell">
      <div className="topbar">
        <div className="topbar-left">
          <span className="breadcrumb-brand">Kontrol</span>
          <span className="breadcrumb-slash">/</span>
          <strong>{pageTitle}</strong>
          {module?.description && <span className="topbar-subtitle">{module.description}</span>}
        </div>
        <div className="focus-utility">
          <span className="topbar-clock" aria-label="Current local time">
            {now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · {now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
          </span>
          {route && workspace.data?.dailySession?.day === dayKey() && (
            <a className="topbar-pill" href="#/">My daily session</a>
          )}
          {route !== 'news' && (
            <a className="topbar-pill" href="#/news">
              <Rss size={14} />
              <span>News{unreadNews > 0 ? ` (${unreadNews})` : ''}</span>
            </a>
          )}
          <button
            type="button"
            className="topbar-pill"
            aria-expanded={showFocus}
            aria-controls="quick-focus"
            onClick={() => { setShowFocus(!showFocus); setShowVibeStudio(false); }}
          >
            <Timer size={15} />
            <span>{active ? active.state === 'running' ? 'Focus running' : 'Focus paused' : 'Focus timer'}</span>
          </button>
          <div className="topbar-vibe-group">
            <button
              type="button"
              className={'topbar-pill theme-toggle ' + (showVibeStudio ? 'active-pill' : '')}
              aria-expanded={showVibeStudio}
              aria-controls="vibe-studio-popover"
              onClick={() => { setShowVibeStudio(!showVibeStudio); setShowFocus(false); }}
              title="Open Vibe & Style Studio"
            >
              <Palette size={15} />
              <span>{currentVibe.name}</span>
              <span className="topbar-vibe-dots" aria-hidden="true">
                <i style={{ background: currentVibe.swatches[2] }} />
                <i style={{ background: currentVibe.swatches[3] }} />
              </span>
            </button>
            <button
              type="button"
              className="topbar-pill vibe-cycle-btn"
              onClick={cycleVibe}
              aria-label="Cycle to next visual vibe"
              title="Cycle to next visual vibe"
            >
              <Shuffle size={14} />
            </button>
          </div>
          {showFocus && (
            <section className="panel focus-popover" id="quick-focus" aria-label="Quick focus timer">
              <div className="section-title">
                <h2>Focus</h2>
                <button className="text-link" onClick={() => setShowFocus(false)}>Close</button>
              </div>
              <ModuleBoundary><Suspense fallback={<Loading />}><FocusWidget /></Suspense></ModuleBoundary>
            </section>
          )}
          {showVibeStudio && (
            <div className="vibe-popover" id="vibe-studio-popover">
              <VibeStudioPanel onClose={() => setShowVibeStudio(false)} />
            </div>
          )}
        </div>
      </div>
      <main id="main-content" tabIndex={-1}><RoutedPage route={route} hash={hash} /></main>
    </div>
  </div>;
}
