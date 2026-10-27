import test from 'node:test';
import assert from 'node:assert/strict';
import { flushAnswerDraft, MAX_ANSWER_LENGTH, restoreAnswerDraft, extractExerciseOutline } from '../src/modules/learning/answer-draft';
import { learningHref, learningRoute, learningViews } from '../src/modules/learning/navigation';
import { parseExplanation, parseWorkedExample, parseExerciseScenario, parseReferenceSolution } from '../src/modules/learning/lesson-parser';
import { LESSON_DIAGRAM_SPECS, getLessonDiagramSpec } from '../src/modules/learning/diagram-specs';
import { createDraft, refreshDraft } from '../src/lib/draft';

// Pure draft and routing fixtures. No DOM, application, or external requests.
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}

test('answer recovery rejects malformed storage and retains valid unsaved work with its conflict revision', () => {
  const attempt = { answerDraft: 'Saved response', revision: 7 };
  for (const raw of [null, '', 'not JSON', 'null', '[]', '{}', '{"text":42,"revision":1}', '{"text":"draft","revision":-1}',
    '{"text":"draft","revision":1.5}', '{"text":"draft","revision":"7"}']) {
    assert.deepEqual(restoreAnswerDraft(attempt, raw), { text: 'Saved response', saved: 'Saved response', revision: 7, pending: null });
  }
  assert.deepEqual(restoreAnswerDraft(attempt, '{"text":"My local work","revision":4}'),
    { text: 'My local work', saved: 'Saved response', revision: 4, pending: null });
  assert.equal(restoreAnswerDraft(attempt, '{"text":"Saved response","revision":4}').revision, 7);
});

test('oversized text from an older editor remains recoverable and is rejected before a network save', async () => {
  const text = 'x'.repeat(MAX_ANSWER_LENGTH + 1);
  const draft = restoreAnswerDraft({ answerDraft: 'Saved', revision: 1 }, JSON.stringify({ text, revision: 1 }));
  assert.equal(draft.text, text);
  await assert.rejects(flushAnswerDraft(draft, async () => assert.fail('Oversized draft must not be submitted'), () => {}), /shorten it/);
  assert.equal(draft.text, text); assert.equal(draft.saved, 'Saved'); assert.equal(draft.pending, null);
  draft.text = 'Corrected response';
  await flushAnswerDraft(draft, async () => ({ revision: 2 }), () => {});
  assert.equal(draft.saved, 'Corrected response');
});

test('saving and completing wait for edits made during a pending answer request and serialize revisions', async () => {
  const draft = restoreAnswerDraft({ answerDraft: '', revision: 2 }, null);
  const first = deferred<{ revision: number }>(), second = deferred<{ revision: number }>();
  const calls: { text: string; revision: number }[] = [];
  let saved = 0, finished = false;
  const persist = (text: string, revision: number) => { calls.push({ text, revision }); return calls.length === 1 ? first.promise : second.promise; };
  draft.text = 'First answer';
  const autosave = flushAnswerDraft(draft, persist, () => { saved++; });
  draft.text = 'A more complete answer';
  const completion = flushAnswerDraft(draft, persist, () => { saved++; }).then(() => { finished = true; });
  assert.deepEqual(calls, [{ text: 'First answer', revision: 2 }]);
  first.resolve({ revision: 3 });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(finished, false);
  assert.deepEqual(calls, [{ text: 'First answer', revision: 2 }, { text: 'A more complete answer', revision: 3 }]);
  second.resolve({ revision: 4 });
  await Promise.all([autosave, completion]);
  assert.equal(finished, true); assert.equal(saved, 2);
  assert.deepEqual(draft, { text: 'A more complete answer', saved: 'A more complete answer', revision: 4, pending: null });
});

test('reverting text during a save still writes the final response instead of leaving an intermediate server answer', async () => {
  const draft = restoreAnswerDraft({ answerDraft: 'Original', revision: 0 }, null), first = deferred<{ revision: number }>();
  const calls: string[] = [];
  draft.text = 'Intermediate';
  const save = flushAnswerDraft(draft, async (text, revision) => {
    calls.push(text); return calls.length === 1 ? first.promise : { revision: revision + 1 };
  }, () => {});
  draft.text = 'Original';
  first.resolve({ revision: 1 }); await save;
  assert.deepEqual(calls, ['Intermediate', 'Original']); assert.equal(draft.saved, 'Original'); assert.equal(draft.revision, 2);
});

test('a failed answer save preserves the latest draft and releases its gate for explicit retry', async () => {
  const draft = restoreAnswerDraft({ answerDraft: 'Saved', revision: 3 }, null);
  draft.text = 'Keep this draft';
  let calls = 0;
  const fail = async () => { calls++; throw new Error('Revision conflict'); };
  const first = flushAnswerDraft(draft, fail, () => assert.fail('No save succeeded'));
  const second = flushAnswerDraft(draft, fail, () => assert.fail('No save succeeded'));
  assert.deepEqual((await Promise.allSettled([first, second])).map(result => result.status), ['rejected', 'rejected']);
  assert.equal(calls, 1); assert.equal(draft.text, 'Keep this draft'); assert.equal(draft.saved, 'Saved');
  assert.equal(draft.revision, 3); assert.equal(draft.pending, null);
  await flushAnswerDraft(draft, async (text, revision) => {
    assert.equal(text, 'Keep this draft'); assert.equal(revision, 3); return { revision: 4 };
  }, () => {});
  assert.equal(draft.saved, draft.text); assert.equal(draft.revision, 4);
});

test('Learning routes round-trip every tab and preserve topic, exploration, and the return destination', () => {
  for (const view of learningViews) {
    const route = { view, topic: 'java', lesson: 'lesson / 東京 & Go?', explore: 'Queues & retries', review: null };
    assert.deepEqual(learningRoute(learningHref(route)), route);
    const closed = learningRoute(learningHref({ ...route, lesson: null }));
    assert.equal(closed.view, view); assert.equal(closed.topic, 'java'); assert.equal(closed.lesson, null); assert.equal(closed.explore, route.explore);
  }
  assert.equal(learningRoute('#/learning?view=unknown').view, 'choices');
  assert.equal(learningRoute('#/learning?view=history&review=completed').view, 'reviews');
  assert.equal(learningHref({ view: 'choices' }), '#/learning');
});

test('shared note and preference drafts retain edits across refreshes and advance clean baselines', () => {
  const clean = createDraft('Saved note', '1');
  assert.deepEqual(refreshDraft(clean, 'A newer note', '2'), createDraft('A newer note', '2'));
  const edited = { ...clean, value: 'My unfinished note' };
  assert.deepEqual(refreshDraft(edited, 'A newer note', '2'), edited);
  assert.deepEqual(refreshDraft(edited, 'My unfinished note', '3'), createDraft('My unfinished note', '3'));
  const preferences = { focusDefaultMinutes: 25, textSize: 'system' };
  const changed = { ...createDraft(preferences, '1'), value: { ...preferences, textSize: 'large' } };
  assert.deepEqual(refreshDraft(changed, { ...preferences, focusDefaultMinutes: 50 }, '2'), changed);
});

test('extractExerciseOutline builds a numbered checklist from structured exercise prompts', () => {
  const exercise = [
    '**Scenario:** Two identical payment requests arrive concurrently.',
    '',
    '**What to write in your response:**',
    '1. **Uniqueness & Atomic Claim:** What composite key do you use?',
    '2. **Payload Mismatch Check:** What happens when the amount differs?',
  ].join('\n');
  assert.equal(
    extractExerciseOutline(exercise),
    '1. Uniqueness & Atomic Claim:\n- \n\n2. Payload Mismatch Check:\n- \n',
  );
  assert.equal(extractExerciseOutline('Single paragraph without numbered steps.'), null);
});

test('structured lesson parser extracts production impact, mechanism pillars, anti-pattern splits, and walkthrough steps', () => {
  const exp = parseExplanation(
    '**Why this matters in production:** Leaked goroutines exhaust memory.\n\n' +
    '**How the mechanism works:**\n' +
    '- **Caller owns cancellation:** Derive ctx and defer cancel().\n' +
    '- **Workers observe `ctx.Done()`:** Use select on channel sends.\n\n' +
    '**Boundary & caveat:** Cooperative cancellation does not preemptively kill goroutines.',
  );
  assert.equal(exp.whyBody, 'Leaked goroutines exhaust memory.');
  assert.equal(exp.mechanisms.length, 2);
  assert.equal(exp.mechanisms[0].title, 'Caller owns cancellation');
  assert.equal(exp.boundaryBody, 'Cooperative cancellation does not preemptively kill goroutines.');

  const examples = parseWorkedExample(
    '// ❌ Anti-pattern: Unconditional send\nout <- batch\n\n// ✅ Production pattern: Select with ctx.Done()\nselect {\ncase out <- batch:\ncase <-ctx.Done():\n}',
    'go',
  );
  assert.equal(examples.length, 2);
  assert.equal(examples[0].tone, 'danger');
  assert.equal(examples[1].tone, 'success');

  const scenario = parseExerciseScenario(
    '**Scenario:** An HTTP handler launches a helper goroutine.\n\n' +
    '**What to write in your response:**\n' +
    '1. **Caller setup:** Who owns cancel?\n' +
    '2. **Cancellation-aware send:** How to avoid blocking?',
  );
  assert.equal(scenario.questions.length, 2);
  assert.equal(scenario.questions[0].title, 'Caller setup');

  const ref = parseReferenceSolution(
    'func handler() {}\n\n// 1. Caller ownership:\n//    The handler derives ctx and defers cancel().\n// 2. Selectable send:\n//    Wrap send in select.',
    'go',
  );
  assert.equal(ref.leadCode, 'func handler() {}');
  assert.equal(ref.steps.length, 2);
  assert.equal(ref.steps[0].title, 'Caller ownership');

  assert.equal(Object.keys(LESSON_DIAGRAM_SPECS).length, 56);
  const spec = getLessonDiagramSpec('go.concurrency.cancel-work', 'Stop a worker', 'go', exp.mechanisms);
  assert.equal(spec.productionFlow.nodes.length, 4);
  assert.equal(spec.failureFlow.nodes.length, 3);
});

