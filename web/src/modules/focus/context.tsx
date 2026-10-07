import { Timer } from 'lucide-react';
import { useCommand } from '../../lib/api';
import { ErrorMessage } from '../../components/ui';
import { useFocusStatus } from './api';
import { useSettings } from '../settings/api';

export function ContextFocus({ kind, id, minutes, label = 'Focus on this' }: { kind: 'lesson' | 'job'; id: string; minutes?: number; label?: string }) {
  const status = useFocusStatus(), settings = useSettings(), command = useCommand(['focus', 'focus-status']);
  const duration = minutes ?? settings.data?.preferences.focusDefaultMinutes ?? 25;
  const active = status.data?.active;
  const linked = active && (kind === 'lesson' ? active.linkedLessonID === id : active.linkedJobID === id);
  return <div className="context-focus">{active ? <a className="text-link" href="#/focus"><Timer size={15} />{linked ? 'Session linked · open timer' : 'Another session is active · open timer'}</a> :
    <button type="button" className="button secondary" disabled={status.isPending || !!status.error || command.isPending} onClick={() => command.mutate({ path: '/focus', body: { minutes: duration, context: { kind, id } } })}><Timer size={15} />{command.isPending ? 'Starting…' : label + ' · ' + duration + ' min'}</button>}
    <ErrorMessage error={command.error ?? status.error} /></div>;
}
