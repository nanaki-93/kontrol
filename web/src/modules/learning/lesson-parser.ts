export interface MechanismPillar {
  index: number;
  title: string;
  body: string;
}

export interface ParsedExplanation {
  whyLabel: string;
  whyBody: string;
  mechanismsHeading: string;
  mechanisms: MechanismPillar[];
  extraParagraphs: string[];
  boundaryLabel: string | null;
  boundaryBody: string | null;
}

export interface CodeExampleSection {
  title: string;
  tone: 'danger' | 'success' | 'neutral';
  badge: string;
  code: string;
  language: string;
}

export interface ScenarioQuestion {
  index: number;
  title: string;
  body: string;
}

export interface ParsedScenario {
  scenario: string;
  questions: ScenarioQuestion[];
}

export interface WalkthroughStep {
  index: number;
  title: string;
  proseBlocks: string[];
  codeBlocks: string[];
}

export interface ParsedReferenceSolution {
  leadCode: string | null;
  steps: WalkthroughStep[];
  language: string;
}

export type TableAlign = 'left' | 'center' | 'right';

export type ProseGroup =
  | { kind: 'p'; text: string }
  | { kind: 'h3'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: string[] }
  | { kind: 'callout'; paragraphs: string[] }
  | { kind: 'table'; headers: string[]; alignments: TableAlign[]; rows: string[][] };

export function splitTableCells(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '');
  const cells: string[] = [];
  let buf = '';
  let inCode = false;
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === '`' && trimmed[i - 1] !== '\\') {
      inCode = !inCode;
      buf += ch;
    } else if (!inCode && ch === '\\' && trimmed[i + 1] === '|') {
      buf += '|';
      i++;
    } else if (!inCode && ch === '|') {
      cells.push(buf.trim());
      buf = '';
    } else {
      buf += ch;
    }
  }
  cells.push(buf.trim());
  return cells;
}

function isTableSeparatorLine(line: string): boolean {
  if (!line.includes('|')) return false;
  const cells = splitTableCells(line);
  return cells.length >= 2 && cells.every(cell => /^:?-{3,}:?$/.test(cell));
}

export function parseLessonProseBlocks(text: string): ProseGroup[][] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  const blocks = trimmed.split(/\n{2,}/);
  return blocks.map(block => {
    const rawLines = block.split('\n').map(l => l.trim());
    const groups: ProseGroup[] = [];
    let i = 0;
    while (i < rawLines.length) {
      const line = rawLines[i];
      if (!line) {
        i++;
        continue;
      }

      if (
        line.includes('|') &&
        !line.startsWith('>') &&
        !/^[-•]\s+/.test(line) &&
        i + 1 < rawLines.length &&
        isTableSeparatorLine(rawLines[i + 1])
      ) {
        const headers = splitTableCells(line);
        const sepCells = splitTableCells(rawLines[i + 1]);
        const alignments: TableAlign[] = headers.map((_, idx) => {
          const spec = sepCells[idx] ?? '---';
          if (spec.startsWith(':') && spec.endsWith(':')) return 'center';
          if (spec.endsWith(':')) return 'right';
          return 'left';
        });
        i += 2;
        const rows: string[][] = [];
        while (
          i < rawLines.length &&
          rawLines[i] &&
          rawLines[i].includes('|') &&
          !rawLines[i].startsWith('>') &&
          !/^###\s+/.test(rawLines[i]) &&
          !/^[-•]\s+/.test(rawLines[i])
        ) {
          const rowCells = splitTableCells(rawLines[i]);
          rows.push(headers.map((_, idx) => rowCells[idx] ?? ''));
          i++;
        }
        groups.push({ kind: 'table', headers, alignments, rows });
        continue;
      }

      const h3Match = line.match(/^###\s+(.+)$/);
      if (h3Match) {
        groups.push({ kind: 'h3', text: h3Match[1].trim() });
        i++;
        continue;
      }

      const quoteMatch = line.match(/^>\s?(.*)$/);
      if (quoteMatch) {
        const paragraphs: string[] = [];
        while (i < rawLines.length) {
          const qm = rawLines[i].match(/^>\s?(.*)$/);
          if (!qm) break;
          const content = qm[1].trim();
          if (!content) {
            if (paragraphs.length > 0 && paragraphs.at(-1) !== '') paragraphs.push('');
          } else if (paragraphs.length === 0 || paragraphs.at(-1) === '' || /^[-•]\s+/.test(content)) {
            if (paragraphs.at(-1) === '') paragraphs[paragraphs.length - 1] = content;
            else paragraphs.push(content);
          } else {
            paragraphs[paragraphs.length - 1] += ' ' + content;
          }
          i++;
        }
        const cleaned = paragraphs.filter(Boolean);
        if (cleaned.length > 0) groups.push({ kind: 'callout', paragraphs: cleaned });
        continue;
      }

      const ulMatch = line.match(/^[-•]\s+(.*)/);
      if (ulMatch) {
        const last = groups.at(-1);
        if (last?.kind === 'ul') last.items.push(ulMatch[1]);
        else groups.push({ kind: 'ul', items: [ulMatch[1]] });
        i++;
        continue;
      }

      const olMatch = line.match(/^\d+\.\s+(.*)/);
      if (olMatch) {
        const last = groups.at(-1);
        if (last?.kind === 'ol') last.items.push(olMatch[1]);
        else groups.push({ kind: 'ol', items: [olMatch[1]] });
        i++;
        continue;
      }

      const prev = groups.at(-1);
      if (prev && (prev.kind === 'ul' || prev.kind === 'ol') && prev.items.length > 0) {
        prev.items[prev.items.length - 1] += ' ' + line;
        i++;
        continue;
      }

      groups.push({ kind: 'p', text: line });
      i++;
    }
    return groups;
  }).filter(groups => groups.length > 0);
}

function leadingCodeComment(code: string): string {
  const firstLine = code.trimStart().split('\n')[0]?.trim() ?? '';
  const xmlMatch = firstLine.match(/^<!--\s*(.*?)\s*-->$/);
  if (xmlMatch) return xmlMatch[1].trim();
  return firstLine.match(/^(?:\/\/|--|#)\s*(.*)$/)?.[1]?.trim() ?? '';
}

function extractCodeTitle(code: string, fallback = 'Example'): string {
  const comment = leadingCodeComment(code);
  if (!comment || /^[=-]{3,}/.test(comment)) return fallback;
  const colon = comment.indexOf(':');
  if (colon > 0 && colon <= 56) {
    const prefix = comment.slice(0, colon).trim();
    const suffix = comment.slice(colon + 1).trim();
    if (suffix.length >= 6 && !/[;{}=]$/.test(prefix)) {
      const cleaned = suffix.replace(/\.$/, '').trim();
      const firstWord = cleaned.split(/\s+/)[0] ?? '';
      return /[./_]/.test(firstWord) ? cleaned : cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    }
  }
  return fallback;
}

export function inferLessonLanguage(topicID?: string, code = ''): string {
  // A leading comment such as "// Java 21" or "# postgresql.conf" names the language explicitly.
  const header = leadingCodeComment(code);
  if (/^package\s+lesson\b/m.test(code)) return 'Go';
  if (/\bredis\.call\(/.test(code)) return /\bfunc\s+[\w(]/.test(code) ? 'Lua + Go' : 'Lua';
  if (/\bpostgresql\.conf\b/i.test(header)) return 'PostgreSQL config';
  if (/^HTTP\b/i.test(header) || /^(?:HTTP\/\d(?:\.\d)?\s+\d{3}\b|(?:GET|POST|PUT|PATCH|DELETE)\s+\S+\s+HTTP\/\d)/m.test(code)) return 'HTTP';
  if (/^Markdown\b/i.test(header)) return 'Markdown';
  if (/^Plain text\b/i.test(header)) return 'Plain text';
  if (/^Python\b/i.test(header)) return 'Python';
  if (/^k6\b|\bJavaScript\b/i.test(header) || /^\s*import\s+.*\s+from\s+['"]k6/m.test(code)) return 'JavaScript';
  if (/^Java\b/i.test(header)) return 'Java';
  if (/^Kotlin\b/i.test(header)) return 'Kotlin';
  if (/^Go\b/i.test(header) && /\bfunc\b|\bpackage\b|\btype\b|\bfmt\.|\blog\.|\berrors\./.test(code)) return 'Go';
  if (/^C(?:\d{2})?\b(?:\s|$|:|-|—)/i.test(header) || /^\s*#include\s+</m.test(code) || /\bepoll_(?:create1|ctl|wait)\s*\(/.test(code)) return 'C';
  if (/^Envoy\b/.test(header) || /^\s*(?:apiVersion|startupProbe|readinessProbe|livenessProbe|resources|groups):/m.test(code)) return 'YAML';
  if (/^\s*(?:resource|module|variable|provider)\s+"|^\s*terraform\s*\{/m.test(code)) return 'HCL';
  // Only a leading FROM instruction marks a Dockerfile; SQL also has lines that begin with FROM.
  if (/^Dockerfile\b/i.test(header) || /^(?:\s*#[^\n]*\n)*\s*FROM\s+\S+/.test(code)) return 'Dockerfile';
  if (/^JSON\b/i.test(header) || /^\s*\{\s*"[\w-]+":/m.test(code)) return 'JSON';
  if (/^Redis\b/i.test(header)) return 'Redis CLI';
  if (/^PromQL\b|^Prometheus\b/i.test(header)) return 'PromQL';
  if (/^Terraform\b/i.test(header)) return 'Terraform plan';
  if (
    /^(?:JDK|OpenJDK|Linux)\b/i.test(header) ||
    /^Go\s+\d[\d.]*:\s*(?:the\s+(?:same\s+)?(?:goroutine\s+)?profile|go\s+tool\s+pprof|which\s+|the\s+upgrade|CI\s+builds)/i.test(header)
  ) {
    return 'Runtime output';
  }
  if (/^(?:Shell|AWS CLI|kubectl)\b/i.test(header) || /^\s*(?:\$\s*kubectl\b|terraform\s+(?:plan|init|validate|show)|curl\s|aws\s+[a-z0-9-]+\s|kubectl\s+|go\s+(?:mod|list|version|build|test|vet|tool)\b)/m.test(code)) return 'Shell';
  if (
    /\bSELECT\b[\s\S]*\bFROM\b|\bCREATE\s+(?:TABLE|INDEX|SCHEMA|FUNCTION|SEQUENCE|ROLE)\b|\bALTER\s+(?:TABLE|ROLE)\b|\bGRANT\s+\w+|\bUPDATE\b[\s\S]*\bSET\b|\bBEGIN;[\s\S]*\bCOMMIT;/i.test(code) ||
    (/^(?:PostgreSQL|MySQL|SQL)\b/i.test(header) && !/^Shell\b/i.test(header))
  ) {
    return 'SQL';
  }
  if (/^Go\b/i.test(header) && /^module\s+\S+/m.test(code)) return 'go.mod';
  if (/^Go\b/i.test(header) && /\bh1:[A-Za-z0-9+/=]+/.test(code)) return 'go.sum';
  if (/\bfunc\s+[\w(]|\bpackage\s+\w+|context\.Context/.test(code)) return 'Go';
  if (/\bsuspend\s+fun\b|\bcoroutineScope\b|\bfun\s+\w+\s*\(|\bsealed\s+(?:interface|class)\b/.test(code)) return 'Kotlin';
  if (/\bthrows\s+\w+|\btry\s*\(var\b|\b(?:public|final)\s+(?:final\s+)?(?:class|record|interface)\b|@Transactional\b/.test(code)) return 'Java';
  if (/^RFC-\d+/m.test(code)) return 'RFC / Spec';
  if (topicID === 'go') return 'Go';
  if (topicID === 'kotlin') return 'Kotlin';
  if (topicID === 'java') return 'Java';
  if (topicID === 'design') return 'System Design';
  if (topicID === 'perf') return 'Performance';
  if (topicID === 'security') return 'Security';
  if (topicID === 'architecture') return 'Architecture';
  if (topicID === 'devops') return 'Configuration / scheme';
  if (topicID === 'engineering') return 'Engineering model';
  if (topicID === 'cs') return 'CS model / scheme';
  return 'Code';
}

export function parseExplanation(raw: string): ParsedExplanation {
  const blocks = raw
    .trim()
    .split(/\n{2,}/)
    .map(b => b.trim())
    .filter(Boolean);

  let whyLabel = 'Why this matters in production';
  let whyBody = '';
  let mechanismsHeading = 'How the mechanism works';
  const mechanisms: MechanismPillar[] = [];
  const extraParagraphs: string[] = [];
  let boundaryLabel: string | null = null;
  let boundaryBody: string | null = null;

  for (const block of blocks) {
    const whyMatch = block.match(/^\*\*(Why[^*:]+):\*\*\s*([\s\S]*)$/i);
    if (whyMatch && !whyBody) {
      whyLabel = whyMatch[1].trim();
      whyBody = whyMatch[2].trim();
      continue;
    }

    const boundaryMatch = block.match(/^\*\*((?:Boundary|Caveat)[^*:]*):\*\*\s*([\s\S]*)$/i);
    if (boundaryMatch) {
      boundaryLabel = boundaryMatch[1].trim();
      boundaryBody = boundaryMatch[2].trim();
      continue;
    }

    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    const headerLine = lines[0]?.match(/^\*\*([^*]+):\*\*$/);
    const rawBulletLines = headerLine ? lines.slice(1) : lines;

    if (headerLine && /mechanism|works|principles|architecture/i.test(headerLine[1])) {
      mechanismsHeading = headerLine[1].trim();
    }

    // Group multiline bullet continuations onto the preceding "- " item
    const bulletItems: string[] = [];
    for (const line of rawBulletLines) {
      if (/^[-•]\s+/.test(line)) {
        bulletItems.push(line.replace(/^[-•]\s+/, '').trim());
      } else if (bulletItems.length > 0) {
        bulletItems[bulletItems.length - 1] += ' ' + line;
      }
    }

    if (bulletItems.length > 0 && /^[-•]\s+/.test(rawBulletLines[0] ?? '')) {
      for (const content of bulletItems) {
        const titled = content.match(/^\*\*(?:\d+\.\s*)?([^*:]+?):\*\*\s*([\s\S]*)$/);
        if (titled) {
          mechanisms.push({
            index: mechanisms.length + 1,
            title: titled[1].trim(),
            body: titled[2].trim(),
          });
        } else {
          mechanisms.push({
            index: mechanisms.length + 1,
            title: `Principle ${mechanisms.length + 1}`,
            body: content,
          });
        }
      }
      continue;
    }

    if (!whyBody) {
      whyBody = block;
    } else {
      extraParagraphs.push(block);
    }
  }

  return {
    whyLabel,
    whyBody,
    mechanismsHeading,
    mechanisms,
    extraParagraphs,
    boundaryLabel,
    boundaryBody,
  };
}

export function parseWorkedExample(raw: string, topicID?: string): CodeExampleSection[] {
  const trimmed = raw.trim();
  const language = inferLessonLanguage(topicID, trimmed);

  // Split on explicit ❌ / ✅ or UNSAFE / SAFE comment headers when present
  const markerRegex = /^(?=(?:\/\/|--)\s*(?:❌|✅|UNSAFE\b|SAFE\b|\d+\.\s+(?:Naive|Batched|All-or-nothing|Isolated|Bad|Good|Flawed|Comparable)))/m;
  const parts = trimmed.split(markerRegex).map(p => p.trim()).filter(Boolean);

  if (parts.length > 1) {
    return parts.map(part => {
      const lines = part.split('\n');
      const firstLine = lines[0].trim();
      const headerMatch = firstLine.match(/^(?:\/\/|--)\s*(.+)$/);
      if (headerMatch) {
        const rawHeader = headerMatch[1].trim();
        const isDanger = /❌|anti-pattern|flawed|unsafe|leaky|naive|bad/i.test(rawHeader);
        const isSuccess = /✅|production pattern|comparable|leak-free|safe|batched|good/i.test(rawHeader);
        const cleanTitle = rawHeader.replace(/^[❌✅]\s*/, '').replace(/:$/, '').trim();
        const restCode = lines.slice(1).join('\n').trim();
        return {
          title: cleanTitle,
          tone: isDanger ? 'danger' : isSuccess ? 'success' : 'neutral',
          badge: isDanger ? 'Anti-Pattern / Pitfall' : isSuccess ? 'Production Pattern' : language,
          code: restCode || part,
          language,
        };
      }
      return {
        title: extractCodeTitle(part, 'Implementation context'),
        tone: 'neutral',
        badge: language,
        code: part,
        language,
      };
    });
  }

  return [
    {
      title: extractCodeTitle(trimmed, 'Example'),
      tone: 'neutral',
      badge: language,
      code: trimmed,
      language,
    },
  ];
}

export function parseExerciseScenario(raw: string): ParsedScenario {
  const blocks = raw.trim().split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
  let scenario = '';
  const questions: ScenarioQuestion[] = [];

  for (const block of blocks) {
    const scenarioMatch = block.match(/^\*\*Scenario:\*\*\s*([\s\S]*)$/i);
    if (scenarioMatch) {
      scenario = scenarioMatch[1].trim();
      continue;
    }

    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    for (const line of lines) {
      if (/^\*\*(?:What to write|Key points to analyze)/i.test(line)) continue;
      const qMatch = line.match(/^(\d+)\.\s+\*\*([^*:]+):\*\*\s*([\s\S]*)$/);
      if (qMatch) {
        questions.push({
          index: Number(qMatch[1]),
          title: qMatch[2].trim(),
          body: qMatch[3].trim(),
        });
        continue;
      }
      const plainQMatch = line.match(/^(\d+)\.\s+([\s\S]*)$/);
      if (plainQMatch) {
        questions.push({
          index: Number(plainQMatch[1]),
          title: `Analysis point ${plainQMatch[1]}`,
          body: plainQMatch[2].trim(),
        });
      }
    }
  }

  if (!scenario && blocks.length > 0) {
    scenario = blocks[0];
  }

  return { scenario, questions };
}

function isLikelyCodeLine(line: string): boolean {
  const t = line.trim();
  if (!t) return false;
  if (/^[-•]\s+/.test(t) || /^\([a-z]\)\s+/.test(t)) return false;
  if (/^(?:Pros|Cons|Problem|Non-Goals|Rollout|Option [A-Z]|Normal flow|Late-fill race|Regression test|Before claiming):/i.test(t)) {
    return false;
  }
  return (
    /^(?:func|package|import|type|var|const|return|if|for|select|case|default|defer|go|switch|try|catch|finally|public|private|class|interface|record|suspend|val|fun|SELECT|FROM|WHERE|INSERT|UPDATE|DELETE|CREATE|ALTER|WITH|PRIMARY|AND|OR)\b/.test(t) ||
    /[{};]$/.test(t) ||
    /^(?:\/\/|--)\s/.test(t) ||
    /^\w+\s*(?::=|=)\s*.+/.test(t) ||
    /^\)/.test(t)
  );
}

export function parseReferenceSolution(raw: string, topicID?: string): ParsedReferenceSolution {
  const trimmed = raw.trim();
  const language = inferLessonLanguage(topicID, trimmed);

  // Check if referenceAnswer is primarily code with // 1. ... // 2. ... // 3. ... sections
  const hasCommentNumberedSections = /(?:^|\n)\s*(?:\/\/|--)\s*1\.\s+/.test(trimmed);
  if (hasCommentNumberedSections) {
    const lines = trimmed.split('\n');
    const codeLines: string[] = [];
    const steps: WalkthroughStep[] = [];
    let currentStep: { index: number; title: string; commentLines: string[]; codeLines: string[] } | null = null;

    for (const line of lines) {
      const stepHeader = line.match(/^\s*(?:\/\/|--)\s*(\d+)\.\s*([^:]+):?\s*(.*)$/);
      if (stepHeader) {
        if (currentStep) {
          steps.push({
            index: currentStep.index,
            title: currentStep.title,
            proseBlocks: currentStep.commentLines.length ? [currentStep.commentLines.join('\n')] : [],
            codeBlocks: currentStep.codeLines.length ? [currentStep.codeLines.join('\n').trim()] : [],
          });
        }
        currentStep = {
          index: Number(stepHeader[1]),
          title: stepHeader[2].trim(),
          commentLines: stepHeader[3].trim() ? [stepHeader[3].trim()] : [],
          codeLines: [],
        };
        continue;
      }

      if (currentStep) {
        const commentContinuation = line.match(/^\s*(?:\/\/|--)\s?(.*)$/);
        if (commentContinuation && currentStep.codeLines.length === 0) {
          const text = commentContinuation[1].trim();
          if (text) currentStep.commentLines.push(text);
        } else {
          currentStep.codeLines.push(line);
        }
      } else {
        codeLines.push(line);
      }
    }

    if (currentStep) {
      steps.push({
        index: currentStep.index,
        title: currentStep.title,
        proseBlocks: currentStep.commentLines.length ? [currentStep.commentLines.join('\n')] : [],
        codeBlocks: currentStep.codeLines.length ? [currentStep.codeLines.join('\n').trim()].filter(Boolean) : [],
      });
    }

    return {
      leadCode: codeLines.join('\n').trim() || null,
      steps,
      language,
    };
  }

  // Style 2: Plain numbered sections (1. Title:\n ... \n\n2. Title:\n ...)
  const stepSplits = trimmed.split(/(?:^|\n)(?=\d+\.\s+[^\n]+)/);
  const steps: WalkthroughStep[] = [];
  let leadCode: string | null = null;

  for (const chunk of stepSplits) {
    const cleanChunk = chunk.trim();
    if (!cleanChunk) continue;
    const match = cleanChunk.match(/^(\d+)\.\s+([^\n:]+):?\s*\n?([\s\S]*)$/);
    if (!match) {
      leadCode = leadCode ? `${leadCode}\n\n${cleanChunk}` : cleanChunk;
      continue;
    }

    const index = Number(match[1]);
    const title = match[2].trim();
    const rest = match[3].trim();

    const proseBlocks: string[] = [];
    const codeBlocks: string[] = [];
    let currentBucket: 'prose' | 'code' | null = null;
    let buffer: string[] = [];

    const flush = () => {
      const content = buffer.join('\n').trim();
      if (content) {
        if (currentBucket === 'code') codeBlocks.push(content);
        else proseBlocks.push(content);
      }
      buffer = [];
    };

    for (const line of rest.split('\n')) {
      if (!line.trim()) {
        if (buffer.length > 0) buffer.push('');
        continue;
      }
      const lineKind: 'prose' | 'code' = isLikelyCodeLine(line) ? 'code' : 'prose';
      if (currentBucket && currentBucket !== lineKind) {
        flush();
      }
      currentBucket = lineKind;
      buffer.push(line.replace(/^ {3}/, ''));
    }
    flush();

    steps.push({
      index,
      title,
      proseBlocks,
      codeBlocks,
    });
  }

  return {
    leadCode,
    steps,
    language,
  };
}
