import { useState } from 'react';
import { ArrowUpRight, Bookmark, Check, FileText, Pencil, Sparkles } from 'lucide-react';
import type { Article } from '../../../shared/schema';
import type { DiscoveredArticle, NewsInterest } from '../../../shared/news';
import { canonicalURL, type SavedArticle } from '../../../shared/workspace';
import { Badge, ErrorMessage, formatDate } from '../../components/ui';
import { useWorkspace, useWorkspaceCommand } from '../workspace/api';

export type ReadableArticle = Article | DiscoveredArticle | SavedArticle['article'];
function ReadingNotes({ article, notes }: { article: ReadableArticle; notes: string }) {
  const command = useWorkspaceCommand(), [draft, setDraft] = useState(notes), [baseline, setBaseline] = useState(notes), [saved, setSaved] = useState(false);
  return <form className="editor reading-notes" onSubmit={async e => {
    e.preventDefault(); setSaved(false);
    try { await command.mutateAsync({ path: '/articles', method: 'PUT', body: { url: article.url, notes: draft, expectedNotes: baseline } }); setBaseline(draft); setSaved(true); } catch { /* Preserve draft. */ }
  }}><label>Your notes & highlights<textarea rows={3} maxLength={20_000} value={draft} onChange={e => { setDraft(e.target.value); setSaved(false); }} /></label>
    <ErrorMessage error={command.error} /><div className="actions"><button className="button secondary" disabled={command.isPending}>Save reading notes</button>{saved && <span className="success-text" role="status">Saved</span>}
      {command.error && <button type="button" className="text-link" onClick={() => { setBaseline(notes); command.reset(); }}>Keep my draft for the next save</button>}</div>
    {command.error && <details><summary>Review the currently saved notes</summary><p className="prose-text">{notes || 'No notes saved'}</p></details>}</form>;
}
export function ArticleActions({ article, compact }: { article: ReadableArticle; compact: boolean }) {
  const query = useWorkspace(), command = useWorkspaceCommand(), [editing, setEditing] = useState(false);
  const record = query.data?.articles.find(a => canonicalURL(a.article.url) === canonicalURL(article.url));
  const busy = !query.data || command.isPending;
  return <><div className="reading-actions">
    <button className="text-link" aria-pressed={!!record?.savedAt} disabled={busy} onClick={() => command.mutate({ path: '/articles', method: 'PUT', body: { url: article.url, saved: !record?.savedAt } })}><Bookmark size={13} />{record?.savedAt ? 'Saved' : 'Save for later'}</button>
    <button className="text-link" aria-pressed={!!record?.readAt} disabled={busy} onClick={() => command.mutate({ path: '/articles', method: 'PUT', body: { url: article.url, read: !record?.readAt } })}><Check size={13} />{record?.readAt ? 'Read · mark unread' : 'Mark read'}</button>
    {!compact && <><button className="text-link" aria-expanded={editing} disabled={busy} onClick={() => setEditing(!editing)}><Pencil size={13} />Notes</button>
      <a className="text-link" href={'#/learning?explore=' + encodeURIComponent(article.title)}>Explore in Learning →</a></>}
  </div><ErrorMessage error={command.error ?? query.error} />{editing && <ReadingNotes article={article} notes={record?.notes ?? ''} />}</>;
}
export function isAISummary(article: ReadableArticle) {
  const matches = 'matches' in article ? article.matches : [];
  return matches.some(m => m.mode === 'ai') || ('summaryKind' in article && article.summaryKind === 'ai-snippet');
}

export function InterestMatchDetails({ article, interests }: { article: ReadableArticle; interests: NewsInterest[] }) {
  const matches = 'matches' in article ? article.matches : [];
  if (matches.length === 0) return null;
  return <details><summary>Why this is relevant</summary>{matches.map(match => <p className="match-reason" key={match.interestID}>
    <strong>{interests.find(i => i.id === match.interestID)?.name ?? 'Your interest'}: </strong>{match.reason}
  </p>)}</details>;
}

export function ArticleExcerpt({ article, ai }: { article: ReadableArticle; ai: boolean }) {
  if (!article.summary) return null;
  return <div className="article-excerpt">
    <Badge tone={ai ? 'info' : ''} icon={ai ? Sparkles : FileText}>{ai ? 'AI snippet summary' : 'Source excerpt'}</Badge>
    <p className="brief-summary">{article.summary}</p>
    <p className="footnote">{ai ? 'Based on retrieved snippets. Read the source for full context.' : 'Read the original for full context.'}</p>
  </div>;
}

export function ArticleList({ articles, compact = false, interests = [] }: {
  articles: ReadableArticle[]; compact?: boolean; interests?: NewsInterest[];
}) {
  return <ul className={'article-list ' + (compact ? 'compact' : '')}>{articles.map(article => {
    const ai = isAISummary(article);
    return <li key={canonicalURL(article.url)}>
      <div className="article-meta"><Badge>{article.source}</Badge><span>{article.publishedAt ? formatDate(article.publishedAt) : 'Publication date unavailable'}</span>{ai && <Badge tone="info" icon={Sparkles}>AI selected</Badge>}</div>
      <a href={article.url} target="_blank" rel="noopener noreferrer"><h3>{article.title}</h3><ArrowUpRight size={17} /></a>
      {!compact && <>
        <ArticleExcerpt article={article} ai={ai} />
        <InterestMatchDetails article={article} interests={interests} />
      </>}
      <ArticleActions article={article} compact={compact} />
    </li>;
  })}</ul>;
}

export const DatedArticleList = ArticleList;
