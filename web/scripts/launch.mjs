import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const webRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export function launchPort(value = '4310') {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('KONTROL_PORT must be between 1024 and 65535.');
  return port;
}
export function needsBuild(root) {
  const output = resolve(root, 'dist/index.html');
  if (!existsSync(output)) return true;
  const built = statSync(output).mtimeMs;
  const changed = path => statSync(path).isDirectory() ? readdirSync(path).some(name => changed(resolve(path, name))) : statSync(path).mtimeMs > built;
  return ['src', 'shared', 'public', 'index.html', 'package-lock.json', 'vite.config.ts'].some(name => changed(resolve(root, name)));
}
async function launch() {
  const [major, minor] = process.versions.node.split('.').map(Number);
  if (major < 22 || (major === 22 && minor < 13)) throw new Error('Install Node.js 22.13 or later, then open Kontrol again.');
  if (existsSync(resolve(webRoot, '.env'))) process.loadEnvFile(resolve(webRoot, '.env'));
  const origin = 'http://127.0.0.1:' + launchPort(process.env.KONTROL_PORT);
  const probe = async () => {
    try {
      const response = await fetch(origin + '/api/settings', { headers: { 'X-Kontrol-Client': 'web' }, signal: AbortSignal.timeout(1000) });
      if (!response.ok) throw new Error('Another service is using ' + origin + '. Choose a different KONTROL_PORT.');
      const data = await response.json();
      if (typeof data.instanceID !== 'string') throw new Error('Another service is using this port.');
      // Never open a different workspace merely because it uses the same port.
      const dbPath = resolve(process.env.KONTROL_DATA_DIR ?? resolve(webRoot, '.data'), 'kontrol.sqlite');
      if (!existsSync(dbPath)) throw new Error('Another workspace is running on this port. Choose another KONTROL_PORT.');
      const { DatabaseSync } = await import('node:sqlite');
      const db = new DatabaseSync(dbPath, { readOnly: true });
      try {
        const row = db.prepare('SELECT value FROM documents WHERE key = ?').get('instanceID');
        if (!row || JSON.parse(row.value) !== data.instanceID) throw new Error('Another workspace is running on this port. Choose another KONTROL_PORT.');
      } finally { db.close(); }
      return true;
    } catch (error) {
      if (error instanceof TypeError || error.name === 'TimeoutError') return false;
      throw error;
    }
  };
  const open = () => {
    if (process.argv.includes('--no-open')) return;
    const command = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'explorer.exe' : 'xdg-open';
    const browser = spawn(command, [origin], { stdio: 'ignore' });
    browser.on('error', () => console.log('Open ' + origin + ' in your browser.'));
  };
  if (await probe()) { console.log('Kontrol is already running at ' + origin); open(); return; }
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  if (!existsSync(resolve(webRoot, 'node_modules/tsx/dist/cli.mjs'))) {
    console.log('Installing Kontrol’s locked dependencies…');
    const result = spawnSync(npm, ['ci'], { cwd: webRoot, stdio: 'inherit' });
    if (result.status !== 0) throw new Error('Dependency installation failed. Check your connection and try again.');
  }
  if (needsBuild(webRoot)) {
    console.log('Preparing Kontrol…');
    const result = spawnSync(npm, ['run', 'build'], { cwd: webRoot, stdio: 'inherit' });
    if (result.status !== 0) throw new Error('The build failed. The details are above; your saved workspace is unchanged.');
  }
  const child = spawn(process.execPath, [resolve(webRoot, 'node_modules/tsx/dist/cli.mjs'), 'server/index.ts', '--production'], { cwd: webRoot, stdio: 'inherit' });
  child.on('error', error => { console.error(error.message); process.exitCode = 1; });
  child.on('exit', code => { process.exitCode = code ?? 0; });
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(signal, () => child.kill(signal));
  for (let count = 0; count < 40; count++) {
    if (child.exitCode !== null) throw new Error('Kontrol stopped before it was ready.');
    if (await probe()) { console.log('Keep this terminal open. Press Control-C to stop Kontrol.'); open(); return; }
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  child.kill('SIGTERM'); throw new Error('Kontrol did not become ready. Check the startup messages above.');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) launch().catch(error => { console.error(error.message); process.exitCode = 1; });
