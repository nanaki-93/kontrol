import { useDraft } from './draft';
import { useSettings } from '../modules/settings/api';
import { ErrorMessage } from '../components/ui';

export function usePersistentDraft<T>(name: string, saved: T, revision: string, schema: { safeParse: (value: unknown) => { success: boolean } }, maxStoredLength?: number) {
  const settings = useSettings();
  const draft = useDraft(saved, revision, { key: settings.data ? 'kontrol.draft.' + settings.data.instanceID + '.' + name : null, valid: value => schema.safeParse(value).success, maxStoredLength });
  return { ...draft, storageError: draft.storageError ?? settings.error };
}
export function DraftStatus({ draft, pending = false, saved = false }: {
  draft: { ready: boolean; restored: boolean; dirty: boolean; storageError: Error | null }; pending?: boolean; saved?: boolean;
}) {
  return <div className="draft-status"><span className={saved && !draft.dirty ? 'success-text' : 'row-meta'} role="status">
    {!draft.ready ? 'Loading your draft…' : pending ? 'Saving…' : draft.dirty ? draft.storageError ? 'Unsaved changes' : draft.restored ? 'Draft restored · save when ready' : 'Draft kept in this browser · not yet saved' : saved ? 'Saved' : 'Changes stay here until you save.'}
  </span><ErrorMessage error={draft.storageError} /></div>;
}
