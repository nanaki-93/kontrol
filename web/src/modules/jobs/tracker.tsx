import { useState, type FormEvent } from 'react';
import { Bookmark, Plus } from 'lucide-react';
import { z } from 'zod';
import { canonicalURL, jobSkillCandidates, relatedLessons, stageLabels, stages, type TrackedJob } from '../../../shared/workspace';
import { dayKey } from '../../../shared/dates';
import { workModeLabels } from '../../../shared/jobs';
import { Badge, DraftConflict, Empty, ErrorMessage, Loading, formatDate } from '../../components/ui';
import { useWorkspace, useWorkspaceCommand } from '../workspace/api';
import { useLearning } from '../learning/api';
import { skillDecisionSchema } from '../../../shared/workspace';
import { DraftStatus, usePersistentDraft } from '../../lib/persistent-draft';
import { ContextFocus } from '../focus/context';
import { CollectionPicker } from '../workspace/collections';
const applicationDraftSchema = z.object({ stage: z.enum(stages), notes: z.string().max(20_000), followUpOn: z.string().max(10), skills: z.array(skillDecisionSchema).max(30) });
const manualDraftSchema = z.object({ title: z.string().max(200), company: z.string().max(200), url: z.string().max(4096), location: z.string().max(1000), description: z.string().max(12_000) });

export function SaveJob({ matchID, url }: { matchID: string; url: string }) {
  const query = useWorkspace(), command = useWorkspaceCommand();
  const saved = query.data?.jobs.find(j => canonicalURL(j.job.url) === canonicalURL(url));
  return <div className="save-job">{saved ? <a className="text-link" href={'#/jobs?view=tracker&job=' + saved.id}><Bookmark size={14} />{stageLabels[saved.stage]} · Open application</a> :
    <button className="button secondary" disabled={!query.data || command.isPending} onClick={() => command.mutate({ path: '/jobs', body: { matchID } })}><Bookmark size={14} />Save opportunity</button>}<ErrorMessage error={command.error ?? query.error} /></div>;
}
function ManualJob({ onClose }: { onClose: () => void }) {
  const command = useWorkspaceCommand();
  const form = usePersistentDraft('application.new', { title: '', company: '', url: '', location: '', description: '' }, 'new', manualDraftSchema), draft = form.value, setDraft = form.edit;
  async function submit(event: FormEvent) {
    event.preventDefault();
    try { await command.mutateAsync({ path: '/jobs', body: { manual: draft } }); form.reload(); onClose(); } catch { /* Keep the entered offer. */ }
  }
  return <form className="panel editor" onSubmit={e => void submit(e)}><h2>Save a job from anywhere</h2><fieldset disabled={!form.ready || command.isPending}>
    <div className="form-grid">{(['title', 'company', 'url', 'location'] as const).map(key => <label key={key}>{({ title: 'Job title', company: 'Company', url: 'Original offer URL', location: 'Location (optional)' })[key]}<input required={key !== 'location'} type={key === 'url' ? 'url' : 'text'} maxLength={key === 'url' ? 4096 : key === 'location' ? 1000 : 200} value={draft[key]} onChange={e => setDraft({ ...draft, [key]: e.target.value })} /></label>)}</div>
    <label>Description or requirements (optional)<textarea rows={5} maxLength={12_000} value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} /></label>
    </fieldset><p className="footnote">The link and your text are saved locally. No CV or AI connection is needed; this does not fetch or submit an application.</p><DraftStatus draft={form} pending={command.isPending} />
    <ErrorMessage error={command.error} /><div className="actions"><button className="button primary" disabled={command.isPending || !form.ready}>Save opportunity</button><button type="button" className="button secondary" onClick={onClose}>Close</button>{form.dirty && <button type="button" className="text-link" disabled={command.isPending} onClick={form.reload}>Discard draft</button>}</div>
  </form>;
}
function ApplicationEditor({ record }: { record: TrackedJob }) {
  const command = useWorkspaceCommand(), learning = useLearning();
  const draft = usePersistentDraft('application.' + record.id, { stage: record.stage, notes: record.notes, followUpOn: record.followUpOn ?? '', skills: record.skills }, record.revision, applicationDraftSchema);
  const { stage, notes, followUpOn, skills } = draft.value;
  const [saved, setSaved] = useState(false);
  const candidates = jobSkillCandidates(record);
  async function submit(event: FormEvent) {
    event.preventDefault(); setSaved(false);
    try {
      const state = await command.mutateAsync({ path: '/jobs/' + record.id, method: 'PATCH', body: { stage, notes, followUpOn: followUpOn || null, skills, expectedRecordRevision: draft.revision } });
      draft.accept(draft.value, state.jobs.find(j => j.id === record.id)!.revision); setSaved(true);
    } catch { /* Keep the application draft. */ }
  }
  return <form className="editor application-editor" onSubmit={e => void submit(e)} onChange={() => setSaved(false)}><fieldset disabled={command.isPending || !draft.ready}>
    <div className="form-grid"><label>Application stage<select value={stage} onChange={e => draft.edit({ ...draft.value, stage: e.target.value as TrackedJob['stage'] })}>{stages.map(s => <option key={s} value={s}>{stageLabels[s]}</option>)}</select></label>
      <label>Follow-up date<input type="date" value={followUpOn} onChange={e => draft.edit({ ...draft.value, followUpOn: e.target.value })} /></label></div>
    <label>Application notes<textarea rows={4} maxLength={20_000} value={notes} onChange={e => draft.edit({ ...draft.value, notes: e.target.value })} placeholder="Contacts, interview preparation, and next steps" /></label>
    <div className="skill-bridge"><h3>Turn requirements into practice</h3><p className="footnote">These topics are mentioned in the offer. A missing CV detail is not evidence that you lack a skill. Confirm your experience or choose what you want to practice.</p>
      {candidates.length ? candidates.map(label => {
        const decision = skills.find(s => s.label === label)?.decision ?? 'unconfirmed';
        const lessons = decision === 'practice' && learning.data ? relatedLessons(learning.data, label) : [];
        return <div className="skill-row" key={label}><label>{label}<select value={decision} onChange={e => draft.edit({ ...draft.value, skills: [...skills.filter(s => s.label !== label), { label, decision: e.target.value as TrackedJob['skills'][number]['decision'] }] })}>
          <option value="unconfirmed">Experience not confirmed</option><option value="experienced">I have this experience</option><option value="practice">I want to practice this</option></select></label>
          {decision === 'practice' && <div className="suggested-lessons">{learning.isPending ? <Loading /> : learning.error ? <ErrorMessage error={learning.error} /> : lessons.length ? lessons.map(lesson => <a className="text-link" href={'#/learning?lesson=' + encodeURIComponent(lesson.id)} key={lesson.id}>{lesson.title} · {lesson.estimatedMinutes} min →</a>) : <p className="footnote">No matching lesson in the current catalog. Keep this topic in your preparation notes.</p>}</div>}
        </div>;
      }) : <p className="muted">No supported learning topics were identified. Add the requirements to your notes and explore the Learning catalog.</p>}
      <p className="footnote">Your draft follows you when you open a lesson. Completing a lesson records practice, not professional proficiency.</p>
    </div></fieldset><DraftStatus draft={draft} pending={command.isPending} saved={saved} />
    {draft.conflict && <DraftConflict onReload={draft.reload} onKeep={draft.keep}><p>{stageLabels[record.stage]} · Follow-up: {record.followUpOn ?? 'Not set'}</p><p className="prose-text">{record.notes || 'No notes saved'}</p><ul>{record.skills.map(skill => <li key={skill.label}>{skill.label}: {skill.decision}</li>)}</ul></DraftConflict>}
    <ErrorMessage error={command.error} /><div className="actions"><button className="button primary" disabled={command.isPending || !draft.ready || draft.conflict}>Save application</button>{draft.dirty && <button type="button" className="text-link" disabled={command.isPending} onClick={draft.reload}>Discard draft</button>}</div>
  </form>;
}
export function TrackedJobCard({ record, selected, toggle, expanded = false, comparisonFull = false }: { record: TrackedJob; selected?: boolean; toggle?: () => void; expanded?: boolean; comparisonFull?: boolean }) {
  const [open, setOpen] = useState(expanded);
  const [opened, setOpened] = useState(expanded);
  const overdue = record.followUpOn && record.followUpOn <= dayKey() && !['archived', 'offer'].includes(record.stage);
  return <article className="panel tracked-job" id={'application-' + record.id}><div className="section-title"><div><p className="eyebrow">{record.job.company}</p><h3><a href={record.job.url} target="_blank" rel="noreferrer">{record.job.title} ↗</a></h3><p className="row-meta">{record.job.location || 'Location not provided'} · Saved {formatDate(record.savedAt)}</p></div><Badge tone={overdue ? 'warning' : ''}>{stageLabels[record.stage]}</Badge></div>
    {record.fit && <p className="match-reason">{record.fit.reason}</p>}
    {record.followUpOn && <p className={overdue ? 'warning-text' : 'muted'}>{overdue ? 'Follow up: ' : 'Follow-up: '}{record.followUpOn}</p>}
    <div className="actions"><button className="button secondary" aria-expanded={open} onClick={() => { setOpen(!open); setOpened(true); }}>{open ? 'Close details' : 'Notes, preparation & next steps'}</button>
      <ContextFocus kind="job" id={record.id} label="Prepare for this application" /><CollectionPicker item={{ kind: 'job', id: record.id }} />
      {toggle && <label className="checkbox-label"><input type="checkbox" checked={!!selected} disabled={comparisonFull && !selected} onChange={toggle} />Compare</label>}</div>
    <div hidden={!open}>{opened && <><ApplicationEditor record={record} /><details><summary>Saved offer & history</summary>
      <p className="prose-text">{record.job.description || 'No description was provided.'}</p>{record.fit?.gaps.length ? <><h3>Not evidenced in your profile or needing confirmation</h3><ul>{record.fit.gaps.map(gap => <li key={gap}>{gap}</li>)}</ul></> : null}
      <p className="footnote">Saved snapshot from {record.job.source}. Check the original offer for current availability.</p><ul>{record.history.map((h, i) => <li key={i}>{stageLabels[h.stage]} · {formatDate(h.at)}</li>)}</ul>
    </details></>}</div>
  </article>;
}
function Comparison({ records }: { records: TrackedJob[] }) {
  return <div className="panel comparison"><h2>Compare saved opportunities</h2><div className="table-scroll"><table><thead><tr><th scope="col">Detail</th>{records.map(r => <th scope="col" key={r.id}>{r.job.title}<br />{r.job.company}</th>)}</tr></thead>
    <tbody>{[
      ['Stage', (r: TrackedJob) => stageLabels[r.stage]], ['Location', (r: TrackedJob) => r.job.location || 'Not stated'],
      ['Arrangement', (r: TrackedJob) => r.job.workMode === 'unknown' ? 'Not stated' : workModeLabels[r.job.workMode]],
      ['Salary', (r: TrackedJob) => r.job.salary || 'Not stated'], ['Why it fits', (r: TrackedJob) => r.fit?.reason ?? 'Not assessed'],
      ['Confirm with source', (r: TrackedJob) => r.fit?.gaps.join('; ') || 'No assessment recorded'], ['Follow-up', (r: TrackedJob) => r.followUpOn ?? 'Not set'],
    ].map(([label, value]) => <tr key={String(label)}><th scope="row">{String(label)}</th>{records.map(r => <td key={r.id}>{(value as (r: TrackedJob) => string)(r)}</td>)}</tr>)}</tbody></table></div></div>;
}
export function JobTracker() {
  const query = useWorkspace(), params = new URLSearchParams(window.location.hash.split('?')[1]);
  const [stage, setStage] = useState('all'), [due, setDue] = useState(params.get('due') === '1'), [adding, setAdding] = useState(false), [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const all = query.data?.jobs ?? [], selectedJob = params.get('job');
  const records = all.filter(r => (stage === 'all' || r.stage === stage) && (!due || (r.followUpOn && r.followUpOn <= dayKey() && !['archived', 'offer'].includes(r.stage))) &&
    (r.job.title + ' ' + r.job.company + ' ' + r.notes).toLowerCase().includes(search.toLowerCase())).sort((a, b) => Number(b.id === selectedJob) - Number(a.id === selectedJob) || b.updatedAt.localeCompare(a.updatedAt));
  function toggle(id: string) { setSelected(ids => ids.includes(id) ? ids.filter(i => i !== id) : ids.length < 3 ? [...ids, id] : ids); }
  return <><div className="toolbar"><div className="tabs" aria-label="Application stages">{['all', ...stages].map(s => <button aria-pressed={stage === s} className={stage === s ? 'active' : ''} key={s} onClick={() => setStage(s)}>{s === 'all' ? 'All' : stageLabels[s as TrackedJob['stage']]} · {s === 'all' ? all.length : all.filter(r => r.stage === s).length}</button>)}</div>
      <button className="button secondary" onClick={() => setAdding(!adding)}><Plus size={14} />Add a job link</button></div>
    {adding && <ManualJob onClose={() => setAdding(false)} />}
    <div className="toolbar filter-toolbar"><label>Search applications<input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Role, company, or your notes" /></label><label className="checkbox-label"><input type="checkbox" checked={due} onChange={e => setDue(e.target.checked)} />Follow-ups due</label>{(stage !== 'all' || due || search) && <button className="text-link" onClick={() => { setStage('all'); setDue(false); setSearch(''); }}>Clear filters</button>}</div>
    <div className="comparison-controls"><span className="row-meta">{selected.length} / 3 selected · Compare at least two offers.</span>{selected.length > 0 && <button className="text-link" onClick={() => setSelected([])}>Clear selection</button>}</div>
    <ErrorMessage error={query.error} />{selected.length > 1 && <Comparison records={all.filter(r => selected.includes(r.id))} />}
    {query.isPending ? <Loading /> : !query.data ? null : records.length ? records.map(r => <TrackedJobCard key={r.id} record={r} selected={selected.includes(r.id)} comparisonFull={selected.length >= 3} toggle={() => toggle(r.id)} expanded={r.id === selectedJob} />) : <div className="panel"><Empty title={all.length ? 'No applications match these filters.' : 'Keep your next opportunity in view.'} action={all.length ? <button className="button secondary" onClick={() => { setStage('all'); setDue(false); setSearch(''); }}>Show all applications</button> : <button className="button secondary" onClick={() => setAdding(true)}>Save your first opportunity</button>}>Save a search result or add a job link. Track applications and preparation without losing them when searches refresh.</Empty></div>}
  </>;
}
