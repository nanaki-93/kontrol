import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Compass, RefreshCw, Rss, Sparkles, Bookmark, Check, Clock,
  ChevronLeft, ChevronRight, ExternalLink, BookOpen, Layers,
} from 'lucide-react';
import { canonicalURL } from '../../../shared/workspace';
import { Badge, Empty, ErrorMessage, Loading, formatDate } from '../../components/ui';
import { api } from '../../lib/api';
import {
  ArticleList, ArticleActions, publisherMonogram, extractDomain,
  estimateReadingTime, splitSummarySentences, isAISummary,
} from './articles';
import { useNews, useBriefingStories } from './api';
import { useWorkspace, useWorkspaceCommand } from '../workspace/api';
import { Edition } from './edition';
import { EDITION_PREVIEW_LIMIT } from '../../../shared/briefing';

export function Briefing({ compact = false }: { compact?: boolean }) {
  const query = useNews(), workspace = useWorkspace(), client = useQueryClient();
  const workspaceCmd = useWorkspaceCommand();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const groups = useBriefingStories(query.data, workspace.data);

  const refresh = useMutation({
    mutationKey: ['command', 'news', 'briefing-widget'],
    mutationFn: async () => {
      if (!query.data) return;
      const requests = [];
      if (query.data.discovery.preferences.interests.some(i => i.enabled)) {
        requests.push(api('/news/discover', 'POST', { mode: 'search' }));
      }
      if (query.data.preferences.feeds.some(f => f.isEnabled)) {
        requests.push(api('/news/refresh', 'POST', {}));
      }
      const results = await Promise.allSettled(requests);
      const errors = results.flatMap(r =>
        r.status === 'rejected' ? [r.reason instanceof Error ? r.reason.message : 'An update failed.'] : []
      );
      if (errors.length) throw new Error(errors.join(' '));
    },
    onSettled: () => client.invalidateQueries({ queryKey: ['news'] }),
  });

  if (query.isPending || workspace.isPending) return <Loading />;
  if (!query.data) return <ErrorMessage error={query.error} />;

  if (!compact) {
    return (
      <>
        <ErrorMessage error={query.error ?? workspace.error} />
        <Edition groups={groups} news={query.data} workspace={workspace.data} />
      </>
    );
  }

  const newsData = query.data;
  const isUnread = (url: string) =>
    !workspace.data?.articles.some(a => canonicalURL(a.article.url) === canonicalURL(url) && a.readAt);
  const unreadCount = groups.filter(g => isUnread(g.lead.url)).length;
  const visibleGroups = (unreadOnly ? groups.filter(g => isUnread(g.lead.url)) : groups).slice(0, EDITION_PREVIEW_LIMIT);
  const enabledInterests = newsData.discovery.preferences.interests.filter(i => i.enabled).length;
  const enabledFeeds = newsData.preferences.feeds.filter(f => f.isEnabled).length;
  const savedArticlesCount = workspace.data?.articles.filter(a => a.savedAt).length ?? 0;
  const busy = refresh.isPending || newsData.activity.discovering || newsData.activity.refreshingFeeds;

  const safeIdx = visibleGroups.length > 0 ? Math.min(activeIdx, visibleGroups.length - 1) : 0;
  const spotlight = visibleGroups[safeIdx];

  async function markSpotlightReadAndNext() {
    if (!spotlight) return;
    if (isUnread(spotlight.lead.url) && workspace.data) {
      try {
        await workspaceCmd.mutateAsync({
          path: '/articles',
          method: 'PUT',
          body: { url: spotlight.lead.url, read: true },
        });
      } catch {
        /* Keep spotlight state */
      }
    }
    setActiveIdx((safeIdx + 1) % Math.max(1, visibleGroups.length));
  }

  return (
    <>
      <ErrorMessage error={query.error ?? workspace.error ?? refresh.error} />
      <div className="news-widget-toolbar">
        <div className="news-widget-stats">
          <Badge tone={unreadCount > 0 ? 'info' : 'success'}>
            {unreadCount} unread of {groups.length}
          </Badge>
          <Badge>{enabledInterests} interests</Badge>
          <Badge>{enabledFeeds} feeds</Badge>
        </div>
        <div className="actions">
          {groups.length > 0 && (
            <label className="checkbox-label compact-check">
              <input type="checkbox" checked={unreadOnly} onChange={e => { setUnreadOnly(e.target.checked); setActiveIdx(0); }} />
              <span>Unread only</span>
            </label>
          )}
          <button
            type="button"
            className="button secondary compact-btn"
            disabled={busy || (!enabledFeeds && !enabledInterests)}
            onClick={() => refresh.mutate()}
          >
            <RefreshCw size={14} className={busy ? 'spin' : ''} />
            {busy ? 'Refreshing…' : 'Refresh news'}
          </button>
        </div>
      </div>

      <nav className="news-quick-nav" aria-label="News sections">
        <a href="#/news" className="news-nav-pill">
          <BookOpen size={13} /> Split Reader ({groups.length})
        </a>
        <a href="#/news?view=discover" className="news-nav-pill">
          <Compass size={13} /> Discover ({newsData.discovery.articles.length})
        </a>
        <a href="#/news?view=explore" className="news-nav-pill">
          <Sparkles size={13} /> AI Explore
        </a>
        <a href="#/news?view=saved" className="news-nav-pill">
          <Bookmark size={13} /> Saved ({savedArticlesCount})
        </a>
        <a href="#/news?view=feeds" className="news-nav-pill">
          <Rss size={13} /> RSS Feeds ({enabledFeeds})
        </a>
      </nav>

      {visibleGroups.length && spotlight ? (
        <div className="dashboard-newsroom-mini">
          <div className="mini-reader-stepper" role="tablist" aria-label="Edition stories">
            <div className="mini-stepper-pills">
              {visibleGroups.map((g, idx) => {
                const unread = isUnread(g.lead.url);
                return (
                  <button
                    key={canonicalURL(g.lead.url)}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeIdx}
                    className={'mini-story-tab ' + (idx === safeIdx ? 'active ' : '') + (!unread ? 'is-read' : '')}
                    onClick={() => setActiveIdx(idx)}
                  >
                    <span className="story-number">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="mini-tab-source">{g.lead.source}</span>
                    {!unread && <Check size={11} />}
                  </button>
                );
              })}
            </div>
            <div className="mini-stepper-arrows">
              <button
                type="button"
                className="icon-button"
                aria-label="Previous story"
                disabled={safeIdx <= 0}
                onClick={() => setActiveIdx(Math.max(0, safeIdx - 1))}
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                className="icon-button"
                aria-label="Next story"
                disabled={safeIdx >= visibleGroups.length - 1}
                onClick={() => setActiveIdx(Math.min(visibleGroups.length - 1, safeIdx + 1))}
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          {(() => {
            const lead = spotlight.lead;
            const domain = extractDomain(lead.url);
            const ai = isAISummary(lead);
            const unread = isUnread(lead.url);
            const { lead: summaryLead, takeaways } = splitSummarySentences(lead.summary || '');

            return (
              <article className="briefing-story briefing-story-lead mini-spotlight-reader">
                <div className="mini-spotlight-header">
                  <span className="publisher-avatar" aria-hidden="true">
                    {publisherMonogram(lead.source, lead.url)}
                  </span>
                  <div className="mini-spotlight-meta">
                    <div className="mini-meta-top">
                      <strong>{lead.source}</strong>
                      {domain && <span className="publisher-domain">{domain}</span>}
                      <span>{lead.publishedAt ? formatDate(lead.publishedAt) : 'Undated'}</span>
                      <span className="reading-time-pill"><Clock size={11} /> {estimateReadingTime(lead)}</span>
                    </div>
                    <div className="mini-meta-badges">
                      <Badge tone="info">Story {safeIdx + 1} of {visibleGroups.length}</Badge>
                      {spotlight.context.kind !== 'recent' && (
                        <Badge tone="info">{spotlight.context.label}</Badge>
                      )}
                      {ai && <Badge tone="info" icon={Sparkles}>AI synthesis</Badge>}
                      <Badge tone={unread ? 'info' : 'success'} icon={!unread ? Check : undefined}>
                        {unread ? 'Unread' : 'Read'}
                      </Badge>
                    </div>
                  </div>
                </div>

                <h3 className="mini-spotlight-headline">
                  <a href={lead.url} target="_blank" rel="noopener noreferrer">
                    {lead.title}
                  </a>
                </h3>

                {lead.summary && (
                  <div className="mini-spotlight-digest">
                    <p className="brief-summary compact-lead-summary">{takeaways.length > 0 ? summaryLead : lead.summary}</p>
                    {takeaways.length > 0 && (
                      <ul className="story-takeaways-list compact-takeaways">
                        {takeaways.slice(0, 2).map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {spotlight.related.length > 0 && (
                  <details className="related-coverage">
                    <summary>
                      <Layers size={12} /> +{spotlight.related.length} related{' '}
                      {spotlight.related.length === 1 ? 'publisher' : 'publishers'} covering this story
                    </summary>
                    <ArticleList articles={spotlight.related} compact />
                  </details>
                )}

                <div className="mini-spotlight-actions">
                  <div className="actions">
                    <button
                      type="button"
                      className="button primary compact-btn"
                      disabled={workspaceCmd.isPending}
                      onClick={() => void markSpotlightReadAndNext()}
                    >
                      <Check size={13} />
                      <span>{unread ? 'Mark read & next →' : 'Next story →'}</span>
                    </button>
                    <a
                      href={lead.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="button secondary compact-btn"
                    >
                      <ExternalLink size={13} />
                      <span>Read source</span>
                    </a>
                    <a href="#/news" className="button secondary compact-btn">
                      <BookOpen size={13} />
                      <span>Full reader &amp; notes</span>
                    </a>
                  </div>
                  <ArticleActions article={lead} compact />
                </div>
              </article>
            );
          })()}

          {visibleGroups.length > 1 && (
            <div className="mini-queue-list" aria-label="Other stories in this briefing">
              {visibleGroups.map((group, idx) => {
                if (idx === safeIdx) return null;
                const unread = isUnread(group.lead.url);
                return (
                  <button
                    key={canonicalURL(group.lead.url)}
                    type="button"
                    className={'mini-queue-row ' + (!unread ? 'is-read' : '')}
                    onClick={() => setActiveIdx(idx)}
                  >
                    <span className="story-number">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="publisher-avatar" aria-hidden="true">
                      {publisherMonogram(group.lead.source, group.lead.url)}
                    </span>
                    <div className="mini-queue-copy">
                      <strong>{group.lead.title}</strong>
                      <span>
                        {group.lead.source} · {estimateReadingTime(group.lead)}
                        {group.related.length > 0 ? ` · +${group.related.length} related` : ''}
                      </span>
                    </div>
                    <Badge tone={unread ? 'info' : 'success'}>{unread ? 'Preview' : 'Read'}</Badge>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : unreadOnly && groups.length > 0 ? (
        <Empty
          title="All briefing stories marked read."
          action={
            <button className="button secondary" onClick={() => setUnreadOnly(false)}>
              Show all {groups.length} stories
            </button>
          }
        >
          You are caught up on this edition. Refresh when you want a new check across your sources.
        </Empty>
      ) : (
        <Empty
          title="Make room for a useful read."
          action={
            <div className="actions centered">
              <a className="button primary" href="#/news?view=discover">
                Discover by interest
              </a>
              <a className="button secondary" href="#/news?view=feeds">
                Manage RSS feeds
              </a>
            </div>
          }
        >
          Search your interests in Discover or refresh your saved feeds. Saved stories remain in your library.
        </Empty>
      )}
      <div className="widget-footer-row">
        <span className="footnote">Based on your latest refresh. Click any story tab to read its digest.</span>
        <a className="text-link" href="#/news">
          {groups.length ? 'Open interactive Split Reader & Newsroom' : 'Set up your briefing'} →
        </a>
      </div>
    </>
  );
}

export function SavedReading() {
  const query = useWorkspace(), [unread, setUnread] = useState(false), [search, setSearch] = useState('');
  const saved = (query.data?.articles ?? []).filter(a => a.savedAt), filtered = unread || !!search.trim();
  const records = saved
    .filter(
      a =>
        (!unread || !a.readAt) &&
        (a.article.title + ' ' + a.article.source + ' ' + a.article.summary + ' ' + a.notes)
          .toLowerCase()
          .includes(search.trim().toLowerCase())
    )
    .sort((a, b) => b.savedAt!.localeCompare(a.savedAt!));
  return (
    <div className="panel">
      <div className="section-title">
        <h2>Saved for later</h2>
        <Badge>{records.length} stories</Badge>
      </div>
      <div className="toolbar filter-toolbar">
        <label>
          Search saved reading
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Title, publisher, or your notes"
          />
        </label>
        <label className="checkbox-label">
          <input type="checkbox" checked={unread} onChange={e => setUnread(e.target.checked)} />
          Unread only
        </label>
        {filtered && (
          <button
            className="text-link"
            onClick={() => {
              setSearch('');
              setUnread(false);
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      <ErrorMessage error={query.error} />
      {query.isPending ? (
        <Loading />
      ) : !query.data ? null : records.length ? (
        records.map(record => (
          <div key={canonicalURL(record.article.url)}>
            <ArticleList articles={[record.article]} />
            {record.notes && <p className="reading-note-excerpt prose-text">Your notes: {record.notes}</p>}
          </div>
        ))
      ) : (
        <Empty
          title={saved.length && filtered ? 'No saved stories match these filters.' : 'Keep the stories you want to return to.'}
          action={
            saved.length && filtered ? (
              <button
                className="button secondary"
                onClick={() => {
                  setSearch('');
                  setUnread(false);
                }}
              >
                Show all saved stories
              </button>
            ) : (
              <a className="button secondary" href="#/news">
                Read your briefing →
              </a>
            )
          }
        >
          {saved.length && filtered
            ? 'Try another search or include stories you’ve already read.'
            : 'Use Save for later on any story. Bookmarks and notes stay here when searches refresh.'}
        </Empty>
      )}
    </div>
  );
}
