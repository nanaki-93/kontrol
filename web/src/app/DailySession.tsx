import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { dayKey } from '../../shared/dates';
import { dailySteps, dailyStepHref, dailyStepDone } from '../../shared/daily';
import type { DailySession as Session } from '../../shared/workspace';
import { Badge, ErrorMessage, Loading } from '../components/ui';
import { useWorkspace, useWorkspaceCommand } from '../modules/workspace/api';
import { useLearning } from '../modules/learning/api';
import { useNews, useBriefingStories } from '../modules/news/api';
import { ContextFocus } from '../modules/focus/context';

const stepKind = { review: 'Review', lesson: 'Read', news: 'Briefing' } as const;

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
  const settled = steps.filter(s => done(s) || s.state === 'skipped').length;
  const patch = (index: number, state: 'done' | 'skipped' | 'ready') =>
    command.mutate({ path: '/daily-session', method: 'PATCH', body: { id: session!.id, index, state } });
  async function start() {
    try { await command.mutateAsync({ path: '/daily-session', body: { budget, day: dayKey() } }); setPlanning(false); } catch { /* Keep preview. */ }
  }
  return <section className="panel daily-session" aria-labelledby="daily-session-title">
    <div className="daily-session-head">
      <div>
        <p className="eyebrow">Daily session</p>
        <h2 id="daily-session-title">{finished ? 'Done for today. Nice work.' : showingPlan ? 'How much time do you have?' : 'Your next small step'}</h2>
      </div>
      {showingPlan ? <div className="segmented daily-budgets" role="group" aria-label="Time available">
        {([10, 25, 45] as const).map(minutes => <button key={minutes} type="button" aria-pressed={budget === minutes}
          className={budget === minutes ? 'active' : ''} onClick={() => setBudget(minutes)}>{minutes} min</button>)}
      </div> : <div className="daily-progress">
        <span>{steps.filter(done).length} of {steps.length} done{steps.some(s => s.state === 'skipped') ? ' · ' + steps.filter(s => s.state === 'skipped').length + ' skipped' : ''}</span>
        <progress aria-label="Daily session progress" max={steps.length} value={settled} />
      </div>}
    </div>
    {showingPlan && <p className="muted daily-session-intro">A short sequence of reading and news, shaped around the time you have.</p>}
    <ol className="daily-steps">{steps.map((step, index) => {
      const isDone = done(step), isCurrent = !showingPlan && index === current;
      return <li key={step.kind + step.id} className={isDone ? 'done' : isCurrent ? 'current' : step.state === 'skipped' ? 'skipped' : ''}>
        <span className="daily-step-number" aria-hidden="true">{isDone ? <Check size={14} /> : index + 1}</span>
        <div className="daily-step-body">
          <span className="daily-step-meta">{stepKind[step.kind]} · {step.minutes} min{step.state === 'skipped' && <Badge>Skipped</Badge>}</span>
          <strong>{step.title}</strong>
          {isCurrent && <div className="actions">
            <a className="button primary compact-btn" href={dailyStepHref(step)}>Open this step <ArrowRight size={14} /></a>
            {step.kind !== 'news' && <ContextFocus kind="lesson" id={step.id} minutes={step.minutes} label="Start timer" />}
            <button className="text-link" disabled={command.isPending} onClick={() => patch(index, 'done')}>Mark done</button>
            <button className="text-link" disabled={command.isPending} onClick={() => patch(index, 'skipped')}>Skip</button>
          </div>}
          {!showingPlan && (isDone || step.state === 'skipped') && step.state !== 'ready' && <button className="text-link" disabled={command.isPending} onClick={() => patch(index, 'ready')}>
            Undo {step.state === 'skipped' ? 'skip' : 'check-off'}
          </button>}
        </div>
      </li>;
    })}</ol>
    <div className="daily-session-foot">
      {showingPlan ? <div className="actions">
        <button className="button primary" disabled={!steps.length || command.isPending} onClick={() => void start()}>
          {command.isPending ? 'Preparing…' : session ? 'Replace today’s session' : 'Start session'}<ArrowRight size={15} />
        </button>
        {session && <button className="button secondary" onClick={() => setPlanning(false)}>Keep current session</button>}
        {!steps.length && <a className="text-link" href="#/learning">Choose a learning path →</a>}
        <span className="row-meta">{steps.reduce((sum, s) => sum + s.minutes, 0)} minutes planned</span>
      </div> : <button className="text-link" onClick={() => { setBudget(session.budget); setPlanning(true); }}>{finished ? 'Plan another session' : 'Adjust session'}</button>}
      <p className="footnote">A short window can start a longer lesson. Mark the lesson as read in Learning to record it.</p>
    </div>
    <ErrorMessage error={command.error} />
  </section>;
}
