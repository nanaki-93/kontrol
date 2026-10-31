import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

// Opt-in non-GUI authoring checks. Source comes from the catalog, not a second copy.
const catalog = JSON.parse(readFileSync(new URL('../resources/starter-catalog.json', import.meta.url), 'utf8'));
const fixtures = new URL('../tests/fixtures/go-production/', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('manifest.json', fixtures), 'utf8'));
const directory = mkdtempSync(join(tmpdir(), 'kontrol-go-lessons-'));
try {
  writeFileSync(join(directory, 'go.mod'), 'module kontrol.local/lessonfixtures\n\ngo 1.22\n');
  for (const item of manifest) {
    const lesson = catalog.lessons.find(lesson => lesson.objectiveKey === item.objective);
    const example = lesson?.reading?.sections.find(section => section.code)?.code ?? lesson?.workedExample;
    if (!example?.startsWith('package lesson\n')) throw new Error('Missing complete Go example: ' + item.objective);
    const target = join(directory, item.fixture);
    mkdirSync(target);
    writeFileSync(join(target, item.testSource ? 'worked_example_test.go' : 'worked_example.go'), example + '\n');
    copyFileSync(new URL(item.fixture + '_test.go', fixtures), join(target, 'contract_test.go'));
    if (item.sqlFixture) copyFileSync(new URL('sql_fixture.txt', fixtures), join(target, 'sql_fixture_test.go'));
  }
  process.stdout.write(`Checking ${manifest.length} catalog examples with isolated standard-library fixtures and the race detector.\n`);
  const result = spawnSync(process.env.KONTROL_TEST_GO_COMMAND || 'go', [
    'test', '-race', '-mod=readonly', '-count=1', '-timeout=60s', '-v',
    '-run', '^(TestLesson.*|FuzzParseQuantity)$', ...manifest.map(item => './' + item.fixture),
  ], {
    cwd: directory,
    env: { ...process.env, GOWORK: 'off', GOTOOLCHAIN: 'local', GOPROXY: 'off', GOSUMDB: 'off', GOCACHE: join(tmpdir(), 'kontrol-go-course-cache') },
    encoding: 'utf8', timeout: 180_000, maxBuffer: 4 * 1024 * 1024,
  });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  rmSync(directory, { recursive: true, force: true });
}
