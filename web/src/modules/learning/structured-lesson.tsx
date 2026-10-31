import { useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import { LessonProse } from './journey';
import {
  parseExplanation,
  parseWorkedExample,
  parseReferenceSolution,
} from './lesson-parser';

function highlightCodeLine(line: string): ReactNode {
  const trimmed = line.trim();
  if (/^(?:\/\/|--|#)/.test(trimmed)) {
    const toneClass = /❌|UNSAFE|PANIC|BUG/i.test(trimmed)
      ? 'code-comment-danger'
      : /✅|SAFE/i.test(trimmed)
        ? 'code-comment-success'
        : 'code-comment';
    return <span className={toneClass}>{line}</span>;
  }

  // Split inline trailing comment if present (avoiding http:// or https://)
  const commentIdx = line.search(/(?<!:)\/\/|--\s/);
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  const tokenRegex = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`|\b(?:func|package|import|type|struct|interface|return|if|else|for|range|select|case|default|defer|go|chan|var|const|nil|true|false|err|error|ctx|context|suspend|fun|val|odin|coroutineScope|supervisorScope|async|await|awaitAll|try|catch|finally|throw|throws|class|public|private|final|static|void|int|long|boolean|String|SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|PRIMARY|KEY|NOT|NULL|AND|OR|IN|EXISTS|LIMIT|ORDER|BY|DESC|ASC|ON|CONFLICT|DO|NOTHING|COMMIT|BEGIN)\b|\b\d+(?:\.\d+)?(?:ms|s|m|h|%)?\b)/g;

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

export function CodeSnippetCard({
  title,
  badge,
  code,
  tone = 'neutral',
}: {
  title: string;
  badge: string;
  code: string;
  tone?: 'danger' | 'success' | 'neutral';
}) {
  const [copied, setCopied] = useState(false);
  const lines = code.trim().split('\n');
  // Worked examples are structured text (walkthroughs, timelines, calculations), not source code.
  const plain = badge === 'Worked example';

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
          {plain ? code.trim() : lines.map((line, idx) => (
            <div
              key={idx}
              className={
                'code-line' +
                (/❌|UNSAFE|blocks forever|ignores cancellation/i.test(line)
                  ? ' code-line-danger'
                  : /✅|SAFE|defer cancel|b\.ResetTimer/i.test(line)
                    ? ' code-line-success'
                    : '')
              }
            >
              <span className="code-line-num" aria-hidden="true">
                {idx + 1}
              </span>
              <span className="code-line-text">{highlightCodeLine(line)}</span>
            </div>
          ))}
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
      {sections.map((sec, idx) => (
        <CodeSnippetCard
          key={idx}
          title={sec.title}
          badge={sec.language}
          code={sec.code}
          tone={sec.tone}
        />
      ))}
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
