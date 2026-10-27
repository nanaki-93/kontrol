import type { Attempt } from '../../../shared/schema';

export const MAX_ANSWER_LENGTH = 500_000;
export interface AnswerDraft {
  text: string;
  saved: string;
  revision: number;
  pending: Promise<void> | null;
}

/** Browser storage is untrusted; an invalid entry must never replace a saved answer. */
export function restoreAnswerDraft(attempt: Pick<Attempt, 'answerDraft' | 'revision'>, raw: string | null): AnswerDraft {
  let draft: { text: string; revision: number } | undefined;
  try {
    const value: unknown = raw ? JSON.parse(raw) : null;
    if (value && typeof value === 'object' && 'text' in value && typeof value.text === 'string' &&
      'revision' in value && typeof value.revision === 'number' && Number.isSafeInteger(value.revision) && value.revision >= 0) {
      draft = { text: value.text, revision: value.revision };
    }
  } catch { /* Fall back to the server's saved answer. */ }
  return { text: draft?.text ?? attempt.answerDraft, saved: attempt.answerDraft,
    revision: draft && draft.text !== attempt.answerDraft ? draft.revision : attempt.revision, pending: null };
}

/** Drain edits made during a request before allowing completion or navigation. */
export async function flushAnswerDraft(draft: AnswerDraft,
  persist: (text: string, revision: number) => Promise<Pick<Attempt, 'revision'>>,
  onSaved: () => void): Promise<void> {
  while (draft.text !== draft.saved || draft.pending) {
    if (draft.pending) { await draft.pending; continue; }
    // Older editors allowed oversized pastes. Keep that text for correction.
    if (draft.text.length > MAX_ANSWER_LENGTH) throw new Error('Your response is too long to save. Keep a copy and shorten it to 500,000 characters or fewer.');
    const submitted = draft.text;
    draft.pending = (async () => {
      const result = await persist(submitted, draft.revision);
      draft.saved = submitted;
      draft.revision = result.revision;
      onSaved();
    })();
    try { await draft.pending; } finally { draft.pending = null; }
  }
}

/** Extract numbered exercise prompts into a ready-to-fill response outline. */
export function extractExerciseOutline(exercise: string): string | null {
  const lines = exercise.split('\n').map(l => l.trim());
  const numbered = lines.filter(l => /^\d+\.\s+/.test(l));
  if (!numbered.length) return null;
  return (
    numbered
      .map(line => {
        const boldHeading = line.match(/^(\d+)\.\s+\*\*([^*]+)\*\*:?/);
        if (boldHeading) {
          const cleanTitle = boldHeading[2].replace(/:$/, '').trim();
          return `${boldHeading[1]}. ${cleanTitle}:\n- `;
        }
        const colonHeading = line.match(/^(\d+)\.\s+([^:]{3,60}):/);
        if (colonHeading) {
          return `${colonHeading[1]}. ${colonHeading[2].trim()}:\n- `;
        }
        return `${line}\n- `;
      })
      .join('\n\n') + '\n'
  );
}

