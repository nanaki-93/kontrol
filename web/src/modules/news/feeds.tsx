import { useState, type FormEvent } from 'react';
import { RefreshCw, Rss, Plus, Trash2 } from 'lucide-react';
import type { Article, NewsState } from '../../../shared/schema';
import { useCommand } from '../../lib/api';
import { useNews } from './api';
import { DatedArticleList } from './articles';
import { Empty, ErrorMessage, Loading, Badge, Confirm } from '../../components/ui';

function visibleArticles(state: NewsState): Article[] {
  const enabled = new Set(state.preferences.feeds.filter(f => f.isEnabled).map(f => f.id));
  return state.articles.filter(a => a.feedIDs.some(id => enabled.has(id)) &&
    a.topicIDs.some(id => state.preferences.selectedTopicIDs.includes(id)));
}
export function FeedsPage() {
  const query = useNews(), command = useCommand(['news']), refresh = useCommand(['news']);
  const [manage, setManage] = useState(false), [name, setName] = useState(''), [endpoint, setEndpoint] = useState(''), [topics, setTopics] = useState('software-engineering');
  const [removing, setRemoving] = useState<string | null>(null);
  async function add(e: FormEvent) {
    e.preventDefault();
    try {
      await command.mutateAsync({ path: '/news/feeds', body: { name, endpoint, topicIDs: topics.split(',').map(t => t.trim()).filter(Boolean), isEnabled: true } });
      setName(''); setEndpoint('');
    } catch { /* Retain draft. */ }
  }
  const state = query.data;
  const refreshing = refresh.isPending || !!state?.activity.refreshingFeeds;
  const busy = command.isPending || refreshing;
  const hasSelectedTopics = state?.preferences.feeds.some(feed => feed.isEnabled && feed.topicIDs.some(topic => state.preferences.selectedTopicIDs.includes(topic)));
  const topicIDs = [...new Set(state?.preferences.feeds.flatMap(f => f.topicIDs) ?? [])].sort();
  const articles = state ? visibleArticles(state) : [];
  function toggleTopic(id: string) {
    const selected = state!.preferences.selectedTopicIDs;
    command.mutate({ path: '/news/topics', method: 'PUT', body: selected.includes(id) ? selected.filter(t => t !== id) : [...selected, id] });
  }
  return <><div className="section-title"><div><h2>Follow your favorite publishers</h2><p className="muted">Optional RSS and Atom subscriptions, refreshed when you ask.</p></div>
    <div className="actions"><button className="button secondary" aria-expanded={manage} onClick={() => setManage(!manage)}><Rss size={16} />{manage ? 'Close feed settings' : 'Manage feeds'}</button><button className="button primary" disabled={busy || !state?.preferences.feeds.some(f => f.isEnabled)} onClick={() => refresh.mutate({ path: '/news/refresh' })}><RefreshCw size={16} className={refreshing ? 'spin' : ''} />{refreshing ? 'Refreshing…' : 'Refresh feeds'}</button></div></div>
    <ErrorMessage error={query.error ?? command.error ?? refresh.error} />
    {manage && <div className="panel"><h2>Your feeds</h2><p className="muted">Feeds refresh when you ask. Articles are cached locally for up to 30 days.</p>
      <ul className="feed-list">{state?.preferences.feeds.map(feed => <li key={feed.id}><label className="checkbox-label"><input type="checkbox" checked={feed.isEnabled} disabled={busy} onChange={e => command.mutate({ path: '/news/feeds/' + feed.id, method: 'PATCH', body: { isEnabled: e.target.checked } })} /><span><strong>{feed.name}</strong><span className="row-meta break-word">{feed.endpoint}</span></span></label><button className="icon-button" disabled={busy} onClick={() => setRemoving(feed.id)} aria-label={'Remove ' + feed.name}><Trash2 size={15} /></button></li>)}</ul>
      {removing && <Confirm title="Remove this feed?" description="Articles contributed only by this feed will be removed from the local cache." label="Remove feed" pending={command.isPending} onCancel={() => setRemoving(null)}
        onConfirm={() => command.mutate({ path: '/news/feeds/' + removing, method: 'DELETE' }, { onSuccess: () => setRemoving(null) })} />}
      <form className="editor" onSubmit={add}><div className="form-grid"><label>Feed name<input required maxLength={200} value={name} onChange={e => setName(e.target.value)} placeholder="A source worth reading" /></label><label>RSS or Atom URL<input required type="url" value={endpoint} onChange={e => setEndpoint(e.target.value)} placeholder="https://example.com/feed.xml" /></label></div>
        <label>Topics <span className="muted">(comma separated)</span><input required value={topics} onChange={e => setTopics(e.target.value)} placeholder="software-engineering, go" /></label><button className="button secondary" disabled={busy || !state}><Plus size={16} /> Add feed</button></form>
    </div>}
    <div className="topic-chips" aria-label="News topics">{topicIDs.map(id => <button key={id} className={state?.preferences.selectedTopicIDs.includes(id) ? 'selected' : ''} aria-pressed={state?.preferences.selectedTopicIDs.includes(id)} disabled={busy} onClick={() => toggleTopic(id)}>{id.replaceAll('-', ' ')}</button>)}</div>
    {state && Object.entries(state.errors).filter(([id]) => state.preferences.feeds.some(f => f.id === id && f.isEnabled)).map(([id, error]) => <ErrorMessage key={id} error={(state.preferences.feeds.find(f => f.id === id)?.name ?? 'Feed') + ': ' + error} />)}
    <div className="panel"><div className="section-title"><h2>Your reading list</h2><Badge>{articles.length} articles</Badge></div>
      {query.isPending ? <Loading /> : !state ? null : articles.length ? <DatedArticleList articles={articles} /> : <Empty title={refreshing ? 'Refreshing your publishers…' : !state.preferences.feeds.some(f => f.isEnabled) ? 'Choose a publisher to follow.' : !hasSelectedTopics ? 'Select a topic to see its stories.' : 'No stories from these feeds yet.'}
        action={!state.preferences.feeds.some(f => f.isEnabled) ? <button className="button secondary" onClick={() => setManage(true)}>Manage your feeds</button> : !hasSelectedTopics ? <button className="button secondary" disabled={busy} onClick={() => command.mutate({ path: '/news/topics', method: 'PUT', body: topicIDs })}>Select all topics</button> : undefined}>Enable a feed, choose its topics, and refresh to collect stories here.</Empty>}
      {state?.lastRefreshAt && <p className="footnote">Last refresh attempt: {new Date(state.lastRefreshAt).toLocaleString()}. Missing publication dates are left unknown.</p>}
    </div>
  </>;
}
