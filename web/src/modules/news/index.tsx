import { BookOpen, Compass, Sparkles, Bookmark, Rss } from 'lucide-react';
import { PageHeader } from '../../components/ui';
import { DiscoveryPage } from './discovery';
import { FeedsPage } from './feeds';
import { Briefing, SavedReading } from './briefing';
import { ExplorePage } from './explore';
import { useNews, useBriefingStories } from './api';
import { useWorkspace } from '../workspace/api';

export { NewsWidget } from './widget';

export function newsViewFromHash(hash: string): 'briefing' | 'discover' | 'explore' | 'feeds' | 'saved' {
  const view = new URLSearchParams(hash.split('?')[1]).get('view');
  return view === 'discover' || view === 'explore' || view === 'feeds' || view === 'saved' ? view : 'briefing';
}

/** Use the app's hash router for tabs as well as incoming/recovery links. */
export function navigateNewsView(view: ReturnType<typeof newsViewFromHash>, location: Pick<Location, 'hash'> = window.location) {
  location.hash = view === 'briefing' ? '#/news' : '#/news?view=' + view;
}

export function NewsPage() {
  // App remounts routed pages on hashchange; the URL is the sole view owner.
  const view = newsViewFromHash(window.location.hash);
  const news = useNews(), workspace = useWorkspace();
  const stories = useBriefingStories(news.data, workspace.data);
  const discoverCount = news.data?.discovery.articles.length ?? 0;
  const savedCount = workspace.data?.articles.filter(a => a.savedAt).length ?? 0;
  const feedsCount = news.data?.preferences.feeds.filter(f => f.isEnabled).length ?? 0;

  return (
    <div className="news-page">
      <PageHeader
        eyebrow="STAY INFORMED, STAY CURIOUS"
        title="Newsroom & Reader"
        description="Your interactive daily briefing, cross-source perspectives, topic discovery, and personal reading dossier."
      />
      <nav className="tabs page-tabs news-tabs" aria-label="News views">
        <button
          className={view === 'briefing' ? 'active' : ''}
          aria-pressed={view === 'briefing'}
          onClick={() => navigateNewsView('briefing')}
        >
          <BookOpen size={15} />
          <span>Daily briefing</span>
          {stories.length > 0 && <span className="tab-count">{stories.length}</span>}
        </button>
        <button
          className={view === 'discover' ? 'active' : ''}
          aria-pressed={view === 'discover'}
          onClick={() => navigateNewsView('discover')}
        >
          <Compass size={15} />
          <span>Discover</span>
          {discoverCount > 0 && <span className="tab-count">{discoverCount}</span>}
        </button>
        <button
          type="button"
          className={view === 'explore' ? 'active' : ''}
          aria-pressed={view === 'explore'}
          onClick={() => navigateNewsView('explore')}
        >
          <Sparkles size={15} />
          <span>AI Explore</span>
        </button>
        <button
          className={view === 'saved' ? 'active' : ''}
          aria-pressed={view === 'saved'}
          onClick={() => navigateNewsView('saved')}
        >
          <Bookmark size={15} />
          <span>Saved for later</span>
          {savedCount > 0 && <span className="tab-count">{savedCount}</span>}
        </button>
        <button
          className={view === 'feeds' ? 'active' : ''}
          aria-pressed={view === 'feeds'}
          onClick={() => navigateNewsView('feeds')}
        >
          <Rss size={15} />
          <span>Saved feeds</span>
          {feedsCount > 0 && <span className="tab-count">{feedsCount}</span>}
        </button>
      </nav>
      {view === 'briefing' ? (
        <div className="panel">
          <Briefing />
        </div>
      ) : view === 'discover' ? (
        <DiscoveryPage />
      ) : view === 'explore' ? (
        <ExplorePage />
      ) : view === 'saved' ? (
        <SavedReading />
      ) : (
        <FeedsPage />
      )}
    </div>
  );
}
