# Kontrol Learning on a phone

This release is prepared locally. No cloud service, user account or live site
has been created or modified. The default local build deliberately disables
Google sign-in until a site is configured.

## What runs where

| Component | Contents |
| --- | --- |
| Desktop Kontrol | Existing Express and SQLite workspace on loopback, including local projects, news, applications and notes |
| Dedicated Firebase Hosting site | Only the mobile reader, public Firebase Web settings, icons and service worker |
| Private Realtime Database | One owner UID and the published reading catalog. All client writes are denied |
| Phone browser | Reading position, completed and skipped lesson IDs, selected course and optional trusted-device download |
| Hiragame | Existing independent site. Its own saves, authentication behavior and deployment stay unchanged |

The mobile catalog comes exclusively from the bundled course definitions, article
sections, diagrams and source links. It contains 143 lessons in 21 paths. The
two System Design lengths share a course card. There is no connection to the
desktop database. Browser progress does not sync with another device.

Open **Read** to continue a course, **Courses** to browse or search lesson titles,
or **Device** to manage offline access and sign out. Previous and Next move
through the chosen course. Marking a lesson read is a separate decision.

Fourteen article endings link to Japanese scenarios such as a design discussion,
a code review request or a bug report. Desktop readers have the same links
under **Lesson options**. These open Hiragame in a new browsing context and send
only the public Japanese lesson ID. Return by switching back to Kontrol.
There is no shared identity, progress exchange or link added to Hiragame.
See the [mobile review](hiragame-mobile-review.md).

## Access and offline behavior

The [database rules](../database.rules.json) evaluate the verified Google
provider and require an exact UID match at `/kontrol/ownerUid`. An absent owner
locks the library. Client reads of that owner record, the parent and unrelated
data are denied. A successful login alone grants no access. The public build
contains neither an owner email nor an administrator key.

Sign in online before downloading. **Device → Save lessons offline** saves
the library in IndexedDB for the signed-in UID. A successful online access
check renews an existing download for seven days. Offline startup requires a
persisted Firebase session and a valid download for that UID. The seven-day
period is an application policy based on the device clock. The app checks
again when connectivity returns. An online rejection locks the reader.
Signing out removes the download and keeps per-user reading progress. If the
browser blocks deletion, clear site data before handing the phone to someone else.

Use this only on a personally controlled, locked phone. An offline copy is
readable by someone with access to that browser's data. Expiry blocks normal
use in the app. It cannot remotely erase a disconnected device, and the browser
may evict local data. The service worker caches only the public shell. It
ignores sign-in callbacks, database requests and external sites.

## Reproduce the local checks

From the repository root with the web dependencies installed, Firebase CLI 15,
Node 22.13+ and a supported JDK, run the following commands.

```sh
npm --prefix web run mobile:test
npm --prefix web run mobile:build
firebase emulators:exec --only auth,database --project demo-kontrol --config firebase.emulator.json 'cd web && node --import tsx --test --test-concurrency=1 tests/mobile-rules.test.mjs tests/phone-auth.test.mjs'
```

The emulator tests use mock Google identities and local ports 19099 and 19000.
They cover missing and revoked ownership, sign-out, wrong accounts, a wrong
provider, unverified accounts and forbidden writes. The owner downloads all
143 lessons. The build tests check the Hosting boundary and service worker
using local fixtures. The private output is an escaped JSON string ready
for a single Realtime Database value in `web/.mobile-private/library.json`.
Only `web/mobile/dist` is the Hosting directory.

On 18 December 2026 the four mobile domain tests, two service worker and artifact
tests and two emulator tests passed. A second build in an isolated copy used
dummy Firebase Web settings and confirmed an extra secret field was excluded.
The predeploy check rejected an unconfigured build. The first combined
emulator run needed manual cleanup after its assertions passed. Explicitly
signing out the last test identity fixed shutdown on rerun. Real OAuth redirects,
phone layout and physical-device offline behavior were not exercised.

## Publish the Learning reader

Use `just check` to test and build Learning locally. The generated catalog stays
in `web/.mobile-private/library.json`. The only Hosting directory is
`web/mobile/dist`. The desktop dashboard has its own `just build` command.

After the [one-time setup](#one-time-firebase-setup), run `just login` if the
Firebase CLI needs authentication. The recipes use `npx` with Firebase CLI
15.39.0. Node 22.13+ in the 22 series or Node 24 is recommended.

Run `just --dry-run deploy` to inspect the commands without executing them.
When ready to publish the **live** reader, run the following from the Kontrol root.

```sh
just deploy
```

The command runs `just check`, takes the project ID from the local
`web/.mobile-private/firebase-web.json` and verifies the single
`kontrol-learning` site in `.firebaserc` against `authDomain`. It selects
`--only hosting:kontrol-learning` and passes the project ID explicitly.
The Firebase predeploy hook rechecks the CLI project, rebuilds the public
reader and tests its contents. Uncommitted changes to the reader are included.

Deploying Hosting leaves the private lesson data, database rules, owner UID,
authentication settings, desktop workspace and Hiragame unchanged. Updating
the text of lessons requires the separate private library step below.

## One-time Firebase setup

These steps describe a future authorized release. No real project bindings are
committed. A dedicated Firebase project provides the simplest isolation for
single-user authentication settings. If sharing Hiragame's Firebase project,
review project-wide authentication settings and use a separate site and a
dedicated empty database. The rules here deny access everywhere else in the
target database. Never apply them to an existing shared data store.

1. Set up a [separate Hosting target](https://firebase.google.com/docs/hosting/multisites)
   called `kontrol-learning` and a Realtime Database target called
   `kontrol-library`. Keep the local target mappings in the ignored
   `.firebaserc`. Confirm the site is different from Hiragame.
2. Register a Web app. Enable [Google sign-in](https://firebase.google.com/docs/auth/web/google-signin)
   and authorize the chosen site hostname. Follow the [redirect guidance](https://firebase.google.com/docs/auth/web/redirect-best-practices)
   for that hostname and the OAuth callback ending in `/__/auth/handler`.
   Use only the five public fields `projectId`, `appId`, `apiKey`,
   `databaseURL` and `authDomain` in `web/.mobile-private/firebase-web.json`.
   Set `authDomain` to the dedicated site's exact `.web.app` hostname.
3. Provision the owner's Google identity under administrative control. Verify
   its UID independently in Firebase Authentication. Disable self-service
   account creation and deletion once the owner is provisioned, following
   [Firebase user management](https://firebase.google.com/docs/auth/users/).
   Authentication accounts are project-wide. The database rule remains the
   authorization boundary even if another account exists.
4. Apply the deny-by-default rules to the dedicated database before publishing
   content. Set `/kontrol/ownerUid` to the verified UID with administrative
   access. Load the generated JSON string at `/kontrol/library`. Never upload a
   backup, the desktop build, the private directory or any service-account file.
5. Release only the named Hosting target. Its predeploy hook checks the project,
   dedicated site mapping and public bundle. Updating the library also requires
   updating the private database value. Removing the owner UID blocks future
   authorized downloads. See [Realtime Database rules](https://firebase.google.com/docs/database/security).
