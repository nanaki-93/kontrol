import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repository = fileURLToPath(new URL('../../', import.meta.url));

/** Resolve one Learning site before invoking Firebase, then check the CLI's actual project in predeploy. */
export function mobileConfig(mode: 'local' | 'deploy' | 'ready', root = repository, activeProject = process.env.GCLOUD_PROJECT) {
  const source = resolve(root, 'web/.mobile-private/firebase-web.json');
  if (!existsSync(source)) {
    if (mode === 'local') return null;
    throw new Error('Missing web/.mobile-private/firebase-web.json. See docs/phone-learning.md before publishing.');
  }
  const { projectId, authDomain, databaseURL, appId, apiKey } = JSON.parse(readFileSync(source, 'utf8'));
  if (![projectId, authDomain, databaseURL, appId, apiKey].every(value => typeof value === 'string') ||
      !/^[a-z][a-z0-9-]*$/.test(projectId) || !/^[a-z0-9-]+\.web\.app$/.test(authDomain) ||
      authDomain === 'hiragame-f25ba.web.app' || !/^https:\/\/[a-z0-9.-]+\.(firebaseio\.com|firebasedatabase\.app)\/?$/.test(databaseURL) ||
      !/^1:\d+:web:[a-z0-9]+$/i.test(appId) || !/^AIza[\w-]+$/.test(apiKey)) {
    throw new Error('Invalid public Firebase Web settings or unsafe Hosting domain.');
  }
  if (mode !== 'local') {
    if (mode === 'ready' && projectId !== activeProject) throw new Error('Unexpected Firebase project.');
    const mapping = resolve(root, '.firebaserc');
    if (!existsSync(mapping)) throw new Error('Missing .firebaserc. Configure the kontrol-learning Hosting target first.');
    const rc = JSON.parse(readFileSync(mapping, 'utf8'));
    const sites = rc.targets?.[projectId]?.hosting?.['kontrol-learning'];
    if (!Array.isArray(sites) || sites.length !== 1 || sites[0] !== authDomain.split('.')[0]) {
      throw new Error('Expected one dedicated kontrol-learning site matching authDomain in .firebaserc.');
    }
    if (rc.projects?.[projectId] && rc.projects[projectId] !== projectId) {
      throw new Error('A Firebase alias redirects the configured project ID.');
    }
  }
  // Explicit allowlist. Never serialize the whole configuration or any environment.
  return { projectId, authDomain, databaseURL, appId, apiKey };
}

// The just recipe captures only the validated project ID. Do not print other settings.
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    process.stdout.write(mobileConfig('deploy')!.projectId);
  } catch (error) {
    console.error(error instanceof SyntaxError ? 'Invalid JSON in the local Firebase configuration.' : String(error));
    process.exitCode = 1;
  }
}
