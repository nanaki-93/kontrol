import { useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  parseLessonProseBlocks,
  parseExplanation,
  parseWorkedExample,
  parseReferenceSolution,
} from './lesson-parser';

type TitleResolver = (title: string) => string | undefined;

function renderCodeRuns(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith('`') && part.endsWith('`') && part.length > 2
      ? <code key={idx} className="lesson-inline-code">{part.slice(1, -1)}</code>
      : part,
  );
}

function renderInlineTokens(text: string, resolveTitleHref?: TitleResolver) {
  // **bold**, `code`, and *emphasis* (single asterisks that hug a word, so "a * b" stays literal).
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|(?<![*\w])\*(?![\s*])[^*\n]+?(?<![\s*])\*(?![*\w]))/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{renderCodeRuns(part.slice(2, -2))}</strong>;
    }
    if (part.length > 2 && part.startsWith('*') && part.endsWith('*') && !part.startsWith('**')) {
      const inner = part.slice(1, -1);
      const href = resolveTitleHref?.(inner);
      if (href) return <a key={idx} href={href} className="lesson-xref">{renderCodeRuns(inner)}</a>;
      return <em key={idx}>{renderCodeRuns(inner)}</em>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={idx} className="lesson-inline-code">{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

export function LessonProse({ text, className = '', resolveTitleHref }: {
  text: string;
  className?: string;
  resolveTitleHref?: TitleResolver;
}) {
  const blocks = parseLessonProseBlocks(text);
  return (
    <div className={('prose-text lesson-prose ' + className).trim()}>
      {blocks.map((groups, bIdx) => (
        <div key={bIdx} className="lesson-prose-block">
          {groups.map((g, gIdx) =>
            g.kind === 'ul' ? (
              <ul key={gIdx} className="lesson-prose-list">
                {g.items.map((item, i) => (
                  <li key={i}>{renderInlineTokens(item, resolveTitleHref)}</li>
                ))}
              </ul>
            ) : g.kind === 'ol' ? (
              <ol key={gIdx} className="lesson-prose-list">
                {g.items.map((item, i) => (
                  <li key={i}>{renderInlineTokens(item, resolveTitleHref)}</li>
                ))}
              </ol>
            ) : g.kind === 'h3' ? (
              <h3 key={gIdx} className="lesson-subheading">{renderInlineTokens(g.text, resolveTitleHref)}</h3>
            ) : g.kind === 'callout' ? (
              <aside key={gIdx} className="lesson-callout">
                {g.paragraphs.map((p, i) => (
                  <p key={i}>{renderInlineTokens(p, resolveTitleHref)}</p>
                ))}
              </aside>
            ) : g.kind === 'table' ? (
              <div key={gIdx} className="lesson-table-wrap">
                <table className="lesson-table">
                  <thead>
                    <tr>
                      {g.headers.map((header, i) => (
                        <th key={i} style={{ textAlign: g.alignments[i] }}>{renderInlineTokens(header, resolveTitleHref)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {g.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} style={{ textAlign: g.alignments[cIdx] }}>{renderInlineTokens(cell, resolveTitleHref)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p key={gIdx}>{renderInlineTokens(g.text, resolveTitleHref)}</p>
            ),
          )}
        </div>
      ))}
    </div>
  );
}

export function highlightCodeLine(line: string, language?: string): ReactNode {
  const trimmed = line.trim();
  const supportsDoubleDashComment = language === 'SQL' || language === 'Lua' || language === 'Lua + Go';
  if (/^(?:\/\/|#)/.test(trimmed) || (supportsDoubleDashComment && /^--/.test(trimmed))) {
    const toneClass = /❌|\bUNSAFE\b|\bPANIC\b|\bBUG\b/i.test(trimmed)
      ? 'code-comment-danger'
      : /✅|\bSAFE\b/i.test(trimmed)
        ? 'code-comment-success'
        : 'code-comment';
    return <span className={toneClass}>{line}</span>;
  }

  // Split inline trailing comment if present (avoiding http:// or https://, and restricting -- to SQL/Lua).
  const commentIdx = supportsDoubleDashComment
    ? line.search(/(?<!:)\/\/|--\s/)
    : line.search(/(?<!:)\/\//);
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  const tokenRegex = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`|\b(?:func|package|import|type|struct|interface|return|if|else|for|range|select|case|default|defer|go|chan|var|const|nil|true|false|err|error|ctx|context|suspend|fun|val|when|object|sealed|override|record|def|elif|from|as|export|let|coroutineScope|supervisorScope|async|await|awaitAll|try|catch|finally|throw|throws|class|public|private|final|static|void|int|long|boolean|String|SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|PRIMARY|KEY|NOT|NULL|AND|OR|IN|EXISTS|LIMIT|ORDER|BY|DESC|ASC|ON|CONFLICT|DO|NOTHING|COMMIT|BEGIN)\b|\b\d+(?:\.\d+)?(?:ms|s|m|h|%)?\b)/g;

  const parts = codePart.split(tokenRegex);
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        if (/^["'`]/.test(part)) {
          return (
            <span key={i} className="code-token-string">
              {part}
            </span>
          );
        }
        if (/^\d/.test(part)) {
          return (
            <span key={i} className="code-token-number">
              {part}
            </span>
          );
        }
        if (tokenRegex.test(part)) {
          tokenRegex.lastIndex = 0;
          return (
            <span key={i} className="code-token-keyword">
              {part}
            </span>
          );
        }
        tokenRegex.lastIndex = 0;
        return part;
      })}
      {commentPart && <span className="code-comment">{commentPart}</span>}
    </>
  );
}

const SOURCE_CODE_BADGES = new Set([
  'Go', 'Java', 'Kotlin', 'SQL', 'Lua', 'Lua + Go', 'Python', 'JavaScript', 'PromQL',
  'YAML', 'HCL', 'Dockerfile', 'Shell', 'HTTP', 'PostgreSQL config', 'C', 'JSON', 'Code',
  'Anti-Pattern / Pitfall', 'Production Pattern',
]);

export function CodeSnippetCard({
  title,
  badge,
  code,
  tone = 'neutral',
  sourceLanguage,
}: {
  title: string;
  badge: string;
  code: string;
  tone?: 'danger' | 'success' | 'neutral';
  sourceLanguage?: string;
}) {
  const [copied, setCopied] = useState(false);
  const lines = code.trim().split('\n');
  const language = sourceLanguage ?? badge;
  // Structured worksheets, timelines, and calculations render cleanly without keyword/apostrophe highlighting.
  const plain = !SOURCE_CODE_BADGES.has(language);
  const supportsDoubleDashComment = language === 'SQL' || language === 'Lua' || language === 'Lua + Go';

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* Clipboard unavailable in non-secure context */
    }
  }

  return (
    <div className={`code-snippet-card code-tone-${tone}`}>
      <div className="code-snippet-header">
        <div className="code-snippet-title">
          <strong>{title}</strong>
        </div>
        <div className="code-snippet-actions">
          <span className={`code-badge code-badge-${tone}`}>{badge}</span>
          <button
            type="button"
            className="code-copy-btn"
            onClick={() => void handleCopy()}
            aria-label={copied ? 'Copied code' : 'Copy code'}
            title={copied ? 'Copied' : 'Copy code'}
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}

          </button>
        </div>
      </div>
      <pre className={'code-snippet-pre' + (plain ? ' code-snippet-plain' : '')}>
        <code>
          {plain ? code.trim() : lines.map((line, idx) => {
            const trimmedLine = line.trim();
            const isComment = /^(?:\/\/|#)/.test(trimmedLine) || (supportsDoubleDashComment && /^--/.test(trimmedLine));
            return (
              <div
                key={idx}
                className={
                  'code-line' +
                  (/❌|\bblocks forever\b|\bignores cancellation\b/i.test(line) || (isComment && /\bUNSAFE\b/.test(line))
                    ? ' code-line-danger'
                    : /✅|\bdefer cancel\(|\bb\.ResetTimer\(/i.test(line) || (isComment && /\bSAFE\b/.test(line))
                      ? ' code-line-success'
                      : '')
                }
              >
                <span className="code-line-num" aria-hidden="true">
                  {idx + 1}
                </span>
                <span className="code-line-text">{highlightCodeLine(line, language)}</span>
              </div>
            );
          })}
        </code>
      </pre>
    </div>
  );
}

export function StructuredExplanationView({ explanation, includeIntroduction = true }: { explanation: string; includeIntroduction?: boolean }) {
  const parsed = parseExplanation(explanation);
  return <div className="reading-explanation">
    {includeIntroduction && parsed.whyBody && <LessonProse text={parsed.whyBody} />}
    {parsed.mechanisms.map(pillar => <section key={pillar.index}><h3>{pillar.title}</h3><LessonProse text={pillar.body} /></section>)}
    {parsed.extraParagraphs.map((paragraph, index) => <LessonProse key={index} text={paragraph} />)}
    {parsed.boundaryBody && <aside className="reading-boundary"><h3>Assumptions and limits</h3><LessonProse text={parsed.boundaryBody} /></aside>}
  </div>;
}

export function StructuredWorkedExampleView({
  workedExample,
  topicID,
}: {
  workedExample: string;
  topicID?: string;
}) {
  const sections = parseWorkedExample(workedExample, topicID);

  return (
    <div className={sections.length > 1 ? 'worked-example-comparison' : 'worked-example-single'}>
      {sections.map((sec, idx) => {
        const badgeLabel =
          sec.tone !== 'neutral'
            ? `${sec.language} · ${sec.badge === 'Anti-Pattern / Pitfall' ? 'Pitfall' : 'Fix'}`
            : sec.language;
        return (
          <CodeSnippetCard
            key={idx}
            title={sec.title}
            badge={badgeLabel}
            sourceLanguage={sec.language}
            code={sec.code}
            tone={sec.tone}
          />
        );
      })}
    </div>
  );
}

export function StructuredReferenceSolutionView({
  referenceAnswer,
  topicID,
}: {
  referenceAnswer: string;
  topicID?: string;
}) {
  const parsed = parseReferenceSolution(referenceAnswer, topicID);

  return (
    <div className="structured-reference-solution">
      {parsed.leadCode && (
        <CodeSnippetCard
          title="Worked implementation"
          badge={parsed.language}
          code={parsed.leadCode}
          tone="success"
        />
      )}

      {parsed.steps.length > 0 && (
        <div className="walkthrough-steps-list">
          {parsed.steps.map(step => (
            <div key={step.index} className="walkthrough-step-card">
              <div className="walkthrough-step-header">
                <h3>{step.title}</h3>
              </div>
              <div className="walkthrough-step-body">
                {step.proseBlocks.map((prose, i) => (
                  <LessonProse key={i} text={prose} />
                ))}
                {step.codeBlocks.map((code, i) => (
                  <CodeSnippetCard
                    key={i}
                    title={`${step.title} — Implementation`}
                    badge={parsed.language}
                    code={code}
                    tone="success"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
