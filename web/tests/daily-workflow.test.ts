import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { withAPI } from './helpers';
import { initialLearning } from '../server/modules/learning';
import { getWorkspace } from '../server/modules/workspace';
import { parseImport } from '../server/modules/settings';
import { emptyWorkspace, workspaceSchema, canonicalURL, type Workspace } from '../shared/workspace';
import { dailySteps, dailyStepHref, dailyStepDone } from '../shared/daily';
import { briefingStories } from '../shared/briefing';
import { focusHref } from '../shared/focus';
import { restoreDraft } from '../src/lib/draft';
import type { Learning, NewsState, Session } from '../shared/schema';
import { getDiscovery } from '../server/news/discovery';

const at = '2026-10-08T03:00:00.000Z';
type Request = Parameters<Parameters<typeof withAPI>[0]>[0]['request'];
async function action(request: Request, path: string, body: object, method = 'POST') {
  const state: Workspace = await (await request('/workspace')).json();
  return request('/workspace' + path, method, { ...body, expectedRevision: state.revision });
}
function completed(learning: Learning) {
  const lesson = learning.definitions[0];
  learning.progress.push({ lessonID: lesson.id, status: 'completed', firstShownAt: at, startedAt: at, completedAt: at, dismissedAt: null, lastOpenedAt: at });
  learning.attempts.push({ id: randomUUID(), lessonID: lesson.id, contentVersion: lesson.contentVersion, revision: 1, answerDraft: 'Original answer',
    solutionRevealedAt: at, selfCheckAcknowledgedAt: at, completedAt: at, pinnedContent: { envelopeVersion: 1, definition: lesson }, completedContentSnapshot: null });
  return lesson;
}
test('daily plans schedule study lessons and briefing without review quizzes, fit each time budget and never mutate lesson progress', () => {
  const learning = initialLearning(), workspace = emptyWorkspace(randomUUID());
  completed(learning);
  const before = structuredClone(learning);
  for (const budget of [10, 25, 45] as const) {
    const steps = dailySteps(learning, workspace, budget, true, Date.parse(at) + 86_400_000);
    assert.equal(steps[0].kind, 'lesson');
    assert.equal(steps.some(s => s.kind === 'review'), false);
    assert.ok(steps.reduce((sum, step) => sum + step.minutes, 0) <= budget);
    assert.ok(steps.every(step => step.minutes > 0));
    assert.equal(steps.at(-1)?.kind, 'news');
    assert.match(dailyStepHref(steps[0]), /lesson=/);
  }
  assert.deepEqual(learning, before);
  learning.slots = []; learning.progress = [];
  assert.deepEqual(dailySteps(learning, workspace, 10, false, Date.parse(at)), []);
});
test('daily progress keeps deliberate skips separate from completions and ignores earlier practice', () => {
  const learning = initialLearning(), workspace = emptyWorkspace(randomUUID()), lesson = completed(learning);
  const step = { kind: 'lesson' as const, id: lesson.id, title: lesson.title, minutes: 5, state: 'ready' as const };
  assert.equal(dailyStepDone(step, at, learning, workspace), true);
  assert.equal(dailyStepDone({ ...step, state: 'skipped' }, at, learning, workspace), false);
  assert.equal(dailyStepDone(step, '2026-10-09T03:00:00.000Z', learning, workspace), false);
  assert.equal(dailyStepDone({ ...step, kind: 'news' }, at, learning, workspace), false);
  assert.equal(dailyStepDone({ ...step, kind: 'news', state: 'done' }, at, learning, workspace), true);
  assert.equal(dailyStepHref({ ...step, kind: 'review' }), '#/learning?lesson=' + encodeURIComponent(lesson.id), 'Legacy review steps open the reader');
});
test('daily session updates reject replaced sessions even in the same millisecond; check-offs do not complete lessons', async () => {
  await withAPI(async ({ request, store }) => {
    const learning = store.get('learning');
    assert.equal((await action(request, '/daily-session', { day: '2026-10-08', budget: 10 })).status, 200);
    const first = getWorkspace(store).dailySession!;
    assert.equal((await action(request, '/daily-session', { id: first.id, index: 0, state: 'done' }, 'PATCH')).status, 200);
    assert.deepEqual(store.get('learning'), learning);
    assert.equal((await action(request, '/daily-session', { day: '2026-10-08', budget: 45 })).status, 200);
    assert.notEqual(getWorkspace(store).dailySession!.id, first.id);
    assert.equal((await action(request, '/daily-session', { id: first.id, index: 0, state: 'done' }, 'PATCH')).status, 409);
    assert.equal((await action(request, '/daily-session', { day: '2026-02-30', budget: 10 })).status, 400);
    assert.equal((await action(request, '/daily-session', { day: '2026-10-08', budget: 60 })).status, 400);
  }, { clock: () => Date.parse(at) });
});
test('contextual Focus resolves titles on the server, rejects invalid links and preserves its activity on export', async () => {
  await withAPI(async ({ request, store }) => {
    const lesson = store.get<Learning>('learning').definitions[0];
    assert.equal((await request('/focus', 'POST', { minutes: 5, context: { kind: 'lesson', id: 'missing' } })).status, 404);
    const response = await request('/focus', 'POST', { minutes: 5, context: { kind: 'lesson', id: lesson.id } });
    assert.equal(response.status, 201);
    const session: Session = await response.json();
    assert.equal(session.linkedTitleSnapshot, lesson.title); assert.equal(session.linkedLessonID, lesson.id);
    assert.equal(focusHref(session), '#/learning?lesson=' + encodeURIComponent(lesson.id));
    assert.equal((await request('/focus', 'POST', { minutes: 5 })).status, 409);
    await request('/focus/' + session.id + '/end', 'POST', {});
    await action(request, '/jobs', { manual: { title: 'Backend developer', company: 'Fixture', url: 'https://example.com/job', location: '', description: '' } });
    const job = getWorkspace(store).jobs[0];
    const focused: Session = await (await request('/focus', 'POST', { minutes: 25, context: { kind: 'job', id: job.id } })).json();
    assert.equal(focused.linkedJobID, job.id); assert.equal(focused.linkedTitleSnapshot, 'Backend developer · Fixture');
    assert.equal(focusHref(focused), '#/jobs?view=tracker&job=' + job.id);
    const backup = await (await request('/settings/export')).json();
    assert.equal(parseImport(backup).data.sessions.at(-1)!.linkedJobID, job.id);
  }, { clock: () => Date.parse(at) });
});
test('recoverable drafts retain conflicting baselines, accept matching saved work and reject corrupt or oversized storage', () => {
  const valid = (value: unknown) => z.string().max(20_000).safeParse(value).success;
  const raw = JSON.stringify({ value: 'My draft', baseline: 'Before', revision: 'one' });
  assert.deepEqual(restoreDraft(raw, 'Other tab', 'two', valid), { value: 'My draft', baseline: 'Before', revision: 'one' });
  assert.deepEqual(restoreDraft(raw, 'Before', 'two', valid), { value: 'My draft', baseline: 'Before', revision: 'two' });
  assert.deepEqual(restoreDraft(raw, 'My draft', 'two', valid), { value: 'My draft', baseline: 'My draft', revision: 'two' });
  for (const input of ['null', '{}', 'invalid', JSON.stringify({ value: 4, baseline: 'Before', revision: 'one' }), 'x'.repeat(250_001)]) {
    assert.deepEqual(restoreDraft(input, 'Saved', 'new', valid), { value: 'Saved', baseline: 'Saved', revision: 'new' });
  }
  const long = 'n'.repeat(20_000);
  assert.equal(restoreDraft(JSON.stringify({ value: 'Notes', baseline: long, revision: long }), long, long, valid).value, 'Notes');
});
test('collections create with an item atomically, reject stale metadata and preserve saved content on removal', async () => {
  await withAPI(async ({ request, store }) => {
    const lessonID = store.get<Learning>('learning').definitions[0].id;
    const missing = { kind: 'note', id: randomUUID() };
    assert.equal((await action(request, '/collections', { title: 'Invalid', item: missing })).status, 404);
    assert.equal(getWorkspace(store).collections.length, 0);
    assert.equal((await action(request, '/collections', { title: 'Interview prep', item: { kind: 'lesson', id: lessonID } })).status, 200);
    const collection = getWorkspace(store).collections[0];
    assert.deepEqual(collection.items, [{ kind: 'lesson', id: lessonID }]);
    assert.ok(getWorkspace(store).savedLessons.includes(lessonID));
    await action(request, '/notes', { title: 'Practice project', body: 'Build an API', url: null, kind: 'project' });
    const note = getWorkspace(store).notes[0];
    const item = { kind: 'note', id: note.id };
    await action(request, '/collections/' + collection.id + '/items', { item, included: true }, 'PUT');
    await action(request, '/collections/' + collection.id + '/items', { item, included: true }, 'PUT');
    assert.equal(getWorkspace(store).collections[0].items.length, 2);
    assert.equal((await action(request, '/collections/' + collection.id, { title: 'Stale', expectedRecordRevision: collection.revision }, 'PUT')).status, 409);
    assert.equal((await action(request, '/collections/' + collection.id, { expectedRecordRevision: collection.revision }, 'DELETE')).status, 409);
    await action(request, '/notes/' + note.id, { expectedRecordRevision: note.revision }, 'DELETE');
    assert.equal(getWorkspace(store).collections[0].items.length, 1);
    const current = getWorkspace(store).collections[0];
    assert.equal((await action(request, '/collections/' + collection.id, { expectedRecordRevision: current.revision }, 'DELETE')).status, 200);
    assert.ok(getWorkspace(store).savedLessons.includes(lessonID));
  });
});
test('briefing feedback applies only to selection, can be undone and is preserved with collections in version-6 backups', async () => {
  let backup: unknown;
  await withAPI(async ({ request, store }) => {
    const news = store.get<NewsState>('news'), feed = news.preferences.feeds[0];
    feed.isEnabled = true; news.preferences.selectedTopicIDs = feed.topicIDs;
    news.articles = [0, 1].map(index => ({ id: randomUUID(), title: index ? 'Different research topic for today' : 'New programming language release', source: index ? 'Second publisher' : 'Fixture publisher',
      url: 'https://example.com/story/' + index, summary: '', publishedAt: at, fetchedAt: at, feedIDs: [feed.id], topicIDs: feed.topicIDs }));
    store.set('news', news);
    const url = news.articles[0].url;
    await action(request, '/articles', { url, saved: true, notes: 'Keep my reading notes' }, 'PUT');
    await action(request, '/collections', { title: 'Research', item: { kind: 'article', id: getWorkspace(store).articles[0].id } });
    const before = getWorkspace(store).articles;
    const stories = () => briefingStories({ ...news, discovery: getDiscovery(store) }, getWorkspace(store), Date.parse(at));
    assert.equal(stories().length, 2);
    assert.equal((await action(request, '/reading-preferences', { action: 'story', urls: [url + '?utm_source=test'], hidden: true }, 'PUT')).status, 200);
    assert.equal(stories().length, 1); assert.equal(getWorkspace(store).readingPreferences.dismissedURLs[0], canonicalURL(url));
    await action(request, '/reading-preferences', { action: 'story', urls: [url], hidden: false }, 'PUT');
    assert.equal(stories().length, 2);
    await action(request, '/reading-preferences', { action: 'publisher', publisher: 'Fixture publisher', hidden: true }, 'PUT');
    assert.equal(stories().length, 1); assert.deepEqual(getWorkspace(store).articles, before);
    backup = await (await request('/settings/export')).json();
    assert.equal((backup as { schemaVersion: number }).schemaVersion, 6);
  });
  await withAPI(async ({ request, store }) => {
    assert.equal((await request('/settings/import', 'POST', backup)).status, 200);
    assert.equal(getWorkspace(store).collections[0].title, 'Research');
    assert.deepEqual(getWorkspace(store).readingPreferences.mutedPublishers, ['fixture publisher']);
    assert.equal(getWorkspace(store).articles[0].notes, 'Keep my reading notes');
  });
});
test('older workspace documents and version-5 backups acquire empty additions without discarding saved work', async () => {
  await withAPI(async ({ request }) => {
    const backup = await (await request('/settings/export')).json();
    backup.schemaVersion = 5;
    delete backup.workspace.collections; delete backup.workspace.readingPreferences; delete backup.workspace.dailySession;
    const parsed = parseImport(backup).workspace!;
    assert.deepEqual(parsed.collections, []); assert.equal(parsed.dailySession, null);
    assert.deepEqual(parsed.readingPreferences, { dismissedURLs: [], mutedPublishers: [] });
    assert.equal(workspaceSchema.safeParse({ ...parsed, collections: [{ id: randomUUID(), revision: randomUUID(), title: 'Bad', description: '', createdAt: at, items: [{ kind: 'article', id: randomUUID() }] }] }).success, false);
  });
});
