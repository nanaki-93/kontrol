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

export function inferLessonLanguage(topicID?: string, code = ''): string {
  if (/^\s*(?:apiVersion|startupProbe|readinessProbe|livenessProbe|resources):/m.test(code)) return 'YAML';
  if (/^\s*(?:resource|module|variable|provider)\s+"|^\s*terraform\s*\{/m.test(code)) return 'HCL';
  if (/^FROM\s+\S+/m.test(code)) return 'Dockerfile';
  if (/^\s*(?:terraform\s+(?:plan|init|validate|show)|curl\s|go\s+(?:mod|list|version|build|test|vet|tool)\b)/m.test(code)) return 'Shell';
  if (topicID === 'go' || /\bfunc\s+\w+|\bpackage\s+\w+|context\.Context/.test(code)) return 'Go';
  if (topicID === 'kotlin' || /\bsuspend\s+fun\b|\bcoroutineScope\b|\bval\s+\w+/.test(code)) return 'Kotlin';
  if (topicID === 'java' || /\bthrows\s+IOException|\btry\s*\(var\b|\bpublic\s+class\b/.test(code)) return 'Java';
  if (/\bSELECT\b[\s\S]*\bFROM\b|\bCREATE\s+TABLE\b|\bUPDATE\b[\s\S]*\bSET\b/i.test(code)) return 'SQL';
  if (/^RFC-\d+/m.test(code)) return 'RFC / Spec';
  if (topicID === 'design') return 'System Design';
  if (topicID === 'perf') return 'Performance';
  if (topicID === 'security') return 'Security';
  if (topicID === 'architecture') return 'Architecture';
  if (topicID === 'devops') return 'Configuration / scheme';
  if (topicID === 'engineering') return 'Engineering model';
  if (topicID === 'cs') return 'CS model / scheme';
  if (topicID === 'career') return 'Worked example';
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
        title: 'Implementation context',
        tone: 'neutral',
        badge: language,
        code: part,
        language,
      };
    });
  }

  return [
    {
      title: 'Example',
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
