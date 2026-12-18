import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mobileConfig } from './mobile-config';
import { projectLibrary } from './prepare-library';

const root = fileURLToPath(new URL('../mobile/', import.meta.url));
const dist = resolve(root, 'dist');
const file = (name: string) => resolve(dist, name);
const settings = mobileConfig(process.argv.includes('--ready') ? 'ready' : 'local');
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
