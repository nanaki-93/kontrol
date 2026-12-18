import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { initializeApp, deleteApp } from 'firebase/app';
import { initializeAuth, inMemoryPersistence, connectAuthEmulator, GoogleAuthProvider, signInWithCredential, signOut } from 'firebase/auth';
import { connectDatabaseEmulator, getDatabase, get, ref, goOffline } from 'firebase/database';
import { initializeTestEnvironment, assertFails } from '@firebase/rules-unit-testing';
import { projectLibrary } from '../scripts/prepare-library.ts';
import { parseLibrary } from '../mobile/mobile-library.ts';

test('simulated Google sign-in reads the complete library only for the owner', { timeout: 20000 }, async () => {
  assert.equal(process.env.FIREBASE_DATABASE_EMULATOR_HOST, '127.0.0.1:19000');
  assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, '127.0.0.1:19099');
  const projectId = 'demo-kontrol';
  const env = await initializeTestEnvironment({ projectId, database: {
    host: '127.0.0.1', port: 19000,
    rules: await readFile(new URL('../../database.rules.json', import.meta.url), 'utf8'),
  } });
  const app = initializeApp({ projectId, apiKey: 'demo-key', databaseURL: 'https://demo-kontrol.firebaseio.com' });
  const auth = initializeAuth(app, { persistence: inMemoryPersistence });
  connectAuthEmulator(auth, 'http://127.0.0.1:19099', { disableWarnings: true });
  const db = getDatabase(app);
  connectDatabaseEmulator(db, '127.0.0.1', 19000);
  const read = () => get(ref(db, 'kontrol/library'));
  const google = sub => signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({
    sub, email: sub + '@example.test', email_verified: true,
  })));
  try {
    const { user } = await google('owner');
    const book = JSON.stringify(projectLibrary());
    await env.withSecurityRulesDisabled(ctx => ctx.database().ref('kontrol').set({ ownerUid: user.uid, library: book }));
    await user.getIdToken(true);
    assert.equal(parseLibrary((await read()).val()).articles.length, 143);
    await signOut(auth);
    await assertFails(read());
    await google('unrelated');
    await assertFails(read());
  } finally {
    await signOut(auth);
    goOffline(db);
    await deleteApp(app);
    await env.cleanup();
  }
});
