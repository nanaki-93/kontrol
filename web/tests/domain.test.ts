import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { sessionSchema, nativeExportSchema, defaultLayout, layoutSchema, compatibleLayoutSchema, learningSchema, type Session, type Feed } from '../shared/schema';
import { activeSeconds, transition } from '../server/modules/focus';
import { initialLearning, fillSlots, practicedConcepts, syncCatalog } from '../server/modules/learning';
import { learningPaths } from '../shared/workspace';
import { canonicalURL, isPublicIP, parseFeed, mergeArticles } from '../server/modules/news';

const start = Date.parse('2026-10-02T01:00:00.000Z');
function session(): Session {
  return { id: randomUUID(), state: 'running', plannedSeconds: 1500, accumulatedActiveSeconds: 0,
    activeSegmentStartedAt: new Date(start).toISOString(), deadline: new Date(start + 1500_000).toISOString(),
    pausedAt: null, startedAt: new Date(start).toISOString(), endedAt: null, checkpointAt: new Date(start).toISOString(),
    recoveryRequired: false, linkedTaskID: null, linkedLessonID: null, linkedTitleSnapshot: null };
}
test('Focus excludes paused time and completes exactly once after resume', () => {
  const paused = sessionSchema.parse(transition(session(), 'pause', start + 300_000));
  assert.equal(activeSeconds(paused, start + 900_000), 300);
  const resumed = sessionSchema.parse(transition(paused, 'resume', start + 900_000));
  assert.equal(activeSeconds(resumed, start + 1000_000), 400);
  const completed = sessionSchema.parse(transition(resumed, 'reconcile', start + 3000_000));
  assert.equal(completed.accumulatedActiveSeconds, 1500);
  assert.equal(completed.state, 'completed');
  assert.deepEqual(transition(completed, 'end', start + 4000_000), completed);
});
test('Focus recovers a backward clock and caps time after process downtime', () => {
  const recovered = sessionSchema.parse(transition(session(), 'reconcile', start - 5000));
  assert.equal(recovered.state, 'paused');
  assert.equal(recovered.recoveryRequired, true);
  assert.equal(activeSeconds(recovered, start + 86_400_000), 0);
  const complete = transition(session(), 'reconcile', start + 86_400_000);
  assert.equal(complete.accumulatedActiveSeconds, 1500);
  assert.equal(complete.endedAt, session().deadline);
});
// Catalog v9 additions that remain: deep dives across runtimes, data, and Kubernetes.
// (v9 also added the Japan career course, which catalog v12 removed.)
const CATALOG_V9_OBJECTIVES = [
  'design.messaging.kafka-consumer-groups', 'design.transactions.sagas', 'design.data.cdc-read-models', 'cs.database.isolation-levels',
  'devops.kubernetes.graceful-rollouts', 'devops.kubernetes.autoscaling', 'devops.kubernetes.networking', 'devops.observability.prometheus-metrics',
  'go.runtime.scheduler', 'go.generics.type-constraints', 'cs.runtime.garbage-collection', 'cs.os.io-multiplexing',
  'java.concurrency.memory-model', 'java.jvm.container-memory', 'java.spring.proxies-bean-lifecycle', 'kotlin.coroutines.suspend-internals',
];
// Catalog v10 additions: the System Design course rebuilt as a deep reading course with nine new lessons.
const CATALOG_V10_OBJECTIVES = [
  'design.traffic.load-balancing', 'design.consistency.models-tradeoffs', 'design.storage.consistent-hashing', 'design.storage.unique-ids',
  'design.content.object-storage-cdn', 'design.realtime.push-delivery', 'design.cases.payment-ledger', 'design.cases.news-feed',
  'design.cases.job-scheduler',
];
const FOUNDATIONS: readonly string[] = learningPaths.find(path => path.id === 'architecture-foundations')!.objectives;

const SPECIALIST = initialLearning().definitions.filter(d => d.subtopicID.includes('.practice.')).map(d => d.objectiveKey);
const ADDED_SINCE_V13 = [...FOUNDATIONS, ...SPECIALIST];

/** Rebuild the version-nine bundled catalog by removing everything v10 added. */
function versionNineCatalog() {
  const state = initialLearning(), added = new Set([...CATALOG_V10_OBJECTIVES, ...ADDED_SINCE_V13]);
  state.definitions = state.definitions.filter(d => !added.has(d.objectiveKey));
  state.concepts = state.concepts.filter(c => !added.has(c.id));
  const subtopicIDs = new Set([...state.definitions.map(d => d.subtopicID), ...state.concepts.map(c => c.subtopicID)]);
  state.subtopics = state.subtopics.filter(s => subtopicIDs.has(s.id));
  state.slots = state.slots.filter(slot => state.definitions.some(d => d.id === slot.lessonID));
  state.catalogMembership[0] = { ...state.catalogMembership[0], catalogVersion: 9,
    topicIDs: state.topics.map(t => t.id), subtopicIDs: state.subtopics.map(s => s.id),
    conceptIDs: state.concepts.map(c => c.id), seededLessonIDs: state.definitions.map(d => d.id) };
  return state;
}
/** Rebuild the version-eight bundled catalog by removing everything v9 and v10 added. */
function versionEightCatalog() {
  const state = initialLearning(), added = new Set([...CATALOG_V9_OBJECTIVES, ...CATALOG_V10_OBJECTIVES, ...ADDED_SINCE_V13]);
  state.definitions = state.definitions.filter(d => !added.has(d.objectiveKey));
  state.concepts = state.concepts.filter(c => !added.has(c.id));
  const subtopicIDs = new Set([...state.definitions.map(d => d.subtopicID), ...state.concepts.map(c => c.subtopicID)]);
  state.subtopics = state.subtopics.filter(s => subtopicIDs.has(s.id));
  state.slots = state.slots.filter(slot => state.definitions.some(d => d.id === slot.lessonID));
  state.catalogMembership[0] = { ...state.catalogMembership[0], catalogVersion: 8,
    topicIDs: state.topics.map(t => t.id), subtopicIDs: state.subtopics.map(s => s.id),
    conceptIDs: state.concepts.map(c => c.id), seededLessonIDs: state.definitions.map(d => d.id) };
  return state;
}
test('catalog loads 143 authored lessons across ten topics with four stable choices per topic and syncs older stores', () => {
  const state = initialLearning();
  assert.equal(state.definitions.length, 143);
  assert.equal(state.topics.length, 10);
  assert.equal(state.catalogMembership[0].catalogVersion, 16);
  assert.equal(state.definitions.filter(d => CATALOG_V9_OBJECTIVES.includes(d.objectiveKey)).length, CATALOG_V9_OBJECTIVES.length);
  assert.equal(state.definitions.filter(d => CATALOG_V10_OBJECTIVES.includes(d.objectiveKey)).length, CATALOG_V10_OBJECTIVES.length);
  for (const topic of state.topics) assert.equal(state.slots.filter(s => s.topicID === topic.id).length, 4);
  const before = structuredClone(state.slots);
  fillSlots(state, new Date().toISOString());
  assert.deepEqual(state.slots, before);
  assert.equal(syncCatalog(state), false);
  const older = structuredClone(state);
  older.topics = older.topics.filter(t => !['kotlin', 'architecture', 'devops'].includes(t.id));
  older.definitions = older.definitions.filter(d => !['kotlin', 'architecture', 'devops'].includes(d.topicID) && !d.objectiveKey.startsWith('design.foundations.'));
  older.slots = older.slots.filter(s => older.definitions.some(d => d.id === s.lessonID));
  older.catalogMembership[0].catalogVersion = 2;
  const staleDef = { ...older.definitions[0], explanation: 'Old unclear text', contentVersion: 1, normalizedContentHash: 'sha256:' + '0'.repeat(64) };
  older.definitions[0] = staleDef;
  const openLesson = older.definitions[1];
  const staleOpenDef = { ...openLesson, explanation: 'Old open text', contentVersion: 1, normalizedContentHash: 'sha256:' + '1'.repeat(64) };
  older.definitions[1] = staleOpenDef;
  const at = new Date(start).toISOString();
  older.attempts.push(
    { id: randomUUID(), lessonID: staleDef.id, contentVersion: 1, answerDraft: 'Completed answer', revision: 1,
      solutionRevealedAt: at, selfCheckAcknowledgedAt: at, completedAt: at,
      pinnedContent: { envelopeVersion: 1, definition: structuredClone(staleDef) }, completedContentSnapshot: null },
    { id: randomUUID(), lessonID: staleOpenDef.id, contentVersion: 1, answerDraft: 'In-progress draft', revision: 2,
      solutionRevealedAt: null, selfCheckAcknowledgedAt: null, completedAt: null,
      pinnedContent: { envelopeVersion: 1, definition: structuredClone(staleOpenDef) }, completedContentSnapshot: null },
  );
  assert.equal(syncCatalog(older, at), true);
  assert.equal(older.topics.length, 10);
  assert.equal(older.definitions.length, 143);
  assert.equal(older.slots.filter(s => s.topicID === 'kotlin').length, 4);
  assert.equal(older.slots.filter(s => s.topicID === 'architecture').length, 4);
  assert.equal(older.slots.filter(s => s.topicID === 'devops').length, 4);
  assert.equal(older.definitions[0].explanation, state.definitions[0].explanation);
  assert.equal(older.attempts[0].pinnedContent?.definition.explanation, 'Old unclear text');
  assert.equal(older.attempts[1].pinnedContent?.definition.explanation, state.definitions[1].explanation);
  assert.equal(older.attempts[1].answerDraft, 'In-progress draft');
});
test('version-five catalog upgrades add Go and engineering content without changing existing choices or saved evidence', () => {
  const current = initialLearning();
  const additions = new Set(current.definitions.filter(d => ADDED_SINCE_V13.includes(d.objectiveKey) || ['engineering', 'cs'].includes(d.topicID) ||
    CATALOG_V9_OBJECTIVES.includes(d.objectiveKey) || CATALOG_V10_OBJECTIVES.includes(d.objectiveKey) ||
    (d.topicID === 'go' && !['go.concurrency.cancel-work', 'go.testing.case-design', 'go.interfaces.consumer-contract',
      'go.performance.comparable-benchmarks', 'go.concurrency.leak-diagnosis', 'go.concurrency.channel-close-owner',
      'go.errors.preserve-context', 'go.network.deadline-boundaries'].includes(d.objectiveKey))).map(d => d.id));
  const old = structuredClone(current);
  old.definitions = old.definitions.filter(d => !additions.has(d.id));
  const conceptIDs = new Set(old.definitions.flatMap(d => d.conceptIDs));
  old.concepts = old.concepts.filter(concept => conceptIDs.has(concept.id));
  const subtopicIDs = new Set(old.definitions.map(d => d.subtopicID));
  old.subtopics = old.subtopics.filter(subtopic => subtopicIDs.has(subtopic.id));
  old.topics = old.topics.filter(topic => !['engineering', 'cs'].includes(topic.id));
  old.slots = old.slots.filter(slot => !additions.has(slot.lessonID));
  old.catalogMembership[0] = { ...old.catalogMembership[0], catalogVersion: 5,
    topicIDs: old.topics.map(t => t.id), subtopicIDs: old.subtopics.map(s => s.id), conceptIDs: [...conceptIDs], seededLessonIDs: old.definitions.map(d => d.id) };
  assert.equal(old.definitions.length, 70);
  const choices = structuredClone(old.slots);
  const lesson = old.definitions.find(d => !choices.some(choice => choice.lessonID === d.id))!, at = '2026-10-27T00:00:00.000Z';
  old.progress.push({ lessonID: lesson.id, status: 'completed', firstShownAt: at, startedAt: at, completedAt: at, dismissedAt: null, lastOpenedAt: at });
  old.attempts.push({ id: randomUUID(), lessonID: lesson.id, contentVersion: lesson.contentVersion, answerDraft: 'My retained answer', revision: 2,
    solutionRevealedAt: at, selfCheckAcknowledgedAt: at, completedAt: at,
    pinnedContent: { envelopeVersion: 1, definition: structuredClone(lesson) }, completedContentSnapshot: null });
  const saved = structuredClone(old.attempts[0]);
  assert.equal(syncCatalog(old), true);
  assert.equal(old.definitions.length, current.definitions.length);
  assert.deepEqual(old.attempts[0], saved);
  for (const choice of choices) assert.deepEqual(old.slots.find(s => s.key === choice.key), choice);
  assert.equal(old.slots.filter(s => s.topicID === 'engineering').length, 4);
  assert.equal(syncCatalog(old), false);
});

test('version-six upgrades add CS reading content and preserve completed snapshots and existing choices', () => {
  const old = versionEightCatalog(), at = '2026-10-28T00:00:00.000Z';
  old.definitions = old.definitions.filter(d => d.topicID !== 'cs');
  old.topics = old.topics.filter(t => t.id !== 'cs');
  old.subtopics = old.subtopics.filter(s => s.topicID !== 'cs');
  old.concepts = old.concepts.filter(c => !c.id.startsWith('cs.'));
  old.slots = old.slots.filter(s => s.topicID !== 'cs');
  old.catalogMembership[0] = { ...old.catalogMembership[0], catalogVersion: 6,
    topicIDs: old.topics.map(t => t.id), subtopicIDs: old.subtopics.map(s => s.id),
    conceptIDs: old.concepts.map(c => c.id), seededLessonIDs: old.definitions.map(d => d.id) };
  const lesson = old.definitions.find(d => d.objectiveKey === 'design.cache.freshness')!;
  const original = { ...lesson, contentVersion: lesson.contentVersion - 1, explanation: 'Historical cache explanation' };
  old.attempts.push({ id: randomUUID(), lessonID: lesson.id, contentVersion: original.contentVersion,
    answerDraft: 'Retained historical notes', revision: 3, solutionRevealedAt: at, selfCheckAcknowledgedAt: at,
    completedAt: at, pinnedContent: { envelopeVersion: 1, definition: original }, completedContentSnapshot: null });
  const attempt = structuredClone(old.attempts[0]), choices = structuredClone(old.slots);
  assert.equal(old.definitions.length, 88);
  assert.equal(syncCatalog(old, at), true);
  assert.equal(old.catalogMembership[0].catalogVersion, 16);
  assert.equal(old.definitions.filter(d => d.topicID === 'cs').length, 15);
  assert.equal(old.slots.filter(s => s.topicID === 'cs').length, 4);
  assert.deepEqual(old.attempts[0], attempt);
  for (const choice of choices) assert.deepEqual(old.slots.find(s => s.key === choice.key), choice);
  assert.equal(syncCatalog(old, at), false);
});

test('lesson replacement preserves other slots, suppresses terminal content and derives coverage from saved evidence', () => {
  const state = initialLearning(), first = state.slots[0];
  const definition = state.definitions.find(d => d.id === first.lessonID)!;
  const other = state.slots.filter(s => s.key !== first.key);
  const at = new Date(start).toISOString();
  state.progress.push({ lessonID: definition.id, status: 'completed', firstShownAt: at, startedAt: at, completedAt: at, dismissedAt: null, lastOpenedAt: at });
  state.attempts.push({ id: randomUUID(), lessonID: definition.id, contentVersion: definition.contentVersion,
    answerDraft: 'My answer', revision: 1, completedAt: at, solutionRevealedAt: at, selfCheckAcknowledgedAt: at,
    pinnedContent: { envelopeVersion: 1, definition: structuredClone(definition) }, completedContentSnapshot: null });
  state.definitions.push({ ...definition, id: 'renamed-clone', title: 'Different title' });
  fillSlots(state, at);
  assert.deepEqual(state.slots.filter(s => s.key !== first.key), other);
  assert.equal(state.slots.some(s => [definition.id, 'renamed-clone'].includes(s.lessonID)), false);
  definition.conceptIDs = ['changed-catalog-concept'];
  assert.equal(practicedConcepts(state).has('changed-catalog-concept'), false);
  assert.ok(practicedConcepts(state).size > 0);
});
test('layout rejects duplicate or missing widgets and retains ordered sizes', () => {
  assert.deepEqual(layoutSchema.parse(defaultLayout), defaultLayout);
  assert.equal(layoutSchema.safeParse([...defaultLayout.slice(0, -1), defaultLayout[0]]).success, false);
  assert.equal(layoutSchema.safeParse(defaultLayout.slice(1)).success, false);
});
test('layout migration removes retired widgets while preserving customization and rejects corrupt layouts', () => {
  const legacy = ['news', 'tasks', 'learning', 'schedule', 'focus', 'projects'].map((id, index) => ({
    id, visible: index % 2 === 0, width: index % 2 === 0 ? 'normal' : 'wide',
  }));
  const remaining = [legacy[0], legacy[2], legacy[4], legacy[5]];
  assert.deepEqual(compatibleLayoutSchema.parse(legacy), [...remaining, { id: 'jobs', visible: true, width: 'wide' }]);
  const jobs = { id: 'jobs', visible: false, width: 'normal' };
  const migrated = compatibleLayoutSchema.parse([jobs, ...legacy]);
  assert.deepEqual(migrated, [jobs, ...remaining]);
  assert.deepEqual(compatibleLayoutSchema.parse(migrated), migrated);
  assert.equal(layoutSchema.safeParse(legacy).success, false);
  for (const invalid of [legacy.slice(1), [...legacy, legacy[0]], [...legacy, { ...jobs, id: 'unknown' }],
    legacy.map(item => item.id === 'projects' ? { ...item, id: 'jobs' } : item)]) {
    assert.equal(compatibleLayoutSchema.safeParse(invalid).success, false);
  }
});
const feed: Feed = { id: randomUUID(), name: 'Fixture', endpoint: 'https://example.com/feed', topicIDs: ['go'], isEnabled: true };
test('RSS and Atom are parsed as plain text with safe links and unknown dates', () => {
  const at = '2026-10-02T02:00:00.000Z';
  const rss = '<rss><channel><item><title>A &amp; B</title><link>https://example.com/a?part=1&amp;utm_source=x</link><description><![CDATA[<b>Hello</b>]]></description></item><item><title>Bad</title><link>javascript:alert(1)</link></item></channel></rss>';
  const articles = parseFeed(rss, feed, at);
  assert.equal(articles.length, 1);
  assert.equal(articles[0].title, 'A & B');
  assert.equal(articles[0].summary, 'Hello');
  assert.equal(articles[0].publishedAt, null);
  const atom = '<feed><entry><title>Atom</title><link href="https://example.com/b" rel="alternate"/><updated>2026-10-01T00:00:00Z</updated></entry></feed>';
  assert.equal(parseFeed(atom, feed, at)[0].url, 'https://example.com/b');
  assert.throws(() => parseFeed('<!DOCTYPE foo [<!ENTITY x SYSTEM "file:///etc/passwd">]><rss/>', feed, at));
});
test('news deduplicates source contributions and bounds its cache without stripping meaningful query parameters', () => {
  assert.equal(canonicalURL('https://example.com/a?part=2&utm_campaign=x#foo'), 'https://example.com/a?part=2');
  const article = parseFeed('<rss><channel><item><title>One</title><link>https://example.com/one</link></item></channel></rss>', feed, '2026-10-02T00:00:00.000Z')[0];
  const newer = { ...article, feedIDs: ['second'], topicIDs: ['java'] };
  const merged = mergeArticles([article], [newer], start);
  assert.equal(merged.length, 1);
  assert.deepEqual(merged[0].feedIDs, [feed.id, 'second']);
  assert.deepEqual(merged[0].topicIDs, ['go', 'java']);
  assert.equal(mergeArticles([article], [], start + 31 * 86_400_000).length, 0);
});
test('feed access rejects loopback, private, metadata and mapped IPv6 addresses', () => {
  for (const address of ['127.0.0.1', '10.0.0.1', '172.16.0.1', '192.168.0.1', '169.254.169.254', '100.64.0.1', '::1', '::ffff:127.0.0.1', 'fe80::1', 'fd00::1', '2001:db8::1']) assert.equal(isPublicIP(address), false, address);
  for (const address of ['8.8.8.8', '1.1.1.1', '2606:4700:4700::1111']) assert.equal(isPublicIP(address), true);
});
test('an incomplete native export is rejected rather than silently defaulted', () => {
  assert.equal(nativeExportSchema.safeParse({ schemaVersion: 1, tasks: [] }).success, false);
});

test('course-edition upgrades retain dismissed pins, legacy answers, and completed snapshots', () => {
  const state = initialLearning(), at = '2026-10-28T00:00:00.000Z';
  state.catalogMembership[0].catalogVersion = 7;
  const current = state.definitions[0];
  const { reading: _article, ...fields } = structuredClone(current);
  const older = { ...fields, contentVersion: current.contentVersion - 1, title: 'Saved pre-course edition' };
  state.definitions[0] = older;
  state.progress.push({ lessonID: older.id, status: 'dismissed', firstShownAt: at, startedAt: at, completedAt: null, dismissedAt: at, lastOpenedAt: at });
  state.attempts.push({ id: randomUUID(), lessonID: older.id, contentVersion: older.contentVersion, answerDraft: 'Historical draft', revision: 4,
    solutionRevealedAt: at, selfCheckAcknowledgedAt: null, completedAt: null,
    pinnedContent: { envelopeVersion: 1, definition: older }, completedContentSnapshot: null });
  const evidence = structuredClone({ progress: state.progress, attempts: state.attempts });
  assert.equal(syncCatalog(state, at), true);
  assert.ok(state.definitions[0].reading);
  assert.deepEqual({ progress: state.progress, attempts: state.attempts }, evidence);
  assert.equal(syncCatalog(state, at), false);
});

test('version-eight upgrades add the deep dives without changing saved reading or choices', () => {
  const old = versionEightCatalog(), at = '2026-10-31T00:00:00.000Z';
  assert.equal(old.definitions.length, 100);
  const lesson = old.definitions.find(d => !old.slots.some(slot => slot.lessonID === d.id))!;
  old.progress.push({ lessonID: lesson.id, status: 'completed', firstShownAt: at, startedAt: at, completedAt: at, dismissedAt: null, lastOpenedAt: at });
  old.attempts.push({ id: randomUUID(), lessonID: lesson.id, contentVersion: lesson.contentVersion, answerDraft: 'Kept notes', revision: 1,
    solutionRevealedAt: null, selfCheckAcknowledgedAt: null, completedAt: at,
    pinnedContent: { envelopeVersion: 1, definition: structuredClone(lesson) }, completedContentSnapshot: null });
  old.subtopics.find(s => s.id === 'arch.interview')!.name = 'Architecture defense';
  const attempt = structuredClone(old.attempts[0]), choices = structuredClone(old.slots), progress = structuredClone(old.progress);
  assert.equal(syncCatalog(old, at), true);
  assert.equal(old.catalogMembership[0].catalogVersion, 16);
  assert.equal(old.definitions.length, 143);
  assert.equal(old.subtopics.find(s => s.id === 'arch.interview')!.name, 'Architecture case studies');
  assert.equal(old.topics.some(t => t.id === 'career'), false);
  for (const key of CATALOG_V9_OBJECTIVES) {
    const def = old.definitions.find(d => d.objectiveKey === key)!;
    assert.ok(def.reading, key);
    for (const concept of def.conceptIDs) assert.ok(old.concepts.some(c => c.id === concept), concept);
    assert.ok(old.subtopics.some(s => s.id === def.subtopicID), def.subtopicID);
  }
  assert.deepEqual(old.attempts[0], attempt);
  assert.deepEqual(old.progress, progress);
  for (const choice of choices) assert.deepEqual(old.slots.find(s => s.key === choice.key), choice);
  assert.equal(syncCatalog(old, at), false);
});

test('version-nine upgrades rebuild the System Design course without changing saved reading, notes, or choices', () => {
  const old = versionNineCatalog(), at = '2026-11-08T00:00:00.000Z';
  assert.equal(old.definitions.length, 116);
  const current = initialLearning();
  // A rewritten lesson the reader already finished keeps the edition captured when it was read.
  const rewritten = ['design.foundations.request-flow', 'design.cache.freshness', 'design.api.deduplicate-writes', 'design.storage.partition-key'];
  const lesson = old.definitions.find(d => rewritten.includes(d.objectiveKey) && !old.slots.some(slot => slot.lessonID === d.id))!;
  const historical = { ...structuredClone(lesson), contentVersion: lesson.contentVersion - 1, title: 'Saved v9 edition' };
  const index = old.definitions.findIndex(d => d.id === lesson.id);
  old.definitions[index] = historical;
  old.progress.push({ lessonID: lesson.id, status: 'completed', firstShownAt: at, startedAt: at, completedAt: at, dismissedAt: null, lastOpenedAt: at });
  old.attempts.push({ id: randomUUID(), lessonID: lesson.id, contentVersion: historical.contentVersion, answerDraft: 'Kept notes', revision: 1,
    solutionRevealedAt: null, selfCheckAcknowledgedAt: null, completedAt: at,
    pinnedContent: { envelopeVersion: 1, definition: structuredClone(historical) }, completedContentSnapshot: null });
  old.subtopics.find(s => s.id === 'arch.interview')!.name = 'Architecture defense';
  const attempt = structuredClone(old.attempts[0]), choices = structuredClone(old.slots), progress = structuredClone(old.progress);
  assert.equal(syncCatalog(old, at), true);
  assert.equal(old.catalogMembership[0].catalogVersion, 16);
  assert.equal(old.definitions.length, 143);
  assert.equal(old.subtopics.find(s => s.id === 'arch.interview')!.name, 'Architecture case studies');
  const upgraded = old.definitions.find(d => d.id === lesson.id)!;
  assert.equal(upgraded.contentVersion, current.definitions.find(d => d.id === lesson.id)!.contentVersion);
  assert.ok(upgraded.reading!.sections.length >= 6);
  for (const key of CATALOG_V10_OBJECTIVES) {
    const def = old.definitions.find(d => d.objectiveKey === key)!;
    assert.equal(def.topicID, 'design', key);
    assert.ok(def.reading, key);
    for (const concept of def.conceptIDs) assert.ok(old.concepts.some(c => c.id === concept), concept);
    assert.ok(old.subtopics.some(s => s.id === def.subtopicID), def.subtopicID);
  }
  assert.deepEqual(old.attempts[0], attempt);
  assert.deepEqual(old.progress, progress);
  for (const choice of choices) assert.deepEqual(old.slots.find(s => s.key === choice.key), choice);
  assert.equal(syncCatalog(old, at), false);
});

test('version-ten upgrades deliver textbook-depth chapters across all topics without changing saved reading, notes, or choices', () => {
  const old = initialLearning(), at = '2026-11-11T00:00:00.000Z';
  old.catalogMembership[0].catalogVersion = 10;
  const lesson = old.definitions.find(d => d.objectiveKey === 'cs.hardware.cache-locality' && !old.slots.some(slot => slot.lessonID === d.id))
    ?? old.definitions.find(d => !old.slots.some(slot => slot.lessonID === d.id))!;
  const historical = { ...structuredClone(lesson), contentVersion: lesson.contentVersion - 1, title: 'Saved v10 edition' };
  const idx = old.definitions.findIndex(d => d.id === lesson.id);
  old.definitions[idx] = historical;
  old.progress.push({ lessonID: lesson.id, status: 'completed', firstShownAt: at, startedAt: at, completedAt: at, dismissedAt: null, lastOpenedAt: at });
  old.attempts.push({ id: randomUUID(), lessonID: lesson.id, contentVersion: historical.contentVersion, answerDraft: 'Saved personal reading note', revision: 1,
    solutionRevealedAt: null, selfCheckAcknowledgedAt: null, completedAt: at,
    pinnedContent: { envelopeVersion: 1, definition: structuredClone(historical) }, completedContentSnapshot: null });
  const attempt = structuredClone(old.attempts[0]), choices = structuredClone(old.slots), progress = structuredClone(old.progress);
  assert.equal(syncCatalog(old, at), true);
  assert.equal(old.catalogMembership[0].catalogVersion, 16);
  assert.equal(old.definitions.length, 143);
  for (const def of old.definitions) {
    assert.ok(def.reading && def.reading.sections.length >= 6, def.objectiveKey);
    const words = [def.reading.introduction, ...def.reading.sections.map(s => s.body)].join(' ').trim().split(/\s+/u).length;
    // Focused editions (catalog v12 onward) are shorter than the v11 chapters; they still explain the topic in full.
    assert.ok(words >= 1000, `${def.objectiveKey}: expected >= 1000 words, got ${words}`);
  }
  assert.deepEqual(old.attempts[0], attempt);
  assert.deepEqual(old.progress, progress);
  for (const choice of choices) assert.deepEqual(old.slots.find(s => s.key === choice.key), choice);
  assert.equal(syncCatalog(old, at), false);
});

test('version-eleven upgrades retire the Japan career course while keeping history, notes, and other content', () => {
  const old = initialLearning(), at = '2026-11-18T00:00:00.000Z';
  const template = old.definitions.find(d => d.objectiveKey === 'go.concurrency.cancel-work')!;
  const career = ['visa', 'market', 'offer', 'arrival'].map((name, index) => ({ ...structuredClone(template), id: `career.${name}.v1`,
    objectiveKey: `career.${name}`, title: `Career ${name}`, topicID: 'career', subtopicID: 'career.all', conceptIDs: [`career.${name}`],
    prerequisiteConceptIDs: [], normalizedContentHash: 'sha256:' + String(index + 1).repeat(64) }));
  old.topics.push({ id: 'career', name: 'Japan Career' });
  old.subtopics.push({ id: 'career.all', topicID: 'career', name: 'Career' });
  old.concepts.push(...career.map(d => ({ id: d.conceptIDs[0], subtopicID: 'career.all', name: d.title, prerequisiteConceptIDs: [] })));
  old.definitions.push(...career);
  // A lesson the bundled catalog never seeded is not bundled content and must survive.
  const imported = { ...structuredClone(template), id: 'imported.lesson', objectiveKey: 'imported.lesson', title: 'Imported', source: 'generated' as const,
    normalizedContentHash: 'sha256:' + 'f'.repeat(64) };
  old.definitions.push(imported);
  old.slots.push({ key: '6:career:0', topicID: 'career', slotIndex: 0, lessonID: career[3].id, assignedAt: at });
  old.catalogMembership[0] = { ...old.catalogMembership[0], catalogVersion: 11,
    topicIDs: old.topics.map(t => t.id), subtopicIDs: old.subtopics.map(s => s.id), conceptIDs: old.concepts.map(c => c.id),
    seededLessonIDs: old.definitions.filter(d => d.id !== imported.id).map(d => d.id) };
  const attempt = (lesson: typeof template, answerDraft: string, completedAt: string | null) => ({ id: randomUUID(), lessonID: lesson.id,
    contentVersion: lesson.contentVersion, answerDraft, revision: 1, solutionRevealedAt: null, selfCheckAcknowledgedAt: null, completedAt,
    pinnedContent: { envelopeVersion: 1 as const, definition: structuredClone(lesson) }, completedContentSnapshot: null });
  const progress = (lesson: typeof template, status: 'started' | 'completed') => ({ lessonID: lesson.id, status, firstShownAt: at, startedAt: at,
    completedAt: status === 'completed' ? at : null, dismissedAt: null, lastOpenedAt: at });
  const kept = old.definitions.find(d => d.objectiveKey === 'design.cache.freshness')!;
  old.progress.push(progress(career[0], 'completed'), progress(career[1], 'started'), progress(career[2], 'started'), progress(kept, 'started'));
  old.attempts.push(attempt(career[0], 'Read it', at), attempt(career[1], '', null), attempt(career[2], 'My visa notes', null), attempt(kept, '', null));
  const finished = structuredClone(old.attempts[0]), notes = structuredClone(old.attempts[2]);
  const otherSlots = structuredClone(old.slots.filter(s => s.topicID !== 'career'));

  assert.equal(syncCatalog(old, at), true);
  assert.equal(old.catalogMembership[0].catalogVersion, 16);
  assert.equal(old.topics.some(t => t.id === 'career'), false);
  assert.equal(old.subtopics.some(s => s.topicID === 'career'), false);
  assert.equal(old.concepts.some(c => c.id.startsWith('career.')), false);
  assert.equal(old.definitions.some(d => d.topicID === 'career'), false);
  assert.equal(old.slots.some(s => s.topicID === 'career' || s.lessonID.startsWith('career.')), false);
  assert.equal(old.definitions.length, 144, 'the 143 bundled lessons plus the imported one');
  assert.ok(old.definitions.some(d => d.id === imported.id));
  // A finished lesson stays in history with the edition that was read.
  assert.equal(old.progress.find(p => p.lessonID === career[0].id)?.status, 'completed');
  assert.deepEqual(old.attempts.find(a => a.lessonID === career[0].id), finished);
  // A lesson that was only opened leaves no trace, so it can never be suggested as "continue reading".
  assert.equal(old.progress.some(p => p.lessonID === career[1].id), false);
  assert.equal(old.attempts.some(a => a.lessonID === career[1].id), false);
  // Saved notes are kept: the lesson moves to history as skipped.
  assert.equal(old.progress.find(p => p.lessonID === career[2].id)?.status, 'dismissed');
  assert.deepEqual(old.attempts.find(a => a.lessonID === career[2].id), notes);
  // Everything else is untouched.
  assert.equal(old.progress.find(p => p.lessonID === kept.id)?.status, 'started');
  for (const slot of otherSlots) assert.deepEqual(old.slots.find(s => s.key === slot.key), slot);
  assert.deepEqual(learningSchema.parse(old), old);
  assert.equal(syncCatalog(old, at), false);
});

test('version-twelve upgrades deliver the focused edition while keeping finished reading and notes', () => {
  const old = initialLearning(), at = '2026-11-19T00:00:00.000Z';
  // Rebuild a version-twelve store: two lessons still carry their previous edition.
  const previousEdition = (key: string) => {
    const index = old.definitions.findIndex(d => d.objectiveKey === key), current = old.definitions[index];
    const previous = { ...structuredClone(current), title: `${current.title} (previous edition)`, contentVersion: current.contentVersion - 1,
      normalizedContentHash: 'sha256:' + 'a'.repeat(64) };
    old.definitions[index] = previous;
    return { current, previous };
  };
  const finishedLesson = previousEdition('go.concurrency.cancel-work'), openLesson = previousEdition('design.cache.freshness');
  old.catalogMembership[0] = { ...old.catalogMembership[0], catalogVersion: 12 };
  const attempt = (lesson: typeof finishedLesson.previous, answerDraft: string, completedAt: string | null) => ({ id: randomUUID(), lessonID: lesson.id,
    contentVersion: lesson.contentVersion, answerDraft, revision: 1, solutionRevealedAt: null, selfCheckAcknowledgedAt: null, completedAt,
    pinnedContent: { envelopeVersion: 1 as const, definition: structuredClone(lesson) }, completedContentSnapshot: null });
  old.progress.push({ lessonID: finishedLesson.previous.id, status: 'completed', firstShownAt: at, startedAt: at, completedAt: at, dismissedAt: null, lastOpenedAt: at },
    { lessonID: openLesson.previous.id, status: 'started', firstShownAt: at, startedAt: at, completedAt: null, dismissedAt: null, lastOpenedAt: at });
  old.attempts.push(attempt(finishedLesson.previous, 'Read it', at), attempt(openLesson.previous, 'My cache notes', null));
  const finished = structuredClone(old.attempts[0]), slots = structuredClone(old.slots);

  assert.equal(syncCatalog(old, at), true);
  assert.equal(old.catalogMembership[0].catalogVersion, 16);
  assert.equal(old.definitions.length, 143);
  assert.deepEqual(old.definitions.find(d => d.id === finishedLesson.current.id), finishedLesson.current);
  assert.deepEqual(old.definitions.find(d => d.id === openLesson.current.id), openLesson.current);
  // Finished reading keeps the edition that was read.
  assert.deepEqual(old.attempts.find(a => a.lessonID === finishedLesson.current.id), finished);
  // A lesson in progress moves to the new edition and keeps its notes.
  const open = old.attempts.find(a => a.lessonID === openLesson.current.id)!;
  assert.equal(open.answerDraft, 'My cache notes');
  assert.equal(open.contentVersion, openLesson.current.contentVersion);
  assert.deepEqual(open.pinnedContent?.definition, openLesson.current);
  assert.equal(old.progress.find(p => p.lessonID === openLesson.current.id)?.status, 'started');
  assert.deepEqual(old.slots, slots);
  assert.deepEqual(learningSchema.parse(old), old);
  assert.equal(syncCatalog(old, at), false);
});

test('every topic unlocks 100% of its lessons through single-topic slot progression and courses honor prerequisite order', () => {
  const initial = initialLearning();
  for (const topic of initial.topics) {
    const state = initialLearning();
    let changed = true;
    while (changed) {
      changed = false;
      for (const slot of state.slots.filter(s => s.topicID === topic.id)) {
        const def = state.definitions.find(d => d.id === slot.lessonID)!;
        if (!state.progress.some(p => p.lessonID === def.id)) {
          const at = '2026-11-19T00:00:00.000Z';
          state.progress.push({ lessonID: def.id, status: 'completed', firstShownAt: at, startedAt: at, completedAt: at, dismissedAt: null, lastOpenedAt: at });
          state.attempts.push({
            id: randomUUID(), lessonID: def.id, contentVersion: def.contentVersion, answerDraft: '', revision: 0,
            solutionRevealedAt: null, selfCheckAcknowledgedAt: null, completedAt: at,
            pinnedContent: { envelopeVersion: 1, definition: def }, completedContentSnapshot: null,
          });
          changed = true;
        }
      }
      fillSlots(state, '2026-11-19T00:00:00.000Z');
    }
    const unreached = state.definitions.filter(d => d.topicID === topic.id && !state.progress.some(p => p.lessonID === d.id));
    assert.deepEqual(unreached.map(d => d.objectiveKey), [], `Deadlocked lessons in topic ${topic.id}`);
  }

  for (const path of learningPaths) {
    const seen = new Set<string>();
    for (const key of path.objectives) {
      const def = initial.definitions.find(d => d.objectiveKey === key)!;
      for (const req of def.prerequisiteConceptIDs) {
        if (path.objectives.some(o => o === req)) {
          assert.ok(seen.has(req), `Course ${path.id}: ${key} appears before prerequisite ${req}`);
        }
      }
      seen.add(key);
    }
  }
});

test('v13 readers receive the architecture chapters once without replacing their choices', () => {
  const old = initialLearning();
  const added = (key: string) => key.startsWith('arch.foundations.') || key.includes('.practice.');
  old.definitions = old.definitions.filter(d => !added(d.objectiveKey));
  old.concepts = old.concepts.filter(c => !added(c.id));
  old.subtopics = old.subtopics.filter(s => !added(s.id));
  const member = old.catalogMembership[0];
  member.catalogVersion = 13;
  member.seededLessonIDs = old.definitions.map(d => d.id);
  member.conceptIDs = old.concepts.map(c => c.id);
  member.subtopicIDs = old.subtopics.map(s => s.id);
  const slots = structuredClone(old.slots);
  assert.equal(syncCatalog(old), true);
  assert.deepEqual(old.slots, slots);
  assert.deepEqual(old.definitions.filter(d => added(d.objectiveKey)).map(d => d.objectiveKey), ADDED_SINCE_V13);
  assert.equal(syncCatalog(old), false);
});
