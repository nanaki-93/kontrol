import { useState } from 'react';
import { canonicalURL } from '../../../shared/workspace';
import { Badge, Empty, ErrorMessage, Loading } from '../../components/ui';
import { ArticleList } from './articles';
import { useNews, useBriefingStories } from './api';
import { useWorkspace } from '../workspace/api';
import { Edition } from './edition';
import { EDITION_PREVIEW_LIMIT } from '../../../shared/briefing';

export function Briefing({ compact = false }: { compact?: boolean }) {
  const query = useNews(), workspace = useWorkspace();
  const groups = useBriefingStories(query.data, workspace.data);
  if (query.isPending || workspace.isPending) return <Loading />;
  if (!query.data) return <ErrorMessage error={query.error} />;

  if (!compact) {
    return <><ErrorMessage error={query.error ?? workspace.error} /><Edition groups={groups} news={query.data} workspace={workspace.data} /></>;
  }

  return <><ErrorMessage error={query.error ?? workspace.error} />
    {groups.length > 0 && <p className="muted">A few stories to start with. Your full briefing has {groups.length}.</p>}
    {groups.length ? groups.slice(0, EDITION_PREVIEW_LIMIT).map(group => <div className="briefing-story" key={group.lead.url}><ArticleList articles={[group.lead]} compact={compact} interests={query.data.discovery.preferences.interests} />
      {group.related.length > 0 && <details className="related-coverage"><summary>{group.related.length} related {group.related.length === 1 ? 'source' : 'sources'}</summary><ArticleList articles={group.related} compact /></details>}
    </div>) : <Empty title="Make room for a useful read.">Search your interests in Discover or refresh your saved feeds. Saved stories remain in your library.</Empty>}
    <p className="footnote">Based on your latest refresh, not a live feed. Dates are shown per source.</p>
    <a className="text-link" href="#/news">{groups.length ? 'Read your full briefing' : 'Set up your briefing'} →</a>
  </>;
}
export function SavedReading() {
  const query = useWorkspace(), [unread, setUnread] = useState(false), [search, setSearch] = useState('');
  const saved = (query.data?.articles ?? []).filter(a => a.savedAt), filtered = unread || !!search.trim();
  const records = saved.filter(a => (!unread || !a.readAt) &&
    (a.article.title + ' ' + a.article.source + ' ' + a.article.summary + ' ' + a.notes).toLowerCase().includes(search.trim().toLowerCase())).sort((a, b) => b.savedAt!.localeCompare(a.savedAt!));
  return <div className="panel"><div className="section-title"><h2>Saved for later</h2><Badge>{records.length} stories</Badge></div>
    <div className="toolbar filter-toolbar"><label>Search saved reading<input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Title, publisher, or your notes" /></label><label className="checkbox-label"><input type="checkbox" checked={unread} onChange={e => setUnread(e.target.checked)} />Unread only</label>{filtered && <button className="text-link" onClick={() => { setSearch(''); setUnread(false); }}>Clear filters</button>}</div>
    <ErrorMessage error={query.error} />{query.isPending ? <Loading /> : !query.data ? null : records.length ? records.map(record => <div key={canonicalURL(record.article.url)}><ArticleList articles={[record.article]} />{record.notes && <p className="reading-note-excerpt prose-text">Your notes: {record.notes}</p>}</div>) : <Empty title={saved.length && filtered ? 'No saved stories match these filters.' : 'Keep the stories you want to return to.'}
      action={saved.length && filtered ? <button className="button secondary" onClick={() => { setSearch(''); setUnread(false); }}>Show all saved stories</button> : <a className="button secondary" href="#/news">Read your briefing →</a>}>{saved.length && filtered ? 'Try another search or include stories you’ve already read.' : 'Use Save for later on any story. Bookmarks and notes stay here when searches refresh.'}</Empty>}
  </div>;
}
