import test from 'node:test';
import assert from 'node:assert/strict';
import { flushAnswerDraft, MAX_ANSWER_LENGTH, restoreAnswerDraft, extractExerciseOutline } from '../src/modules/learning/answer-draft';
import { learningHref, learningRoute, learningViews } from '../src/modules/learning/navigation';
import { parseExplanation, parseWorkedExample, parseExerciseScenario, parseReferenceSolution } from '../src/modules/learning/lesson-parser';
import { LESSON_DIAGRAM_SPECS, getLessonDiagramSpec } from '../src/modules/learning/diagram-specs';
import { createDraft, refreshDraft, restoreDraft } from '../src/lib/draft';
import { LESSON_VISUALS } from '../src/modules/learning/lesson-visuals';
import { lessonSources } from '../src/modules/learning/lesson-sources';
import { inferLessonLanguage } from '../src/modules/learning/lesson-parser';
import { readFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { readingContent, readingSequence, readerEdition } from '../src/modules/learning/reading';
import { initialLearning } from '../server/modules/learning';
import { emptyWorkspace, learningPaths } from '../shared/workspace';
import { completedContentSchema, definitionSchema, learningSchema } from '../shared/schema';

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
    const route = { view, topic: 'java', lesson: 'lesson / 東京 & Go?', explore: 'Queues & retries', course: 'japan-senior-backend' };
    assert.deepEqual(learningRoute(learningHref(route)), route);
    const closed = learningRoute(learningHref({ ...route, lesson: null }));
    assert.equal(closed.view, view); assert.equal(closed.topic, 'java'); assert.equal(closed.lesson, null); assert.equal(closed.explore, route.explore); assert.equal(closed.course, route.course);
  }
  assert.equal(learningRoute('#/learning?view=unknown').view, 'choices');
  assert.equal(learningRoute('#/learning?view=history&review=completed').view, 'history');
  assert.equal(learningRoute('#/learning?view=history&review=completed').lesson, 'completed');
  assert.equal(learningRoute('#/learning?view=reviews').view, 'choices');
  assert.equal(learningRoute('#/learning?view=concepts').view, 'choices');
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

test('every authored lesson has a specific visual and reading lessons retain completed walkthroughs and primary sources', () => {
  const catalog = JSON.parse(readFileSync(new URL('../resources/starter-catalog.json', import.meta.url), 'utf8'));
  const visualKeys = new Set([...Object.keys(LESSON_DIAGRAM_SPECS), ...Object.keys(LESSON_VISUALS)]);
  assert.equal(visualKeys.size, catalog.lessons.length);
  for (const lesson of catalog.lessons) {
    assert.ok(visualKeys.has(lesson.objectiveKey), lesson.id);
    assert.ok(lessonSources(lesson.provenance).length >= 1, lesson.id);
    assert.ok(catalog.topics.some((topic: { id: string }) => topic.id === lesson.topicID), lesson.id);
    assert.ok(catalog.subtopics.some((sub: { id: string; topicID: string }) => sub.id === lesson.subtopicID && sub.topicID === lesson.topicID), lesson.id);
    for (const id of [...lesson.conceptIDs, ...lesson.prerequisiteConceptIDs]) {
      assert.ok(catalog.concepts.some((concept: { id: string }) => concept.id === id), id);
    }
    if (!LESSON_VISUALS[lesson.objectiveKey]) continue;
    assert.equal(parseExplanation(lesson.explanation).mechanisms.length, 4, lesson.id);
    // Catalog v9 lessons are authored as reading chapters from the start: no legacy assessment fields at all.
    const readingNative = !lesson.exercise && !lesson.referenceAnswer;
    if (readingNative) {
      assert.deepEqual(lesson.selfCheckCriteria, [], lesson.id);
      assert.ok(lesson.explanation.length > 1_200 && lesson.workedExample.length > 300, lesson.id);
      assert.equal(lesson.workedExample, lesson.reading.sections.find((section: { code?: string }) => section.code)?.code, lesson.id);
    } else if (lesson.topicID === 'cs') {
      assert.equal(lesson.exercise, '', lesson.id);
      assert.deepEqual(lesson.selfCheckCriteria, [], lesson.id);
      assert.equal(lesson.format, 'learn', lesson.id);
      assert.ok(lesson.explanation.length > 1_200 && lesson.workedExample.length > 300, lesson.id);
    } else {
      // Legacy fields remain compatible with saved snapshots; the reader never projects them.
      assert.equal(parseExerciseScenario(lesson.exercise).questions.length, 3, lesson.id);
    }
    if (!readingNative) assert.equal(parseReferenceSolution(lesson.referenceAnswer, lesson.topicID).steps.length, 3, lesson.id);
    assert.ok(lessonSources(lesson.provenance).length >= 1, lesson.id);
    const fields = [lesson.explanation, lesson.workedExample, lesson.exercise, lesson.referenceAnswer, ...lesson.selfCheckCriteria];
    if (lesson.reading) fields.push(lesson.reading.introduction, ...lesson.reading.sections.flatMap((section: { heading: string; body: string; code?: string; diagram?: boolean }) =>
      [section.heading, section.body, section.code ?? '', String(section.diagram ?? false)]));
    const hash = 'sha256:' + createHash('sha256').update(fields.map(text => text.trim().split(/\s+/u).join(' ')).join('\n')).digest('hex');
    assert.equal(lesson.normalizedContentHash, hash, lesson.id);
  }
});

test('concept maps use unique placed nodes and connect only existing distinct endpoints', () => {
  for (const [objective, visual] of Object.entries(LESSON_VISUALS)) {
    const ids = new Set(visual.nodes.map(node => node.id));
    assert.equal(ids.size, visual.nodes.length, objective);
    assert.equal(new Set(visual.nodes.map(node => `${node.column}:${node.row}`)).size, visual.nodes.length, objective);
    assert.ok(visual.caption.length > 20, objective);
    assert.equal('checkpoint' in visual, false, objective);
    for (const node of visual.nodes) {
      assert.ok(Number.isInteger(node.column) && node.column >= 0 && node.column <= 2, objective);
      assert.ok(Number.isInteger(node.row) && node.row >= 0 && node.row <= 2, objective);
    }
    for (const edge of visual.edges) {
      assert.ok(ids.has(edge.from) && ids.has(edge.to) && edge.from !== edge.to, objective);
      assert.ok(edge.label.trim(), objective);
    }
  }
});

test('lesson provenance yields deduplicated credential-free links and configuration examples retain language labels', () => {
  assert.deepEqual(lessonSources(null), []);
  assert.deepEqual(lessonSources('javascript:alert(1) https://user:secret@example.com/private'), []);
  const sources = lessonSources('See https://kubernetes.io/docs/ and https://kubernetes.io/docs/.');
  assert.equal(sources.length, 1);
  assert.equal(sources[0].url, 'https://kubernetes.io/docs/');
  assert.equal(lessonSources('API (https://docs.example.test/Math.html#multiplyExact(long,long));')[0].url,
    'https://docs.example.test/Math.html#multiplyExact(long,long)');
  assert.equal(lessonSources('[API](https://docs.example.test/method(arg)).')[0].url,
    'https://docs.example.test/method(arg)');
  assert.equal(inferLessonLanguage('devops', 'apiVersion: v1\nkind: Service'), 'YAML');
  assert.equal(inferLessonLanguage('devops', 'terraform plan -input=false'), 'Shell');
  assert.equal(inferLessonLanguage('devops', 'resource "aws_vpc" "main" {\n}'), 'HCL');
  assert.equal(inferLessonLanguage('devops', 'FROM eclipse-temurin:21-jre'), 'Dockerfile');
  assert.equal(inferLessonLanguage('go', 'go mod verify\ngo test -race ./...'), 'Shell');
  assert.equal(inferLessonLanguage('engineering', 'mean_inflight = 120 * 0.25'), 'Engineering model');
  assert.equal(inferLessonLanguage('cs', 'effective fanout = 200'), 'CS model / scheme');
});

test('production Go validation manifest references distinct complete catalog examples and local fixtures', () => {
  const catalog = JSON.parse(readFileSync(new URL('../resources/starter-catalog.json', import.meta.url), 'utf8'));
  const base = new URL('./fixtures/go-production/', import.meta.url);
  const manifest: { objective: string; fixture: string; testSource?: boolean; sqlFixture?: boolean }[] = JSON.parse(readFileSync(new URL('manifest.json', base), 'utf8'));
  assert.equal(manifest.length, 12);
  assert.equal(new Set(manifest.map(item => item.objective)).size, manifest.length);
  for (const item of manifest) {
    const lesson = catalog.lessons.find((lesson: { objectiveKey: string }) => lesson.objectiveKey === item.objective);
    assert.ok(lesson?.workedExample.startsWith('package lesson\n'), item.objective);
    assert.match(readFileSync(new URL(item.fixture + '_test.go', base), 'utf8'), /func TestLesson/, item.objective);
    if (item.sqlFixture) assert.match(readFileSync(new URL('sql_fixture.txt', base), 'utf8'), /database\/sql\/driver/);
  }
  assert.ok(manifest.find(item => item.objective === 'go.testing.fuzz-properties')?.testSource);
});

test('lesson-sized persistent drafts recover escaped answers while ordinary drafts keep their smaller limit', () => {
  const text = '\u0000'.repeat(MAX_ANSWER_LENGTH);
  const stored = JSON.stringify({ value: text, baseline: 'Saved', revision: '7' });
  const valid = (value: unknown) => typeof value === 'string' && value.length <= MAX_ANSWER_LENGTH;
  assert.equal(restoreDraft(stored, 'Saved', '7', valid).value, 'Saved');
  assert.equal(restoreDraft(stored, 'Saved', '7', valid, MAX_ANSWER_LENGTH * 12 + 4096).value, text);
});


test('the reading model preserves teaching content and excludes prompts, answers-in-progress, and checklists for every lesson', () => {
  const catalog = JSON.parse(readFileSync(new URL('../resources/starter-catalog.json', import.meta.url), 'utf8'));
  const before = JSON.stringify(catalog);
  for (const lesson of catalog.lessons) {
    const reading = readingContent({ ...lesson, exercise: 'PROMPT_TO_ANSWER', selfCheckCriteria: ['CHECKLIST_TO_COMPLETE'], answerDraft: 'UNSAVED_RESPONSE' });
    assert.equal(reading.title, lesson.title);
    assert.equal(reading.explanation, lesson.explanation);
    assert.deepEqual(reading.sections, lesson.reading.sections);
    assert.equal(reading.introduction, lesson.reading.introduction);
    assert.ok(reading.introduction.trim(), lesson.id);
    assert.doesNotMatch(JSON.stringify(reading), /PROMPT_TO_ANSWER|CHECKLIST_TO_COMPLETE|UNSAVED_RESPONSE/);
    assert.deepEqual(Object.keys(reading).sort(), ['explanation', 'introduction', 'sections', 'title']);
  }
  assert.equal(JSON.stringify(catalog), before, 'Creating a reading view does not rewrite stored lesson content');
});

test('reader navigation follows the course opened by the user even when another course or custom plan is active', () => {
  const state = initialLearning(), workspace = emptyWorkspace(randomUUID());
  workspace.profile.pathID = 'go-production';
  const lesson = state.definitions.find(d => d.objectiveKey === 'arch.observability.distributed-tracing')!;
  const requested = readingSequence(state, workspace, lesson.id, 'japan-senior-backend');
  assert.equal(requested.courseID, 'japan-senior-backend');
  assert.equal(requested.next?.objectiveKey, 'arch.reliability.slo-error-budgets');
  assert.equal(readingSequence(state, workspace, lesson.id).next?.objectiveKey, 'devops.operations.signals-runbooks');
  const second = state.definitions.find(d => d.objectiveKey === 'go.memory.slice-ownership')!;
  const planID = randomUUID(), at = '2026-10-28T00:00:00.000Z';
  workspace.studyPlans.push({ id: planID, revision: randomUUID(), title: 'My reading plan', lessonIDs: [lesson.id, second.id],
    targetRole: '', targetDate: null, topicIDs: [], weeklyTarget: 4, notes: '', active: true, createdAt: at, updatedAt: at });
  assert.equal(readingSequence(state, workspace, lesson.id).courseID, planID);
  assert.equal(readingSequence(state, workspace, lesson.id, 'japan-senior-backend').next?.objectiveKey, 'arch.reliability.slo-error-budgets');
  assert.equal(readingSequence(state, workspace, lesson.id, planID).next?.id, second.id);
});

test('every bundled lesson is an explanatory chapter and every chapter belongs to a coherent course', () => {
  const state = initialLearning();
  const covered = new Set<string>(learningPaths.flatMap(path => path.objectives));
  for (const lesson of state.definitions) {
    const article = lesson.reading;
    assert.ok(article, lesson.id);
    assert.ok(covered.has(lesson.objectiveKey), 'Missing syllabus coverage: ' + lesson.id);
    const prose = [article.introduction, ...article.sections.map(section => section.body)].join(' ');
    assert.ok(prose.split(/\s+/).length >= 350, 'Substantial explanation: ' + lesson.id);
    assert.ok(article.sections.some(section => section.code), 'Explained example: ' + lesson.id);
    assert.ok(article.sections.some(section => section.diagram), 'Diagram in reading sequence: ' + lesson.id);
    // The Japan career course may describe the hiring process factually (including interviews);
    // no lesson carries prompts, model answers, self-checks, quizzes, or required projects.
    assert.doesNotMatch(JSON.stringify(article), lesson.topicID === 'career' ? /what to write|your (?:answer|response)|self.check|quiz|capstone/i
      : /interview|what to write|your (?:answer|response)|self.check|quiz|capstone/i, lesson.id);
    const fields = [lesson.explanation, lesson.workedExample, lesson.exercise, lesson.referenceAnswer, ...lesson.selfCheckCriteria,
      article.introduction, ...article.sections.flatMap(section => [section.heading, section.body, section.code ?? '', String(section.diagram ?? false)])];
    const hash = 'sha256:' + createHash('sha256').update(fields.map(text => text.trim().split(/\s+/u).join(' ')).join('\n')).digest('hex');
    assert.equal(lesson.normalizedContentHash, hash, lesson.id);
    assert.deepEqual(completedContentSchema.parse(lesson).reading, article, 'Completed snapshots retain the chapter');
  }
  for (const path of learningPaths) {
    assert.ok(path.introduction.length > 200, path.id);
    assert.ok(path.assumedKnowledge.length > 60, path.id);
    assert.doesNotMatch([path.title, path.description, path.introduction, path.assumedKnowledge, path.japanNote,
      ...path.phases.flatMap(phase => [phase.title, phase.summary])].join(' '), /interview|design defense|mastery|capstone|7\+ YoE/i, path.id);
    assert.deepEqual(path.objectives, path.phases.flatMap(phase => phase.objectives), path.id);
  }
});

test('legacy editions remain readable without deriving course prose from assessment fields', () => {
  const lesson = initialLearning().definitions[0];
  const { reading: _article, ...legacy } = lesson;
  const imported = definitionSchema.parse({ ...legacy, exercise: 'PROMPT_TO_ANSWER', referenceAnswer: 'MODEL_ANSWER_KEY', selfCheckCriteria: ['CHECKLIST_TO_COMPLETE'] });
  assert.equal(imported.reading, undefined);
  const view = readingContent(imported);
  assert.ok(view.introduction);
  assert.ok(view.sections.some(section => section.code === legacy.workedExample));
  assert.doesNotMatch(JSON.stringify(view), /PROMPT_TO_ANSWER|MODEL_ANSWER_KEY|CHECKLIST_TO_COMPLETE/);
  assert.equal(imported.referenceAnswer, 'MODEL_ANSWER_KEY', 'Historical data is retained');
});

test('current course editions and saved reading editions are selected without rewriting historical evidence', () => {
  const state = initialLearning(), current = state.definitions[0], at = '2026-10-28T00:00:00.000Z';
  const { reading: _article, ...oldFields } = structuredClone(current);
  const old = { ...oldFields, contentVersion: current.contentVersion - 1, title: 'Earlier saved edition' };
  state.progress.push({ lessonID: current.id, status: 'completed', firstShownAt: at, startedAt: at, completedAt: at, dismissedAt: null, lastOpenedAt: at });
  state.attempts.push({ id: randomUUID(), lessonID: current.id, contentVersion: old.contentVersion, answerDraft: '  Keep my old answer\n日本語', revision: 3,
    solutionRevealedAt: at, selfCheckAcknowledgedAt: at, completedAt: at,
    pinnedContent: { envelopeVersion: 1, definition: old }, completedContentSnapshot: completedContentSchema.parse(old) });
  const before = structuredClone(state);
  assert.equal(readerEdition(state, current.id).content?.title, current.title);
  assert.equal(readerEdition(state, current.id).hasNewEdition, true);
  assert.equal(readerEdition(state, current.id, true).content?.title, old.title);
  assert.deepEqual(state, before);
  state.attempts[0].pinnedContent = null;
  assert.equal(readerEdition(state, current.id, true).content?.title, old.title, 'Snapshot-only history remains available');
  state.attempts[0].completedContentSnapshot = null;
  assert.equal(readerEdition(state, current.id).content?.title, current.title, 'Current course can still be read');
  assert.equal(readerEdition(state, current.id).hasSavedContent, false);
  assert.equal(readerEdition(state, current.id, true).content, undefined, 'Missing history is never manufactured');
  assert.deepEqual(learningSchema.parse(state), state);
});
