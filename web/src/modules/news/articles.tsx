import { useState } from 'react';
import { z } from 'zod';
import { ArrowUpRight, Bookmark, Check, FileText, Pencil, Sparkles } from 'lucide-react';
import type { Article } from '../../../shared/schema';
import type { DiscoveredArticle, NewsInterest } from '../../../shared/news';
import { canonicalURL, type SavedArticle } from '../../../shared/workspace';
import { Badge, DraftConflict, ErrorMessage, formatDate } from '../../components/ui';
import { useWorkspace, useWorkspaceCommand } from '../workspace/api';
import { useDraft } from '../../lib/draft';
import { groupNewsByDate } from '../../../shared/news-dates';
import { DraftStatus, usePersistentDraft } from '../../lib/persistent-draft';
import { CollectionPicker } from '../workspace/collections';
const readingDraftSchema = z.string().max(20_000);

export type ReadableArticle = Article | DiscoveredArticle | SavedArticle['article'];
function ReadingNotes({ article, notes, draft, command }: { article: ReadableArticle; notes: string; draft: ReturnType<typeof useDraft<string>>; command: ReturnType<typeof useWorkspaceCommand> }) {
  const [saved, setSaved] = useState(false);
  return <form className="editor reading-notes" onSubmit={async e => {
    e.preventDefault(); setSaved(false);
    if (command.isPending || draft.conflict) return;
    const submitted = draft.value;
    try { await command.mutateAsync({ path: '/articles', method: 'PUT', body: { url: article.url, notes: submitted, expectedNotes: draft.baseline } }); draft.accept(submitted, submitted); setSaved(true); } catch { /* Preserve draft. */ }
  }}><label>Your notes & highlights<textarea rows={4} maxLength={20_000} disabled={command.isPending || !draft.ready} value={draft.value} onChange={e => { draft.edit(e.target.value); setSaved(false); }} /></label>
    <DraftStatus draft={draft} pending={command.isPending} saved={saved} />
    {draft.conflict && <DraftConflict onReload={() => { draft.reload(); command.reset(); }} onKeep={() => { draft.keep(); command.reset(); }}><p className="prose-text">{notes || 'No notes saved'}</p></DraftConflict>}
    <ErrorMessage error={command.error} /><div className="actions"><button className="button secondary" disabled={command.isPending || !draft.ready || draft.conflict || !draft.dirty}>{command.isPending ? 'Saving…' : 'Save reading notes'}</button>
      {draft.dirty && <button type="button" className="text-link" disabled={command.isPending} onClick={() => { draft.reload(); command.reset(); }}>Discard edits</button>}</div></form>;
}
export function ArticleActions({ article, compact }: { article: ReadableArticle; compact: boolean }) {
  const query = useWorkspace(), command = useWorkspaceCommand(), [editing, setEditing] = useState(false);
  const record = query.data?.articles.find(a => canonicalURL(a.article.url) === canonicalURL(article.url));
  const notes = record?.notes ?? '', draft = usePersistentDraft('reading.' + canonicalURL(article.url), notes, notes, readingDraftSchema);
  const busy = !query.data || command.isPending;
  return <><div className="reading-actions">
    <button className="text-link" aria-pressed={!!record?.savedAt} disabled={busy || draft.dirty} title={draft.dirty ? 'Save or discard your notes before changing this bookmark' : undefined} onClick={() => command.mutate({ path: '/articles', method: 'PUT', body: { url: article.url, saved: !record?.savedAt } })}><Bookmark size={13} />{record?.savedAt ? 'Saved' : 'Save for later'}</button>
    <button className="text-link" aria-pressed={!!record?.readAt} disabled={busy || draft.dirty} title={draft.dirty ? 'Save or discard your notes before changing read status' : undefined} onClick={() => command.mutate({ path: '/articles', method: 'PUT', body: { url: article.url, read: !record?.readAt } })}><Check size={13} />{record?.readAt ? 'Read · mark unread' : 'Mark read'}</button>
    {!compact && <>{record && <CollectionPicker item={{ kind: 'article', id: record.id }} />}<button className="text-link" aria-expanded={editing} disabled={busy} onClick={() => setEditing(!editing)}><Pencil size={13} />{editing ? 'Close notes' : draft.dirty ? 'Notes · draft saved here' : record?.notes ? 'Your notes' : 'Add notes'}</button>
      <a className="text-link" href={'#/learning?explore=' + encodeURIComponent(article.title)}>Explore in Learning →</a></>}
  </div><ErrorMessage error={(!editing && command.error) || query.error} />{editing && <ReadingNotes article={article} notes={notes} draft={draft} command={command} />}</>;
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

export function DatedArticleList({ articles, interests = [] }: { articles: ReadableArticle[]; interests?: NewsInterest[] }) {
  const groups = groupNewsByDate(articles, article => article.publishedAt, Date.now(), Intl.DateTimeFormat().resolvedOptions().timeZone);
  return <div className="dated-articles">{groups.map(group => <section key={group.key} className="article-date-group"><h3 className="date-divider">{group.key === 'undated' ? 'Publication date unavailable' : group.label}<span>{group.items.length}</span></h3><ArticleList articles={group.items} interests={interests} /></section>)}</div>;
}
