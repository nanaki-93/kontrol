import { lazy, memo, Suspense, useEffect, useRef, useState } from 'react';
import { CalendarCheck, Library, Settings2, Sun, Timer, X } from 'lucide-react';
import { Dashboard } from './Dashboard';
import { modules } from './modules';
import { useSettings } from '../modules/settings/api';
import { useFocusStatus } from '../modules/focus/api';
import { Loading, ModuleBoundary } from '../components/ui';
import { useWorkspace } from '../modules/workspace/api';
import { useNews, useBriefingStories } from '../modules/news/api';
import { canonicalURL } from '../../shared/workspace';
import { dayKey } from '../../shared/dates';
import { ThemeToggle } from './appearance';

const SettingsPage = lazy(() => import('../modules/settings').then(m => ({ default: m.SettingsPage })));
const LibraryPage = lazy(() => import('../modules/workspace/library').then(m => ({ default: m.LibraryPage })));
const FocusWidget = lazy(() => import('../modules/focus').then(m => ({ default: m.FocusWidget })));
const RoutedPage = memo(function RoutedPage({ route, hash }: { route: string; hash: string }) {
  const module = modules.find(m => m.id === route);
  return <ModuleBoundary key={hash}><Suspense fallback={<Loading />}>
    {!route ? <Dashboard key={hash} /> : route === 'settings' ? <SettingsPage /> : route === 'library' ? <LibraryPage /> : module ? <module.page key={hash} /> :
      <div className="panel empty"><h1>This page is not in your workspace.</h1><a className="button secondary" href="#/">Back to Today</a></div>}
  </Suspense></ModuleBoundary>;
});

/** Primary activities first; supporting tools follow under their own label. */
const PRIMARY = ['learning', 'news'] as const;
const TOOLS = ['jobs', 'focus', 'projects'] as const;

export function App() {
  const [hash, setHash] = useState(window.location.hash || '#/');
  const settings = useSettings(), focus = useFocusStatus(), workspace = useWorkspace(), news = useNews();
  const [showFocus, setShowFocus] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const focusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onHash = () => { setHash(window.location.hash || '#/'); setShowFocus(false); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!showFocus) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setShowFocus(false); };
    const onPointer = (event: PointerEvent) => { if (!focusRef.current?.contains(event.target as Node)) setShowFocus(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onPointer); };
  }, [showFocus]);

  const route = hash.replace(/^#\/?/, '').split('?')[0];
  const module = modules.find(m => m.id === route);
  const active = focus.data?.active;
  const pageTitle = module?.title ?? (route === 'settings' ? 'Settings' : route === 'library' ? 'Saved library' : 'Today');

  useEffect(() => { document.title = pageTitle + ' · Kontrol'; }, [pageTitle]);

  const stories = useBriefingStories(news.data, workspace.data);
  const unreadNews = stories.filter(s => !workspace.data?.articles.some(a => canonicalURL(a.article.url) === canonicalURL(s.lead.url) && a.readAt)).length;
  const dueFollowUps = workspace.data?.jobs.filter(j => j.followUpOn && j.followUpOn <= dayKey() && !['archived', 'offer'].includes(j.stage)).length ?? 0;
  const hasDailySession = workspace.data?.dailySession?.day === dayKey();

  function navBadge(id: string) {
    if (id === 'news' && unreadNews > 0) return <span className="nav-badge" aria-label={`${unreadNews} unread stories`}>{unreadNews}</span>;
    if (id === 'jobs' && dueFollowUps > 0) return <span className="nav-badge nav-badge-warning" aria-label={`${dueFollowUps} follow-ups due`}>{dueFollowUps}</span>;
    if (id === 'focus' && active) return <span className={'nav-live ' + (active.state === 'paused' ? 'paused' : '')} title={active.state === 'paused' ? 'Focus paused' : 'Focus running'} />;
    return null;
  }
  const navLink = (id: string, title: string, Icon: React.ElementType, href = '#/' + id) =>
    <a href={href} key={id} className={'nav-item' + (route === id ? ' active' : '')} aria-current={route === id ? 'page' : undefined}>
      <Icon size={17} aria-hidden="true" /><span>{title}</span>{navBadge(id)}
    </a>;

  return <div className={'app-shell' + (settings.data?.preferences.textSize === 'large' ? ' large-text' : '') + (settings.data?.preferences.reduceMotion === 'reduce' ? ' reduce-motion' : '')}>
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>Skip to content</a>
    <aside className="sidebar">
      <a className="brand" href="#/" aria-label="Kontrol, Today">
        <span className="brand-mark" aria-hidden="true">K</span>
        <span className="brand-text">Kontrol</span>
      </a>
      <nav className="sidebar-nav" aria-label="Main navigation">
        <a href="#/" className={'nav-item' + (!route ? ' active' : '')} aria-current={!route ? 'page' : undefined}>
          <Sun size={17} aria-hidden="true" /><span>Today</span>
        </a>
        {PRIMARY.map(id => { const m = modules.find(item => item.id === id)!; return navLink(m.id, m.title, m.icon); })}
        <p className="nav-label">Tools</p>
        {TOOLS.map(id => { const m = modules.find(item => item.id === id)!; return navLink(m.id, m.title, m.icon); })}
        {navLink('library', 'Saved library', Library)}
      </nav>
      <div className="sidebar-bottom">
        {active && <a className="active-session" href="#/focus">
          <span className="active-session-label"><span className={'nav-live ' + (active.state === 'paused' ? 'paused' : '')} />Focus {active.state === 'paused' ? 'paused' : 'in progress'}</span>
          <strong>{active.linkedTitleSnapshot ?? 'Deep work session'}</strong>
        </a>}
        {navLink('settings', 'Settings', Settings2)}
        {(settings.isPending || settings.error) && <div className="local-status" role="status">
          <span className={'status-dot ' + (settings.error ? 'offline' : 'pending')} />
          <span>{settings.isPending ? 'Connecting…' : 'Local server unavailable'}</span>
        </div>}
      </div>
    </aside>
    <div className="main-shell">
      <header className="topbar">
        <div className="topbar-left">
          <strong className="topbar-title">{pageTitle}</strong>
        </div>
        <div className="topbar-actions" ref={focusRef}>
          <span className="topbar-clock" aria-label="Current local date and time">
            {now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · {now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
          </span>
          {route && hasDailySession && <a className="topbar-button" href="#/"><CalendarCheck size={15} aria-hidden="true" /><span>Daily session</span></a>}
          <button type="button" className={'topbar-button' + (active ? ' is-live' : '') + (showFocus ? ' is-open' : '')}
            aria-expanded={showFocus} aria-controls="quick-focus" onClick={() => setShowFocus(!showFocus)}>
            <Timer size={15} aria-hidden="true" />
            <span>{active ? active.state === 'running' ? 'Focus running' : 'Focus paused' : 'Focus'}</span>
          </button>
          <ThemeToggle />
          {showFocus && <section className="focus-popover" id="quick-focus" aria-label="Quick focus timer">
            <div className="section-title">
              <h2>Focus timer</h2>
              <button type="button" className="icon-button" aria-label="Close focus timer" onClick={() => setShowFocus(false)}><X size={16} /></button>
            </div>
            <ModuleBoundary><Suspense fallback={<Loading />}><FocusWidget /></Suspense></ModuleBoundary>
          </section>}
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className={'page-' + (route || 'today')}><RoutedPage route={route} hash={hash} /></main>
    </div>
  </div>;
}
