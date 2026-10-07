import { dayKey } from '../../../shared/dates';
import { dueReviews, lessonDefinition, stageLabels } from '../../../shared/workspace';
import { Badge, ErrorMessage } from '../../components/ui';
import { useLearning } from '../learning/api';
import { useWorkspace } from './api';
import { useFocus } from '../focus/api';

export function WeeklyReview() {
  const workspace = useWorkspace(), learning = useLearning(), focus = useFocus();
  if (!workspace.data || !learning.data) return <ErrorMessage error={workspace.error ?? learning.error} />;
  const state = workspace.data, now = new Date(), start = new Date(now);
  start.setDate(start.getDate() - (start.getDay() + 6) % 7); start.setHours(0, 0, 0, 0);
  const thisWeek = (at: string) => Date.parse(at) >= start.getTime() && Date.parse(at) <= now.getTime();
  const practiced = learning.data.progress.filter(p => p.completedAt && thisWeek(p.completedAt));
  const reviews = state.reviews.flatMap(r => r.history).filter(h => thisWeek(h.at));
  const reading = state.articles.filter(a => a.savedAt && thisWeek(a.savedAt));
  const moves = state.jobs.flatMap(j => j.history.filter(h => h.stage !== 'saved' && thisWeek(h.at)).map(h => ({ job: j, ...h }))).sort((a, b) => b.at.localeCompare(a.at));
  const due = dueReviews(learning.data, state).length;
  const followups = state.jobs.filter(j => j.followUpOn && j.followUpOn <= dayKey() && !['archived', 'offer'].includes(j.stage)).length;
  return <section className="panel weekly-review"><div className="section-title"><div><p className="eyebrow">WEEK OF {start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }).toUpperCase()}</p><h2>Your weekly review</h2></div><a className="text-link" href="#/settings">Edit goals →</a></div>
    <div className="weekly-metrics"><div><strong>{practiced.length} / {state.profile.weeklyTarget}</strong><span>lessons practiced</span></div><div><strong>{reviews.length}</strong><span>recall reviews</span></div><div><strong>{reading.length}</strong><span>stories saved</span></div><div><strong>{moves.length}</strong><span>application stage changes</span></div></div>
    <progress className="weekly-progress" aria-label="Weekly lesson target" max={state.profile.weeklyTarget} value={Math.min(practiced.length, state.profile.weeklyTarget)} />
    <div className="weekly-details">{practiced.length > 0 && <div><h3>What you practiced</h3><ul>{practiced.slice(-4).map(p => <li key={p.lessonID}>{lessonDefinition(learning.data!, p.lessonID)?.title ?? p.lessonID}</li>)}</ul></div>}
      {reading.length > 0 && <div><h3>Reading to return to</h3><ul>{reading.slice(-3).map(a => <li key={a.id}><a href="#/news?view=saved">{a.article.title}</a></li>)}</ul></div>}
      {moves.length > 0 && <div><h3>Applications in motion</h3><ul>{moves.slice(0, 4).map((move, i) => <li key={i}><a href={'#/jobs?view=tracker&job=' + move.job.id}>{move.job.job.company} · {stageLabels[move.stage]}</a></li>)}</ul></div>}</div>
    <div className="actions"><Badge>{practiced.length >= state.profile.weeklyTarget ? 'Weekly learning target reached' : (state.profile.weeklyTarget - practiced.length) + ' lessons to your weekly target'}</Badge>
      <a className="text-link" href={due ? '#/learning?view=reviews' : '#/learning'}>{due ? 'Review ' + due + ' lessons' : 'Continue learning'} →</a>
      {followups > 0 && <a className="text-link" href="#/jobs?view=tracker&due=1">{followups} application follow-ups →</a>}
    </div>
    {state.collections.length > 0 && <div className="weekly-goals"><div className="section-title"><h3>Progress toward your goals</h3><a className="text-link" href="#/library">Manage collections →</a></div><div className="goal-progress-grid">{state.collections.map(collection => {
      const includes = (kind: string, id: string) => collection.items.some(i => i.kind === kind && i.id === id);
      const lessons = practiced.filter(p => includes('lesson', p.lessonID)).length;
      const recalled = state.reviews.filter(r => includes('lesson', r.lessonID)).flatMap(r => r.history).filter(h => thisWeek(h.at)).length;
      const read = state.articles.filter(a => includes('article', a.id) && a.readAt && thisWeek(a.readAt)).length;
      const applications = moves.filter(m => includes('job', m.job.id)).length;
      const notes = state.notes.filter(n => includes('note', n.id) && thisWeek(n.updatedAt)).length;
      const minutes = focus.data ? Math.floor(focus.data.sessions.filter(s => s.endedAt && thisWeek(s.endedAt) && ((s.linkedLessonID && includes('lesson', s.linkedLessonID)) || (s.linkedJobID && includes('job', s.linkedJobID)))).reduce((sum, s) => sum + s.accumulatedActiveSeconds, 0) / 60) : null;
      return <article className="goal-progress" key={collection.id}><a className="text-link" href={'#/library?collection=' + collection.id}>{collection.title} →</a><div><span>{lessons} lessons</span><span>{recalled} recall reviews</span><span>{read} stories read</span><span>{applications} application updates</span><span>{notes} notes updated</span><span>{minutes === null ? 'Focus time unavailable' : minutes + ' focused minutes'}</span></div></article>;
    })}</div><p className="footnote">This week’s activity for items currently in each collection. An item can contribute to more than one goal.</p><ErrorMessage error={focus.error} /></div>}
  </section>;
}
