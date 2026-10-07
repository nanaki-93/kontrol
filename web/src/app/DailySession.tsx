import { useState } from 'react';
import { ArrowRight, Check, Clock3 } from 'lucide-react';
import { dayKey } from '../../shared/dates';
import { dailySteps, dailyStepHref, dailyStepDone } from '../../shared/daily';
import type { DailySession as Session } from '../../shared/workspace';
import { Badge, ErrorMessage, Loading } from '../components/ui';
import { useWorkspace, useWorkspaceCommand } from '../modules/workspace/api';
import { useLearning } from '../modules/learning/api';
import { useNews, useBriefingStories } from '../modules/news/api';
import { ContextFocus } from '../modules/focus/context';

export function DailySession() {
  const workspace = useWorkspace(), learning = useLearning(), news = useNews(), command = useWorkspaceCommand();
  const [budget, setBudget] = useState<Session['budget']>(25), [planning, setPlanning] = useState(false);
  const stories = useBriefingStories(news.data, workspace.data);
  if (workspace.isPending || learning.isPending || news.isPending) return <section className="panel daily-session"><Loading /></section>;
  if (!workspace.data || !learning.data || !news.data) return <ErrorMessage error={workspace.error ?? learning.error ?? news.error} />;
  const saved = workspace.data.dailySession, session = saved?.day === dayKey() ? saved : null;
  const preview = dailySteps(learning.data, workspace.data, budget, stories.length > 0, Date.now());
  const showingPlan = !session || planning;
  const steps = showingPlan ? preview : session.steps;
  const done = (step: Session['steps'][number]) => !showingPlan && dailyStepDone(step, session!.startedAt, learning.data!, workspace.data!);
  const current = steps.findIndex(step => step.state === 'ready' && !done(step));
  const finished = !showingPlan && current < 0;
  async function start() {
    try { await command.mutateAsync({ path: '/daily-session', body: { budget, day: dayKey() } }); setPlanning(false); } catch { /* Keep preview. */ }
  }
  return <section className="panel daily-session"><div className="section-title"><div><p className="eyebrow">A LITTLE PROGRESS, EVERY DAY</p><h2>{finished ? 'You’ve made time for what matters.' : showingPlan ? 'How much time do you have?' : 'Your next small step'}</h2></div><Clock3 size={23} className="accent-text" /></div>
    {showingPlan ? <><p className="muted">A short sequence of practice and reading, shaped around your time.</p><div className="duration-presets daily-budgets" aria-label="Time available">{([10, 25, 45] as const).map(minutes => <button key={minutes} aria-pressed={budget === minutes} className={budget === minutes ? 'selected' : ''} onClick={() => setBudget(minutes)}>{minutes} min</button>)}</div></> : <div className="daily-progress"><span>{steps.filter(done).length} of {steps.length} steps done{steps.some(s => s.state === 'skipped') ? ' · ' + steps.filter(s => s.state === 'skipped').length + ' skipped' : ''}</span><progress aria-label="Daily session progress" max={steps.length} value={steps.filter(s => done(s) || s.state === 'skipped').length} /></div>}
    <ol className="daily-steps">{steps.map((step, index) => <li key={step.kind + step.id} className={done(step) ? 'done' : !showingPlan && index === current ? 'current' : ''}><span className="daily-step-number">{done(step) ? <Check size={16} /> : index + 1}</span><div><span className="eyebrow">{step.kind === 'review' ? 'RECALL' : step.kind === 'lesson' ? 'PRACTICE' : 'BRIEFING'} · {step.minutes} MIN</span><strong>{step.title}</strong>{step.state === 'skipped' && <Badge>Skipped</Badge>}
      {!showingPlan && index === current && <div className="actions"><a className="button primary" href={dailyStepHref(step)}>Open this step <ArrowRight size={15} /></a>{step.kind !== 'news' && <ContextFocus kind="lesson" id={step.id} minutes={step.minutes} label="Start timer" />}<button className="text-link" disabled={command.isPending} onClick={() => command.mutate({ path: '/daily-session', method: 'PATCH', body: { id: session!.id, index, state: 'done' } })}>Mark step done</button><button className="text-link" disabled={command.isPending} onClick={() => command.mutate({ path: '/daily-session', method: 'PATCH', body: { id: session!.id, index, state: 'skipped' } })}>Skip</button></div>}
      {!showingPlan && (done(step) || step.state === 'skipped') && step.state !== 'ready' && <button className="text-link" disabled={command.isPending} onClick={() => command.mutate({ path: '/daily-session', method: 'PATCH', body: { id: session!.id, index, state: 'ready' } })}>Undo {step.state === 'skipped' ? 'skip' : 'check-off'}</button>}
    </div></li>)}</ol>
    {showingPlan ? <div className="actions"><button className="button primary" disabled={!steps.length || command.isPending} onClick={() => void start()}>{command.isPending ? 'Preparing…' : session ? 'Replace today’s session' : 'Start my session'}<ArrowRight size={15} /></button>{session && <button className="button secondary" onClick={() => setPlanning(false)}>Keep current session</button>}{!steps.length && <a className="text-link" href="#/learning">Choose a learning path →</a>}<span className="row-meta">{steps.reduce((sum, s) => sum + s.minutes, 0)} minutes planned</span></div> : <button className="text-link" onClick={() => { setBudget(session.budget); setPlanning(true); }}>{finished ? 'Plan another session' : 'Adjust my session'}</button>}
    <p className="footnote">Practice windows can start a longer lesson. Finish a lesson in Learning to record its completion.</p><ErrorMessage error={command.error} />
  </section>;
}
