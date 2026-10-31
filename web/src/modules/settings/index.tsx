import { useState, type FormEvent, type ChangeEvent } from 'react';
import { Check, Download, Upload, HardDrive, Blocks } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import type { Preferences } from '../../../shared/schema';
import { MAX_BACKUP_BYTES, BACKUP_LIMIT_LABEL } from '../../../shared/backup';
import { api, download, useCommand } from '../../lib/api';
import { useSettings } from './api';
import { PageHeader, ErrorMessage, Loading, Badge, Confirm, DraftConflict } from '../../components/ui';
import { ProfileSettings } from '../workspace/profile';
import { clearExploreAfterImport } from '../news/explore-api';
import { useDraft } from '../../lib/draft';
import { BackupSettings } from './backups';
import { AppearanceSettings } from '../../app/appearance';

function PreferencesForm({ preferences }: { preferences: Preferences }) {
  const command = useCommand(['settings']);
  const form = useDraft(preferences, JSON.stringify(preferences)), draft = form.value, setDraft = form.edit;
  const [saved, setSaved] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault(); setSaved(false);
    if (form.conflict || command.isPending) return;
    try { await command.mutateAsync({ path: '/settings/preferences', method: 'PUT', body: draft }); form.accept(draft, JSON.stringify(draft)); setSaved(true); } catch { /* Retain draft. */ }
  }
  return <form className="panel editor" onSubmit={submit}><div className="section-title"><div><h2>Preferences</h2><p className="muted">Focus length, text size and motion.</p></div></div>
    <label>Default Focus duration <span className="muted">(minutes)</span><input type="number" required min={1} max={1440} disabled={command.isPending} value={draft.focusDefaultMinutes} onChange={e => { setSaved(false); setDraft({ ...draft, focusDefaultMinutes: Number(e.target.value) }); }} /></label>
    <p className="footnote">Changes apply to your next session. A running session keeps its duration.</p>
    <div className="form-grid"><label>Text size<select disabled={command.isPending} value={draft.textSize} onChange={e => { setSaved(false); setDraft({ ...draft, textSize: e.target.value as Preferences['textSize'] }); }}><option value="system">Standard</option><option value="large">Large</option></select></label>
      <label>Motion<select disabled={command.isPending} value={draft.reduceMotion} onChange={e => { setSaved(false); setDraft({ ...draft, reduceMotion: e.target.value as Preferences['reduceMotion'] }); }}><option value="system">Follow system</option><option value="reduce">Reduce motion</option></select></label></div>
    {form.conflict && <DraftConflict onReload={form.reload} onKeep={form.keep}><p>Focus: {preferences.focusDefaultMinutes} minutes · Text: {preferences.textSize === 'large' ? 'Large' : 'Standard'} · Motion: {preferences.reduceMotion === 'reduce' ? 'Reduced' : 'Follow system'}</p></DraftConflict>}
    <ErrorMessage error={command.error} /><div className="actions"><button className="button primary" disabled={command.isPending || form.conflict || !form.dirty}>{command.isPending ? 'Saving…' : 'Save preferences'}</button>{saved && !form.dirty && <span className="success-text" role="status"><Check size={14} /> Saved</span>}</div>
  </form>;
}
interface ImportSummary { source: string; sessions: number; lessons: number; answers: number; feeds: number }
export function SettingsPage() {
  const query = useSettings(), command = useCommand(['settings']), client = useQueryClient();
  const [error, setError] = useState<Error | null>(null), [busy, setBusy] = useState(false), [done, setDone] = useState(false);
  const [pendingImport, setImport] = useState<{ source: unknown; summary: ImportSummary } | null>(null);
  async function preview(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    setBusy(true); setError(null); setDone(false); setImport(null);
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new Error('Choose a JSON export no larger than ' + BACKUP_LIMIT_LABEL + '.');
      const source: unknown = JSON.parse(await file.text());
      const summary = await api<ImportSummary>('/settings/import/preview', 'POST', source);
      setImport({ source, summary });
    } catch (error) { setError(error instanceof SyntaxError ? new Error('This file is not valid JSON.') : error as Error); }
    finally { setBusy(false); e.target.value = ''; }
  }
  async function importRecords() {
    if (!pendingImport) return;
    setBusy(true); setError(null);
    try {
      await api('/settings/import', 'POST', pendingImport.source);
      clearExploreAfterImport(client);
      await client.invalidateQueries(); setImport(null); setDone(true);
    }
    catch (error) { setError(error as Error); } finally { setBusy(false); }
  }
  async function backup() {
    setBusy(true); setError(null);
    try { download('kontrol-web-' + new Date().toISOString().slice(0, 10) + '.json', await api('/settings/export')); }
    catch (error) { setError(error as Error); } finally { setBusy(false); }
  }
  return <div className="settings-page">
    <PageHeader title="Settings" description="Appearance, goals and your data. Everything is saved on this Mac." />
    <ErrorMessage error={query.error} />
    <section className="settings-group" aria-labelledby="settings-general">
      <h2 className="settings-group-title" id="settings-general">General</h2>
      <div className="settings-grid">
        <AppearanceSettings />
        {query.isPending ? <Loading /> : query.data && <PreferencesForm preferences={query.data.preferences} />}
      </div>
    </section>
    <section className="settings-group" aria-labelledby="settings-goals">
      <h2 className="settings-group-title" id="settings-goals">Goals &amp; interests</h2>
      <ProfileSettings />
    </section>
    <section className="settings-group" aria-labelledby="settings-data">
      <h2 className="settings-group-title" id="settings-data">Your data</h2>
      <BackupSettings />
      <div className="panel"><div className="section-title"><div><h2>Export &amp; import</h2><p className="muted">Import a Kontrol backup or a version 1 JSON export from the former macOS app. Imports require an empty workspace and are validated before anything is written.</p></div></div>
        <div className="actions"><button className="button secondary" onClick={() => void backup()} disabled={busy}><Download size={16} /> Export backup</button><label className={'button secondary file-button ' + (busy ? 'disabled' : '')}><Upload size={16} /> Import JSON<input type="file" accept=".json,application/json" disabled={busy} onChange={e => void preview(e)} /></label></div>
        <p className="footnote">Backups include goals, collections, your daily session, briefing preferences, saved articles and notes, lesson bookmarks and reviews, application history, follow-up dates, learning, Focus, news interests, feeds, Jobs and preferences. Jobs includes extracted CV text and your reviewed profile. Records from earlier versions are retained. Reconnect project folders separately. Credentials are excluded. Backups contain personal content as unencrypted plain text.</p>
        <ErrorMessage error={error ?? command.error} />{busy && <p role="status" className="muted">Working with your data…</p>}
        {pendingImport && <><div className="import-stats">{Object.entries(pendingImport.summary).map(([key, value]) => <div key={key}><span className="row-meta">{key}</span><strong>{value}</strong></div>)}</div>
          <Confirm title="Import these records?" description="The import will be rejected if this workspace already contains personal work." label="Import records" pending={busy} onConfirm={() => void importRecords()} onCancel={() => setImport(null)} /></>}
        {done && <div className="success-note" role="status"><Check size={16} /> Import complete. Your saved work is ready on Today.</div>}
      </div>
    </section>
    <section className="settings-group" aria-labelledby="settings-about">
      <h2 className="settings-group-title" id="settings-about">About</h2>
      <div className="settings-grid">
        <div className="panel settings-note"><Blocks size={20} className="accent-text" /><h3>Arrange Today</h3><p className="muted">Choose which modules you see, change their width, and put them in the order that makes sense to you.</p>
          <a className="button secondary" href="#/?customize=1">Customize Today</a></div>
        <div className="panel settings-note"><HardDrive size={20} className="accent-text" /><h3>Local by design</h3><p className="muted">Your data stays on this computer. Connected project files stay in their original folders. The server listens on this Mac only; no cloud sync or remote access is configured.</p><Badge tone="success">No account required</Badge></div>
      </div>
      <details className="panel disclosure about-details"><summary>How Kontrol works</summary>
        <p className="muted">Kontrol 0.1. The learning catalog is bundled and works offline. Previously generated lessons can be imported; creating new AI lessons is not supported.</p>
        <p className="muted">News includes cross-source discovery and optional AI web search. AI search uses your existing PI login and model to interpret specific interests. Check the PI connection in News; standard search needs no key.</p>
        <p className="muted">Jobs uses the same PI connection to analyze an uploaded CV and match retrieved job offers to your reviewed profile, work arrangements, employment types and cities.</p>
        <p className="muted">Open Kontrol.command in the project folder to build and launch Kontrol. Keep its terminal open while you work; press Control-C there to stop it.</p>
      </details>
    </section>
  </div>;
}
