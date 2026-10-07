import { useState } from 'react';
import { FolderPlus } from 'lucide-react';
import type { CollectionItem } from '../../../shared/workspace';
import { Confirm, ErrorMessage } from '../../components/ui';
import { useWorkspace, useWorkspaceCommand } from './api';

export function CollectionPicker({ item }: { item: CollectionItem }) {
  const query = useWorkspace(), command = useWorkspaceCommand(), [title, setTitle] = useState('');
  const collections = query.data?.collections ?? [];
  const includes = (items: CollectionItem[]) => items.some(i => i.kind === item.kind && i.id === item.id);
  async function create() {
    try {
      await command.mutateAsync({ path: '/collections', body: { title, description: '', item } });
      setTitle('');
    } catch { /* Keep the collection name and show the saved list for recovery. */ }
  }
  return <details className="collection-picker"><summary><FolderPlus size={14} />Collections{collections.some(c => includes(c.items)) ? ' · ' + collections.filter(c => includes(c.items)).length : ''}</summary>
    <div className="collection-menu"><p className="footnote">Keep this with a goal you’re working toward.</p>
      {collections.map(c => <label className="checkbox-label" key={c.id}><input type="checkbox" checked={includes(c.items)} disabled={command.isPending} onChange={e => command.mutate({ path: '/collections/' + c.id + '/items', method: 'PUT', body: { item, included: e.target.checked } })} />{c.title}</label>)}
      <label>New collection<input maxLength={200} value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Backend interview preparation" /></label>
      <button type="button" className="button secondary" disabled={!title.trim() || !query.data || command.isPending} onClick={() => void create()}>Create & add here</button>
      <ErrorMessage error={command.error ?? query.error} />
    </div></details>;
}
export function CollectionManager({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const query = useWorkspace(), command = useWorkspaceCommand();
  const [editing, setEditing] = useState(false), [title, setTitle] = useState(''), [description, setDescription] = useState(''), [removing, setRemoving] = useState(false);
  const collection = query.data?.collections.find(c => c.id === selected);
  const [editID, setEditID] = useState<string | null>(null), [revision, setRevision] = useState('');
  function editor(existing: boolean) {
    setTitle(existing ? collection!.title : ''); setDescription(existing ? collection!.description : ''); setEditID(existing ? collection!.id : null); setRevision(existing ? collection!.revision : ''); setEditing(true);
  }
  async function save() {
    try {
      const state = await command.mutateAsync({ path: '/collections' + (editID ? '/' + editID : ''), method: editID ? 'PUT' : 'POST', body: { title, description, expectedRecordRevision: revision } });
      setEditing(false); onSelect(editID ?? state.collections.at(-1)!.id);
    } catch { /* Keep form. */ }
  }
  return <section className="panel collection-manager"><div className="section-title"><div><p className="eyebrow">ORGANIZE AROUND A GOAL</p><h2>Your collections</h2></div><button className="button secondary" onClick={() => editor(false)}><FolderPlus size={15} />New collection</button></div>
    <div className="collection-chips"><button className={!selected ? 'selected' : ''} aria-pressed={!selected} onClick={() => onSelect('')}>Everything saved</button>{query.data?.collections.map(c => <button key={c.id} className={selected === c.id ? 'selected' : ''} aria-pressed={selected === c.id} onClick={() => onSelect(c.id)}>{c.title}<span>{c.items.length}</span></button>)}</div>
    {collection ? <div className="collection-description"><p>{collection.description || 'Add lessons, reading, applications, and notes using Collections on each item.'}</p><div className="actions"><button className="text-link" onClick={() => editor(true)}>Edit collection</button><button className="text-link" onClick={() => setRemoving(true)}>Remove collection</button></div></div> : !query.data?.collections.length && <p className="muted">Bring lessons, reading, applications, and practice projects together. Start with one goal.</p>}
    {editing && <form className="editor" onSubmit={e => { e.preventDefault(); void save(); }}><label>Collection name<input required maxLength={200} value={title} onChange={e => setTitle(e.target.value)} placeholder="Backend interview preparation" /></label><label>What would progress look like? <span className="muted">(optional)</span><textarea rows={2} maxLength={1000} value={description} onChange={e => setDescription(e.target.value)} placeholder="Practice system design and prepare for three interviews." /></label><div className="actions"><button className="button primary" disabled={!title.trim() || command.isPending}>Save collection</button><button type="button" className="button secondary" onClick={() => setEditing(false)}>Cancel</button></div></form>}
    {removing && collection && <Confirm title={'Remove “' + collection.title + '”?'} description="Your saved items stay in the library. Only this grouping is removed." label="Remove collection" pending={command.isPending} onCancel={() => setRemoving(false)} onConfirm={async () => { try { await command.mutateAsync({ path: '/collections/' + collection.id, method: 'DELETE', body: { expectedRecordRevision: collection.revision } }); setRemoving(false); onSelect(''); } catch { /* Show error. */ } }} />}
    <ErrorMessage error={command.error} />
  </section>;
}
