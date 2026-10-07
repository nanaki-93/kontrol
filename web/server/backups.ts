import { randomUUID } from 'node:crypto';
import { mkdirSync, lstatSync, readdirSync, readFileSync, writeFileSync, renameSync, unlinkSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { z } from 'zod';
import { Store } from './store';
import { HttpError } from './errors';
import { MAX_BACKUP_BYTES } from '../shared/backup';

const policySchema = z.object({ enabled: z.boolean(), lastSuccess: z.string().nullable(), lastAttempt: z.string().nullable(), error: z.string().nullable() });
const filename = /^kontrol-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z-[a-f0-9-]{36}\.json$/;
const DAY = 86_400_000;
export class LocalBackups {
  readonly directory: string | null;
  private timer?: ReturnType<typeof setInterval>;
  constructor(private store: Store, private snapshot: () => string, private now = Date.now) {
    this.directory = store.path === ':memory:' ? null : join(dirname(store.path), 'backups');
    store.init('backupPolicy', { enabled: false, lastSuccess: null, lastAttempt: null, error: null });
    this.policy();
  }
  private policy() { return policySchema.parse(this.store.get('backupPolicy')); }
  private ensureDirectory() {
    if (!this.directory) throw new HttpError(400, 'Local backups need a workspace stored on disk.');
    mkdirSync(this.directory, { recursive: true, mode: 0o700 });
    if (!lstatSync(this.directory).isDirectory() || lstatSync(this.directory).isSymbolicLink()) throw new Error('The backup folder must be a regular directory.');
    return this.directory;
  }
  files() {
    if (!this.directory || !existsSync(this.directory)) return [];
    const directory = this.ensureDirectory();
    return readdirSync(directory).filter(name => filename.test(name)).flatMap(name => {
      const stat = lstatSync(join(directory, name));
      return stat.isFile() && !stat.isSymbolicLink() ? [{ name, bytes: stat.size, createdAt: stat.mtime.toISOString() }] : [];
    }).sort((a, b) => b.name.localeCompare(a.name));
  }
  status() {
    const policy = this.policy();
    try { return { ...policy, directory: this.directory, retention: 7, files: this.files() }; }
    catch { return { ...policy, directory: this.directory, retention: 7, files: [], error: 'Cannot read the backup folder. Check its permissions and available disk space.' }; }
  }
  configure(enabled: boolean) {
    if (enabled) this.ensureDirectory();
    this.store.set('backupPolicy', { ...this.policy(), enabled });
    if (enabled) this.tick();
    return this.status();
  }
  run() {
    const policy = this.policy(), at = new Date(this.now()).toISOString();
    let temporary: string | null = null;
    try {
      const directory = this.ensureDirectory(), json = this.snapshot();
      if (Buffer.byteLength(json) > MAX_BACKUP_BYTES) throw new Error('The workspace exceeds the 64 MB JSON backup limit. Use a full database copy instead.');
      const name = 'kontrol-' + at.replace(/[:.]/g, '-') + '-' + randomUUID() + '.json';
      temporary = join(directory, '.' + name + '.tmp');
      writeFileSync(temporary, json, { mode: 0o600, flag: 'wx', flush: true });
      renameSync(temporary, join(directory, name)); temporary = null;
      // Only this service's regular JSON files are eligible for rotation.
      for (const old of this.files().slice(7)) unlinkSync(join(directory, old.name));
      this.store.set('backupPolicy', { ...policy, lastSuccess: at, lastAttempt: at, error: null });
      return this.status();
    } catch (error) {
      if (temporary && existsSync(temporary)) unlinkSync(temporary);
      const message = error instanceof Error && error.message.includes('64 MB') ? error.message : 'Backup failed. Check available disk space and backup-folder permissions; your workspace is unchanged.';
      this.store.set('backupPolicy', { ...policy, lastAttempt: at, error: message });
      throw new HttpError(503, message);
    }
  }
  read(name: string) {
    if (!filename.test(name) || !this.files().some(file => file.name === name)) throw new HttpError(404, 'This backup is no longer available.');
    const data = readFileSync(join(this.ensureDirectory(), name), 'utf8');
    if (Buffer.byteLength(data) > MAX_BACKUP_BYTES) throw new HttpError(413, 'This backup exceeds the 64 MB import limit.');
    return data;
  }
  tick() {
    const policy = this.policy(), now = this.now();
    if (!policy.enabled || (policy.lastSuccess && now - Date.parse(policy.lastSuccess) < DAY) || (policy.lastAttempt && now - Date.parse(policy.lastAttempt) < 3_600_000)) return;
    try { this.run(); } catch { /* Failure is persisted and shown in Settings. Retry after one hour. */ }
  }
  start() { this.tick(); this.timer = setInterval(() => this.tick(), 60_000); this.timer.unref(); }
  dispose() { if (this.timer) clearInterval(this.timer); }
}
