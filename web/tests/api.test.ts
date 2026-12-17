import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { request as httpRequest } from 'node:http';
import { withAPI } from './helpers';
import { exportData, importData } from '../server/modules/settings';
import { nativeExportSchema, type Learning, type Task, type NewsState, type Session } from '../shared/schema';
import { MAX_BACKUP_BYTES } from '../shared/backup';

test('formatted backups larger than 16 MB restore their complete Unicode lesson answers', async () => {
  await withAPI(async ({ request, store }) => {
    const learning = store.get<Learning>('learning');
    for (const lesson of learning.definitions.slice(0, 35)) {
      assert.equal((await request('/learning/' + lesson.id + '/open', 'POST', {})).status, 200);
    }
    const state = store.get<Learning>('learning');
    const answer = '学'.repeat(170_000);
    for (const attempt of state.attempts) attempt.answerDraft = answer;
    store.set('learning', state);
    const exported = await request('/settings/export');
    assert.equal(exported.status, 200);
    const downloaded = await exported.text();
    assert.ok(Buffer.byteLength(downloaded) > 16 * 1024 * 1024);
    assert.ok(Buffer.byteLength(downloaded) <= MAX_BACKUP_BYTES);
    const backup = JSON.parse(downloaded);
    assert.equal(downloaded, JSON.stringify(backup, null, 2));
    await withAPI(async ({ request: restore, store: restored }) => {
      assert.equal((await restore('/settings/import/preview', 'POST', backup)).status, 200);
      assert.equal((await restore('/settings/import', 'POST', backup)).status, 200);
      const attempts = restored.get<Learning>('learning').attempts;
      assert.equal(attempts.length, 35);
      assert.ok(attempts.every(attempt => attempt.answerDraft === answer));
    });
  });
});

test('API rejects other origins, DNS rebinding hosts and missing client headers', async () => {
  await withAPI(async ({ request, origin }) => {
    assert.equal((await request('/focus', 'POST', {}, { Origin: 'https://elsewhere.example' })).status, 403);
    const reboundStatus = await new Promise<number | undefined>((resolve, reject) => {
      const req = httpRequest(origin + '/api/focus', { headers: { Host: 'hostile.example', 'X-Kontrol-Client': 'web' } }, res => { res.resume(); resolve(res.statusCode); });
      req.on('error', reject); req.end();
    });
    assert.equal(reboundStatus, 403);
    assert.equal((await fetch(origin + '/api/focus')).status, 403);
    assert.equal((await request('/focus', 'POST', {}, { 'Content-Type': 'text/plain' })).status, 415);
    assert.equal((await request('/missing')).status, 404);
  });
});
test('compact Focus status reconciles completion while retaining history separately', async () => {
  let now = Date.parse('2026-10-03T00:00:00.000Z');
  await withAPI(async ({ request }) => {
    const started = await (await request('/focus', 'POST', { minutes: 1 })).json();
    let status = await (await request('/focus/status')).json();
    assert.equal(status.active.id, started.id);
    assert.deepEqual(Object.keys(status).sort(), ['active', 'serverNow']);
    now += 60_000;
    status = await (await request('/focus/status')).json();
    assert.equal(status.active, null);
    const history = await (await request('/focus')).json();
    assert.equal(history.sessions.length, 1); assert.equal(history.sessions[0].state, 'completed');
    assert.equal(history.sessions[0].accumulatedActiveSeconds, 60);
    assert.equal((await (await request('/focus/status')).json()).active, null);
    assert.deepEqual((await (await request('/focus')).json()).sessions, history.sessions);
  }, { clock: () => now });
});
test('retired Tasks and Planner routes are unavailable and cannot mutate archived records', async () => {
  await withAPI(async ({ request, store }) => {
    const data = exportData(store);
    data.tasks.push({ id: randomUUID(), title: 'Archived task', notes: ' keep whitespace\n',
      plannedDay: null, dueAt: null, completedAt: null, createdAt: '2026-10-02T00:00:00.000Z' });
    data.blocks.push({ id: randomUUID(), title: 'Archived plan', startAt: '2026-10-02T08:00:00.000Z',
      endAt: '2026-10-02T09:00:00.000Z', note: null, lessonID: null, linkedTitleSnapshot: null });
    store.set('tasks', data.tasks); store.set('schedule', data.blocks);
    for (const [route, record] of [['tasks', data.tasks[0]], ['schedule', data.blocks[0]]] as const) {
      assert.equal((await request('/' + route)).status, 404);
      assert.equal((await request('/' + route, 'POST', record)).status, 404);
      for (const method of ['GET', 'PUT', 'PATCH', 'DELETE']) {
        assert.equal((await request('/' + route + '/' + record.id, method, method === 'GET' ? undefined : record)).status, 404);
      }
    }
    assert.deepEqual(exportData(store).tasks, data.tasks);
    assert.deepEqual(exportData(store).blocks, data.blocks);
    assert.equal((await request('/settings/import', 'POST', data)).status, 409);
  });
});
test('Focus starts without a task, rejects task links, and maintains one active session', async () => {
  let clock = Date.parse('2026-10-02T08:00:00.000Z');
  await withAPI(async ({ request, store }) => {
    assert.equal((await request('/focus', 'POST', { minutes: 1, taskID: randomUUID() })).status, 400);
    assert.deepEqual(store.get('focus'), []);
    const first = await request('/focus', 'POST', { minutes: 1 });
    assert.equal(first.status, 201);
    const session = await first.json();
    assert.equal(session.linkedTaskID, null);
    assert.equal(session.linkedTitleSnapshot, null);
    assert.equal((await request('/focus', 'POST', { minutes: 1 })).status, 409);
    clock += 90_000;
    const current = await (await request('/focus')).json();
    assert.equal(current.sessions[0].state, 'completed');
    assert.equal(current.sessions[0].accumulatedActiveSeconds, 60);
    assert.equal((await request('/focus/' + session.id + '/end', 'POST')).status, 200);
    assert.equal((await (await request('/focus')).json()).sessions.length, 1);
  }, { clock: () => clock });
});
test('existing Focus sessions keep their historical links and titles after the linked sections retire', async () => {
  let clock = Date.parse('2026-10-02T08:00:00.000Z');
  await withAPI(async ({ request, store }) => {
    const data = exportData(store);
    data.tasks.push({ id: randomUUID(), title: 'Archived task', notes: null, plannedDay: null,
      dueAt: null, completedAt: null, createdAt: new Date(clock).toISOString() });
    const saved: Session = { id: randomUUID(), state: 'running', plannedSeconds: 60, accumulatedActiveSeconds: 0,
      activeSegmentStartedAt: new Date(clock).toISOString(), deadline: new Date(clock + 60_000).toISOString(),
      pausedAt: null, startedAt: new Date(clock).toISOString(), endedAt: null, checkpointAt: new Date(clock).toISOString(),
      recoveryRequired: false, linkedTaskID: data.tasks[0].id, linkedLessonID: null, linkedTitleSnapshot: 'Original focus title' };
    data.sessions.push(saved);
    assert.equal((await request('/settings/import', 'POST', data)).status, 200);
    clock += 90_000;
    const completed = (await (await request('/focus')).json()).sessions[0];
    assert.equal(completed.state, 'completed');
    assert.equal(completed.linkedTitleSnapshot, saved.linkedTitleSnapshot);
    assert.equal(completed.linkedTaskID, saved.linkedTaskID);
    assert.deepEqual(exportData(store).tasks, data.tasks);
    assert.deepEqual(exportData(store).sessions, [completed]);
  }, { clock: () => clock });
});
test('learning saves exact answers, rejects stale writes, completes directly in study mode and rotates one slot', async () => {
  await withAPI(async ({ request, store }) => {
    const before = store.get<Learning>('learning'), slot = before.slots[0], path = '/learning/' + slot.lessonID;
    const attempt = await (await request(path + '/open', 'POST')).json();
    const answer = '  Personal draft\n<no html execution>\né\u0301\n';
    assert.equal((await request(path + '/answer', 'PATCH', { answer, revision: attempt.revision })).status, 200);
    assert.equal((await request(path + '/answer', 'PATCH', { answer: 'other tab', revision: attempt.revision })).status, 409);
    assert.equal((await request(path + '/complete', 'POST', { acknowledged: false })).status, 400);
    assert.equal((await request(path + '/complete', 'POST', {})).status, 200);
    assert.equal((await request(path + '/complete', 'POST', { acknowledged: true })).status, 200);
    const after = store.get<Learning>('learning');
    assert.equal(after.attempts.length, 1);
    assert.equal(after.attempts[0].answerDraft, answer);
    assert.equal(after.attempts[0].solutionRevealedAt, null, 'Reading must not invent a reveal');
    assert.equal(after.attempts[0].selfCheckAcknowledgedAt, null, 'Reading must not invent a self-check');
    assert.ok(after.attempts[0].completedContentSnapshot);
    assert.deepEqual(after.slots.filter(s => s.key !== slot.key), before.slots.filter(s => s.key !== slot.key));
    assert.equal(after.slots.some(s => s.lessonID === slot.lessonID), false);
  });
});
test('reading completion accepts an empty response and preserves the lesson without an assessment gate', async () => {
  await withAPI(async ({ request, store }) => {
    const lesson = store.get<Learning>('learning').definitions.find(d => d.objectiveKey === 'design.foundations.requirements-capacity')!;
    assert.equal((await request('/learning/' + lesson.id + '/complete', 'POST', {})).status, 200);
    const state = store.get<Learning>('learning'), attempt = state.attempts.find(a => a.lessonID === lesson.id)!;
    assert.equal(attempt.answerDraft, '');
    assert.equal(attempt.solutionRevealedAt, null);
    assert.equal(attempt.selfCheckAcknowledgedAt, null);
    assert.ok(attempt.completedAt);
    assert.deepEqual(attempt.pinnedContent?.definition, lesson);
    assert.equal(state.progress.find(p => p.lessonID === lesson.id)?.status, 'completed');
  });
});

test('dismissal is separate from completion and can be explicitly restored', async () => {
  await withAPI(async ({ request, store }) => {
    const state = store.get<Learning>('learning'), lesson = state.slots[0].lessonID;
    assert.equal((await request('/learning/' + lesson + '/dismiss', 'POST')).status, 200);
    assert.equal(store.get<Learning>('learning').progress[0].completedAt, null);
    assert.equal((await request('/learning/' + lesson + '/restore', 'POST')).status, 200);
    assert.equal(store.get<Learning>('learning').progress[0].dismissedAt, null);
  });
});
test('native import validates before writing, preserves historical data and cannot overwrite work', async () => {
  await withAPI(async ({ store, request }) => {
    const data = exportData(store);
    data.tasks.push({ id: randomUUID(), title: ' Migrated task ', notes: 'literal secret-looking text \n',
      plannedDay: null, dueAt: null, completedAt: null, createdAt: '2026-10-02T00:00:00.000Z' });
    data.blocks.push({ id: randomUUID(), title: ' Migrated plan ', startAt: '2026-10-02T08:00:00.000Z',
      endAt: '2026-10-02T09:00:00.000Z', note: ' original notes\n', lessonID: data.learning.slots[0].lessonID, linkedTitleSnapshot: 'Original lesson title' });
    const invalid = structuredClone(data);
    invalid.tasks.push({ ...invalid.tasks[0] });
    assert.equal((await request('/settings/import', 'POST', invalid)).status, 400);
    assert.equal(store.get<Task[]>('tasks').length, 0);
    const preview = await request('/settings/import/preview', 'POST', data);
    assert.equal(preview.status, 200);
    const summary = await preview.json();
    assert.equal('tasks' in summary, false); assert.equal('blocks' in summary, false);
    assert.equal((await request('/settings/import', 'POST', data)).status, 200);
    const backup = await (await request('/settings/export')).json();
    assert.deepEqual(backup.data.tasks, data.tasks);
    assert.deepEqual(backup.data.blocks, data.blocks);
    assert.equal(nativeExportSchema.safeParse(backup.data).success, true);
    assert.equal((await request('/settings/import', 'POST', data)).status, 409);
    const serialized = JSON.stringify(backup);
    assert.equal(serialized.includes('bookmarkData'), false);
    assert.equal(serialized.includes('credentialReference'), false);
    assert.equal('projects' in backup, false);
  });
});
test('multi-module import rolls back on storage failure', async () => {
  await withAPI(async ({ store }) => {
    const data = exportData(store);
    data.tasks.push({ id: randomUUID(), title: 'Rollback', notes: null, plannedDay: null, dueAt: null, completedAt: null, createdAt: new Date().toISOString() });
    const before = store.get('tasks'), original = store.set.bind(store);
    store.set = (key, value) => { if (key === 'focus') throw new Error('Injected disk failure'); original(key, value); };
    assert.throws(() => importData(store, data), /Injected disk failure/);
    assert.deepEqual(store.get('tasks'), before);
    assert.equal(store.has('imported'), false);
    store.set = original;
  });
});
test('native learning import preserves the studied version and exact historical answer independently of current catalog text', async () => {
  await withAPI(async ({ store, request }) => {
    const data = exportData(store);
    data.appVersion = '1.0';
    const studied = structuredClone(data.learning.definitions[0]);
    const at = '2026-10-01T10:00:00.000Z';
    data.learning.definitions[0].title = 'Current catalog title';
    data.learning.definitions[0].contentVersion++;
    data.learning.progress.push({ lessonID: studied.id, status: 'completed',
      firstShownAt: at, startedAt: at, completedAt: at, dismissedAt: null, lastOpenedAt: at });
    data.learning.attempts.push({
      id: randomUUID(), lessonID: studied.id, contentVersion: studied.contentVersion,
      answerDraft: '  Answer with exact whitespace\nand 日本語.\n', revision: 7, solutionRevealedAt: at,
      selfCheckAcknowledgedAt: at, completedAt: at,
      pinnedContent: { envelopeVersion: 1, definition: studied }, completedContentSnapshot: null,
    });
    data.learning.slots = data.learning.slots.filter(s => s.lessonID !== studied.id);
    const mismatch = structuredClone(data);
    mismatch.learning.attempts[0].pinnedContent!.definition.id = 'wrong-identity';
    assert.equal((await request('/settings/import', 'POST', mismatch)).status, 400);
    assert.equal(store.get<Learning>('learning').attempts.length, 0);
    assert.equal((await request('/settings/import', 'POST', data)).status, 200);
    const saved = store.get<Learning>('learning');
    assert.deepEqual(saved.attempts, data.learning.attempts);
    assert.deepEqual(saved.progress, data.learning.progress);
    assert.equal(saved.attempts[0].pinnedContent!.definition.title, studied.title);
    assert.equal(saved.definitions[0].title, 'Current catalog title');
    assert.deepEqual(exportData(store).learning.attempts, data.learning.attempts);
  });
});
test('legacy missing lesson pins cannot manufacture a completion or lose the saved response', async () => {
  await withAPI(async ({ request, store }) => {
    const data = exportData(store), lesson = data.learning.slots[0].lessonID, at = new Date().toISOString();
    data.learning.progress.push({ lessonID: lesson, status: 'started',
      firstShownAt: at, startedAt: at, completedAt: null, dismissedAt: null, lastOpenedAt: at });
    data.learning.attempts.push({ id: randomUUID(), lessonID: lesson, contentVersion: 1,
      answerDraft: 'Retain this legacy answer', revision: 0, solutionRevealedAt: at,
      selfCheckAcknowledgedAt: null, completedAt: null, pinnedContent: null, completedContentSnapshot: null });
    assert.equal((await request('/settings/import', 'POST', data)).status, 200);
    assert.equal((await request('/learning/' + lesson + '/complete', 'POST', { acknowledged: true })).status, 409);
    assert.equal(store.get<Learning>('learning').attempts[0].answerDraft, 'Retain this legacy answer');
    assert.equal(store.get<Learning>('learning').progress[0].status, 'started');
  });
});
test('web backup restores layout and personal records into a fresh isolated database', async () => {
  let backup: unknown;
  await withAPI(async ({ request }) => {
    const session = await (await request('/focus', 'POST', { minutes: 1 })).json();
    assert.equal((await request('/focus/' + session.id + '/end', 'POST')).status, 200);
    const settings = await (await request('/settings')).json();
    settings.layout.reverse(); settings.layout[0].visible = false;
    assert.equal((await request('/settings/layout', 'PUT', settings.layout)).status, 200);
    backup = await (await request('/settings/export')).json();
  });
  await withAPI(async ({ request }) => {
    assert.equal((await request('/settings/import', 'POST', backup)).status, 200);
    const sessions = (await (await request('/focus')).json()).sessions;
    assert.equal(sessions.length, 1); assert.equal(sessions[0].state, 'ended');
    assert.equal((await (await request('/settings')).json()).layout[0].visible, false);
  });
});
test('feed refresh keeps cached content on individual failures and does not duplicate articles', async () => {
  await withAPI(async ({ request, store }) => {
    const state = store.get<NewsState>('news');
    state.preferences.feeds = state.preferences.feeds.slice(0, 2);
    store.set('news', state);
    const first = await (await request('/news/refresh', 'POST')).json();
    assert.equal(first.articles.length, 1);
    assert.equal(Object.keys(first.errors).length, 1);
    const second = await (await request('/news/refresh', 'POST')).json();
    assert.equal(second.articles.length, 1);
    assert.equal(second.articles[0].publishedAt, null);
  }, { feedFetcher: async url => {
    if (url.includes('inside.java')) throw new Error('Fixture failure');
    return '<rss><channel><item><title>Fixture news</title><link>https://go.dev/example</link></item></channel></rss>';
  } });
});

test('authored course chapters survive completion, export, and import without assessment evidence', async () => {
  await withAPI(async ({ request, store }) => {
    const lesson = store.get<Learning>('learning').definitions[0];
    assert.ok(lesson.reading);
    assert.equal((await request('/learning/' + lesson.id + '/complete', 'POST', {})).status, 200);
    const saved = store.get<Learning>('learning').attempts[0];
    assert.deepEqual(saved.completedContentSnapshot?.reading, lesson.reading);
    assert.equal(saved.answerDraft, '');
    assert.equal(saved.solutionRevealedAt, null);
    assert.equal(saved.selfCheckAcknowledgedAt, null);
    const backup = await (await request('/settings/export')).json();
    await withAPI(async ({ request: restore, store: restored }) => {
      assert.equal((await restore('/settings/import', 'POST', backup)).status, 200);
      const roundTrip = restored.get<Learning>('learning');
      assert.deepEqual(roundTrip.definitions[0].reading, lesson.reading);
      assert.deepEqual(roundTrip.attempts[0], saved);
    });
  });
});

test('restoring a skipped older edition resumes the current chapter while retaining the saved answer', async () => {
  await withAPI(async ({ request, store }) => {
    const lesson = store.get<Learning>('learning').definitions[0];
    assert.equal((await request('/learning/' + lesson.id + '/dismiss', 'POST', {})).status, 200);
    const state = store.get<Learning>('learning'), attempt = state.attempts[0];
    const { reading: _article, ...older } = lesson;
    attempt.contentVersion = lesson.contentVersion - 1;
    attempt.pinnedContent = { envelopeVersion: 1, definition: { ...older, contentVersion: attempt.contentVersion } };
    attempt.answerDraft = 'Retained historical draft';
    store.set('learning', state);
    assert.equal((await request('/learning/' + lesson.id + '/restore', 'POST', {})).status, 200);
    assert.equal((await request('/learning/' + lesson.id + '/complete', 'POST', {})).status, 200);
    const saved = store.get<Learning>('learning').attempts[0];
    assert.deepEqual(saved.completedContentSnapshot?.reading, lesson.reading);
    assert.equal(saved.answerDraft, 'Retained historical draft');
    assert.equal(saved.solutionRevealedAt, null);
    assert.equal(saved.selfCheckAcknowledgedAt, null);
  });
});

test('resetting an in-progress lesson clears empty attempts and preserves saved notes', async () => {
  await withAPI(async ({ request, store }) => {
    const defs = store.get<Learning>('learning').definitions;
    const withoutNotes = defs[0].id;
    const withNotes = defs[1].id;

    assert.equal((await request('/learning/' + withoutNotes + '/reset', 'POST', {})).status, 409);
    assert.equal((await request('/learning/' + withoutNotes + '/open', 'POST', {})).status, 200);
    assert.equal((await request('/learning/' + withoutNotes + '/reset', 'POST', {})).status, 200);
    let state = store.get<Learning>('learning');
    assert.equal(state.progress.some(p => p.lessonID === withoutNotes), false);
    assert.equal(state.attempts.some(a => a.lessonID === withoutNotes), false);

    const open = await (await request('/learning/' + withNotes + '/open', 'POST', {})).json();
    assert.equal((await request('/learning/' + withNotes + '/answer', 'PATCH', { answer: 'Keep this note', revision: open.revision })).status, 200);
    assert.equal((await request('/learning/' + withNotes + '/reset', 'POST', {})).status, 200);
    state = store.get<Learning>('learning');
    assert.equal(state.progress.find(p => p.lessonID === withNotes)?.status, 'available');
    assert.equal(state.progress.find(p => p.lessonID === withNotes)?.startedAt, null);
    assert.equal(state.attempts.find(a => a.lessonID === withNotes)?.answerDraft, 'Keep this note');

    assert.equal((await request('/learning/' + withNotes + '/complete', 'POST', {})).status, 200);
    assert.equal((await request('/learning/' + withNotes + '/reset', 'POST', {})).status, 409);
  });
});
