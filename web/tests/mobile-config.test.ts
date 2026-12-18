import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { mobileConfig } from '../scripts/mobile-config';

const settings = {
  projectId: 'demo-kontrol', authDomain: 'demo-reader.web.app',
  databaseURL: 'https://demo-kontrol.firebaseio.com', appId: '1:123:web:abc', apiKey: 'AIzaExample',
};

test('Learning deploy resolves only the named site and predeploy verifies the CLI project', t => {
  const root = mkdtempSync(join(tmpdir(), 'kontrol-learning-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const privateDir = join(root, 'web/.mobile-private');
  mkdirSync(privateDir, { recursive: true });
  const configure = (values: object) => writeFileSync(join(privateDir, 'firebase-web.json'), JSON.stringify(values));
  const map = (sites: unknown, projects = {}) => writeFileSync(join(root, '.firebaserc'), JSON.stringify({
    projects, targets: { [settings.projectId]: { hosting: { 'kontrol-learning': sites } } },
  }));

  assert.equal(mobileConfig('local', root), null);
  assert.throws(() => mobileConfig('deploy', root), /firebase-web/);
  configure({ ...settings, ignored: 'private' });
  assert.throws(() => mobileConfig('deploy', root), /firebaserc/);
  for (const sites of [undefined, [], ['hiragame-f25ba'], ['demo-reader', 'other'], 'demo-reader']) {
    map(sites);
    assert.throws(() => mobileConfig('deploy', root), /dedicated/);
  }
  map(['demo-reader'], { 'demo-kontrol': 'other' });
  assert.throws(() => mobileConfig('deploy', root), /alias/);
  map(['demo-reader'], { default: 'other' });
  assert.deepEqual(mobileConfig('deploy', root), settings);
  assert.deepEqual(mobileConfig('ready', root, settings.projectId), settings);
  assert.throws(() => mobileConfig('ready', root, 'other'), /Unexpected Firebase project/);
  assert.throws(() => mobileConfig('ready', root, ''), /Unexpected Firebase project/);
  map(['hiragame-f25ba']);
  configure({ ...settings, authDomain: 'hiragame-f25ba.web.app' });
  assert.throws(() => mobileConfig('deploy', root), /unsafe Hosting/);
});
