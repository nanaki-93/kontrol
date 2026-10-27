import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { sessionSchema, nativeExportSchema, defaultLayout, layoutSchema, compatibleLayoutSchema, type Session, type Feed } from '../shared/schema';
import { activeSeconds, transition } from '../server/modules/focus';
import { initialLearning, fillSlots, practicedConcepts, syncCatalog } from '../server/modules/learning';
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
test('catalog loads all fifty-six authored lessons across seven topics with four stable choices per topic and syncs older stores', () => {
  const state = initialLearning();
  assert.equal(state.definitions.length, 56);
  assert.equal(state.topics.length, 7);
  for (const topic of state.topics) assert.equal(state.slots.filter(s => s.topicID === topic.id).length, 4);
  const before = structuredClone(state.slots);
  fillSlots(state, new Date().toISOString());
  assert.deepEqual(state.slots, before);
  assert.equal(syncCatalog(state), false);
  const older = structuredClone(state);
  older.topics = older.topics.filter(t => !['kotlin', 'architecture'].includes(t.id));
  older.definitions = older.definitions.filter(d => !['kotlin', 'architecture'].includes(d.topicID));
  older.slots = older.slots.filter(s => !['kotlin', 'architecture'].includes(s.topicID));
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
  assert.equal(older.topics.length, 7);
  assert.equal(older.definitions.length, 56);
  assert.equal(older.slots.filter(s => s.topicID === 'kotlin').length, 4);
  assert.equal(older.slots.filter(s => s.topicID === 'architecture').length, 4);
  assert.equal(older.definitions[0].explanation, state.definitions[0].explanation);
  assert.equal(older.attempts[0].pinnedContent?.definition.explanation, 'Old unclear text');
  assert.equal(older.attempts[1].pinnedContent?.definition.explanation, state.definitions[1].explanation);
  assert.equal(older.attempts[1].answerDraft, 'In-progress draft');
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
