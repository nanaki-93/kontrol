import { canonicalURL, type Workspace } from '../../../shared/workspace';
import { type EditionStory, editionReadCount, editionEmptyReason, editionLastAttempt, publisherKey } from '../../../shared/briefing';
import { type NewsResponse } from '../../../shared/news';
import { Badge, Empty, ErrorMessage, formatDate } from '../../components/ui';
import { ArticleActions, ArticleList, isAISummary, InterestMatchDetails, ArticleExcerpt } from './articles';
import { Check, Sparkles, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { useWorkspaceCommand } from '../workspace/api';

type Feedback = { action: 'story'; urls: string[]; hidden: boolean } | { action: 'publisher'; publisher: string; hidden: boolean };

function EditionContextLabel({ context }: { context: EditionStory['context'] }) {
  if (context.kind === 'interest') return context.label;
  if (context.kind === 'profile-interest') return `Profile interest: ${context.label}`;
  if (context.kind === 'target-role') return `Target role: ${context.label}`;
  return 'Recent coverage';
}

export function EditionStoryItem({ group, index, workspace, interests, refine, pending }: { group: EditionStory, index: number, workspace?: Workspace, interests: NewsResponse['discovery']['preferences']['interests'], refine?: (input: Feedback) => void; pending?: boolean }) {
  const read = workspace?.articles.some(a => canonicalURL(a.article.url) === canonicalURL(group.lead.url) && a.readAt);
  const ai = isAISummary(group.lead);

  return (
    <li className={`edition-story ${index === 0 ? 'is-lead' : ''}`}>
      <div className="edition-eyebrow">
        <span className="story-number">{String(index + 1).padStart(2, '0')}</span>
        <Badge tone={group.context.kind === 'recent' ? '' : 'info'}><EditionContextLabel context={group.context} /></Badge>
      </div>

      <div className="edition-meta">
        <span className="story-source">{group.lead.source}</span>
        <span className="story-date">{group.lead.publishedAt ? formatDate(group.lead.publishedAt) : 'Undated'}</span>
        {ai && <Badge tone="info" icon={Sparkles}>AI snippets</Badge>}
        {workspace && <Badge tone={read ? 'success' : 'info'} icon={read ? Check : undefined}>{read ? 'Read' : 'Unread'}</Badge>}
      </div>

      <a href={group.lead.url} target="_blank" rel="noopener noreferrer" className="edition-headline">
        <h3>{group.lead.title}</h3>
      </a>

      <ArticleExcerpt article={group.lead} ai={ai} />

      {group.context.kind !== 'recent' && (
        <p className="edition-reason left-ruled">Selected for {group.context.label}</p>
      )}

      <InterestMatchDetails article={group.lead} interests={interests} />
      <ArticleActions article={group.lead} compact={false} />
      {refine && <details className="compact-details"><summary>Refine my briefing</summary><div className="actions"><button className="text-link" disabled={pending || !workspace} onClick={() => refine({ action: 'story', urls: [group.lead, ...group.related].map(a => a.url), hidden: true })}>Dismiss this story</button>{publisherKey(group.lead) && <button className="text-link" disabled={pending || !workspace} onClick={() => refine({ action: 'publisher', publisher: publisherKey(group.lead)!, hidden: true })}>Mute {group.lead.source || 'this publisher'}</button>}</div><p className="footnote">Applies to your briefing. Saved reading stays in your library.</p></details>}

      {group.related.length > 0 && (
        <details className="compact-details related-coverage">
          <summary>{group.related.length} related {group.related.length === 1 ? 'source' : 'sources'}</summary>
          <ArticleList articles={group.related} compact interests={interests} />
        </details>
      )}
    </li>
  );
}

export function Edition({ groups, news, workspace }: { groups: EditionStory[], news: NewsResponse, workspace?: Workspace }) {
  const [unread, setUnread] = useState(false), [lastFeedback, setLastFeedback] = useState<Feedback | null>(null);
  const feedback = useWorkspaceCommand(), client = useQueryClient();
  const refresh = useMutation({ mutationKey: ['command', 'news', 'briefing'], mutationFn: async () => {
    const requests = [];
    if (news.discovery.preferences.interests.some(i => i.enabled)) requests.push(api('/news/discover', 'POST', { mode: 'search' }));
    if (news.preferences.feeds.some(f => f.isEnabled)) requests.push(api('/news/refresh', 'POST', {}));
    const results = await Promise.allSettled(requests);
    const errors = results.flatMap(r => r.status === 'rejected' ? [r.reason instanceof Error ? r.reason.message : 'An update failed.'] : []);
    if (errors.length) throw new Error(errors.join(' '));
  }, onSettled: () => client.invalidateQueries({ queryKey: ['news'] }) });
  async function refine(input: Feedback) {
    try { await feedback.mutateAsync({ path: '/reading-preferences', method: 'PUT', body: input }); setLastFeedback(input.hidden ? input : null); } catch { /* Retain controls and show error. */ }
  }
  const readCount = editionReadCount(groups, workspace);
  const emptyReason = editionEmptyReason(news);
  const checked = editionLastAttempt(news);
  const hasInterests = news.discovery.preferences.interests.some(i => i.enabled);
  const hasFeeds = news.preferences.feeds.some(f => f.isEnabled);
  const busy = refresh.isPending || news.activity.discovering || news.activity.refreshingFeeds;
  const visible = unread ? groups.filter(group => !workspace?.articles.some(a => canonicalURL(a.article.url) === canonicalURL(group.lead.url) && a.readAt)) : groups;
  const preferences = workspace?.readingPreferences;
  const hasErrors = news.preferences.feeds.some(f => f.isEnabled && news.errors[f.id]) || news.discovery.preferences.interests.some(i => i.enabled && news.discovery.runs[i.id]?.interestRevision === i.revision && news.discovery.runs[i.id]?.error);
  const emptyAction = !hasInterests && hasFeeds ? { href: '#/news?view=feeds', label: emptyReason === 'no-topics' ? 'Choose feed topics' : 'Refresh saved feeds' } : { href: '#/news?view=discover', label: emptyReason === 'no-interests' ? 'Choose your interests' : 'Find stories in Discover' };

  return (
    <div className="edition">
      <header className="edition-header">
        <div className="edition-eyebrow">A SHORT READ, A WIDER PERSPECTIVE</div>
        <div className="section-title"><h2>Your briefing</h2><button className="button primary" disabled={busy || (!hasFeeds && !hasInterests)} onClick={() => refresh.mutate()}><RefreshCw size={15} className={busy ? 'spin' : ''} />{busy ? 'Refreshing…' : 'Refresh briefing'}</button></div>
        <p className="muted">Up to five stories selected for your interests, with room for different sources.</p>
        <div className="briefing-controls"><label className="checkbox-label"><input type="checkbox" disabled={!workspace} checked={unread} onChange={e => setUnread(e.target.checked)} />Unread only</label><a className="text-link" href="#/news?view=discover">Edit interests →</a></div>
        <p className="footnote">Refresh checks your enabled feeds and uses Standard search for your interests.</p>
        <ErrorMessage error={refresh.error ?? feedback.error} />
        {lastFeedback && <div className="success-note" role="status">{lastFeedback.action === 'story' ? 'Story dismissed.' : 'Publisher muted.'} <button className="text-link" disabled={feedback.isPending} onClick={() => void refine({ ...lastFeedback, hidden: false })}>Undo</button></div>}
        {!!(preferences?.mutedPublishers.length || preferences?.dismissedURLs.length) && <details className="briefing-preferences"><summary>Manage hidden stories & publishers</summary><div className="actions">{preferences!.mutedPublishers.map(publisher => <button key={publisher} className="button secondary" disabled={feedback.isPending} onClick={() => void refine({ action: 'publisher', publisher, hidden: false })}>Unmute {publisher}</button>)}{preferences!.dismissedURLs.length > 0 && <button className="text-link" disabled={feedback.isPending} onClick={async () => { try { await feedback.mutateAsync({ path: '/reading-preferences', method: 'PUT', body: { action: 'reset-stories' } }); setLastFeedback(null); } catch { /* Show error. */ } }}>Show dismissed stories again</button>}</div></details>}
        <div className="edition-header-meta">
          <span>{groups.length} stories{workspace ? ` · ${readCount} read` : ' · read status unavailable'}</span>
          {checked && <span>Last update attempt: {new Date(checked).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>}
        </div>
        {(news.activity.discovering || news.activity.refreshingFeeds) && (
          <div className="edition-status" role="status">Updating your sources…</div>
        )}
        {hasErrors && (
          <div className="edition-notice">
            Some updates failed. Saved results are retained. <a href="#/news?view=discover">Check Discover</a> or <a href="#/news?view=feeds">Feeds</a>.
          </div>
        )}
      </header>

      {visible.length > 0 ? <ol className={'edition-list' + (visible.length % 2 === 1 ? ' edition-list-featured' : '')}>
        {visible.map((group, index) => (
          <EditionStoryItem
            key={canonicalURL(group.lead.url)}
            group={group}
            index={index}
            workspace={workspace}
            interests={news.discovery.preferences.interests}
            refine={input => void refine(input)} pending={feedback.isPending}
          />
        ))}
      </ol> : unread && groups.length ? <Empty title="You’re caught up on this briefing." action={<button className="button secondary" onClick={() => setUnread(false)}>Show all stories</button>}>Refresh when you’re ready for another read.</Empty> : <Empty title={emptyReason === 'no-topics' ? 'Choose a topic for your feeds.' : emptyReason === 'no-interests' ? 'Make this briefing yours.' : emptyReason === 'no-matches' ? 'No stories match your current sources.' : 'No stories in this briefing yet.'}
        action={<a href={emptyAction.href} className="button primary">{emptyAction.label} →</a>}>Search your interests or refresh your saved feeds. Your saved reading stays in the library.</Empty>}

      <footer className="edition-footer end-cue">
        <p className="footnote">{groups.length ? 'You’re at the end of this briefing. ' : ''}Stories come from your saved results; opening News does not fetch new articles.</p><a href="#/news?view=saved" className="text-link">Return to saved reading →</a>
      </footer>
    </div>
  );
}
