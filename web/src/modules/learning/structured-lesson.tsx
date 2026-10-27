import { useState, type ReactNode } from 'react';
import { AlertTriangle, Check, CheckCircle2, Code2, Copy, Flame, Layers, ShieldAlert, Sparkles } from 'lucide-react';
import { LessonProse } from './journey';
import {
  parseExplanation,
  parseWorkedExample,
  parseExerciseScenario,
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
          {tone === 'danger' ? (
            <AlertTriangle size={15} className="code-icon-danger" />
          ) : tone === 'success' ? (
            <CheckCircle2 size={15} className="code-icon-success" />
          ) : (
            <Code2 size={15} className="accent-text" />
          )}
          <strong>{title}</strong>
        </div>
        <div className="code-snippet-actions">
          <span className={`code-badge code-badge-${tone}`}>{badge}</span>
          <button
            type="button"
            className="code-copy-btn"
            onClick={() => void handleCopy()}
            aria-label="Copy code snippet"
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>
      <pre className="code-snippet-pre">
        <code>
          {lines.map((line, idx) => (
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

export function StructuredExplanationView({ explanation }: { explanation: string }) {
  const parsed = parseExplanation(explanation);

  return (
    <div className="structured-explanation">
      {parsed.whyBody && (
        <div className="lesson-impact-callout">
          <div className="lesson-impact-icon">
            <Flame size={18} />
          </div>
          <div className="lesson-impact-body">
            <div className="eyebrow">{parsed.whyLabel.toUpperCase()}</div>
            <LessonProse text={parsed.whyBody} />
          </div>
        </div>
      )}

      {parsed.mechanisms.length > 0 && (
        <div className="lesson-mechanisms-block">
          <div className="lesson-subhead">
            <Layers size={16} className="accent-text" />
            <h3>{parsed.mechanismsHeading}</h3>
            <span className="row-meta">{parsed.mechanisms.length} core principles</span>
          </div>
          <div className="mechanism-pillars-grid">
            {parsed.mechanisms.map(pillar => (
              <article key={pillar.index} className="mechanism-pillar-card">
                <div className="mechanism-pillar-top">
                  <span className="mechanism-pillar-num">0{pillar.index}</span>
                  <h4>{pillar.title}</h4>
                </div>
                <LessonProse text={pillar.body} className="mechanism-pillar-prose" />
              </article>
            ))}
          </div>
        </div>
      )}

      {parsed.extraParagraphs.map((para, i) => (
        <LessonProse key={i} text={para} />
      ))}

      {parsed.boundaryBody && (
        <div className="lesson-boundary-callout">
          <div className="lesson-boundary-icon">
            <ShieldAlert size={17} />
          </div>
          <div className="lesson-boundary-body">
            <div className="eyebrow">{(parsed.boundaryLabel ?? 'Boundary & caveat').toUpperCase()}</div>
            <LessonProse text={parsed.boundaryBody} />
          </div>
        </div>
      )}
    </div>
  );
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
          badge={sec.badge}
          code={sec.code}
          tone={sec.tone}
        />
      ))}
    </div>
  );
}

export function StructuredScenarioView({ exercise }: { exercise: string }) {
  const parsed = parseExerciseScenario(exercise);

  return (
    <div className="structured-scenario">
      <div className="scenario-brief-card">
        <div className="eyebrow">PRODUCTION CASE STUDY BRIEF</div>
        <LessonProse text={parsed.scenario} className="scenario-brief-prose" />
      </div>

      {parsed.questions.length > 0 && (
        <div className="scenario-questions-block">
          <div className="eyebrow">KEY DIMENSIONS ANALYZED IN THE WALKTHROUGH BELOW</div>
          <div className="scenario-questions-grid">
            {parsed.questions.map(q => (
              <div key={q.index} className="scenario-question-card">
                <div className="scenario-question-header">
                  <span className="scenario-question-num">{q.index}</span>
                  <strong>{q.title}</strong>
                </div>
                <LessonProse text={q.body} className="scenario-question-prose" />
              </div>
            ))}
          </div>
        </div>
      )}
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
          title="Reference Production Implementation"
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
                <span className="walkthrough-step-badge">
                  <Sparkles size={12} /> Part {step.index}
                </span>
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
