import assert from 'node:assert/strict';
import test from 'node:test';
import { projectLibrary } from '../scripts/prepare-library';
import { parseLibrary } from '../mobile/mobile-library';
import { readProgress, setStatus, sequence, resume, permittedOffline, offlineWindow } from '../mobile/progress';

const library = projectLibrary();

test('private projection contains the complete bundled reading and only authorized fields', () => {
  const json = JSON.stringify(library);
  const { articles, courses } = parseLibrary(json);
  assert.equal(courses.length, 21);
  assert.equal(articles.length, 143);
  assert.equal(courses[0].id, 'architecture-foundations');
  assert.equal(sequence(courses[0]).length, 12);
  assert.doesNotMatch(json, /"(?:referenceAnswer|exercise|answerDraft|selfCheckCriteria|profile|attempts|notes|progress|project|jobs)":/);
  assert.throws(() => parseLibrary(JSON.stringify({ ...library, articles: articles.slice(1) })));
  assert.throws(() => parseLibrary(null));
});

test('offline access requires the same signed-in user and a fresh trusted-device download', () => {
  const book = { uid: 'owner', savedAt: 100, payload: 'sample' };
  assert.equal(permittedOffline(book, 'owner', 100), true);
  assert.equal(permittedOffline(book, 'owner', 99), false);
  assert.equal(permittedOffline(book, 'owner', 100 + offlineWindow), false);
  assert.equal(permittedOffline(book, 'other', 101), false);
  assert.equal(permittedOffline(book, '', 101), false);
  assert.equal(permittedOffline(undefined, 'owner', 101), false);
});

test('progress round trips by lesson, restores sections, and respects skips without granting credit', () => {
  const path = library.courses[0], [a, b, c] = sequence(path);
  const p = readProgress(null, library);
  p.last[path.id] = b;
  p.sections[b] = 1;
  assert.equal(resume(path, p), b);
  assert.deepEqual(readProgress(JSON.stringify(p), library), p);
  const next = setStatus(setStatus(p, b, 'read'), a, 'skip');
  assert.deepEqual(next.read, [b]);
  assert.equal(next.sections[b], undefined);
  assert.equal(resume(path, next), c);
  assert.equal(resume(path, setStatus(next, a, 'unread')), a);
  assert.throws(() => readProgress('{"read":null}', library));
});

test('Japanese links use a fixed reviewed destination without passing account or reading state', () => {
  const links = library.articles.flatMap(a => a.japanese ? [new URL(a.japanese.href)] : []);
  assert.equal(links.length, 14);
  for (const link of links) {
    assert.equal(link.origin, 'https://hiragame-f25ba.web.app');
    assert.equal(link.pathname, '/hiragame/lesson');
    assert.deepEqual([...link.searchParams.keys()], ['lessonId']);
    assert.match(link.searchParams.get('lessonId')!, /^lesson-[a-z-]+$/);
    assert.equal(link.hash, '');
  }
});
