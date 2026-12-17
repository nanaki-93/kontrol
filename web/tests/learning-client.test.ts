import test from 'node:test';
import assert from 'node:assert/strict';
import { flushAnswerDraft, MAX_ANSWER_LENGTH, restoreAnswerDraft, extractExerciseOutline } from '../src/modules/learning/answer-draft';
import { learningHref, learningRoute, learningViews } from '../src/modules/learning/navigation';
import { parseExplanation, parseWorkedExample, parseExerciseScenario, parseReferenceSolution, parseLessonProseBlocks } from '../src/modules/learning/lesson-parser';
import { LESSON_DIAGRAM_SPECS, getLessonDiagramSpec } from '../src/modules/learning/diagram-specs';
import { createDraft, refreshDraft, restoreDraft } from '../src/lib/draft';
import { LESSON_VISUALS } from '../src/modules/learning/lesson-visuals';
import { lessonSources } from '../src/modules/learning/lesson-sources';
import { inferLessonLanguage } from '../src/modules/learning/lesson-parser';
import { highlightCodeLine } from '../src/modules/learning/structured-lesson';
import { readFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { readingContent, readingPublication, readingSequence, readerEdition } from '../src/modules/learning/reading';
import { initialLearning } from '../server/modules/learning';
import { courseProgress, courseShelf, designRoute } from '../src/modules/learning/course-progress';
import { emptyWorkspace, learningPaths, nextLesson } from '../shared/workspace';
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
  assert.equal(inferLessonLanguage('design', '-- PostgreSQL 16\nSELECT id\nFROM orders\nWHERE id = $1;'), 'SQL');
  assert.equal(inferLessonLanguage('design', '-- token bucket\nlocal tokens = redis.call(\'HGET\', KEYS[1], \'t\')'), 'Lua');
  assert.equal(inferLessonLanguage('design', '// Java 21. Snowflake-style ID\nfinal class Ids {}'), 'Java');
  assert.equal(inferLessonLanguage('design', '# postgresql.conf on the primary\nwal_level = replica'), 'PostgreSQL config');
  assert.equal(inferLessonLanguage('design', 'HTTP/1.1 429 Too Many Requests\nRetry-After: 3'), 'HTTP');
  assert.equal(inferLessonLanguage('go', 'go mod verify\ngo test -race ./...'), 'Shell');
  assert.equal(inferLessonLanguage('engineering', 'mean_inflight = 120 * 0.25'), 'Engineering model');
  assert.equal(inferLessonLanguage('cs', 'effective fanout = 200'), 'CS model / scheme');
  assert.equal(inferLessonLanguage('cs', '#include <stdint.h>\nuint64_t sum(const uint64_t *a, size_t n) { return 0; }'), 'C');
  assert.equal(inferLessonLanguage('java', 'SELECT id, balance_cents\nFROM accounts\nWHERE id = $1\nFOR UPDATE;'), 'SQL');
  assert.equal(inferLessonLanguage('architecture', '{\n  "event_id": "evt_01",\n  "schema_version": 2\n}'), 'JSON');
  assert.equal(inferLessonLanguage('devops', 'kubectl rollout status deploy/orders-api -n prod'), 'Shell');
});

test('lesson prose parser turns subheadings, callouts, lists, and code-safe Markdown tables into structured blocks', () => {
  const raw = [
    '### Lock Compatibility Matrix',
    '',
    'First paragraph introducing lock modes.',
    '',
    '> **Core invariant:** Writers block conflicting readers only under locking; MVCC snapshots read historical versions.',
    '>',
    '> Second callout paragraph with `x | y` inline code.',
    '',
    '| Mode | Expression | Latency (ms) |',
    '| :--- | :---: | ---: |',
    '| Shared | `flags | S_LOCK` | 0.4 |',
    '| Escaped \\| pipe | `a || b` | 12.0 |',
    '',
    '- First bullet',
    '- Second bullet',
    '',
    '1. Step one',
    '2. Step two',
  ].join('\n');

  const blocks = parseLessonProseBlocks(raw);
  assert.equal(blocks.length, 6);
  assert.deepEqual(blocks[0], [{ kind: 'h3', text: 'Lock Compatibility Matrix' }]);
  assert.deepEqual(blocks[1], [{ kind: 'p', text: 'First paragraph introducing lock modes.' }]);
  assert.deepEqual(blocks[2], [{
    kind: 'callout',
    paragraphs: [
      '**Core invariant:** Writers block conflicting readers only under locking; MVCC snapshots read historical versions.',
      'Second callout paragraph with `x | y` inline code.',
    ],
  }]);
  assert.deepEqual(blocks[3], [{
    kind: 'table',
    headers: ['Mode', 'Expression', 'Latency (ms)'],
    alignments: ['left', 'center', 'right'],
    rows: [
      ['Shared', '`flags | S_LOCK`', '0.4'],
      ['Escaped | pipe', '`a || b`', '12.0'],
    ],
  }]);
  assert.deepEqual(blocks[4], [{ kind: 'ul', items: ['First bullet', 'Second bullet'] }]);
  assert.deepEqual(blocks[5], [{ kind: 'ol', items: ['Step one', 'Step two'] }]);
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
    // No lesson carries prompts, model answers, self-checks, quizzes, or required projects.
    assert.doesNotMatch(JSON.stringify(article), /interview|what to write|your (?:answer|response)|self.check|quiz|capstone/i, lesson.id);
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

test('focused edition enforces In brief bullets, separated code/diagram sections, word bounds, non-colliding visuals, and accurate highlighting', () => {
  const state = initialLearning();
  const caseStudies = new Set([
    'arch.interview.tradeoff-defense',
    'design.cases.payment-ledger',
    'design.cases.news-feed',
    'design.cases.job-scheduler',
  ]);
  for (const lesson of state.definitions) {
    const reading = lesson.reading!;
    const last = reading.sections.at(-1)!;
    assert.equal(last.heading, 'In brief', lesson.objectiveKey);
    const lines = last.body.trim().split('\n').map(l => l.trim()).filter(Boolean);
    assert.ok(lines.length >= 4 && lines.length <= 6, `${lesson.objectiveKey}: expected 4-6 bullets, got ${lines.length}`);
    assert.ok(lines.every(l => /^[-•]\s+/.test(l)), `${lesson.objectiveKey}: non-bullet prose in In brief`);
    assert.ok(!last.code && !last.diagram, `${lesson.objectiveKey}: In brief must not contain figures`);

    for (const sec of reading.sections) {
      assert.ok(!(sec.code && sec.diagram), `${lesson.objectiveKey} :: ${sec.heading} stacks code and diagram`);
    }

    const prose = [reading.introduction, ...reading.sections.map(s => s.body)].join('\n\n');
    const words = prose.trim().split(/\s+/).filter(Boolean).length;
    if (!caseStudies.has(lesson.objectiveKey)) {
      assert.ok(words >= 1200 && words <= 1800, `${lesson.objectiveKey}: expected 1200-1800 words, got ${words}`);
    }
  }

  // Zero colliding edge-label midpoints (< 25 px) in LESSON_VISUALS
  const pos = (n: { column: number; row: number }) => ({ x: 30 + n.column * 300, y: 30 + n.row * 145 });
  const conn = (aNode: { column: number; row: number }, bNode: { column: number; row: number }) => {
    const a = pos(aNode), b = pos(bNode);
    const dx = b.x - a.x, dy = b.y - a.y;
    const scale = Math.min(dx ? 110 / Math.abs(dx) : Infinity, dy ? 43 / Math.abs(dy) : Infinity);
    return { x1: a.x + 110 + dx * scale, y1: a.y + 43 + dy * scale, x2: b.x + 110 - dx * scale, y2: b.y + 43 - dy * scale };
  };
  for (const [key, visual] of Object.entries(LESSON_VISUALS)) {
    const mids = visual.edges.map(e => {
      const p = conn(visual.nodes.find(n => n.id === e.from)!, visual.nodes.find(n => n.id === e.to)!);
      return { x: (p.x1 + p.x2) / 2, y: (p.y1 + p.y2) / 2 - 9 };
    });
    for (let i = 0; i < mids.length; i++) {
      for (let j = i + 1; j < mids.length; j++) {
        assert.ok(Math.hypot(mids[i].x - mids[j].x, mids[i].y - mids[j].y) >= 25, `${key}: overlapping edge labels`);
      }
    }
  }

  // Language detection for v13 headers and plain transcripts
  assert.equal(inferLessonLanguage('design', '# Python 3: capacity worksheet\nrps = 100'), 'Python');
  assert.equal(inferLessonLanguage('security', '-- PostgreSQL 16:\nALTER ROLE pay_app NOLOGIN;'), 'SQL');
  assert.equal(inferLessonLanguage('perf', '// k6 (JavaScript):\nexport const options = {};'), 'JavaScript');
  assert.equal(inferLessonLanguage('go', '# Go 1.24: the goroutine profile grouped by stack\ngoroutine profile: total 6'), 'Runtime output');
  assert.equal(inferLessonLanguage('java', '# OpenJDK 21.0.12: NMT summary\nheap used=914 MiB'), 'Runtime output');
  assert.equal(inferLessonLanguage('devops', '# PromQL, Prometheus 3.x.\nrate(http_requests_total[5m])'), 'PromQL');

  // Double-dash decrement in Go is never treated as a SQL comment
  const goLoop = JSON.stringify(highlightCodeLine('for i := n - 1; i >= 0; i-- {', 'Go'));
  assert.equal(goLoop.includes('code-comment'), false);
  const sqlInline = JSON.stringify(highlightCodeLine('SELECT id -- primary key', 'SQL'));
  assert.equal(sqlInline.includes('code-comment'), true);
});

test('the architecture course follows one theatre with twelve complete reading examples', () => {
  const state = initialLearning();
  const course = learningPaths.find(p => p.id === 'architecture-foundations')!;
  assert.deepEqual(course.phases.map(ch => ch.objectives.length), [3, 3, 3, 3]);
  for (const key of course.objectives) {
    const lesson = state.definitions.find(l => l.objectiveKey === key)!;
    assert.match(lesson.reading!.introduction, /theatre/i);
    assert.match(lesson.workedExample, /public static void main/);
    assert.match(lesson.workedExample, /\/\/ Output/);
    assert.equal(lesson.exercise + lesson.referenceAnswer, '');
    assert.equal(lesson.reading!.sections.filter(s => s.diagram).length, 1);
  }
});

test('a retry can recover a sold-out hold and a rollback marker survives the catch', () => {
  const lessons = initialLearning().definitions;
  const flash = lessons.find(d => d.objectiveKey === 'arch.interview.tradeoff-defense')!;
  assert.match(flash.workedExample, /SELECT hold_id, status, expires_at FROM hold/);
  assert.match(flash.workedExample, /sale_id = 42 AND buyer_id = 7001 AND qty = 2/);
  const tx = lessons.find(d => d.objectiveKey === 'java.spring.transaction-scope')!;
  assert.ok(tx.reading!.sections.some(s => s.body.includes('UnexpectedRollbackException')));
  const map = LESSON_VISUALS['cs.database.mvcc-isolation'];
  const order = map.nodes.map(n => n.id);
  for (const edge of map.edges) assert.ok(order.indexOf(edge.from) < order.indexOf(edge.to), edge.label);
});

test('course, Today and reading order agree about skips and in-course resume without false credit', () => {
  const state = initialLearning(), workspace = emptyWorkspace(randomUUID());
  const path = learningPaths.find(p => p.id === 'system-design')!;
  workspace.profile.pathID = path.id;
  const sequence = courseProgress(state, path).lessons;
  const at = '2026-12-18T00:00:00.000Z';
  function record(lessonID: string, status: 'started' | 'dismissed', time = at) {
    state.progress.push({ lessonID, status, startedAt: time, firstShownAt: time, completedAt: null,
      dismissedAt: status === 'dismissed' ? time : null, lastOpenedAt: time });
  }
  record(sequence[1].id, 'dismissed');
  record(sequence[3].id, 'started');
  record(sequence[2].id, 'started', '2026-12-18T01:00:00.000Z');
  record(state.definitions.find(d => d.title === 'Virtual threads')!.id, 'started', '2026-12-18T02:00:00.000Z');
  assert.equal(nextLesson(state, workspace)?.id, sequence[2].id);
  assert.equal(courseProgress(state, path).next?.id, sequence[2].id);
  assert.equal(readingSequence(state, workspace, sequence[0].id).next?.id, sequence[2].id);
  assert.equal(readingSequence(state, workspace, sequence[2].id).previous?.id, sequence[0].id);
  state.progress = [];
  for (const lesson of sequence) record(lesson.id, 'dismissed');
  const result = courseProgress(state, path);
  assert.equal(nextLesson(state, workspace), undefined);
  assert.equal(result.next, undefined);
  assert.equal(result.skipped, sequence.length);
  assert.equal(result.read, 0);
  assert.equal(result.remainingMinutes, 0);
});

test('a chapter subtitle follows the selected course and leaves topic-only reading unnumbered', () => {
  const state = initialLearning();
  const lesson = state.definitions.find(d => d.objectiveKey === 'arch.foundations.ports')!;
  const route = readingSequence(state, undefined, lesson.id, 'architecture-foundations');
  assert.equal(route.chapter, 'Chapter 3 · Application architecture');
  assert.equal(route.previous?.title, 'Layered architecture');
  assert.equal(route.next?.title, 'Clean architecture');
  assert.equal(readingSequence(state, undefined, lesson.id).chapter, undefined);
  assert.deepEqual(state.progress, []);
});

test('one recorded reading counts in both design sequences', () => {
  const state = initialLearning();
  const shared = state.definitions.find(l => l.objectiveKey === 'design.foundations.requirements-capacity')!;
  const at = '2026-12-18T00:00:00.000Z';
  state.progress.push({ lessonID: shared.id, status: 'completed', firstShownAt: at, startedAt: at,
    completedAt: at, dismissedAt: null, lastOpenedAt: at });
  for (const id of ['system-design', 'design-mastery', 'cloud-cost']) {
    const progress = courseProgress(state, learningPaths.find(p => p.id === id)!);
    assert.equal(progress.read, 1);
    assert.notEqual(progress.next?.id, shared.id);
  }
  assert.equal(state.progress.length, 1);
});

test('the design shelf respects saved links, followed introductions and the foundations filter', () => {
  assert.equal(designRoute().id, 'design-mastery');
  assert.equal(designRoute(null, null, true).id, 'system-design');
  assert.equal(designRoute(null, 'system-design').id, 'system-design');
  assert.equal(designRoute('design-mastery', 'system-design').id, 'design-mastery');
  assert.equal(designRoute('system-design', 'design-mastery').id, 'system-design');
});

test('a whole course prints in chapter order with code, figures and sources and leaves progress alone', () => {
  const state = initialLearning();
  const path = learningPaths.find(path => path.id === 'architecture-foundations')!;
  const { lessons } = courseProgress(state, path);
  const at = '2026-12-18T00:00:00.000Z';
  state.progress.push({ lessonID: lessons[0].id, status: 'dismissed', firstShownAt: at, dismissedAt: at,
    startedAt: null, completedAt: null, lastOpenedAt: at });
  const before = JSON.stringify(state);
  const book = readingPublication(courseProgress(state, path).lessons, path);
  assert.equal(book.title, path.title);
  assert.equal(book.introduction, path.introduction);
  assert.deepEqual(book.articles.map(a => a.objectiveKey), path.objectives);
  assert.deepEqual(book.articles.map(a => a.chapter), path.phases.flatMap(p => p.objectives.map(() => p.title)));
  for (const article of book.articles) {
    assert.ok(article.sources.length > 0);
    assert.ok(article.sections.some(section => section.diagram));
    assert.ok(article.sections.some(section => section.code?.includes('public static void main')));
  }
  assert.equal(JSON.stringify(state), before);
});

test('print preserves plan order and saved editions while excluding private and assessment fields', () => {
  const [first, second] = initialLearning().definitions;
  const plan = { title: 'My reading order', notes: 'private plan notes' };
  const book = readingPublication([second, first], plan);
  assert.deepEqual(book.articles.map(a => a.title), [second.title, first.title]);
  assert.doesNotMatch(JSON.stringify(book), /private plan notes/);
  const snapshot = { ...completedContentSchema.parse(first), title: 'Earlier edition',
    exercise: 'hidden prompt', referenceAnswer: 'hidden solution', selfCheckCriteria: ['hidden criteria'],
    answerDraft: 'private response' };
  const single = readingPublication([snapshot]);
  assert.equal(single.title, undefined);
  assert.equal(single.articles[0].title, 'Earlier edition');
  assert.deepEqual(single.articles[0].sources, []);
  assert.doesNotMatch(JSON.stringify(single), /hidden (prompt|solution|criteria)|private response/);
});

test('the Courses tab counts one design card and both subject filters surface architecture', () => {
  const { paths } = courseShelf();
  assert.equal(paths.length, 20);
  assert.equal(paths.length, learningPaths.length - 1);
  for (const filter of ['all', 'japan-career', 'topic-mastery'] as const) {
    const shelf = courseShelf(filter);
    assert.equal(shelf.paths.filter(p => p.id === 'architecture-foundations').length, 1);
    const designs = shelf.paths.filter(p => p.id === 'system-design' || p.id === 'design-mastery');
    assert.deepEqual(designs.map(p => p.id), [filter === 'japan-career' ? 'system-design' : 'design-mastery']);
  }
  assert.equal(courseShelf('all', null, 'system-design').paths[0].id, 'system-design');
  assert.equal(courseShelf('all', 'system-design', 'design-mastery').paths.length, paths.length);
  assert.deepEqual(courseShelf('custom').paths, []);
});
