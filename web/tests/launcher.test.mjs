import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, utimesSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launchPort, needsBuild } from '../scripts/launch.mjs';

// Pure preflight checks only: importing the module never starts a server or browser.
test('launcher validates loopback port configuration', () => {
  assert.equal(launchPort(), 4310); assert.equal(launchPort('4311'), 4311);
  for (const value of ['0', '80', '70000', '1.5', 'invalid']) assert.throws(() => launchPort(value));
});
test('launcher rebuilds missing or outdated frontend assets', () => {
  const root = mkdtempSync(join(tmpdir(), 'kontrol-launcher-'));
  try {
    assert.equal(needsBuild(root), true);
    for (const name of ['src', 'shared', 'public', 'dist']) mkdirSync(join(root, name));
    for (const name of ['index.html', 'package-lock.json', 'vite.config.ts', 'src/example.ts']) writeFileSync(join(root, name), 'fixture');
    writeFileSync(join(root, 'dist/index.html'), 'built');
    const later = new Date(Date.now() + 2000); utimesSync(join(root, 'dist/index.html'), later, later);
    assert.equal(needsBuild(root), false);
    const newer = new Date(later.getTime() + 2000); utimesSync(join(root, 'src/example.ts'), newer, newer);
    assert.equal(needsBuild(root), true);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
