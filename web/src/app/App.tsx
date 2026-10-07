import { lazy, memo, Suspense, useEffect, useState } from 'react';
import { LayoutDashboard, Settings2, ArrowUpRight, Command, Library, Timer } from 'lucide-react';
import { Dashboard } from './Dashboard';
import { modules } from './modules';
import { useSettings } from '../modules/settings/api';
import { useFocusStatus } from '../modules/focus/api';
import { Loading, ModuleBoundary } from '../components/ui';
import { useWorkspace } from '../modules/workspace/api';
import { dayKey } from '../../shared/dates';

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
  const settings = useSettings(), focus = useFocusStatus(), workspace = useWorkspace();
  const [showFocus, setShowFocus] = useState(false);
  useEffect(() => {
    const onHash = () => setHash(window.location.hash || '#/');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const route = hash.replace(/^#\/?/, '').split('?')[0];
  const module = modules.find(m => m.id === route);
  const active = focus.data?.active;
  const pageTitle = module?.title ?? (route === 'settings' ? 'Settings' : route === 'library' ? 'Saved library' : 'Today');
  useEffect(() => { document.title = 'Kontrol — ' + pageTitle; }, [pageTitle]);
  return <div className={'app-shell ' + (settings.data?.preferences.textSize === 'large' ? 'large-text ' : '') + (settings.data?.preferences.reduceMotion === 'reduce' ? 'reduce-motion' : '')}>
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>Skip to content</a>
    <aside className="sidebar"><a className="brand" href="#/" aria-label="Kontrol dashboard"><span className="brand-mark" aria-hidden="true">k<span>↗</span></span><span>kontrol<span className="brand-period">.</span></span></a>
      <div className="workspace-label"><span className="status-dot" /><span>Personal workspace</span></div>
      <nav aria-label="Main navigation"><p className="nav-label">YOUR DAY</p><a href="#/" className={!route ? 'active' : ''} aria-current={!route ? 'page' : undefined}><LayoutDashboard size={18} /><span>Today</span><span className="nav-tick">↗</span></a>
        {modules.filter(m => ['learning', 'news'].includes(m.id)).map(m => <a href={'#/' + m.id} key={m.id} className={'priority-nav ' + (route === m.id ? 'active' : '')} aria-current={route === m.id ? 'page' : undefined}><m.icon size={18} /><span>{m.title}</span></a>)}
        <p className="nav-label module-label">UTILITIES</p><a href="#/library" className={route === 'library' ? 'active' : ''} aria-current={route === 'library' ? 'page' : undefined}><Library size={18} /><span>Saved library</span></a>
        {['jobs', 'focus', 'projects'].map(id => modules.find(m => m.id === id)!).map(m => <a href={'#/' + m.id} key={m.id} className={route === m.id ? 'active' : ''} aria-current={route === m.id ? 'page' : undefined}><m.icon size={18} /><span>{m.title}</span>{m.id === 'focus' && active && <i className="status-dot" />}</a>)}
      </nav><div className="sidebar-bottom">{active && <a className="active-session" href="#/focus"><span className="eyebrow">FOCUS {active.state === 'paused' ? 'PAUSED' : 'IN PROGRESS'}</span><strong>{active.linkedTitleSnapshot ?? 'A little room to focus.'}</strong><span>Return to your session <ArrowUpRight size={14} /></span></a>}
        <a className={'settings-nav ' + (route === 'settings' ? 'active' : '')} href="#/settings" aria-current={route === 'settings' ? 'page' : undefined}><Settings2 size={18} /> Settings</a>
        <div className="local-status"><span className={'status-dot ' + (settings.error || settings.isPending ? 'offline' : '')} /><span>{settings.isPending ? 'Connecting…' : settings.error ? 'Server unavailable' : 'Saved on this Mac'}</span><Command size={13} /></div></div>
    </aside>
    <div className="main-shell"><div className="topbar"><div><span className="breadcrumb-brand">Workspace</span><span className="breadcrumb-slash">/</span><strong>{pageTitle}</strong></div>
      <div className="focus-utility">{route && workspace.data?.dailySession?.day === dayKey() && <a className="text-link" href="#/">My daily session</a>}<button className="text-link" aria-expanded={showFocus} aria-controls="quick-focus" onClick={() => setShowFocus(!showFocus)}><Timer size={15} />{active ? active.state === 'running' ? 'Focus running' : 'Focus paused' : 'Focus timer'}</button>
        {showFocus && <section className="panel focus-popover" id="quick-focus" aria-label="Quick focus timer"><div className="section-title"><h2>Focus</h2><button className="text-link" onClick={() => setShowFocus(false)}>Close</button></div><ModuleBoundary><Suspense fallback={<Loading />}><FocusWidget /></Suspense></ModuleBoundary></section>}
      </div></div>
      <main id="main-content" tabIndex={-1}><RoutedPage route={route} hash={hash} /></main>
    </div>
  </div>;
}
