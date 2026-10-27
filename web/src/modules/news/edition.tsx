import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Check, Sparkles, RefreshCw, Columns, BookOpen, LayoutGrid,
  ChevronLeft, ChevronRight, ExternalLink, Bookmark, Clock, Layers, EyeOff, VolumeX, Type,
} from 'lucide-react';
import { canonicalURL, type Workspace } from '../../../shared/workspace';
import {
  type EditionStory, editionReadCount, editionEmptyReason, editionLastAttempt, publisherKey,
} from '../../../shared/briefing';
import { type NewsResponse } from '../../../shared/news';
import { Badge, Empty, ErrorMessage, formatDate } from '../../components/ui';
import {
  ArticleActions, ArticleList, isAISummary, InterestMatchDetails, ArticleExcerpt,
  publisherMonogram, extractDomain, estimateReadingTime,
} from './articles';
import { api } from '../../lib/api';
import { useWorkspaceCommand } from '../workspace/api';

type Feedback =
  | { action: 'story'; urls: string[]; hidden: boolean }
  | { action: 'publisher'; publisher: string; hidden: boolean };

export type NewsReaderMode = 'split' | 'deck' | 'grid';

function EditionContextLabel({ context }: { context: EditionStory['context'] }) {
  if (context.kind === 'interest') return context.label;
  if (context.kind === 'profile-interest') return `Profile interest: ${context.label}`;
  if (context.kind === 'target-role') return `Target role: ${context.label}`;
  return 'Recent coverage';
}

export function EditionStoryItem({
  group,
  index,
  workspace,
  interests,
  refine,
  pending,
  onInspect,
}: {
  group: EditionStory;
  index: number;
  workspace?: Workspace;
  interests: NewsResponse['discovery']['preferences']['interests'];
  refine?: (input: Feedback) => void;
  pending?: boolean;
  onInspect?: () => void;
}) {
  const read = workspace?.articles.some(a => canonicalURL(a.article.url) === canonicalURL(group.lead.url) && a.readAt);
  const ai = isAISummary(group.lead);
  const domain = extractDomain(group.lead.url);

  return (
    <li className={`edition-story ${index === 0 ? 'is-lead' : ''} ${read ? 'is-read-story' : ''}`}>
      <div className="edition-eyebrow">
        <span className="story-number">{String(index + 1).padStart(2, '0')}</span>
        <Badge tone={group.context.kind === 'recent' ? '' : 'info'}>
          <EditionContextLabel context={group.context} />
        </Badge>
        {onInspect && (
          <button type="button" className="button secondary compact-btn story-inspect-btn" onClick={onInspect}>
            <BookOpen size={13} />
            <span>Open in Reader</span>
          </button>
        )}
      </div>

      <div className="edition-meta">
        <span className="publisher-avatar" aria-hidden="true">
          {publisherMonogram(group.lead.source, group.lead.url)}
        </span>
        <span className="story-source">{group.lead.source}</span>
        {domain && <span className="publisher-domain">{domain}</span>}
        <span className="story-date">{group.lead.publishedAt ? formatDate(group.lead.publishedAt) : 'Undated'}</span>
        <span className="reading-time-pill"><Clock size={11} /> {estimateReadingTime(group.lead)}</span>
        {ai && <Badge tone="info" icon={Sparkles}>AI snippets</Badge>}
        {workspace && (
          <Badge tone={read ? 'success' : 'info'} icon={read ? Check : undefined}>
            {read ? 'Read' : 'Unread'}
          </Badge>
        )}
      </div>

      <a href={group.lead.url} target="_blank" rel="noopener noreferrer" className="edition-headline">
        <h3>{group.lead.title}</h3>
      </a>

      <ArticleExcerpt article={group.lead} ai={ai} detailed={index === 0} />

      {group.context.kind !== 'recent' && (
        <p className="edition-reason left-ruled">Selected for {group.context.label}</p>
      )}

      <InterestMatchDetails article={group.lead} interests={interests} />
      <ArticleActions article={group.lead} compact={false} />
      {refine && (
        <details className="compact-details">
          <summary>Refine my briefing</summary>
          <div className="actions">
            <button
              className="text-link"
              disabled={pending || !workspace}
              onClick={() =>
                refine({
                  action: 'story',
                  urls: [group.lead, ...group.related].map(a => a.url),
                  hidden: true,
                })
              }
            >
              Dismiss this story
            </button>
            {publisherKey(group.lead) && (
              <button
                className="text-link"
                disabled={pending || !workspace}
                onClick={() => refine({ action: 'publisher', publisher: publisherKey(group.lead)!, hidden: true })}
              >
                Mute {group.lead.source || 'this publisher'}
              </button>
            )}
          </div>
          <p className="footnote">Applies to your briefing. Saved reading stays in your library.</p>
        </details>
      )}

      {group.related.length > 0 && (
        <details className="compact-details related-coverage">
          <summary>
            {group.related.length} related {group.related.length === 1 ? 'source' : 'sources'}
          </summary>
          <ArticleList articles={group.related} compact interests={interests} />
        </details>
      )}
    </li>
  );
}

function InteractiveStoryDossier({
  group,
  index,
  total,
  workspace,
  interests,
  refine,
  pending,
  serifMode,
  largeReader,
  onPrev,
  onNext,
  onAdvanceUnread,
}: {
  group: EditionStory;
  index: number;
  total: number;
  workspace?: Workspace;
  interests: NewsResponse['discovery']['preferences']['interests'];
  refine: (input: Feedback) => void;
  pending: boolean;
  serifMode: boolean;
  largeReader: boolean;
  onPrev: () => void;
  onNext: () => void;
  onAdvanceUnread: () => void;
}) {
  const command = useWorkspaceCommand();
  const urlKey = canonicalURL(group.lead.url);
  const record = workspace?.articles.find(a => canonicalURL(a.article.url) === urlKey);
  const isRead = !!record?.readAt;
  const isSaved = !!record?.savedAt;
  const ai = isAISummary(group.lead);
  const domain = extractDomain(group.lead.url);

  async function markReadAndAdvance() {
    if (!isRead && workspace) {
      try {
        await command.mutateAsync({ path: '/articles', method: 'PUT', body: { url: group.lead.url, read: true } });
      } catch {
        /* Keep reader state */
      }
    }
    onAdvanceUnread();
  }

  return (
    <article
      className={
        'story-dossier-pane ' +
        (serifMode ? 'reader-serif ' : '') +
        (largeReader ? 'reader-large-type ' : '')
      }
      aria-label={`Story reader: ${group.lead.title}`}
    >
      <div className="dossier-toolbar">
        <div className="dossier-Position">
          <span className="story-number">{String(index + 1).padStart(2, '0')}</span>
          <span className="eyebrow">STORY {index + 1} OF {total}</span>
          {index === 0 && <Badge tone="info">Lead Story</Badge>}
          <Badge tone={group.context.kind === 'recent' ? '' : 'info'}>
            <EditionContextLabel context={group.context} />
          </Badge>
        </div>
        <div className="dossier-nav-buttons">
          <button
            type="button"
            className="button secondary compact-btn"
            disabled={index <= 0}
            onClick={onPrev}
            title="Previous story"
          >
            <ChevronLeft size={14} />
            <span>Prev</span>
          </button>
          <button
            type="button"
            className="button secondary compact-btn"
            disabled={index >= total - 1}
            onClick={onNext}
            title="Next story"
          >
            <span>Next</span>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <header className="dossier-masthead">
        <div className="dossier-publisher-bar">
          <span className="publisher-avatar publisher-avatar-lg" aria-hidden="true">
            {publisherMonogram(group.lead.source, group.lead.url)}
          </span>
          <div className="dossier-publisher-meta">
            <div className="dossier-publisher-line">
              <strong>{group.lead.source}</strong>
              {domain && <span className="publisher-domain">{domain}</span>}
              {ai && <Badge tone="info" icon={Sparkles}>AI synthesis</Badge>}
              {workspace && (
                <Badge tone={isRead ? 'success' : 'info'} icon={isRead ? Check : undefined}>
                  {isRead ? 'Completed' : 'Unread'}
                </Badge>
              )}
              {isSaved && <Badge tone="warning" icon={Bookmark}>Saved</Badge>}
            </div>
            <div className="dossier-timestamp-line">
              <span>{group.lead.publishedAt ? formatDate(group.lead.publishedAt) : 'Publication date unavailable'}</span>
              <span>·</span>
              <span className="reading-time-pill"><Clock size={12} /> {estimateReadingTime(group.lead)}</span>
              {group.related.length > 0 && (
                <>
                  <span>·</span>
                  <span>+{group.related.length} corroborating {group.related.length === 1 ? 'source' : 'sources'}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <h3 className="dossier-headline">
          <a href={group.lead.url} target="_blank" rel="noopener noreferrer">
            {group.lead.title}
          </a>
        </h3>

        <div className="dossier-primary-cta">
          <button
            type="button"
            className="button primary"
            disabled={command.isPending || !workspace}
            onClick={() => void markReadAndAdvance()}
          >
            <Check size={16} />
            <span>
              {!isRead
                ? index < total - 1
                  ? 'Mark Read & Next Story →'
                  : 'Mark Briefing Complete ✓'
                : index < total - 1
                  ? 'Next Story →'
                  : 'Back to First Story ↺'}
            </span>
          </button>
          <a
            href={group.lead.url}
            target="_blank"
            rel="noopener noreferrer"
            className="button secondary"
          >
            <ExternalLink size={15} />
            <span>Read full article at {group.lead.source}</span>
          </a>
        </div>
      </header>

      <div className="dossier-body">
        {group.lead.summary ? (
          <ArticleExcerpt article={group.lead} ai={ai} detailed />
        ) : (
          <div className="article-excerpt article-excerpt-detailed">
            <p className="brief-summary">
              This publisher entry provides a direct headline link without an embedded RSS/Atom summary excerpt. Open the original article or compare related coverage below.
            </p>
          </div>
        )}

        {group.context.kind !== 'recent' && (
          <div className="dossier-why-card">
            <span className="eyebrow"><Sparkles size={12} /> WHY THIS IS IN YOUR EDITION</span>
            <p>
              Selected for <strong>{group.context.label}</strong> based on your active workspace interests and freshness ranking.
            </p>
          </div>
        )}

        <InterestMatchDetails article={group.lead} interests={interests} />

        {group.related.length > 0 && (
          <section className="dossier-perspectives" aria-label="Cross-source perspectives">
            <div className="section-title">
              <div>
                <span className="eyebrow"><Layers size={12} /> MULTI-SOURCE PERSPECTIVES</span>
                <h4>How {group.related.length} other {group.related.length === 1 ? 'publisher covers' : 'publishers cover'} this story</h4>
              </div>
              <Badge>{group.related.length + 1} total sources</Badge>
            </div>
            <div className="perspectives-grid">
              {group.related.map(rel => {
                const relDomain = extractDomain(rel.url);
                return (
                  <div key={canonicalURL(rel.url)} className="perspective-card">
                    <div className="perspective-card-meta">
                      <span className="publisher-avatar" aria-hidden="true">
                        {publisherMonogram(rel.source, rel.url)}
                      </span>
                      <strong>{rel.source}</strong>
                      {relDomain && <span className="publisher-domain">{relDomain}</span>}
                      <span>{rel.publishedAt ? formatDate(rel.publishedAt) : 'Undated'}</span>
                    </div>
                    <a href={rel.url} target="_blank" rel="noopener noreferrer" className="perspective-headline">
                      {rel.title} <ExternalLink size={12} />
                    </a>
                    {rel.summary && <p className="perspective-snippet">{rel.summary}</p>}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <section className="dossier-engagement-section" aria-label="Active reading and notes">
          <div className="section-title">
            <div>
              <span className="eyebrow">ACTIVE READING &amp; WORKSPACE CAPTURE</span>
              <h4>Bookmark, Annotate &amp; Connect</h4>
            </div>
          </div>
          <ArticleActions key={urlKey} article={group.lead} compact={false} defaultNotesOpen />
        </section>
      </div>

      <footer className="dossier-footer">
        <span className="footnote">Not useful for your briefing?</span>
        <div className="actions">
          <button
            type="button"
            className="text-link"
            disabled={pending || !workspace}
            onClick={() =>
              refine({
                action: 'story',
                urls: [group.lead, ...group.related].map(a => a.url),
                hidden: true,
              })
            }
          >
            <EyeOff size={13} /> Dismiss story
          </button>
          {publisherKey(group.lead) && (
            <button
              type="button"
              className="text-link"
              disabled={pending || !workspace}
              onClick={() => refine({ action: 'publisher', publisher: publisherKey(group.lead)!, hidden: true })}
            >
              <VolumeX size={13} /> Mute {group.lead.source || 'publisher'}
            </button>
          )}
        </div>
      </footer>
    </article>
  );
}

export function Edition({ groups, news, workspace }: { groups: EditionStory[]; news: NewsResponse; workspace?: Workspace }) {
  const [unread, setUnread] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<Feedback | null>(null);
  const [readerMode, setReaderMode] = useState<NewsReaderMode>(() => {
    try {
      const saved = localStorage.getItem('kontrol.news.readerMode');
      return saved === 'deck' || saved === 'grid' || saved === 'split' ? saved : 'split';
    } catch {
      return 'split';
    }
  });
  const [serifMode, setSerifMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('kontrol.news.serif') === '1';
    } catch {
      return false;
    }
  });
  const [largeReader, setLargeReader] = useState(false);
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('kontrol.news.readerMode', readerMode);
    } catch {
      /* Ignore storage quota */
    }
  }, [readerMode]);

  useEffect(() => {
    try {
      localStorage.setItem('kontrol.news.serif', serifMode ? '1' : '0');
    } catch {
      /* Ignore storage quota */
    }
  }, [serifMode]);

  const feedback = useWorkspaceCommand(), client = useQueryClient();
  const refresh = useMutation({
    mutationKey: ['command', 'news', 'briefing'],
    mutationFn: async () => {
      const requests = [];
      if (news.discovery.preferences.interests.some(i => i.enabled)) {
        requests.push(api('/news/discover', 'POST', { mode: 'search' }));
      }
      if (news.preferences.feeds.some(f => f.isEnabled)) {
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

  async function refine(input: Feedback) {
    try {
      await feedback.mutateAsync({ path: '/reading-preferences', method: 'PUT', body: input });
      setLastFeedback(input.hidden ? input : null);
    } catch {
      /* Retain controls and show error. */
    }
  }

  const readCount = editionReadCount(groups, workspace);
  const emptyReason = editionEmptyReason(news);
  const checked = editionLastAttempt(news);
  const hasInterests = news.discovery.preferences.interests.some(i => i.enabled);
  const hasFeeds = news.preferences.feeds.some(f => f.isEnabled);
  const busy = refresh.isPending || news.activity.discovering || news.activity.refreshingFeeds;
  const isStoryRead = (group: EditionStory) =>
    !!workspace?.articles.some(a => canonicalURL(a.article.url) === canonicalURL(group.lead.url) && a.readAt);
  const visible = unread ? groups.filter(group => !isStoryRead(group)) : groups;
  const preferences = workspace?.readingPreferences;
  const hasErrors =
    news.preferences.feeds.some(f => f.isEnabled && news.errors[f.id]) ||
    news.discovery.preferences.interests.some(
      i => i.enabled && news.discovery.runs[i.id]?.interestRevision === i.revision && news.discovery.runs[i.id]?.error
    );
  const emptyAction =
    !hasInterests && hasFeeds
      ? { href: '#/news?view=feeds', label: emptyReason === 'no-topics' ? 'Choose feed topics' : 'Refresh saved feeds' }
      : { href: '#/news?view=discover', label: emptyReason === 'no-interests' ? 'Choose your interests' : 'Find stories in Discover' };

  const activeIndex = Math.max(
    0,
    visible.findIndex(g => canonicalURL(g.lead.url) === selectedUrl)
  );
  const activeGroup = visible[activeIndex] ?? visible[0];
  const progressPct = groups.length > 0 ? Math.round((readCount / groups.length) * 100) : 0;

  function selectByIndex(idx: number) {
    const target = visible[idx];
    if (target) setSelectedUrl(canonicalURL(target.lead.url));
  }

  function advanceToNextUnread() {
    const nextUnreadIdx = visible.findIndex((g, idx) => idx > activeIndex && !isStoryRead(g));
    if (nextUnreadIdx !== -1) {
      selectByIndex(nextUnreadIdx);
      return;
    }
    if (activeIndex < visible.length - 1) {
      selectByIndex(activeIndex + 1);
    } else {
      selectByIndex(0);
    }
  }

  return (
    <div className="edition">
      <header className="edition-header">
        <div className="edition-header-top">
          <div>
            <div className="edition-eyebrow">INTERACTIVE DAILY EDITION · {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase()}</div>
            <h2>Your Personal Newsroom &amp; Reader</h2>
            <p className="muted" style={{ marginBottom: 0 }}>
              Read actively with structured key takeaways, multi-source comparisons, and side-by-side reflection notes.
            </p>
          </div>
          <div className="actions">
            <button
              className="button primary"
              disabled={busy || (!hasFeeds && !hasInterests)}
              onClick={() => refresh.mutate()}
            >
              <RefreshCw size={15} className={busy ? 'spin' : ''} />
              {busy ? 'Refreshing…' : 'Refresh briefing'}
            </button>
          </div>
        </div>

        {groups.length > 0 && (
          <div className="edition-progress-strip">
            <div className="edition-progress-info">
              <div className="row-spread">
                <strong>
                  Edition Progress: {readCount} of {groups.length} stories read ({progressPct}%)
                </strong>
                {readCount < groups.length ? (
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => {
                      const firstUnread = visible.findIndex(g => !isStoryRead(g));
                      if (firstUnread !== -1) selectByIndex(firstUnread);
                    }}
                  >
                    Jump to next unread →
                  </button>
                ) : (
                  <Badge tone="success" icon={Check}>Edition complete!</Badge>
                )}
              </div>
              <progress className="weekly-progress" value={readCount} max={Math.max(1, groups.length)} />
            </div>
          </div>
        )}

        <div className="newsroom-mode-bar">
          <div className="reader-mode-pills" role="group" aria-label="Reading layout mode">
            <button
              type="button"
              className={'reader-mode-btn ' + (readerMode === 'split' ? 'active' : '')}
              onClick={() => setReaderMode('split')}
              aria-pressed={readerMode === 'split'}
            >
              <Columns size={14} />
              <span>Split Reader</span>
            </button>
            <button
              type="button"
              className={'reader-mode-btn ' + (readerMode === 'deck' ? 'active' : '')}
              onClick={() => setReaderMode('deck')}
              aria-pressed={readerMode === 'deck'}
            >
              <BookOpen size={14} />
              <span>Focus Deck</span>
            </button>
            <button
              type="button"
              className={'reader-mode-btn ' + (readerMode === 'grid' ? 'active' : '')}
              onClick={() => setReaderMode('grid')}
              aria-pressed={readerMode === 'grid'}
            >
              <LayoutGrid size={14} />
              <span>Newspaper Grid</span>
            </button>
          </div>

          <div className="reader-comfort-controls">
            <button
              type="button"
              className={'vibe-option-pill ' + (serifMode ? 'active' : '')}
              onClick={() => setSerifMode(!serifMode)}
              aria-pressed={serifMode}
              title="Toggle editorial serif typography in reader"
            >
              <Type size={12} /> {serifMode ? 'Serif Editorial' : 'Sans Modern'}
            </button>
            <button
              type="button"
              className={'vibe-option-pill ' + (largeReader ? 'active' : '')}
              onClick={() => setLargeReader(!largeReader)}
              aria-pressed={largeReader}
              title="Toggle comfortable large reading text"
            >
              A+ Comfort Text
            </button>
            <label className="checkbox-label compact-toggle">
              <input
                type="checkbox"
                disabled={!workspace}
                checked={unread}
                onChange={e => setUnread(e.target.checked)}
              />
              <span>Unread only</span>
            </label>
            <a className="text-link" href="#/news?view=discover">Edit interests →</a>
          </div>
        </div>

        <ErrorMessage error={refresh.error ?? feedback.error} />
        {lastFeedback && (
          <div className="success-note" role="status">
            {lastFeedback.action === 'story' ? 'Story dismissed.' : 'Publisher muted.'}{' '}
            <button
              className="text-link"
              disabled={feedback.isPending}
              onClick={() => void refine({ ...lastFeedback, hidden: false })}
            >
              Undo
            </button>
          </div>
        )}
        {!!(preferences?.mutedPublishers.length || preferences?.dismissedURLs.length) && (
          <details className="briefing-preferences">
            <summary>Manage hidden stories &amp; publishers</summary>
            <div className="actions">
              {preferences!.mutedPublishers.map(publisher => (
                <button
                  key={publisher}
                  className="button secondary compact-btn"
                  disabled={feedback.isPending}
                  onClick={() => void refine({ action: 'publisher', publisher, hidden: false })}
                >
                  Unmute {publisher}
                </button>
              ))}
              {preferences!.dismissedURLs.length > 0 && (
                <button
                  className="text-link"
                  disabled={feedback.isPending}
                  onClick={async () => {
                    try {
                      await feedback.mutateAsync({
                        path: '/reading-preferences',
                        method: 'PUT',
                        body: { action: 'reset-stories' },
                      });
                      setLastFeedback(null);
                    } catch {
                      /* Show error. */
                    }
                  }}
                >
                  Show dismissed stories again
                </button>
              )}
            </div>
          </details>
        )}
        <div className="edition-header-meta">
          <span>
            {groups.length} stories{workspace ? ` · ${readCount} read` : ' · read status unavailable'}
          </span>
          {checked && (
            <span>
              Last update attempt:{' '}
              {new Date(checked).toLocaleString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
        </div>
        {(news.activity.discovering || news.activity.refreshingFeeds) && (
          <div className="edition-status" role="status">
            Updating your sources…
          </div>
        )}
        {hasErrors && (
          <div className="edition-notice">
            Some updates failed. Saved results are retained. <a href="#/news?view=discover">Check Discover</a> or{' '}
            <a href="#/news?view=feeds">Feeds</a>.
          </div>
        )}
      </header>

      {visible.length > 0 ? (
        readerMode === 'split' && activeGroup ? (
          <div className="newsroom-split-workbench">
            <aside className="edition-queue-column" aria-label="Briefing story queue">
              <div className="queue-header">
                <span className="eyebrow">EDITION QUEUE ({visible.length})</span>
                <span className="footnote">Select a story to read &amp; annotate</span>
              </div>
              <ol className="edition-queue-list">
                {visible.map((group, idx) => {
                  const urlKey = canonicalURL(group.lead.url);
                  const selected = idx === activeIndex;
                  const read = isStoryRead(group);
                  const saved = workspace?.articles.some(
                    a => canonicalURL(a.article.url) === urlKey && a.savedAt
                  );
                  return (
                    <li key={urlKey}>
                      <button
                        type="button"
                        className={
                          'queue-story-card ' +
                          (selected ? 'selected ' : '') +
                          (read ? 'is-read ' : 'is-unread ')
                        }
                        onClick={() => setSelectedUrl(urlKey)}
                      >
                        <div className="queue-card-top">
                          <span className="story-number">{String(idx + 1).padStart(2, '0')}</span>
                          <span className="publisher-avatar" aria-hidden="true">
                            {publisherMonogram(group.lead.source, group.lead.url)}
                          </span>
                          <span className="queue-source">{group.lead.source}</span>
                          <span className="queue-status-icons">
                            {saved && <Bookmark size={12} className="accent-text" />}
                            {read ? (
                              <span className="queue-read-pill"><Check size={11} /> Read</span>
                            ) : (
                              <span className="queue-unread-dot" title="Unread" />
                            )}
                          </span>
                        </div>
                        <strong className="queue-headline">{group.lead.title}</strong>
                        <div className="queue-card-footer">
                          <span className="queue-context-tag">
                            <EditionContextLabel context={group.context} />
                          </span>
                          <span className="reading-time-pill">
                            <Clock size={11} /> {estimateReadingTime(group.lead)}
                          </span>
                          {group.related.length > 0 && (
                            <span className="queue-related-tag">+{group.related.length} sources</span>
                          )}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </aside>

            <div className="edition-reader-column">
              <InteractiveStoryDossier
                group={activeGroup}
                index={activeIndex}
                total={visible.length}
                workspace={workspace}
                interests={news.discovery.preferences.interests}
                refine={input => void refine(input)}
                pending={feedback.isPending}
                serifMode={serifMode}
                largeReader={largeReader}
                onPrev={() => selectByIndex(Math.max(0, activeIndex - 1))}
                onNext={() => selectByIndex(Math.min(visible.length - 1, activeIndex + 1))}
                onAdvanceUnread={advanceToNextUnread}
              />
            </div>
          </div>
        ) : readerMode === 'deck' && activeGroup ? (
          <div className="newsroom-focus-deck">
            <div className="deck-stepper-bar" role="tablist" aria-label="Briefing stories">
              {visible.map((group, idx) => {
                const urlKey = canonicalURL(group.lead.url);
                const selected = idx === activeIndex;
                const read = isStoryRead(group);
                return (
                  <button
                    key={urlKey}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className={'deck-step-pill ' + (selected ? 'active ' : '') + (read ? 'is-read' : '')}
                    onClick={() => setSelectedUrl(urlKey)}
                  >
                    <span className="story-number">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="deck-step-title">{group.lead.source}</span>
                    {read && <Check size={12} />}
                  </button>
                );
              })}
            </div>
            <InteractiveStoryDossier
              group={activeGroup}
              index={activeIndex}
              total={visible.length}
              workspace={workspace}
              interests={news.discovery.preferences.interests}
              refine={input => void refine(input)}
              pending={feedback.isPending}
              serifMode={serifMode}
              largeReader={largeReader}
              onPrev={() => selectByIndex(Math.max(0, activeIndex - 1))}
              onNext={() => selectByIndex(Math.min(visible.length - 1, activeIndex + 1))}
              onAdvanceUnread={advanceToNextUnread}
            />
          </div>
        ) : (
          <ol className={'edition-list' + (visible.length % 2 === 1 ? ' edition-list-featured' : '')}>
            {visible.map((group, index) => (
              <EditionStoryItem
                key={canonicalURL(group.lead.url)}
                group={group}
                index={index}
                workspace={workspace}
                interests={news.discovery.preferences.interests}
                refine={input => void refine(input)}
                pending={feedback.isPending}
                onInspect={() => {
                  setSelectedUrl(canonicalURL(group.lead.url));
                  setReaderMode('split');
                }}
              />
            ))}
          </ol>
        )
      ) : unread && groups.length ? (
        <Empty
          title="You’re caught up on this briefing."
          action={
            <button className="button secondary" onClick={() => setUnread(false)}>
              Show all stories
            </button>
          }
        >
          Refresh when you’re ready for another read.
        </Empty>
      ) : (
        <Empty
          title={
            emptyReason === 'no-topics'
              ? 'Choose a topic for your feeds.'
              : emptyReason === 'no-interests'
                ? 'Make this briefing yours.'
                : emptyReason === 'no-matches'
                  ? 'No stories match your current sources.'
                  : 'No stories in this briefing yet.'
          }
          action={
            <a href={emptyAction.href} className="button primary">
              {emptyAction.label} →
            </a>
          }
        >
          Search your interests or refresh your saved feeds. Your saved reading stays in the library.
        </Empty>
      )}

      <footer className="edition-footer end-cue">
        <p className="footnote">
          {groups.length ? 'You’re at the end of this briefing. ' : ''}
          Stories come from your saved results; opening News does not fetch new articles.
        </p>
        <a href="#/news?view=saved" className="text-link">
          Return to saved reading →
        </a>
      </footer>
    </div>
  );
}
