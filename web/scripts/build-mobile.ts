import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { projectLibrary } from './prepare-library';

const root = fileURLToPath(new URL('../mobile/', import.meta.url));
const dist = resolve(root, 'dist');
const file = (name: string) => resolve(dist, name);
const strict = process.argv.includes('--ready');
const source = resolve(root, '../.mobile-private/firebase-web.json');

function config() {
  if (!existsSync(source)) {
    if (strict) throw new Error('No Firebase web configuration. Publishing is disabled.');
    return null;
  }
  const { projectId, authDomain, databaseURL, appId, apiKey } = JSON.parse(readFileSync(source, 'utf8'));
  if (!/^[a-z0-9-]+$/.test(projectId) || !/^[a-z0-9-]+\.web\.app$/.test(authDomain) ||
      authDomain === 'hiragame-f25ba.web.app' || !/^https:\/\/[a-z0-9.-]+\.(firebaseio\.com|firebasedatabase\.app)\/?$/.test(databaseURL) ||
      !/^1:\d+:web:[a-z0-9]+$/i.test(appId) || !/^AIza[\w-]+$/.test(apiKey)) {
    throw new Error('Invalid public Firebase Web settings or unsafe Hosting domain.');
  }
  if (strict) {
    if (!process.env.GCLOUD_PROJECT || projectId !== process.env.GCLOUD_PROJECT) throw new Error('Unexpected Firebase project.');
    const rc = JSON.parse(readFileSync(resolve(root, '../../.firebaserc'), 'utf8'));
    const sites = rc.targets?.[projectId]?.hosting?.['kontrol-learning'];
    if (sites?.length !== 1 || sites[0] + '.web.app' !== authDomain) throw new Error('Expected a dedicated Learning site.');
  }
  // Explicit allowlist. Never serialize the whole configuration or any environment.
  return { projectId, authDomain, databaseURL, appId, apiKey };
}

const settings = config();
await build({
  root, configFile: false, envDir: false, plugins: [react()],
  build: { target: 'es2022', outDir: dist, emptyOutDir: true, sourcemap: false },
});
copyFileSync(resolve(root, '../public/favicon.svg'), file('favicon.svg'));
writeFileSync(file('firebase-web.json'), JSON.stringify(settings));
const files = readdirSync(dist, { recursive: true, withFileTypes: true }).filter(item => item.isFile())
  .map(item => resolve(item.parentPath, item.name).slice(dist.length + 1).replaceAll('\\', '/')).sort();
const hash = createHash('sha256');
const library = projectLibrary();
for (const name of files) {
  if (!/^(?:assets\/[\w.-]+\.(?:css|js)|icon-(?:192|512)\.png|index\.html|manifest\.webmanifest|favicon\.svg|firebase-web\.json)$/.test(name)) {
    throw new Error('Unexpected file in Hosting output: ' + name);
  }
  const bytes = readFileSync(file(name));
  const text = bytes.toString('utf8');
  if (library.articles.some(a => text.includes(a.id) || text.includes(a.introduction.slice(0, 64))) ||
    /kontrol\.sqlite|starter-catalog\.json|BEGIN PRIVATE KEY|answerDraft|completedContentSnapshot|X-Kontrol-Client/.test(text)) {
    throw new Error('Private or desktop content detected in ' + name);
  }
  hash.update(name).update(bytes);
}
const worker = readFileSync(resolve(root, 'shell-worker.js'), 'utf8');
const version = hash.update(worker).digest('hex').slice(0, 20);
writeFileSync(file('sw.js'), worker.replace('__SHELL_FILES__', JSON.stringify(files.map(n => '/' + n)))
  .replace('__SHELL_VERSION__', JSON.stringify(version)));
console.log('Verified', files.length, 'public shell files plus the worker.', settings ? 'Configured.' : 'Local build only. Sign-in disabled.');
