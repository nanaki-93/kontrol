import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, symlinkSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { Store } from '../server/store';
import { LocalBackups } from '../server/backups';
import { createApp } from '../server/app';
import { parseImport, serializeBackup, importData } from '../server/modules/settings';
import { getWorkspace } from '../server/modules/workspace';
import { randomUUID } from 'node:crypto';

test('automatic backups are opt-in, rotate only owned files and resume after a day across a restart', () => {
  const directory = mkdtempSync(join(tmpdir(), 'kontrol-backup-test-')), path = join(directory, 'fixture.sqlite');
  let now = Date.parse('2026-10-08T03:00:00.000Z'), writes = 0;
  let store = new Store(path);
  let service = new LocalBackups(store, () => { writes++; return JSON.stringify({ fixture: writes }); }, () => now);
  try {
    service.tick(); assert.equal(writes, 0); assert.equal(service.status().lastSuccess, null);
    service.configure(true); assert.equal(writes, 1);
    const first = service.files()[0];
    assert.deepEqual(JSON.parse(service.read(first.name)), { fixture: 1 });
    assert.equal(statSync(join(service.directory!, first.name)).mode & 0o777, 0o600);
    service.tick(); assert.equal(writes, 1);
    writeFileSync(join(service.directory!, 'my-own-backup.json'), 'keep');
    service.dispose(); store.close(); now += 86_400_000;
    store = new Store(path); service = new LocalBackups(store, () => { writes++; return JSON.stringify({ fixture: writes }); }, () => now);
    service.tick(); assert.equal(writes, 2);
    for (let i = 0; i < 9; i++) { now += 86_400_000; service.tick(); }
    assert.equal(service.files().length, 7); assert.equal(readFileSync(join(service.directory!, 'my-own-backup.json'), 'utf8'), 'keep');
    assert.throws(() => service.read('../fixture.sqlite'), /no longer available/);
    assert.throws(() => service.read(first.name), /no longer available/);
    service.configure(false); now += 86_400_000; const count = writes; service.tick(); assert.equal(writes, count);
  } finally { service.dispose(); store.close(); rmSync(directory, { recursive: true, force: true }); }
});
test('failed backups keep the last valid copy and report failure; symlink folders are rejected', () => {
  const directory = mkdtempSync(join(tmpdir(), 'kontrol-backup-failure-')), store = new Store(join(directory, 'fixture.sqlite'));
  let failing = false, now = Date.parse('2026-10-08T03:00:00.000Z');
  const service = new LocalBackups(store, () => { if (failing) throw new Error('Fixture failure'); return '{"saved":true}'; }, () => now);
  try {
    const first = service.run(), name = first.files[0].name;
    failing = true; now += 86_400_000;
    assert.throws(() => service.run(), /Backup failed/);
    assert.equal(service.status().lastSuccess, first.lastSuccess); assert.match(service.status().error!, /Backup failed/);
    assert.equal(service.read(name), '{"saved":true}');
    rmSync(service.directory!, { recursive: true });
    symlinkSync(directory, service.directory!, 'dir');
    assert.throws(() => service.configure(true), /regular directory/);
  } finally { service.dispose(); store.close(); rmSync(directory, { recursive: true, force: true }); }
});
test('a disk backup passes the real restore validator and restores collections with isolated databases', () => {
  const directory = mkdtempSync(join(tmpdir(), 'kontrol-backup-restore-')), store = new Store(join(directory, 'source.sqlite')), destination = new Store(':memory:');
  const app = createApp(store, { origin: 'http://127.0.0.1:4310' }), restored = createApp(destination, { origin: 'http://127.0.0.1:4311' });
  const service = new LocalBackups(store, () => serializeBackup(store));
  try {
    const state = getWorkspace(store);
    state.collections.push({ id: randomUUID(), revision: randomUUID(), title: 'My goal', description: 'Practice', createdAt: new Date().toISOString(), items: [] });
    store.set('workspace', state);
    const backup = JSON.parse(service.read(service.run().files[0].name));
    assert.equal(parseImport(backup).workspace!.collections[0].title, 'My goal');
    importData(destination, backup); assert.equal(getWorkspace(destination).collections[0].title, 'My goal');
    assert.equal(new LocalBackups(destination, () => '').status().enabled, false, 'Restoring content does not opt into a machine-local policy');
  } finally { service.dispose(); app.dispose(); restored.dispose(); store.close(); destination.close(); rmSync(directory, { recursive: true, force: true }); }
});
