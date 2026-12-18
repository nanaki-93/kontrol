import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';

test('only the configured verified Google UID can fetch the library, and no client can grant access', async () => {
  assert.equal(process.env.FIREBASE_DATABASE_EMULATOR_HOST, '127.0.0.1:19000', 'Requires the local demo database emulator');
  const environment = await initializeTestEnvironment({
    projectId: 'demo-kontrol',
    database: { host: '127.0.0.1', port: 19000,
      rules: await readFile(new URL('../../database.rules.json', import.meta.url), 'utf8') },
  });
  try {
    const account = (uid, provider = 'google.com', verified = true) =>
      environment.authenticatedContext(uid, { email_verified: verified, firebase: { sign_in_provider: provider } }).database();
    const owner = account('owner');
    const guest = environment.unauthenticatedContext().database();
    const other = account('other');
    const read = db => db.ref('kontrol/library').once('value');
    await environment.withSecurityRulesDisabled(ctx => ctx.database().ref('kontrol').set({ library: 'fixture' }));
    await assertFails(read(owner));
    await environment.withSecurityRulesDisabled(ctx => ctx.database().ref('kontrol/ownerUid').set('owner'));
    assert.equal((await assertSucceeds(read(owner))).val(), 'fixture');
    for (const denied of [guest, other, account('owner', 'password'), account('owner', 'google.com', false)]) {
      await assertFails(read(denied));
    }
    for (const db of [owner, guest, other]) {
      await assertFails(db.ref('kontrol').once('value'));
      await assertFails(db.ref('kontrol/ownerUid').once('value'));
      await assertFails(db.ref('kontrol/ownerUid').set('other'));
      await assertFails(db.ref('kontrol/library').set('modified'));
    }
    await environment.withSecurityRulesDisabled(ctx => ctx.database().ref('kontrol/ownerUid').remove());
    await assertFails(read(owner));
  } finally {
    await environment.cleanup();
  }
});
