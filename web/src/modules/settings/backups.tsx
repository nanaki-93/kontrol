import { useState } from 'react';
import { Download, HardDrive, Check } from 'lucide-react';
import { api, download, useCommand, useResource } from '../../lib/api';
import { ErrorMessage, Loading } from '../../components/ui';

interface BackupStatus { enabled: boolean; lastSuccess: string | null; lastAttempt: string | null; error: string | null; directory: string | null; retention: number; files: { name: string; bytes: number; createdAt: string }[] }
export function BackupSettings() {
  const query = useResource<BackupStatus>('backups', '/settings/backups', 60_000), command = useCommand(['backups']);
  const [downloading, setDownloading] = useState(false), [error, setError] = useState<Error | null>(null);
  const status = query.data;
  async function getBackup(name: string) {
    setDownloading(true); setError(null);
    try { download(name, await api('/settings/backups/' + encodeURIComponent(name))); } catch (error) { setError(error as Error); } finally { setDownloading(false); }
  }
  return <section className="panel backup-settings"><div className="section-title"><div><h2>Local backups</h2><p className="muted">Automatic daily copies of your workspace on this Mac.</p></div><HardDrive size={20} className="accent-text" /></div>
    {query.isPending ? <Loading /> : status && <><div className="backup-health"><span className={'status-dot ' + (status.error || !status.lastSuccess ? 'offline' : '')} /><div><strong>{status.lastSuccess ? 'Last successful backup' : 'Create your first recovery copy'}</strong><p className="row-meta">{status.lastSuccess ? new Date(status.lastSuccess).toLocaleString() : 'A saved copy lets you recover earlier work.'}</p></div>{status.lastSuccess && !status.error && <Check size={18} />}</div>
      <label className="checkbox-label"><input type="checkbox" checked={status.enabled} disabled={command.isPending || !status.directory} onChange={e => command.mutate({ path: '/settings/backups', method: 'PUT', body: { enabled: e.target.checked } })} />Back up automatically once a day</label>
      <p className="footnote">While Kontrol is running, keep the latest {status.retention} copies. Missed backups are made when you next start it. Browser drafts are included after you save them to the workspace.</p>
      <div className="actions"><button className="button secondary" disabled={!status.directory || command.isPending} onClick={() => command.mutate({ path: '/settings/backups' })}><HardDrive size={15} />{command.isPending ? 'Saving…' : 'Back up now'}</button>{status.files[0] && <button className="text-link" disabled={downloading} onClick={() => void getBackup(status.files[0].name)}><Download size={14} />Download latest copy</button>}</div>
      <ErrorMessage error={status.error} />
      <details className="backup-details"><summary>Backup location & recovery</summary><p className="break-word">{status.directory ?? 'Available when this workspace is stored on disk.'}</p><p className="footnote">Copies include your personal content and CV text as plain JSON. Download a copy to another drive for protection against disk failure. To restore, launch a separate empty workspace with KONTROL_DATA_DIR and use Import JSON below.</p>
        {status.files.length > 0 && <ul className="simple-list">{status.files.map(file => <li key={file.name}><span>{new Date(file.createdAt).toLocaleString()}<span className="row-meta"> · {(file.bytes / 1024).toFixed(0)} KB</span></span><button className="text-link" disabled={downloading} onClick={() => void getBackup(file.name)}>Download</button></li>)}</ul>}
      </details></>}
    <ErrorMessage error={query.error ?? command.error ?? error} />
  </section>;
}
