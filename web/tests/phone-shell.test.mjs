import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../mobile/dist/', import.meta.url);
const origin = 'https://demo-kontrol.web.app';
const text = name => readFileSync(new URL(name, root), 'utf8');

test('the public build has its own Hosting target and no private material or source maps', () => {
  const conf = JSON.parse(readFileSync(new URL('../../firebase.json', import.meta.url), 'utf8'));
  assert.equal(conf.hosting.target, 'kontrol-learning');
  assert.equal(conf.hosting.public, 'web/mobile/dist');
  assert.deepEqual(conf.hosting.predeploy, ['npm --prefix web run mobile:ready']);
  assert.equal(conf.database.target, 'kontrol-library');
  assert.equal(conf.hosting.rewrites, undefined);
  const names = readdirSync(root, { recursive: true });
  assert(!names.some(n => /\.map$|private|sqlite|library\.json|\.env|starter-catalog/.test(n)));
  const data = names.filter(n => /\.(js|json|html)$/.test(n)).map(text).join(' ');
  assert.doesNotMatch(data, /arch\.foundations\.structure|The modular monolith|The reservation aggregate|kontrol\.sqlite|X-Kontrol-Client|answerDraft/);
  assert.match(text('index.html'), /viewport-fit=cover/);
  assert.equal(JSON.parse(text('manifest.webmanifest')).display, 'standalone');
});

test('the service worker handles only a complete local shell and never caches auth, API, or Japanese requests', async () => {
  const handlers = {};
  const saved = new Map();
  const cache = {
    async addAll(paths) { for (const path of paths) saved.set(path, text(path.slice(1))); },
    async match(path) { return saved.get(path); },
  };
  const removed = [];
  const caches = { open: async () => cache, keys: async () => ['kontrol-shell-old', 'unrelated'], delete: async name => removed.push(name) };
  const self = { location: { origin }, addEventListener(type, handler) { handlers[type] = handler; }, clients: { claim() {} } };
  vm.runInNewContext(text('sw.js'), { URL, self, caches });
  let work;
  const event = { waitUntil(p) { work = p; } };
  handlers.install(event);
  await work;
  handlers.activate(event);
  await work;
  assert.deepEqual(removed, ['kontrol-shell-old']);
  for (const url of ['/__/auth/handler', '/__/firebase/init.json', '/api/learning', '/?code=abc', '/library.json',
    'https://hiragame-f25ba.web.app/hiragame/', 'https://demo.firebaseio.com/kontrol/library']) {
    handlers.fetch({ request: { method: 'GET', url: new URL(url, origin).href }, respondWith() { assert.fail(url); } });
  }
  handlers.fetch({ request: { method: 'GET', url: origin + '/' }, respondWith(p) { work = p; } });
  assert.equal(await work, text('index.html'));
  assert(saved.has('/firebase-web.json'));
  assert(saved.has('/manifest.webmanifest'));
  assert([...saved.keys()].some(n => n.endsWith('.js')));
});
