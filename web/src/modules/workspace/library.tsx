import { useState } from 'react';
import { lessonDefinition, stageLabels } from '../../../shared/workspace';
import { PageHeader, Empty, Loading, ErrorMessage, Badge } from '../../components/ui';
import { useLearning } from '../learning/api';
import { ArticleList } from '../news/articles';
import { useWorkspace } from './api';
import { NoteCard, NoteEditor } from './notes';
import { SaveLesson } from '../learning/journey';
import { CollectionManager, CollectionPicker } from './collections';

export function LibraryPage() {
  const query = useWorkspace(), learning = useLearning(), [search, setSearch] = useState(''), [kind, setKind] = useState('all'), [adding, setAdding] = useState(false);
  const [collectionID, setCollectionID] = useState(new URLSearchParams(window.location.hash.split('?')[1]).get('collection') ?? '');
  if (query.isPending) return <Loading />;
  if (!query.data) return <ErrorMessage error={query.error} />;
  const state = query.data, match = (text: string) => text.toLowerCase().includes(search.trim().toLowerCase());
  const collection = state.collections.find(c => c.id === collectionID);
  const contains = (type: string, id: string) => !collectionID || !!collection?.items.some(i => i.kind === type && i.id === id);
  function selectCollection(id: string) { setCollectionID(id); setSearch(''); setKind('all'); history.replaceState(null, '', '#/library' + (id ? '?collection=' + encodeURIComponent(id) : '')); }
  const loadingLessons = ['all', 'lessons'].includes(kind) && (state.savedLessons.length > 0 || state.collections.some(c => c.items.some(i => i.kind === 'lesson'))) && learning.isPending;
  const articles = ['all', 'reading'].includes(kind) ? state.articles.filter(a => (a.savedAt || a.notes.trim() || state.collections.some(c => c.items.some(i => i.kind === 'article' && i.id === a.id))) && contains('article', a.id) && match(a.article.title + ' ' + a.article.source + ' ' + a.article.summary + ' ' + a.notes)) : [];
  const jobs = ['all', 'jobs'].includes(kind) ? state.jobs.filter(j => contains('job', j.id) && match(j.job.title + ' ' + j.job.company + ' ' + j.job.description + ' ' + j.notes)) : [];
  const lessonIDs = [...new Set([...state.savedLessons, ...state.collections.flatMap(c => c.items.filter(i => i.kind === 'lesson').map(i => i.id))])];
  const lessons = learning.data && ['all', 'lessons'].includes(kind) ? lessonIDs.flatMap(id => {
    const definition = lessonDefinition(learning.data, id), attempt = learning.data.attempts.find(a => a.lessonID === id);
    const title = definition?.title ?? attempt?.completedContentSnapshot?.title ?? learning.data.terminalRecords.find(t => t.lessonID === id)?.title ?? id;
    const reading = definition?.reading ?? attempt?.completedContentSnapshot?.reading;
    const body = reading
      ? [reading.introduction, ...reading.sections.flatMap(s => [s.heading, s.body, s.code ?? ''])].join(' ')
      : definition?.explanation ?? attempt?.completedContentSnapshot?.explanation ?? 'Historical content unavailable';
    return contains('lesson', id) && match(title + ' ' + body) ? [{ id, title }] : [];
  }) : [];
  const notes = state.notes.filter(n => contains('note', n.id) && (kind === 'all' || kind === 'notes' || n.kind === kind) && match(n.title + ' ' + n.body + ' ' + (n.url ?? '')));
  const count = articles.length + jobs.length + lessons.length + notes.length;
  return <><PageHeader title="Saved library" description="Reading, lessons, opportunities, and your own notes in one searchable place."
    action={<button className="button secondary" onClick={() => setAdding(!adding)}>{adding ? 'Close editor' : 'Add note or link'}</button>} />
    <CollectionManager selected={collectionID} onSelect={selectCollection} />
    {adding && <div className="panel"><NoteEditor onClose={() => setAdding(false)} /></div>}
    <div className="toolbar filter-toolbar"><label className="library-search">Search your library<input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Titles, publishers, notes, descriptions…" /></label><Badge>{loadingLessons ? 'Loading saved lessons…' : count + ' results'}</Badge>{(search || kind !== 'all') && <button className="text-link" onClick={() => { setSearch(''); setKind('all'); }}>Clear filters</button>}</div>
    <nav className="tabs page-tabs library-tabs" aria-label="Library filters">{['all', 'reading', 'lessons', 'jobs', 'notes', 'link', 'project'].map(tab => <button key={tab} className={kind === tab ? 'active' : ''} aria-pressed={kind === tab} onClick={() => setKind(tab)}>{tab === 'link' ? 'Pinned links' : tab === 'project' ? 'Practice projects' : tab === 'all' ? 'Everything' : tab}</button>)}</nav>
    <ErrorMessage error={query.error ?? learning.error} />
    {loadingLessons && <Loading />}
    {articles.length > 0 && <section className="panel"><h2>Saved reading</h2>{articles.map(a => <div key={a.id}><ArticleList articles={[a.article]} />{a.notes && <p className="prose-text reading-note-excerpt">Your notes: {a.notes}</p>}</div>)}</section>}
    {lessons.length > 0 && <section className="panel"><h2>Saved lessons</h2><ul className="simple-list">{lessons.map(lesson => <li key={lesson.id}><a className="text-link" href={'#/learning?lesson=' + encodeURIComponent(lesson.id)}>{lesson.title} →</a><SaveLesson lessonID={lesson.id} /></li>)}</ul></section>}
    {jobs.length > 0 && <section className="panel"><h2>Opportunities</h2><ul className="simple-list">{jobs.map(j => <li key={j.id}><a className="list-link" href={'#/jobs?view=tracker&job=' + j.id}><strong>{j.job.title}</strong><span className="row-meta">{j.job.company} · Open application</span></a><div className="actions"><Badge>{stageLabels[j.stage]}</Badge><CollectionPicker item={{ kind: 'job', id: j.id }} /></div></li>)}</ul></section>}
    {notes.map(note => <NoteCard key={note.id} note={note} />)}
    {!count && !loadingLessons && !(kind === 'lessons' && learning.error) && <div className="panel"><Empty title={collectionID && !collection ? 'This collection is no longer available.' : search.trim() || kind !== 'all' ? 'No saved items match these filters.' : collection ? 'Give this goal a starting point.' : 'A home for things worth keeping.'}
      action={collectionID && !collection ? <button className="button secondary" onClick={() => selectCollection('')}>Show everything saved</button> : search.trim() || kind !== 'all' ? <button className="button secondary" onClick={() => { setSearch(''); setKind('all'); }}>Clear filters</button> : <div className="actions centered">{collection && <button className="button secondary" onClick={() => selectCollection('')}>Choose from saved items</button>}<a className="button secondary" href="#/learning">Explore Learning</a><a className="button secondary" href="#/news">Read your briefing</a></div>}>{collection ? 'Use Collections on any saved item to add it to this goal.' : 'Save a story, lesson, or opportunity, or capture your first note.'}</Empty></div>}
  </>;
}
