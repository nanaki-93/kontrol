import { useState } from 'react';
import { z } from 'zod';
import {
  ArrowUpRight, Bookmark, Check, FileText, Pencil, Sparkles,
  Clock, Lightbulb, HelpCircle, Quote, Target, BookOpen, ExternalLink,
} from 'lucide-react';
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

export function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function publisherMonogram(source: string, url: string): string {
  const label = (source || extractDomain(url) || 'NW').trim();
  const words = label.split(/[\s.-]+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return label.slice(0, 2).toUpperCase();
}

export function estimateReadingTime(article: ReadableArticle): string {
  const words = (article.title + ' ' + (article.summary || '')).trim().split(/\s+/).filter(Boolean).length;
  const est = Math.max(2, Math.min(8, Math.ceil(words / 35) + 1));
  return `${est} min read`;
}

export function splitSummarySentences(summary: string): { lead: string; takeaways: string[] } {
  const clean = summary.trim();
  if (!clean) return { lead: '', takeaways: [] };
  const sentences = clean
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"“'])/)
    .map(s => s.trim())
    .filter(Boolean);
  if (sentences.length <= 2) {
    return { lead: clean, takeaways: [] };
  }
  return {
    lead: sentences.slice(0, 2).join(' '),
    takeaways: sentences.slice(2, 6),
  };
}

const REFLECTION_PROMPTS = [
  { id: 'insight', label: 'Key takeaway', icon: Lightbulb, prefix: '💡 Key takeaway: ' },
  { id: 'action', label: 'Action item', icon: Target, prefix: '🎯 Action / follow-up: ' },
  { id: 'question', label: 'Open question', icon: HelpCircle, prefix: '❓ Question to explore: ' },
  { id: 'quote', label: 'Quote excerpt', icon: Quote, prefix: '📌 Notable excerpt: ' },
] as const;

export function ReadingNotes({
  article,
  notes,
  draft,
  command,
}: {
  article: ReadableArticle;
  notes: string;
  draft: ReturnType<typeof useDraft<string>>;
  command: ReturnType<typeof useWorkspaceCommand>;
}) {
  const [saved, setSaved] = useState(false);

  function insertPrompt(prefix: string, useExcerpt = false) {
    setSaved(false);
    const firstSentence = article.summary?.split(/(?<=[.!?])\s+/)[0] ?? article.title;
    const snippet = useExcerpt ? `${prefix}"${firstSentence}"\n→ My thought: ` : prefix;
    const current = draft.value.trim();
    const next = current ? `${current}\n\n${snippet}` : snippet;
    if (next.length <= 20_000) {
      draft.edit(next);
    }
  }

  return (
    <form
      className="editor reading-notes active-reading-pad"
      onSubmit={async e => {
        e.preventDefault();
        setSaved(false);
        if (command.isPending || draft.conflict) return;
        const submitted = draft.value;
        try {
          await command.mutateAsync({
            path: '/articles',
            method: 'PUT',
            body: { url: article.url, notes: submitted, expectedNotes: draft.baseline },
          });
          draft.accept(submitted, submitted);
          setSaved(true);
        } catch {
          /* Preserve draft. */
        }
      }}
    >
      <div className="reading-prompts-bar">
        <span className="eyebrow">QUICK REFLECTION PROMPTS:</span>
        <div className="reading-prompt-chips">
          {REFLECTION_PROMPTS.map(prompt => {
            const Icon = prompt.icon;
            return (
              <button
                key={prompt.id}
                type="button"
                className="template-chip"
                disabled={command.isPending || !draft.ready}
                onClick={() => insertPrompt(prompt.prefix, prompt.id === 'quote')}
              >
                <Icon size={12} />
                <span>+ {prompt.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <label>
        Your reading notes &amp; personal takeaways
        <textarea
          rows={4}
          maxLength={20_000}
          placeholder="Capture why this story matters to you, key facts, or questions to investigate…"
          disabled={command.isPending || !draft.ready}
          value={draft.value}
          onChange={e => {
            draft.edit(e.target.value);
            setSaved(false);
          }}
        />
      </label>
      <DraftStatus draft={draft} pending={command.isPending} saved={saved} />
      {draft.conflict && (
        <DraftConflict
          onReload={() => {
            draft.reload();
            command.reset();
          }}
          onKeep={() => {
            draft.keep();
            command.reset();
          }}
        >
          <p className="prose-text">{notes || 'No notes saved'}</p>
        </DraftConflict>
      )}
      <ErrorMessage error={command.error} />
      <div className="actions">
        <button
          className="button primary compact-btn"
          disabled={command.isPending || !draft.ready || draft.conflict || !draft.dirty}
        >
          {command.isPending ? 'Saving…' : 'Save reading notes'}
        </button>
        {draft.dirty && (
          <button
            type="button"
            className="text-link"
            disabled={command.isPending}
            onClick={() => {
              draft.reload();
              command.reset();
            }}
          >
            Discard edits
          </button>
        )}
      </div>
    </form>
  );
}

export function ArticleActions({
  article,
  compact,
  defaultNotesOpen = false,
}: {
  article: ReadableArticle;
  compact: boolean;
  defaultNotesOpen?: boolean;
}) {
  const query = useWorkspace(), command = useWorkspaceCommand();
  const [editing, setEditing] = useState(defaultNotesOpen);
  const record = query.data?.articles.find(a => canonicalURL(a.article.url) === canonicalURL(article.url));
  const notes = record?.notes ?? '';
  const draft = usePersistentDraft('reading.' + canonicalURL(article.url), notes, notes, readingDraftSchema);
  const busy = !query.data || command.isPending;

  return (
    <>
      <div className="reading-actions">
        <button
          type="button"
          className={'reading-action-pill ' + (record?.savedAt ? 'is-saved' : '')}
          aria-pressed={!!record?.savedAt}
          disabled={busy || draft.dirty}
          title={draft.dirty ? 'Save or discard your notes before changing this bookmark' : undefined}
          onClick={() => command.mutate({ path: '/articles', method: 'PUT', body: { url: article.url, saved: !record?.savedAt } })}
        >
          <Bookmark size={13} />
          <span>{record?.savedAt ? 'Saved' : 'Save for later'}</span>
        </button>
        <button
          type="button"
          className={'reading-action-pill ' + (record?.readAt ? 'is-read' : '')}
          aria-pressed={!!record?.readAt}
          disabled={busy || draft.dirty}
          title={draft.dirty ? 'Save or discard your notes before changing read status' : undefined}
          onClick={() => command.mutate({ path: '/articles', method: 'PUT', body: { url: article.url, read: !record?.readAt } })}
        >
          <Check size={13} />
          <span>{record?.readAt ? 'Read · mark unread' : 'Mark read'}</span>
        </button>
        {!compact && (
          <>
            {record && <CollectionPicker item={{ kind: 'article', id: record.id }} />}
            <button
              type="button"
              className={'reading-action-pill ' + (editing || record?.notes || draft.dirty ? 'has-notes' : '')}
              aria-expanded={editing}
              disabled={busy}
              onClick={() => setEditing(!editing)}
            >
              <Pencil size={13} />
              <span>{editing ? 'Close notes' : draft.dirty ? 'Notes · draft' : record?.notes ? 'Your notes' : 'Take notes'}</span>
            </button>
            <a className="reading-action-pill" href={'#/learning?explore=' + encodeURIComponent(article.title)}>
              <BookOpen size={13} />
              <span>Explore in Learning</span>
            </a>
          </>
        )}
      </div>
      <ErrorMessage error={(!editing && command.error) || query.error} />
      {editing && <ReadingNotes article={article} notes={notes} draft={draft} command={command} />}
    </>
  );
}

export function isAISummary(article: ReadableArticle) {
  const matches = 'matches' in article ? article.matches : [];
  return matches.some(m => m.mode === 'ai') || ('summaryKind' in article && article.summaryKind === 'ai-snippet');
}

export function InterestMatchDetails({ article, interests }: { article: ReadableArticle; interests: NewsInterest[] }) {
  const matches = 'matches' in article ? article.matches : [];
  if (matches.length === 0) return null;
  return (
    <div className="interest-match-callout">
      <span className="eyebrow"><Sparkles size={11} /> WHY THIS MATCHES YOUR INTERESTS</span>
      {matches.map(match => (
        <p className="match-reason" key={match.interestID}>
          <strong>{interests.find(i => i.id === match.interestID)?.name ?? 'Your interest'}: </strong>
          {match.reason}
        </p>
      ))}
    </div>
  );
}

export function ArticleExcerpt({ article, ai, detailed = false }: { article: ReadableArticle; ai: boolean; detailed?: boolean }) {
  if (!article.summary) return null;
  const { lead, takeaways } = splitSummarySentences(article.summary);

  return (
    <div className={'article-excerpt ' + (detailed ? 'article-excerpt-detailed' : '')}>
      <div className="article-excerpt-header">
        <Badge tone={ai ? 'info' : ''} icon={ai ? Sparkles : FileText}>
          {ai ? 'AI snippet synthesis' : 'Story digest'}
        </Badge>
        <span className="reading-time-pill"><Clock size={12} /> {estimateReadingTime(article)}</span>
      </div>
      <p className="brief-summary">{detailed && takeaways.length > 0 ? lead : article.summary}</p>
      {detailed && takeaways.length > 0 && (
        <div className="story-takeaways-box">
          <span className="eyebrow">KEY POINTS &amp; SIGNALS</span>
          <ul className="story-takeaways-list">
            {takeaways.map((point, idx) => (
              <li key={idx}>{point}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="footnote">
        {ai ? 'Based on retrieved snippets. Read the source for full context.' : 'Read the original publisher article for full context.'}
      </p>
    </div>
  );
}

export function ArticleList({
  articles,
  compact = false,
  interests = [],
}: {
  articles: ReadableArticle[];
  compact?: boolean;
  interests?: NewsInterest[];
}) {
  const workspace = useWorkspace();
  const [focusedUrl, setFocusedUrl] = useState<string | null>(null);

  return (
    <ul className={'article-list ' + (compact ? 'compact' : 'editorial-article-list')}>
      {articles.map(article => {
        const ai = isAISummary(article);
        const urlKey = canonicalURL(article.url);
        const record = workspace.data?.articles.find(a => canonicalURL(a.article.url) === urlKey);
        const isRead = !!record?.readAt;
        const isFocused = focusedUrl === urlKey;
        const domain = extractDomain(article.url);

        return (
          <li key={urlKey} className={(isRead ? 'article-item-read ' : 'article-item-unread ') + (isFocused ? 'article-item-focused' : '')}>
            <div className="article-meta">
              <span className="publisher-avatar" aria-hidden="true">{publisherMonogram(article.source, article.url)}</span>
              <Badge tone="info">{article.source}</Badge>
              {domain && <span className="publisher-domain">{domain}</span>}
              <span>{article.publishedAt ? formatDate(article.publishedAt) : 'Publication date unavailable'}</span>
              <span className="reading-time-pill"><Clock size={11} /> {estimateReadingTime(article)}</span>
              {ai && <Badge tone="info" icon={Sparkles}>AI selected</Badge>}
              {isRead && <Badge tone="success" icon={Check}>Read</Badge>}
            </div>

            <div className="article-headline-row">
              <a href={article.url} target="_blank" rel="noopener noreferrer" className="article-headline-link">
                <h3>{article.title}</h3>
                <ArrowUpRight size={17} />
              </a>
              {!compact && article.summary && (
                <button
                  type="button"
                  className={'button compact-btn ' + (isFocused ? 'primary' : 'secondary')}
                  onClick={() => setFocusedUrl(isFocused ? null : urlKey)}
                >
                  <BookOpen size={13} />
                  <span>{isFocused ? 'Close reader' : 'Focus read'}</span>
                </button>
              )}
            </div>

            {!compact && (
              <>
                <ArticleExcerpt article={article} ai={ai} detailed={isFocused} />
                <InterestMatchDetails article={article} interests={interests} />
                {isFocused && (
                  <div className="focused-reader-bar">
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="button primary compact-btn"
                    >
                      <ExternalLink size={13} />
                      <span>Open full story at {article.source}</span>
                    </a>
                  </div>
                )}
              </>
            )}

            <ArticleActions article={article} compact={compact} defaultNotesOpen={isFocused} />
          </li>
        );
      })}
    </ul>
  );
}

export function DatedArticleList({ articles, interests = [] }: { articles: ReadableArticle[]; interests?: NewsInterest[] }) {
  const groups = groupNewsByDate(articles, article => article.publishedAt, Date.now(), Intl.DateTimeFormat().resolvedOptions().timeZone);
  return (
    <div className="dated-articles">
      {groups.map(group => (
        <section key={group.key} className="article-date-group">
          <h3 className="date-divider">
            {group.key === 'undated' ? 'Publication date unavailable' : group.label}
            <span>{group.items.length} {group.items.length === 1 ? 'story' : 'stories'}</span>
          </h3>
          <ArticleList articles={group.items} interests={interests} />
        </section>
      ))}
    </div>
  );
}
