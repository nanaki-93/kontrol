import { initializeApp, type FirebaseOptions } from 'firebase/app';
import { getAuth, getRedirectResult, GoogleAuthProvider, onAuthStateChanged, signInWithRedirect, signOut } from 'firebase/auth';
import { get, getDatabase, goOffline, goOnline, ref } from 'firebase/database';
import { openDB } from 'idb';
import { parseLibrary, type Library } from './mobile-library';
import { offlineWindow, permittedOffline, type OfflineCopy } from './progress';

export type Access =
  | { mode: 'checking' | 'signin' | 'disabled' | 'locked'; message?: string }
  | { mode: 'reading'; uid: string; library: Library; offline: boolean; expires?: number };

async function device() {
  return openDB('kontrol-phone-v1', 1, { upgrade(db) { db.createObjectStore('downloads'); } });
}
async function loadCopy(): Promise<OfflineCopy | undefined> {
  const db = await device();
  try { return await db.get('downloads', 'book'); } finally { db.close(); }
}
async function storeCopy(copy?: OfflineCopy) {
  const db = await device();
  try {
    if (copy) await db.put('downloads', copy, 'book');
    else await db.delete('downloads', 'book');
  } finally { db.close(); }
}

// No password, owner email, admin credential or lesson data belongs in the public shell.
export function createAccess(config: FirebaseOptions, show: (state: Access) => void) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = getDatabase(app);
  let generation = 0;
  let expiry: number | undefined;
  let current: OfflineCopy | undefined;
  let error = '';

  async function clearDownload() {
    try { await storeCopy(); }
    catch { error = 'Device storage is unavailable. Clear site data to remove any remaining download.'; }
  }
  async function logout() {
    ++generation;
    current = undefined;
    window.clearTimeout(expiry);
    goOffline(db);
    show({ mode: 'checking' });
    await clearDownload();
    try { await signOut(auth); }
    catch { show({ mode: 'locked', message: 'Sign-out failed. Retry before leaving this device.' }); }
  }

  async function check() {
    const ticket = ++generation;
    window.clearTimeout(expiry);
    current = undefined;
    const user = auth.currentUser;
    show({ mode: 'checking' });
    if (!user) {
      await clearDownload();
      if (ticket === generation) show({ mode: 'signin', message: error });
      return;
    }
    const uid = user.uid;
    const copy = await loadCopy().catch(() => undefined);
    if (ticket !== generation) return;
    if (!navigator.onLine) {
      if (permittedOffline(copy, uid, Date.now()) && copy) {
        try {
          const expires = copy.savedAt + offlineWindow;
          const library = parseLibrary(copy.payload);
          expiry = window.setTimeout(() => void check(), Math.max(0, expires - Date.now()));
          show({ mode: 'reading', uid, offline: true, library, expires });
          return;
        } catch { /* Discard an unreadable download. */ }
      }
      if (copy) await clearDownload();
      if (ticket === generation) show({ mode: 'locked', message: 'Connect to verify access and download the latest lessons.' });
      return;
    }
    // Never use local data to override an online denial.
    try {
      await user.getIdToken(true);
      if (ticket !== generation) return;
      goOnline(db);
      const payload = (await get(ref(db, 'kontrol/library'))).val();
      if (ticket !== generation) return;
      const library = parseLibrary(payload);
      current = { uid, savedAt: Date.now(), payload };
      let expires: number | undefined;
      if (copy?.uid === uid) {
        try {
          await storeCopy(current);
          expires = current.savedAt + offlineWindow;
        } catch { await clearDownload(); }
      } else if (copy) await clearDownload();
      if (ticket !== generation) return;
      expiry = window.setTimeout(() => void check(), Math.max(0, current.savedAt + offlineWindow - Date.now()));
      show({ mode: 'reading', uid, offline: false, library, expires });
    } catch (e) {
      if (ticket !== generation) return;
      const reason = String(e);
      if (/permission[ _-]?denied|user-disabled|user-token-expired|invalid-user-token/i.test(reason)) {
        error = 'Access is restricted to the configured Google account.';
        await logout();
      } else {
        show({ mode: 'locked', message: 'Could not verify access. Check the connection and try again.' });
      }
    } finally {
      if (ticket === generation) goOffline(db);
    }
  }

  onAuthStateChanged(auth, () => void check());
  void getRedirectResult(auth).catch(() => {
    if (!auth.currentUser) show({ mode: 'signin', message: 'Google sign-in did not finish. Try again.' });
  });
  window.addEventListener('online', () => void check());
  window.addEventListener('pageshow', e => { if (e.persisted) void check(); });

  return {
    logout, check,
    async login() {
      error = '';
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      try { await signInWithRedirect(auth, provider); }
      catch { show({ mode: 'signin', message: 'Unable to open Google sign-in. Check your connection.' }); }
    },
    async download() {
      const book = current;
      if (!book || auth.currentUser?.uid !== book.uid || !navigator.onLine) throw new Error('Connect to save');
      await storeCopy(book);
      if (current !== book) { await clearDownload(); throw new Error('Access changed'); }
      return book.savedAt + offlineWindow;
    },
    remove: () => storeCopy(),
  };
}
export type Controls = ReturnType<typeof createAccess>;
