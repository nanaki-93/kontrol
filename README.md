# Kontrol

A local workspace centered on **Learning and News**, brought together in **Today**.
Read a lesson, follow a course, and catch up with a short briefing. Jobs, a saved
library, notes, clocks, Focus and Projects support those activities. React and
TypeScript provide the interface; a Node/Express server stores your data in
SQLite on this computer.

## Phone reading

[Kontrol Learning on a phone](docs/phone-learning.md) is a separate mobile
build with a private catalog, Google account access, trusted-device offline
reading and local progress. It has its own Firebase targets. Publishing is
disabled until configured. The desktop app keeps its existing local storage.
The [Hiragame review](docs/hiragame-mobile-review.md) covers the Japanese lesson
links and suggested mobile improvements.

## Getting started

On macOS, open **Kontrol.command** in the project folder. It checks Node, installs
missing dependencies, builds changed frontend files and opens your local workspace.
Keep its terminal open; press Control-C there to stop Kontrol. The same launcher
is available as `just launch` or `cd web && npm run launch`.

Install Node **22.13 or later** and [just](https://github.com/casey/just), then run these commands from the repository root.

```sh
just install
just dev
```

Open **http://127.0.0.1:4310**. The server binds to loopback and serves the interface
and API from one process. It prints the address without opening a browser.
Keep the process running while using Kontrol.

For the production frontend, run `just build`, then `just start`. These commands
are also available directly in `web/` as `npm ci`, `npm run dev`, `npm run build`
and `npm start`.

## What is included

- Guided 10/25/45-minute Today sessions, layout presets, shared goals and weekly reviews.
- [143 lessons across ten topics](docs/course-reading.md). Start with **Software Architecture Foundations** and follow a theatre booking system through twelve worked examples. Choose from 20 courses, including two reading lengths for System Design. Read in one column with static diagrams, save your place, or print a lesson, course or custom plan through the browser.
- A daily briefing with direct refresh, unread filtering, reversible story dismissal and publisher muting.
- CV-based job matching, persistent applications, comparisons, follow-up dates and relevant lesson suggestions.
- A searchable saved library, goal collections, quick notes, pinned links and configurable world clocks.
- Focus sessions linked to lessons or applications, with return links and persistent history.
- Recoverable browser drafts for notes and application edits.
- Local `.kontrol` project inspection, next-feature suggestions, completion and Undo.
- News interests, cross-publisher search, temporary [Explore topics and previews](docs/web-app.md#news-explore-try-a-direction-before-following),
  and optional RSS/Atom subscriptions.
- Jobs CV extraction, reviewed profiles, city/work filters and ranked job offers.
- Dashboard customization, optional daily local backups, JSON export and validated import.

News AI, Explore topic suggestions and Jobs analysis use your existing **PI**
installation, login and saved model; provider charges may apply. Explore sends
only enabled saved News interests for explicit topic generation. Its previews
use explicit Standard search, and following an editable interest does not search
it automatically. Configure PI before AI actions; Kontrol does not collect an
API key. See the [setup and module guide](docs/web-app.md) for configuration,
privacy, temporary-state limits and source coverage.

## Data and configuration

The default database is `web/.data/kontrol.sqlite`. Keep its WAL/SHM sidecars
with it. `KONTROL_DATA_DIR` selects an independent data directory;
`KONTROL_PORT` changes the default port. Optional PI overrides go in `web/.env`,
using [web/.env.example](web/.env.example) as a starting point. Local data,
credentials, dependencies and generated output are ignored by Git.

Settings exports version-6 web backups and imports previous web backups or
legacy macOS version-1 JSON exports into an empty workspace. Backups contain
unencrypted personal content, including extracted CV text. Reconnect project
folders separately. See [data migration and backup details](docs/web-app.md#move-existing-data).

## Development

| Command | Purpose |
| --- | --- |
| `just install` | Install the locked npm dependencies. |
| `just dev` / `just run` | Start the local development server. |
| `just build` | Check TypeScript and build the production frontend. |
| `just start` | Serve the built frontend and API. |
| `just typecheck` | Check TypeScript without building assets. |
| `just test` | Run the explicitly selected non-GUI Node test files in `web/package.json`. |
| `just check` | Run Learning tests and build the phone reader locally. |
| `just login` | Sign in to the Firebase CLI if needed. |
| `just deploy` | Check Learning and publish only its dedicated Hosting site. See [Firebase setup](docs/phone-learning.md#publish-the-learning-reader). |
| `just clean` | Remove `web/dist` and `web/coverage`. Keep local data and configuration. |

Run `just` to list commands. The aliases `just web-dev`, `just web-build`,
`just web-start` and `just web-test` remain available. Tests use in-memory or temporary databases, copied project fixtures
and injected network responses. The optional installed-PI fixture test requires
`KONTROL_TEST_PI_COMMAND` pointing to a PI executable; otherwise that test is
reported as skipped. Follow [AGENTS.md](AGENTS.md) and inspect test selections
before running them. See [validation evidence](docs/validation.md) for actual
commands and results.

Application code, schemas, tests and bundled catalogs live under [web/](web/).
The Swift/Xcode application and its build tooling have been removed. Historical
validation records remain in the [native archive](docs/archive/native/README.md).

- [Architecture and extension points](docs/web-app.md#architecture-and-extension)
- [Local project format](docs/project-format.md) and [example project](docs/examples/.kontrol/project.yaml)
- [Course format and inventory](docs/course-reading.md), [learning curriculum](docs/learning-curriculum.md), and [Go production and engineering courses](docs/go-production-course.md)
- [Third-party notices](docs/third-party-notices.md)
