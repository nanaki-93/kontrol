import { useEffect, useRef, useState } from 'react';

export interface Draft<T> { value: T; baseline: T; revision: string }
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
export function createDraft<T>(value: T, revision: string): Draft<T> { return { value, baseline: value, revision }; }
export function refreshDraft<T>(draft: Draft<T>, saved: T, revision: string): Draft<T> {
  if (equal(draft.value, draft.baseline) || equal(draft.value, saved)) return createDraft(saved, revision);
  // Unrelated server updates can advance the revision without replacing edits.
  if (equal(draft.baseline, saved)) return { ...draft, revision };
  return draft;
}
export function restoreDraft<T>(raw: string | null, saved: T, revision: string, valid: (value: unknown) => boolean, maxStoredLength = 250_000): Draft<T> {
  if (raw && raw.length <= maxStoredLength) try {
    const value = JSON.parse(raw);
    if (value && typeof value.revision === 'string' && value.revision.length <= 50_000 && valid(value.value) && valid(value.baseline)) {
      return refreshDraft(value as Draft<T>, saved, revision);
    }
  } catch { /* Ignore malformed local storage; retain the saved record. */ }
  return createDraft(saved, revision);
}
export function useDraft<T>(saved: T, revision: string, persistence?: { key: string | null; valid: (value: unknown) => boolean; maxStoredLength?: number }) {
  const [draft, setDraft] = useState(() => createDraft(saved, revision));
  const loaded = useRef<string | null>(null);
  const [restored, setRestored] = useState(false), [storageError, setStorageError] = useState<Error | null>(null);
  const savedKey = JSON.stringify(saved);
  useEffect(() => {
    if (persistence && !persistence.key) return;
    if (persistence?.key && loaded.current !== persistence.key) {
      let raw: string | null = null;
      try { raw = localStorage.getItem(persistence.key); } catch { setStorageError(new Error('Browser draft recovery is unavailable. Save before leaving this page.')); }
      const next = restoreDraft(raw, saved, revision, persistence.valid, persistence.maxStoredLength);
      loaded.current = persistence.key; setDraft(next); setRestored(!equal(next.value, saved));
    } else setDraft(current => refreshDraft(current, saved, revision));
  }, [savedKey, revision, persistence?.key]);
  function persist(next: Draft<T>) {
    if (!persistence?.key) return;
    try {
      if (equal(next.value, next.baseline)) localStorage.removeItem(persistence.key);
      else localStorage.setItem(persistence.key, JSON.stringify(next));
      setStorageError(null);
    } catch { setStorageError(new Error('Your draft could not be stored in this browser. Save before leaving this page.')); }
  }
  function replace(next: Draft<T>) { persist(next); setDraft(next); setRestored(false); }
  return {
    value: draft.value, baseline: draft.baseline, revision: draft.revision,
    ready: !persistence || (!!persistence.key && loaded.current === persistence.key), restored, storageError,
    dirty: !equal(draft.value, draft.baseline), conflict: !equal(draft.baseline, saved),
    edit: (value: T) => replace({ ...draft, value }),
    accept: (value: T, revision: string) => replace(createDraft(value, revision)),
    reload: () => replace(createDraft(saved, revision)),
    keep: () => replace({ ...draft, baseline: saved, revision }),
  };
}
