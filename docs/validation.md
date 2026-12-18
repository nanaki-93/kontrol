# Web validation history

These dated checkpoints preserve the commands, failures, repairs and results as
originally recorded. They describe the implementation at each checkpoint, not
current requirements. Follow [AGENTS.md](../AGENTS.md) for validation policy and
the [web guide](web-app.md) for current behavior.

## Validation evidence — 2026-12-18 · Learning deployment command

- `just --fmt --check`, `just typecheck`, `just build` and `git diff --check` passed.
  Launcher, server, dashboard test and cleanup commands were inspected with
  `just --dry-run`.
- `npm --prefix web run mobile:test` passed five tests. A local build without
  a Firebase configuration produced a sign-in-disabled reader. Both
  `node --test tests/phone-shell.test.mjs` checks passed in `web/`.
- `just --dry-run deploy` showed the named Hosting target. In an isolated copy,
  `just --set firebase_cli "$work/bin/npx --yes firebase-tools@15.39.0" deploy`
  used a local argument-checking stub and dummy web settings. Missing settings
  and a Hiragame site mapping stopped the recipe before the stub ran.
  A mismatched `GCLOUD_PROJECT` also failed the predeploy check.
  With a matching site the stub received exactly one call for
  `--only hosting:kontrol-learning --project demo-kontrol` and ran the
  `mobile:ready` hook locally. Both artifact tests passed. The private catalog
  remained outside Hosting. No real sign-in, deployment or database change occurred.

## Validation evidence — 2026-12-18 · architecture and classic reading, catalog v16

The [course guide](course-reading.md) describes 20 authored course cards and
21 reading paths. All 143 lessons appear in the syllabuses. Each has a figure
and an **In brief** section. An inventory check compared the documented lesson
counts and minutes with the ordered catalog for every path.

### Commands from the repository root

```sh
cd web
node --import tsx --test tests/learning-client.test.ts tests/domain.test.ts tests/workspace-domain.test.ts tests/api.test.ts
npm run build
node --import tsx --test tests/daily-workflow.test.ts tests/workspace-api.test.ts
```

- All 78 tests in the first group passed. Coverage includes chapter order,
  the System Design routes, current and historical editions, shared credit,
  resume and skip decisions, the print document model, updates and backups.
- TypeScript checking and the Vite production build passed.
- All 20 tests in the second group passed. These include the daily reading
  flow, custom plan revisions and persistence in an isolated SQLite store.
  Neither test group reported failures or skips.

### Worked examples and reading checks

- Extracted all 18 new Java listings into a temporary directory, compiled
  with `javac --release 21` and compared each program’s output with its
  published result. All matched. The settings example used cached Spring
  Boot 4.0.3 dependencies. A separate comparison of the compiled inputs with
  the published code used lesson titles after the first comparison tried
  to read catalog objective keys from drafts that contain only a slug.
- Exercised the reservation SQL against a disposable PostgreSQL 18.6 fixture.
  Checked the last available tickets, a sold-out retry, mismatched buyer and
  quantity, and the released hold. Production data was untouched.
- The print checks verify ordering, sources, diagrams, code, the selected
  edition and exclusion of private responses without rewriting progress.
  No app, browser UI or native print dialog was operated. Visual pagination
  and generated PDF output were outside these non-interactive checks.

## Validation evidence — 2026-11-19 · catalog v13, focused edition across all 125 lessons

Catalog v13 rewrites the remaining 122 lessons to the focus contract in
[the lesson focus review](lesson-focus-review.md) and updates the three v12 pilots, so that all
125 lessons teach one subject with one running example. All 125 concept maps are regenerated in
`web/src/modules/learning/focused-visuals.ts`, and the course copy in `web/shared/workspace.ts`
is revised where it described v11 content. No server, schema or reader code changed. See
[the course-format guide](course-reading.md#catalog-v13-the-focused-edition-across-all-125-lessons).

The work was validated on a copy of the working tree in a Linux container (Node 22.23.4,
Go 1.24.7, OpenJDK 21, PostgreSQL 16.15, Redis 7.0.15, Python 3.13, gcc 13.3), because the
checked-out `node_modules` contain macOS binaries. No application was launched and production
`web/.data` was not read or written.

From `web/`, after the change:

```sh
npx tsc --noEmit                                           # exit 0
npm test                                                   # 467 tests: 465 pass, 0 fail, 2 skipped (PI fixture tests)
npx vite build --outDir /tmp/kontrol-dist --emptyOutDir    # built; web/dist was not rewritten
npm run test:go-lessons                                    # all twelve fixtures ok
git diff --cached --check                                  # clean, from the repository root
```

The first `npm test` run after integration failed six tests, all on the same assertion: they
expected catalog version 12 and the bundle is now 13. The expected value was updated and the
suite passed. One test was added, *version-twelve upgrades deliver the focused edition while
keeping finished reading and notes*: it builds a v12 store in which two lessons still carry
their previous edition, one finished and one in progress with notes, and checks that the
upgrade installs the new definitions, leaves the finished attempt and its pinned edition
unchanged, moves the lesson in progress to the new edition with its notes, and leaves topic
choices unchanged.

Content checks, run over the integrated catalog:

- An authoring validator checked every lesson against the mechanical rules of the contract:
  required fields, fixed title, six to eight sections (nine for case studies), last heading
  "In brief", exactly one diagram section, one to three code blocks, 1,100 to 2,000 words
  (2,500 for case studies), no LaTeX, URLs or exclamation marks in prose, at most 14 bold
  phrases, one table and one callout per text, the four-mechanism summary shape, two to eight
  https references, and a concept map of four to seven nodes. All 125 pass with no warnings.
- 241 italic cross-references resolve to an existing lesson title; none refers to a title that
  no longer exists. No lesson contains "next chapter" or "previous chapter".
- Word counts are 1,221 to 2,174 per lesson, median 1,593, 201,256 in total.

Lesson examples. Each lesson was written by one pass and reviewed by a separate pass against
the contract and primary documentation. Go examples were run on Go 1.24.7 (`gofmt -l`,
`go vet`, `go test`), and the twelve lessons with fixtures compile against
`web/tests/fixtures/go-production`. Java examples were compiled and run on OpenJDK 21. SQL was
run on PostgreSQL 16.15, Redis commands and Lua scripts on Redis 7.0.15, and the Python and C
examples with Python 3.13 and gcc 13.3; output shown in comments comes from those runs.

Not executed, reviewed against documentation or source only: all Kotlin code (no Kotlin
compiler was available in the container, and downloading one was not permitted), Spring and
JUnit code, Kafka clients, Kubernetes manifests and `kubectl` output, PromQL and Prometheus
rules, Terraform, Dockerfiles, AWS CLI and IAM policies, k6 scripts, MySQL transcripts,
`govulncheck` and async-profiler output. The lessons label these listings as illustrative or
as reviewed and not executed.

Not done: no GUI, accessibility, screenshot or live-application check, per `AGENTS.md`. The
rendering of the new lessons in the reader was not looked at; the reader code is unchanged and
the lessons use only constructs it already rendered in v11 and v12 (paragraphs, lists, tables,
callouts, code blocks with `// ❌` / `// ✅` or `-- ❌` / `-- ✅` markers, one concept map).

## Validation evidence — 2026-11-18 · catalog v12, Japan career course removed and focused edition started

Catalog v12 removes the Japan career course (`japan-career-move`, topic `career`, eight
lessons) and rewrites three lessons to the focus contract in
[the lesson focus review](lesson-focus-review.md): `engineering.reasoning.invariants`,
`design.traffic.load-balancing` and `java.collections.key-contract`. `syncCatalog` now retires
bundled content that a newer catalog no longer contains, and a retired course ID in a saved
profile parses as no course. See
[the course-format guide](course-reading.md#catalog-v12-japan-career-course-removed-and-the-focused-edition).

The work was validated on a copy of the working tree in a Linux container (Node 22.23.4,
Go 1.24.7, OpenJDK 21), because the checked-out `node_modules` contain macOS binaries. No
application was launched. Production `web/.data` was not written; it was queried read-only to
list reading progress.

Baseline before any change, from `web/`:

```sh
npx tsc --noEmit        # exit 0
npm test                # 465 tests: 463 pass, 0 fail, 2 skipped (PI fixture tests)
```

After the change, from `web/`:

```sh
npx tsc --noEmit                                   # exit 0
npm test                                           # 466 tests: 464 pass, 0 fail, 2 skipped
npx vite build --outDir /tmp/kontrol-dist          # built; web/dist was not rewritten
npm run test:go-lessons                            # all twelve fixtures ok
git diff --check                                   # clean, from the repository root
```

`npm run build` was replaced by `tsc --noEmit` plus a Vite build into a temporary directory so
that the validation copy's `web/dist` stayed untouched; the launcher rebuilds changed frontend
files on the next start.

Test changes: catalog counts (125 lessons, ten topics, version 12), the v9 and v10 upgrade
fixtures without the career objectives, the per-lesson word floor lowered from 1,850 to 1,000
for focused editions, and one new test, *version-eleven upgrades retire the Japan career course
while keeping history, notes, and other content*. It builds a v11 store with a career topic, a
finished career lesson, an opened one, one with notes, and a lesson the bundle never seeded, and
checks that the upgrade removes the topic and its lessons, keeps the finished lesson and the
notes in history, forgets the merely opened one, and leaves everything else unchanged.

Lesson examples: the Go power-of-two-choices balancer was checked with `gofmt -l`, `go vet` and
a unit test of the selection frequency. Both Java examples in the HashMap lesson were compiled
and run; the commented results (`null`, `false`, `null`, `1`, `true`, `2`, and `pool-7`,
`pool-7`, `UnsupportedOperationException`) and the bucket numbers 14 and 8 are that run's
output on OpenJDK 21. The `JdbcClient` fragment in the invariants lesson was reviewed by reading
and not compiled. Envoy's outlier-detection defaults and the gRPC re-resolution behaviour named
in the load-balancing lesson were checked against the Envoy API reference and the gRPC
write-ups published by Datadog and Jamf on 18 November 2026.

Not done: no GUI, accessibility, screenshot or live-application check, per `AGENTS.md`. The 122
lessons not yet rewritten still contain the v11 text, including LaTeX formulas the reader shows
as raw symbols.

## Validation evidence — 2026-11-11 · catalog v11, first-principles textbook edition and structured prose reader

Catalog v11 reworks all 133 lessons across all eleven topics and fourteen courses
into reading-native first-principles textbook chapters (`296,900` prose words;
`2,002–2,887` words per chapter, median `2,174`, `136` Markdown comparison/state
tables, `335` callout blocks, and `279` code/SQL/config/trace blocks). Reader
updates add code-safe Markdown tables, `> ` callouts, `###` subheadings, nested
inline code inside bold/italic tokens, plain-mode rendering for non-source model
blocks, `computer-science-backend` in `GOAL_COURSE_IDS`, and 47 new SVG concept
maps (`jvm-architecture-visuals.ts` and `go-quality-visuals.ts`) so all 133
lessons have authored `LESSON_VISUALS` entries. See
[the course-format guide](course-reading.md#catalog-v11-first-principles-textbook-edition-across-all-eleven-topics).

Selected non-GUI validation from `web/` (production `web/.data` untouched):

```sh
npx tsc --noEmit
npm test
npm run build
npm run test:go-lessons
git diff --check   # from the repository root
```

- TypeScript (`tsc --noEmit`): **passed**. Vite production build: **passed**.
  `git diff --check`: **passed**.
- `npm test` (the 22 explicitly selected non-GUI test files in `web/package.json`):
  **exit 0; 465 tests, 463 passed, 0 failed, 0 cancelled, 2 skipped** (the two
  optional installed-PI fixture tests without `KONTROL_TEST_PI_COMMAND`). New
  unit assertions cover `parseLessonProseBlocks` (tables with `|` inside inline
  code and `\|` escapes, alignments, `###` subheadings, multi-paragraph `> `
  callouts, lists), expanded `inferLessonLanguage` (`C`, `JSON`, `kubectl`, SQL
  in JVM/Go lessons), 133/133 `LESSON_VISUALS` geometry, and a version-10 → 11
  catalog upgrade test verifying preserved historical `pinnedContent`, attempts,
  progress, and Today slots alongside `>= 1,850` words per upgraded chapter.
- Go lesson harness (`npm run test:go-lessons`): **12 packages passed with
  `-race`** (extracting the first code section of each compiled Go lesson from
  catalog v11).
- Authoring validator (`validate-lesson.mjs --all`): **133/133 lessons passed**
  (6–9 specific headings, 1,850–3,150 prose words, 1 diagram section, 1–4 code
  sections, `>= 1` valid Markdown table, `>= 2` callouts, 4-mechanism summary
  `> 1,250` chars, `>= 2` https primary links, banned assessment/interview
  wording checks, and Japan career `31 October 2026` / individual-decision
  checks).

Initial failures and repairs recorded during implementation:

- The first `npm run typecheck` reported `TS17002` at
  `src/modules/learning/journey.tsx:63` (`</ul>` closing an `<ol>` branch in
  `LessonProse`); corrected to `</ol>`, after which `tsc --noEmit` passed.
- An early authoring check failed on `lessonSources({ attribution })` in the
  scratch validator (expecting a plain `string`) and caught an intermediate JSON
  syntax error in one draft before re-authoring; both were fixed prior to
  compiling catalog v11.

No application, browser, dev server, GUI/AX check, screenshot comparison, or
manual journey was run or required. Non-Go code, SQL, configuration, and
quantitative traces were validated structurally and source-reviewed rather than
executed against live external engines.

## Validation evidence — 2026-11-08 · catalog v10, System Design rebuilt as a deep reading course

Catalog v10 rewrites thirteen System Design lessons and adds nine (133 lessons,
eleven topics, fourteen courses); `design-mastery` now has 25 lessons in seven
chapters and `system-design` nine. See
[the course-format guide](course-reading.md#catalog-v10-system-design-rebuilt-as-a-deep-reading-course).
Other changes: concept maps for all 22 lessons in
`web/src/modules/learning/system-design-visuals.ts` (replacing the four inline
foundations maps), better code-language labels in `inferLessonLanguage`, and
`syncCatalog` now refreshes the display names of bundled subtopics and concepts
(the `arch.interview` subtopic is renamed "Architecture case studies").

Each lesson JSON passed an authoring validator before merging: 6–10 sections with
specific headings, ≥ 2,400 words of prose, one diagram section, 1–4 code sections,
single-line paragraphs and renderer-supported markup only, no assessment or
interview wording, a four-mechanism legacy summary, 3–10 https sources, and
concept-map geometry (unique positions in a 3 × 3 grid, valid edges). Hashes were
computed with the canonical function.

Selected non-GUI validation from `web/` (isolated cloud copy of the repository,
no production data):

```sh
npx tsc --noEmit
npm test
npm run build
npm run test:go-lessons
git diff --check   # from the repository root
```

- TypeScript: **passed**. Vite build: **passed**. `git diff --check`: **passed**.
- `npm test`: **exit 0; 463 tests, 461 passed, 0 failed, 0 cancelled, 2 skipped**
  (the two optional installed-PI fixture tests, skipped without
  `KONTROL_TEST_PI_COMMAND`). Updated assertions cover 133 lessons, catalog
  version 10, 24 System Design lessons, and a new version-9 → 10 upgrade test that
  keeps a completed rewritten lesson's saved edition, attempts, progress and Today
  choices while adding the new lessons, concepts and subtopics. New
  `inferLessonLanguage` assertions cover SQL with `FROM` lines, Lua, Java,
  `postgresql.conf` and HTTP blocks.
- Go lesson harness: **12 packages passed** (unchanged Go examples).
- The first full `npm test` run in the isolated copy reported 3 failures in
  `tests/projects-persistence.test.ts` because `docs/examples/.kontrol` had not been
  copied; after copying the fixture, the run above passed. A first targeted run
  also failed four learning tests that the change had to update (lesson counts,
  topic totals, a skill-suggestion term matched by a lesson objective, and legacy
  assessment fields on rewritten lessons); those were fixed as described in the
  course-format guide.

Lesson code was exercised while authoring and reviewing, outside the app: SQL on a
temporary PostgreSQL 16 server (PostgreSQL 18's `uuidv7()` replaced by
`gen_random_uuid()`), Go with `go build`/`go vet`, the Redis Lua token bucket on
Redis 7.0.15, Java on JDK 21; Kotlin was compiled against stubs or reviewed by
reading. No application, browser, dev server, hosted UI test, screenshot
comparison or manual journey was run.

## Validation evidence — 2026-10-31 · UI refresh: light/dark design system and Learning hierarchy

The stylesheet was rebuilt as layered files under `web/src/styles/` with one
light/dark token set (System, Light or Dark in Settings; a top-bar toggle). The
eight "vibes", surface styles, backdrops and the Vibe Studio were removed; an
earlier vibe choice maps to its light or dark mode. Learning gained distinct
sections (Continue, Courses for your goal, Lesson catalog), status icons in every
list, grouped catalog rows, course cards with progress rings and numbered
chapters, and a reader with numbered, ruled sections. Today was reduced to a
glance strip, the daily session, **Up next**, goal courses and modules; hidden
modules now stay hidden until **Show hidden** is chosen. News, Jobs, Settings
and the other pages adopt the same components; unused legacy CSS was dropped.

Selected non-GUI validation from `web/` after the changes (isolated copy):

```sh
npx tsc --noEmit
npm test
npm run build
npm run test:go-lessons
```

Results: TypeScript passed; `npm test` reported **462 tests, 460 passed,
0 failed, 0 cancelled, 2 skipped** (the two optional installed-PI fixture tests,
skipped without `KONTROL_TEST_PI_COMMAND`); the Vite production build passed;
the Go lesson fixtures passed. At the user's request, page screenshots were
reviewed from a disposable copy running against a throwaway database with
fake feeds; no production data was used. That visual review is design evidence,
not a validation gate.

## Validation evidence — 2026-10-31 · catalog v9, Japan career course and Learning/Today UI

Catalog v9 adds 24 reading-native lessons (124 total, eleven topics) and two
courses (fourteen total): **Moving to Japan as a Software Engineer** and
**Backend Deep Dives**. Learning and Today gained goal-course progress, richer
lesson rows, an all-topics view, an "In this lesson" outline, readable concept-map
labels, a phone layout for concept maps and code, and italic rendering. See
[the course-format guide](course-reading.md#catalog-v9-japan-career-course-and-backend-deep-dives).

Baseline before changes (isolated copy, same commands): TypeScript and Vite build
passed; `npm test` reported **461 tests, 456 passed, 0 failed, 3 cancelled,
2 skipped**. The three cancellations were in `tests/news-ai.test.ts`: a test that
awaited only an `AbortSignal.timeout()` deadline let Node's event loop drain
(that timer is unreferenced), so the runner cancelled it and its two siblings.
The tests now hold a referenced interval while awaiting such a deadline.

Selected non-GUI validation from `web/` after the changes:

```sh
npx tsc --noEmit
npm test
npm run build
npm run test:go-lessons
```

- TypeScript: **passed**. Vite build: **passed**.
- `npm test`: **exit 0; 462 tests, 460 passed, 0 failed, 0 cancelled, 2 skipped**
  (the installed-PI fixture skips, as before). Updated assertions cover 124 lessons,
  eleven topics, catalog version 9, a version-8 → 9 upgrade that preserves saved
  progress, attempts and discovery choices, reading-native lessons without legacy
  assessment fields, course membership for every lesson, and the career-topic
  wording rule.
- Go lesson harness: **12 packages passed** (unchanged examples).
- New lesson JSON was checked with an authoring validator (structure, four parsed
  mechanisms, ≥ 650 words of prose, a code section, a diagram section, concept-map
  geometry, banned assessment phrasing). Hashes were computed with the canonical
  function and re-verified for all 124 lessons by the existing test.

Screenshots of an isolated server (`KONTROL_DATA_DIR` in a temporary directory,
no production data) were used for design review only; they are not a release gate.

## Validation evidence — 2026-10-29 · explanatory course edition

Catalog v8 provides authored reading chapters for all 100 lessons and revised
introductions, assumed knowledge, and chapter summaries for all twelve courses.
Every lesson now belongs to at least one syllabus. Reader prose totals 42,865
words, excluding example code. See [the course-format guide](course-reading.md).

Selected non-GUI validation from `web/`:

```sh
node --import tsx --test tests/domain.test.ts tests/learning-client.test.ts \
  tests/workspace-domain.test.ts tests/api.test.ts tests/workspace-api.test.ts \
  tests/daily-workflow.test.ts tests/jobs-domain.test.ts
npm run build
npm run test:go-lessons
```

- Final selected suite: **107 passed, 0 failed, 0 skipped**. Covers chapter and
  syllabus coverage, hashes, readable legacy editions, current/saved edition
  selection, preserved historical pins, explicit restoration, completion without
  assessment evidence, and chapter-preserving export/import.
- Final TypeScript/Vite build: **passed**.
- Go harness: **20 named tests and eight fuzz seeds passed across twelve
  packages with `-race`**. The harness now extracts the code from the authored
  reading document, the same example source shown by the reader.
- Inline Python resource comparison against the pre-edit catalog: **passed**.
  All 100 IDs, objective keys, concept ownership, prerequisites, format/source,
  and legacy explanation/example/exercise/reference/checklist fields are
  unchanged; every content version advances once. Checked reading strings for
  unexpected control characters and local links in the updated guides.
- `git diff --check`: **passed**.

Final logs: `/private/tmp/kontrol-course-tests.log` and
`/private/tmp/kontrol-course-build.log`. Go results are recorded in the tool
output for `npm run test:go-lessons`.

Initial failures and repairs remain part of the evidence:

- The first build found missing optional section-property types and outdated
  reading-model test assertions. A subsequent build found an overly narrow
  inferred Set type in the catalog coverage test. These were corrected; the
  final build passed.
- The first four-file test selection reported **42 passed / seven failed**:
  five daily-workflow API fixtures could not bind temporary loopback sockets
  under the sandbox, one missing-history assertion exposed a null/undefined
  mismatch, and one topic-suggestion assertion exposed dependence on old lesson
  wording. Loopback fixtures subsequently ran under permitted isolated execution.
- The next seven-file selection reported **105 passed / one failed**. A targeted
  workspace run then reported **eight passed / one failed** for the remaining
  Performance-topic ranking case. Suggestions now include stable topic names and
  objective metadata and prefer matching topics. The targeted rerun passed all
  nine tests; the final expanded seven-file run passed all 107.
- An initial `tsx -e` read-only course inventory command was blocked by its IPC
  socket (`EPERM`). `node --import tsx` performed the same inventory successfully
  without that CLI socket.

No GUI, presentation, screenshot, native-input, or live-app validation was run
or deferred. Tests used isolated fixtures and databases; production data was not
opened or modified. Java/Kotlin examples were source-reviewed, not compiled
against a dependency matrix. SQL fixtures validate adapter control flow with a
fake driver; numerical and distributed-system histories remain teaching models,
not measured benchmarks, database isolation proofs, or executed cloud changes.
Historical diagram specifications remain current frontend resources rather than
being embedded in saved content editions. Imported catalogs remain independent.

## Validation evidence — 2026-10-28 · lesson audit and deep CS

Catalog v7 has 100 lessons, ten topics, and twelve courses. Reviewed the 88 prior
lessons and corrected teaching content in 35 definitions; added twelve reading-only
CS lessons, their concept maps, a 21-lesson advanced course, and four CS steps in
the now 30-lesson Japan senior course. See [the audit](lesson-audit.md) and
[course guide](computer-science-course.md) for scope and model limitations.

Selected non-GUI validation from `web/`:

```sh
node --import tsx --test tests/domain.test.ts tests/learning-client.test.ts \
  tests/workspace-domain.test.ts tests/api.test.ts tests/workspace-api.test.ts \
  tests/daily-workflow.test.ts tests/jobs-domain.test.ts
npm run build
npm run test:go-lessons
```

- Selected domain/resource/API suite: **101 passing, 0 failing, 0 skipped**.
  Covers the full catalog's reading projection, specific visuals, source parsing,
  new CS reading-only fields, course order, v5/v6 catalog upgrades, retained
  historical evidence, existing workspace/API contracts, and job suggestions.
- TypeScript/Vite production build: **passed**.
- Isolated Go harness: **20 named tests and eight fuzz seeds passed in twelve
  packages with `-race`**, using Go 1.27.1. The new GET-adapter fixture checks
  exactly-at-limit/oversized bodies, parent cancellation, failed reads, and body
  closure without network sockets. It compiles the current catalog source rather
  than a separate implementation copy.
- `python3 /private/tmp/kontrol-cs-resource-check.py`: **passed**. Checked 100 unique
  IDs/objectives, ten topic counts, stable IDs/concept ownership for all 88 prior
  lessons, unchanged legacy exercise/check fields, correct version increments
  for 35 revised definitions, hashes for revised/new content, complete reading
  fields, primary-link presence, no accidental control characters, and local
  documentation targets. Report: `/private/tmp/kontrol-cs-resource-audit.json`.
- `git diff --check`: **passed** at repository root.

Logs: `/private/tmp/kontrol-cs-tests-complete.log`,
`/private/tmp/kontrol-cs-build-complete.log`, and
`/private/tmp/kontrol-cs-go-tests.log`.

Initial failures and corrections:

- The first selected five-file command ran in the sandbox and reported **69
  passing / five failing** because daily-workflow fixtures could not listen on
  127.0.0.1 (`EPERM`). The permitted temporary-loopback execution subsequently
  passed the seven explicitly selected files. Initial evidence remains in
  `/private/tmp/kontrol-cs-domain-tests.log`; it is not relabeled as a pass.
- The first resource check stopped at `go.testing.case-design.v1` because its
  attribution had bare official domains rather than clickable HTTP(S) URLs.
  **43 existing attributions** now expose primary links. API-anchor parsing also
  preserves balanced parentheses while stripping attribution punctuation; pure
  parser regression assertions passed in the selected suite.
- A proposed Microsoft linearizability paper URL returned **404** during source
  review. The new quorum/CAP lesson uses the successfully retrieved
  Gilbert/Lynch paper instead. A Brown-hosted paper fetch timed out and was not
  treated as verified. Link presence/syntax checks do not claim a live HTTP check
  of every historical external source.

No app was launched or driven. No GUI, AX, keyboard/focus, browser journey,
screenshot, or component-presentation checks were run or deferred. No production
store, cloud resource, or real customer data was used. Java/Kotlin snippets were
source-reviewed, not compiled against a dependency matrix. CS examples are
worked models rather than executable database isolation/crash or consensus
proofs. SQL Go fixtures use a fake driver, heap fixtures check ownership, and
shutdown fixtures do not exercise live connection draining. No exploratory fuzz
campaign, load/heap benchmark, or live deployment was run.

## Validation evidence — 2026-10-28 · reading-only Learning

Corrected the Learning flow to the user's explicit reading-only requirement.
Removed response forms, exercise prompts, self-check tasks, solution-reveal
controls, recall UI, diagram prediction questions, diagram mode/node button rows,
split layout, and required-project entry points. The reader retains explanations,
diagrams, code, and completed case-study walkthroughs in one column. Sources,
secondary actions, and old saved notes are in disclosures. Lessons, Courses, and
History replace the larger navigation/overview surface; course outlines and phases
collapse until relevant. Existing content IDs, snapshots, answers, review records,
and progress remain in storage.

Reading completion now records reading without synthesizing reference-reveal or
self-check timestamps. The explicit legacy acknowledgment/reveal APIs remain for
compatibility. Old recall URLs open a lesson reader; old daily review links point
to reading. A course identifier preserves the course the reader opened, even if
another track or custom plan is active. The preference is recorded in AGENTS.md
and the current guides to prevent assessment UI being reintroduced.

Validation used these explicitly selected non-GUI files from `web/`:

```sh
node --import tsx --test tests/domain.test.ts tests/learning-client.test.ts \
  tests/workspace-domain.test.ts tests/api.test.ts tests/workspace-api.test.ts \
  tests/daily-workflow.test.ts
```

Result: **70 passing, 0 failing, 0 skipped**. Fixtures cover the reading projection
across all 88 lessons, exclusion of assessment fields, removal of diagram prompt
metadata, course/return-route preservation, legacy review URL conversion, explicit
course versus followed/custom plan navigation, completion without a response or
assessment, retained historical answers, snapshots and exports, and prior domain/
persistence contracts. These are source/domain/resource/HTTP checks; no React
render, component-presentation, browser, or screenshot test was run.

`npm --prefix web run build` passed TypeScript and Vite production generation.
Repository-root `git diff --check` and local Markdown-target checks passed.
An initial npm invocation ran at the repository root (which has no package.json)
and did not execute validation. An intermediate typecheck found imports and a
checkpoint assertion left behind by removed UI; these were repaired before the
passing build and test runs. These failures are retained as evidence.

Logs: `/private/tmp/kontrol-reading-tests.log` and
`/private/tmp/kontrol-reading-build-final.log` (an earlier build is retained in
`/private/tmp/kontrol-reading-build.log`). Production data was not opened or
modified. No app was launched or driven, and no GUI journey, accessibility,
keyboard, or screenshot checks were run or required. Go source examples were
unchanged; their earlier isolated authoring results remain historical evidence.


## Validation evidence — 2026-10-28 · production Go and engineering courses

Catalog v6 adds twelve Go and six Engineering Depth lessons, each with an authored
concept map, primary references, scenario, reference walkthrough, and self-checks.
The Go course has 32 lessons in seven phases; Engineering Depth has eleven in four.
Existing path and lesson IDs remain valid. A discovered recommendation bug was
corrected: followed-course order now takes precedence over discovery-slot order,
while started work and active custom plans keep their existing priority.

Validation used Node 26.12.1 and Go 1.27.1 on darwin/arm64. Commands ran from `web/`:

```sh
node --import tsx --test tests/domain.test.ts tests/learning-client.test.ts \
  tests/workspace-domain.test.ts tests/api.test.ts tests/workspace-api.test.ts \
  tests/daily-workflow.test.ts tests/jobs-domain.test.ts
npm run test:go-lessons
npm run build
node --check scripts/validate-go-lessons.mjs
```

- The selected Node regression run passed **96 tests, 0 failures, 0 skips**, using
  isolated data and approved temporary loopback fixture listeners.
- The opt-in Go command extracted **eleven catalog worked examples** into temporary
  packages and passed **17 named contract tests and a fuzz target's eight seeds**
  with `-race`. Module-network access and automatic toolchain downloads were off.
  Its declared fixture set uses standard-library code, fake SQL drivers, request
  recorders, deterministic worker coordination, and in-memory data. No live app,
  listener, database, broker, or cloud service is driven by these Go fixtures.
- After the final body-ownership and diagram-label edits, the three selected pure
  Node files reran with **33 passing, 0 failures, 0 skips**, and the eleven Go
  example packages reran successfully with `-race`. The JSON helper now also closes
  the owned body when rejecting its media type; the fixture checks that path.
- Final `npm run build` and script syntax check passed. Local Markdown targets,
  catalog/path counts, and repository-root `git diff --check` passed.

The first pure Node run reported **29 passing and 1 failing**: the first Go course
step was skipped because a later discovery-slot lesson was preferred. The order
fix and a dedicated out-of-slot regression case address that failure. One test-file
append used an incorrect relative path and wrote no file; it was corrected before
the final runs. Failures remain evidence, not successful checks.

Logs: `/private/tmp/kontrol-go-course-regression.log`,
`/private/tmp/kontrol-go-course-fixtures-final.log`,
`/private/tmp/kontrol-go-course-unit-final.log`, and
`/private/tmp/kontrol-go-course-build-final.log`. Earlier Go/build logs remain at
`/private/tmp/kontrol-go-course-fixtures.log` and
`/private/tmp/kontrol-go-course-build.log`.

Scope limits: fake SQL tests establish Go control flow, not PostgreSQL isolation,
SQL/schema correctness, real lock contention, or broker semantics. Shutdown tests
check ownership/budgets without exercising real connection drain. Heap tests
establish ownership, not a numeric memory improvement. Fuzz seeds ran; an
exploratory fuzz campaign, compiler-version matrix, load/heap benchmark,
vulnerability scan, deployment, GUI journey, screenshot comparison, accessibility,
and native keyboard validation were not run or required. Production data and
stored profiles/custom plans were untouched. See the [course guide](go-production-course.md).


## Validation evidence — 2026-10-27 · learning review and DevOps curriculum

Follow-up personalization after the learner confirmed Java/Kotlin/Spring and
English-speaking international teams: the existing Japan path ID now includes
JVM transaction/task/coroutine boundaries, all ten DevOps lessons, reliable
writes and safe evolution, and an English RFC/design-defense capstone. Updated
the learning roadmap and web guide. `node --import tsx --test
tests/workspace-domain.test.ts` passed **7 tests, 0 failures, 0 skips**;
`npm run build` passed TypeScript and the production build after these changes.
Path tests verify that foundations remain the entry point, every referenced
objective exists, phase order matches the sequence, and the complete DevOps
track is included. Production profiles and custom study plans were untouched.


Reviewed and extended the bundled learning catalog from version 4 / 56 lessons to
version 5 / 70 lessons across eight topics. Added 14 authored concept maps,
restored the recall view, added optional solution reveal and a persistent response
editor, revised learning paths and skill suggestions, and corrected the original
Go cancellation example to propagate worker errors. See [learning-review.md](learning-review.md).

Validation used Node 26.12.1. Commands ran from `web/` unless stated otherwise.
The explicitly selected non-GUI regression command was:

```sh
node --import tsx --test \
  tests/domain.test.ts tests/learning-client.test.ts \
  tests/workspace-domain.test.ts tests/api.test.ts \
  tests/workspace-api.test.ts tests/daily-workflow.test.ts \
  tests/jobs-domain.test.ts
```

Final result: **93 passing, 0 failing, 0 skipped**. Coverage includes catalog
synchronization and stable lesson IDs, preserved completed content and answers,
new-topic queue capacity, path/objective links and starting order, primary-source
link parsing, configuration language labels, content fingerprints for the new
lessons, diagram node/edge references, escaped large-draft recovery, optimistic
answer revisions, recall scheduling, and backup/import round trips. These are
domain, resource, persistence, and HTTP fixture tests, not browser/component tests.

`npm run build` passed after final source changes: TypeScript and Vite production
assets. Repository-root `git diff --check` passed. A Python local-link check
confirmed that local Markdown targets exist in README.md, docs/web-app.md,
docs/learning-curriculum.md, and docs/learning-review.md. The check did not assert
remote availability or compare rendered pages. Primary documentation and the
employer postings linked in the learning review were opened during authoring.

The revised Go cancellation reference was extracted into an isolated standard
library fixture at `/private/tmp/kontrol-learning-go-review/`, with a Report type,
injected fetch implementation, and `httptest` recorder. The following command
ran from the repository root:

```sh
GOCACHE=/private/tmp/kontrol-learning-go-cache GOTOOLCHAIN=local \
  go -C /private/tmp/kontrol-learning-go-review test \
  -run 'Test(Success|WorkerErrorReturnsPromptly|CancellationReachesWorker)$' \
  -count=1 -v .
```

All **3 selected Go tests passed**: success produces its report, a worker error
returns promptly without exposing the dependency error, and cancellation reaches
the worker. The fixture has no network listener. This does not validate all Go,
Java, Kotlin, or configuration examples in the catalog.

Initial failures and repairs are retained as evidence:

- The initial `./node_modules/.bin/tsx --test ...` failed before test execution
  because the sandbox blocked its IPC socket (`listen EPERM`).
- The initial `node --import tsx --test ...` run reported 55 passing and 31
  failing tests. Loopback fixture listeners were blocked by the sandbox, and
  three assertions still expected the old catalog counts or absent Kubernetes
  coverage. A Node native assertion also occurred after blocked fixture setup.
  Counts/coverage expectations were updated and the same non-GUI fixture command
  reran with approved loopback access, producing 93 passing tests after the new
  resource/draft tests were added.
- A focused intermediate pure-test run reported 29 passing and 1 failing test:
  normalizing CI/CD to the general word delivery also matched notification
  lessons. The alias now remains specific to the CI/CD lesson.
- One typecheck failed because new source/CSS writes used repository-relative
  paths from `web/`; those writes were corrected before subsequent passing
  typechecks/builds. Two later commands used an absent temporary working
  directory or root-relative test paths and did not execute their intended
  validations; the corrected commands and passing results are recorded above.

Final Node/build logs are retained in
`/private/tmp/kontrol-learning-review-node-final.log` and
`/private/tmp/kontrol-learning-review-build-final.log`. Earlier failures remain
in the task transcript; they are not relabelled as successful checks.

Production data was neither opened nor modified. No app or browser was launched,
and no GUI journey, screenshot comparison, accessibility, or native keyboard
validation was run or required. The build produces local frontend assets; no
packaging, signing, notarization, publication, or distribution approval is claimed.


## Validation evidence — 2026-10-08 · daily workflow and local recovery

Implemented guided 10/25/45-minute sessions, contextual Focus, browser draft
recovery, direct briefing refresh and explicit feedback, goal collections with
weekly activity, a user-invoked launcher, and opt-in rotating local backups.
Version-6 exports preserve the additions; versions 1–5 and native version 1 remain
accepted. Existing uncommitted work was retained.

Validation used Node 25.8.2. Commands ran from `web/` unless stated otherwise.
The explicitly selected regression command was:

```sh
node --import tsx --test \
  tests/domain.test.ts tests/api.test.ts tests/projects-persistence.test.ts \
  tests/news-discovery.test.ts tests/news-ai.test.ts tests/news-api.test.ts \
  tests/news-pi.test.ts tests/news-pi-cli.test.ts tests/jobs-domain.test.ts \
  tests/jobs-api.test.ts tests/jobs-client.test.ts tests/workspace-domain.test.ts \
  tests/workspace-api.test.ts tests/learning-client.test.ts tests/news-domain.test.ts \
  tests/news-explore-domain.test.ts tests/news-explore.test.ts \
  tests/news-explore-api.test.ts tests/news-explore-client.test.ts \
  tests/daily-workflow.test.ts tests/local-backups.test.ts tests/launcher.test.mjs
```

Results and repairs:

- The initial `tsx --test` invocation was blocked by sandbox IPC permissions
  (`listen EPERM`). It did not execute the selected tests. The approved
  `node --import tsx --test` runs used isolated databases, temporary directories,
  injected network responses and loopback fixture listeners.
- The first focused run passed **93 tests**, with no failures or skips.
- The first full regression run reported **434 passing, 3 failing, 2 skipped**.
  All three failures asserted the previous export version, 5, against the
  intentional new version, 6. Updated those export assertions and expanded the
  Jobs round-trip cases through version 6; old-version compatibility remains
  explicitly covered.
- The repaired full run passed **437 tests, 0 failures, 2 skips** (439 total).
  Both skips are the opt-in installed-PI CLI fixtures because
  `KONTROL_TEST_PI_COMMAND` was not configured.
- Final source review separated intentionally skipped daily steps from
  automatic completion and guarded recall actions until draft loading finishes.
  After those changes, `node --import tsx --test tests/daily-workflow.test.ts
  tests/learning-client.test.ts` passed **15 tests, 0 failures, 0 skips**.
- `npm run build` passed after the final edits: TypeScript plus Vite production
  assets. An earlier TypeScript check identified one unused import, removed
  before subsequent passing checks.
- Repository-root `zsh -n Kontrol.command`, `node --check web/scripts/launch.mjs`
  and `git diff --check` passed. A Python local-file link audit of README.md and
  docs/web-app.md passed. Launcher tests import only pure preflight helpers and
  never run its startup or browser-opening path.

Coverage includes time-budget bounds; stale daily-session rejection; saved
lesson/application Focus links; draft corruption and conflict handling; atomic
collection creation and stale edits; reversible briefing filters; old backup
defaults; restore validation; opt-in daily scheduling and restart catch-up;
seven-copy retention; file permissions; failure preservation; and rejection of
symlink backup folders and invalid download paths.

Logs are retained in `/private/tmp/kontrol-workflow-validation-1791390362303/`:
`focused-tests.log` (sandbox failure), `focused-tests-unrestricted.log`,
`all-tests.log` (initial version-assertion failures), `all-tests-final.log`,
`final-workflow-check.log`, and `build-verified.log` (final build).
Earlier build logs remain alongside them.

No production workspace was opened or modified. No live application or browser
was opened, and no GUI journey, screenshot, accessibility or keyboard validation
was performed.
The launcher was checked by source, syntax and pure preflight tests only.
Automatic backups remain off until enabled in Settings. No signed package or
distribution approval is claimed.


## Validation evidence — 2026-10-02

Executed from web/ with Node 25.8.2 and npm 11.14.1:

- **npm test** — **30 passing** Node domain, persistence and HTTP integration
  tests. They use in-memory SQLite or uniquely named temporary directories,
  copied project fixtures, and injected feed responses. The transient API
  listeners serve fixtures only; no browser or running native application is
  driven.
- **npm run build** — TypeScript check and Vite production build passed. Each
  module has a separate component chunk. Bundled curriculum validation occurs
  in the domain/API tests.
- **npm audit --omit=dev --audit-level=high --cache /tmp/kontrol-npm-cache** —
  zero reported runtime dependency vulnerabilities at this checkpoint.
- **git diff --check** — passed.

Initial test runs exposed a refined-schema composition error, empty YAML scalar
spacing, bodyless-delete content-type handling, and test harness Host/canonical
path assumptions. Those were corrected before the passing run. The first build
also reported an empty CSS import and eager imports preventing module chunks;
both were corrected.

No UI automation, accessibility/AX checks, hosted presentation tests, screenshots,
or live-app journeys were executed or required, following AGENTS.md. No native
build, native test suite, signing, packaging or distribution approval is claimed
by this web-only change.

Implementation references: [Vite guide](https://vite.dev/guide/),
[Node SQLite API](https://nodejs.org/api/sqlite.html), and
[Express 5 API](https://expressjs.com/en/5x/api.html).

## News repair and discovery validation — 2026-10-02

The original fetcher failed before HTTP with ERR_INVALID_IP_ADDRESS because its
custom DNS callback returned one address when modern Node requested an array
for automatic family selection. The repaired callback respects both modes while
pinning only prevalidated public addresses. The regression test performs real
HTTP requests to an isolated fixture with automatic family selection both on
and off. Additional parser repair decodes XML-escaped HTML before removing tags,
so source URLs/attributes cannot appear as summaries or satisfy keyword groups.

Executed from web/ using the same Node/npm versions as the initial checkpoint:

- **npm run typecheck** — passed. Initial new-test compilation exposed two test
  typing issues (HTTP option overload and inferred counter type); both were fixed.
- **./node_modules/.bin/tsx --test tests/news-discovery.test.ts tests/news-ai.test.ts**
  — 14 passing isolated transport/domain/provider tests.
- **./node_modules/.bin/tsx --test tests/news-api.test.ts** — 8 passing HTTP and
  persistence tests, including restart preservation, conflicts, in-flight edits
  and deletion, per-interest failure retention, credential omission, a mocked
  Responses-to-cache flow, and version-1/version-2 backup compatibility.
- **npm test** — 52 passing non-GUI tests (the earlier 30 plus 22 news tests).
- **npm run build** — TypeScript and Vite production build passed.
- **git diff --check** — passed.

Read-only source probes used ./node_modules/.bin/tsx -e to call fetchFeed,
parseFeed and searchDiscovery directly; no app was launched and no persistent
user data was read or changed. The Go Atom feed returned 10 articles. Standard
search for the shipped AI-model interest parsed 100 candidates and retained 40
matches from 37 publishers; final summaries contained no HTML tags. The strict
Japan-jobs query parsed 17 candidates and retained 0 matches, documenting the
news index's limited coverage rather than reporting a loading failure.

No OpenAI key was configured, so no paid live AI request was made. Provider
validation uses injected Responses fixtures and does not establish live model
access, billing eligibility or answer quality. No GUI validation or native
distribution check was run or required for this web change.

Provider references: [Responses web search](https://developers.openai.com/api/docs/guides/tools-web-search),
[structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs),
and [Node DNS lookup callback contract](https://nodejs.org/api/dns.html#dnslookuphostname-options-callback).

## PI news provider validation — 2026-10-02

News AI now invokes PI 1.0 in print/JSON mode, reusing its saved model and login.
The earlier OpenAI Responses checkpoint above is historical. The current UI has
PI connection status and refresh instead of an API-key form; the former key
endpoint is absent. Source retrieval and strict result acceptance are owned by
Kontrol, while model inference and authentication are owned by PI.

Executed from web/ with Node 25.8.2 and the installed PI 1.0.0:

```sh
npm run typecheck
KONTROL_TEST_PI_COMMAND=/opt/homebrew/bin/pi node --import tsx --test \
  tests/domain.test.ts tests/api.test.ts tests/projects-persistence.test.ts \
  tests/news-discovery.test.ts tests/news-ai.test.ts tests/news-api.test.ts \
  tests/news-pi.test.ts tests/news-pi-cli.test.ts
npm run build
```

TypeScript and the Vite production build passed. The explicit test selection
executed **61 passed, 0 failed, 0 skipped**. The opt-in CLI test uses a temporary
PI configuration and a loopback fixture provider, including a successful streamed
answer and HTTP 503 failure. It verifies no credential/context leakage, no tools,
no saved session, unchanged global fixture settings, and exactly one provider
request for each invocation even when global PI retries are enabled. Set
KONTROL_TEST_PI_COMMAND to another installed PI executable to run that test on a
different machine; without it, only that CLI integration test is skipped.

The initial focused run had **26 passed, 3 failed**: two expectations omitted
ISO timestamp milliseconds, and cancellation returned before the child was
reaped. The expectations were normalized and the runner now waits for process
close before releasing its temporary directory/search gate. The corrected
focused selection passed **29/29**; the later full selection includes the added
date-duplicate regression and real CLI integration fixture. An initial
`npm run typecheck` from the repository root failed because package.json lives
under web/; the command succeeded from web/.

Read-only function probes (Node with `--import tsx --input-type=module`) called
piStatus and aiSources for the bundled interests, without launching Kontrol or
reading its database. PI's executable/default model were detected. The Japan
query yielded 17 dated news candidates and zero Bing candidates; the model-news
query yielded 40 bounded candidates, including 10 undated web candidates. These
counts are search-index observations, not model acceptance or relevance scores.
They demonstrate that search coverage can still be sparse for specific queries.
No paid inference or personal PI credential access was used in validation.

`git diff --check` passed for tracked changes. A separate trailing-whitespace
check covered the edited/new web files and documentation because the existing
web tree is currently untracked. No GUI validation was run or required.

Integration references: [PI CLI integration](https://pi.dev/docs/latest/cli-integration),
[JSON event stream](https://pi.dev/docs/latest/json), and
[PI model configuration](https://pi.dev/docs/latest/models).

## JOB validation — 2026-10-02

Executed from `web/` with Node 25.8.2 and npm 11.14.1:

```sh
KONTROL_TEST_PI_COMMAND=/opt/homebrew/bin/pi node --import tsx --test \
  tests/domain.test.ts tests/api.test.ts tests/projects-persistence.test.ts \
  tests/news-discovery.test.ts tests/news-ai.test.ts tests/news-api.test.ts \
  tests/news-pi.test.ts tests/news-pi-cli.test.ts \
  tests/jobs-domain.test.ts tests/jobs-api.test.ts
npm run build
```

The explicit selection passed **81 tests, 0 failures, 0 skips**, including 20
JOB domain/API/persistence tests. The production build includes TypeScript
checking and passed. Logs are `/tmp/kontrol-jobs-tests-20261002.log` and
`/tmp/kontrol-jobs-build-20261002.log`. The tests use synthetic PDF/DOCX/TXT
documents, isolated SQLite stores, injected job/AI responses, and the existing
PI CLI test with a temporary configuration and a local fixture provider.
They cover real text extraction, invalid/oversized uploads, independent filters,
offline city lookup, profile/search gates, source-ID validation, expiration
across duplicate sources, failure retention, revision conflicts, in-flight
deletion, persistence reopening, and version-1/2/3 backup compatibility.

Read-only resource probes invoked the source functions directly with synthetic
profiles, without launching the app or opening its database. The remote source
probe retrieved **16 Remotive candidates**; a later Berlin office/hybrid probe
retrieved **5 Arbeitnow candidates** with both work arrangements represented.
Some Bing-linked pages were unavailable and produced the expected partial-source
warning. These counts are source-coverage observations, not AI fit scores or a
guarantee of current availability. No personal CV, real PI credentials, or paid
model request was used for validation; live provider answer quality is unverified.

Intermediate findings were resolved rather than recorded as passing: the default
npm cache rejected installation with EACCES, so dependencies were installed with
`--cache /tmp/kontrol-npm-cache`; initial type checks found a removed PDF.js
option and an ES2024-only test helper, both corrected. A provisional online
geocoder timed out at 10 seconds (a separate probe eventually took 17.9 seconds),
so city lookup now uses the local catalog. Arbeitnow's approximately 2.94 MB feed
exceeded the original 2 MB transport cap; only that fixed API endpoint now gets
an 8 MB bound, while listing pages and other sources retain the 2 MB default.

`git diff --check` passed. A separate text check found no trailing whitespace in
the web source and edited documentation, including the currently untracked web
tree. No GUI, screenshot, Accessibility, or live-app validation was run. Existing
production data and the native app were untouched by validation.

## CV analysis correction — 2026-10-02

A non-interactive reproduction with the supplied PDF extracted 5,283 characters
in 354 ms. PI returned an answer after 27,209 ms, but the profile validator
rejected its skill list for exceeding 30 entries. The prompt had not specified
that limit, and the error incorrectly suggested incomplete CV contents.

The prompt now supplies the complete schema; the AI adapter deduplicates and
caps list entries in relevance order. Analysis receives a 120-second deadline
in both the server route and PI child process, while News/ranking keep their
60-second PI default. Browser request deadlines and command-cache settlement
also prevent a stalled status refresh from keeping completed commands pending.

Executed from `web/`:

```sh
npm run typecheck
node --import tsx --test tests/jobs-domain.test.ts tests/jobs-api.test.ts \
  tests/jobs-client.test.ts tests/news-pi.test.ts
KONTROL_TEST_PI_COMMAND=/opt/homebrew/bin/pi node --import tsx --test \
  tests/domain.test.ts tests/api.test.ts tests/projects-persistence.test.ts \
  tests/news-discovery.test.ts tests/news-ai.test.ts tests/news-api.test.ts \
  tests/news-pi.test.ts tests/news-pi-cli.test.ts \
  tests/jobs-domain.test.ts tests/jobs-api.test.ts tests/jobs-client.test.ts
npm run build
```

TypeScript passed. The focused selection passed **33 tests**; the full explicit
non-GUI selection passed **89 tests, 0 failures, 0 skips**. The production build
passed. Logs are `/tmp/kontrol-cv-fix-focused-20261002.log`,
`/tmp/kontrol-cv-fix-tests-20261002.log`, and
`/tmp/kontrol-cv-fix-build-20261002.log`. Added regressions cover overlong AI lists,
strict manual edits, retry after a PI timeout, actual child-process deadline and
cleanup, stalled HTTP headers/bodies, query cancellation, and success/failure
settlement while status fetching is stalled. Client tests operate directly on
transport and query-cache functions; they use no browser or DOM.

A second `node --import tsx --input-type=module` invocation called `extractCV`
and `jobAI().analyze` directly with the supplied PDF and the existing PI model.
This live provider check succeeded in **25,523 ms**, including 373 ms extraction,
and returned a schema-valid profile with 3 roles, 27 skills and 3 languages.
Only timing, validity and field counts were printed; no CV or generated profile
text was added to source, fixtures or logs. These two diagnostic calls used the
configured PI provider; they did not launch the app or open its production
database. The automated suite continues to use synthetic CVs and isolated data.

## JOB collapsible setup panels — 2026-10-02

The CV and search-filter panels now have independent Minimize/Expand controls,
with browser-local preferences, compact summaries and a visible unsaved-filter
indicator. Panel contents remain mounted while hidden, and upload, analysis and
preference-save errors remain outside the hidden area.

Executed from `web/`:

```sh
npm run build
node --import tsx --test tests/jobs-client.test.ts
```

TypeScript and the Vite production build passed. All **4 selected non-GUI
transport/query-cache tests passed**, with 0 failures and 0 skips. Source review
covered independent panel state, retained drafts, storage fallback and error
placement. No browser, GUI or live-app validation was run.

## Native app removal — 2026-10-02

Removed the Swift application, Xcode project, native tests and fixtures, AppleScript
launcher, native mockups and obsolete specifications. The learning catalog and
default feeds moved unchanged to `web/resources/`; their two server loaders now
read from that directory. Root commands build and run the web application, and
the npm test script explicitly names its non-GUI test files. Settings describes
legacy macOS imports without directing users to the retired application.

Historical native results, failures, skips and release evidence remain in the
[native archive](archive/native/README.md). All earlier web checkpoints above
are preserved verbatim from the previous web guide.

Executed from the repository root with Node **25.8.2** and npm **11.14.1**:

```sh
make build
git diff --check
make -n dev run start web-dev web-start test web-test clean
```

Executed from `web/`:

```sh
KONTROL_TEST_PI_COMMAND=/opt/homebrew/bin/pi node --import tsx --test \
  tests/domain.test.ts tests/api.test.ts tests/projects-persistence.test.ts \
  tests/news-discovery.test.ts tests/news-ai.test.ts tests/news-api.test.ts \
  tests/news-pi.test.ts tests/news-pi-cli.test.ts \
  tests/jobs-domain.test.ts tests/jobs-api.test.ts tests/jobs-client.test.ts
```

The TypeScript check and Vite production build passed. The explicit test selection
passed **89 tests, 0 failures, 0 skips**, including forty-lesson catalog loading,
default-feed initialization, legacy import/backup compatibility, isolated SQLite
and project-file persistence, and the installed PI CLI with a temporary local
provider fixture. Build and test logs are `build.log` and `tests.log` under
`/var/folders/lz/20cqfx4x2k98r89q68w3q3ch0000gn/T/kontrol-native-removal-2k_8439v/`.

An inline `python3` resource/document audit confirmed:

- Both moved JSON resources match their original SHA-256 hashes and parse correctly.
- Archived evidence bodies and earlier web validation entries are unchanged.
- Existing web files are unchanged except `package.json`, the two resource loaders
  and Settings copy; the two resource files are the only additions to the web tree.
- Native source/build trees are absent, and all 11 existing Node test files are
  explicitly selected by the npm script.
- Local links and heading anchors in the active Markdown documentation and
  archive index resolve. Original links inside historical snapshots are preserved
  as historical paths, as explained in the archive index.

`git diff --check` passed. The Makefile dry run confirmed that development/start
commands use npm and `clean` targets only `web/dist` and `web/coverage`.
No app or browser was launched, no GUI checks were run, and validation did not
open or change production data. No signing, packaging or distribution check is
claimed for the removed application.

## JOB discovery coverage repair — 2026-10-02

A read-only query of the saved JOB search metadata showed three assessed sources,
zero matches and no error for full-time roles in Tokyo/Kyoto within 30 days.
An isolated source probe reproduced the cause: Bing returned tutorials and
unrelated pages, Arbeitnow supplied no listings passing these filters, and
Remotive supplied only office-assistant, sales-contractor and service-desk roles.
The probe used a synthetic backend profile and did not send CV text or invoke PI.

Discovery now falls back to DuckDuckGo when Bing produces no relevant readable
postings, follows bounded same-origin links from directories to individual
structured offers, and retains explicit region evidence for Tokyo ward matching.
Empty-source coverage and zero strong profile matches have distinct messages.

Executed from `web/` with Node **25.8.2**:

```sh
npm run typecheck
node --import tsx --test tests/jobs-domain.test.ts tests/jobs-api.test.ts tests/jobs-client.test.ts
npm run build
```

TypeScript and the Vite production build passed. The final explicit non-GUI test
selection passed **34 tests, 0 failures, 0 skips**. Regression fixtures cover
irrelevant/unavailable primary search, directory-to-offer retrieval, private and
advertising links, traversal depth, strict city filters, Tokyo ward metadata, and
fallback discovery through ranking and persistence in an in-memory database.
The ranking response in the integration test is injected, not a live PI call.

Read-only source probes used `node --import tsx --input-type=module` to call
`createJobDiscovery` directly. With the same cities, employment filter and date
window, the repaired discovery returned **11 candidates**, including eight
software/backend listings, in about nine seconds. Some source pages and searches
were unavailable and produced coverage warnings. These counts are retrieved
candidates, not live AI match results or guarantees of current job availability.
No app, browser or native UI was launched. Production data was inspected through
read-only SQLite for diagnosis and was not modified.

## Tasks and Planner removal — 2026-10-02

Removed both modules' pages, navigation entries, dashboard widgets, task counter,
Focus task picker, Learning planner action, API routes and unused styles/helpers.
Existing six/seven-widget layouts migrate to the five remaining modules while
preserving their order, widths and visibility. Version-4 backups use the new
layout; native version-1 and web version-1 through version-3 imports remain
supported. Retired records and existing Focus links/titles remain in backups.

Executed from `web/` with Node **25.8.2**:

```sh
npm run build
node --import tsx --test tests/domain.test.ts tests/api.test.ts tests/projects-persistence.test.ts tests/news-api.test.ts tests/jobs-api.test.ts
```

TypeScript and the Vite production build passed. The explicitly selected
non-GUI suites passed **50 tests, 0 failures, 0 skips**. Coverage includes retired
routes rejecting reads/writes, standalone Focus creation, preserved historical
Focus records, legacy/current backup restore, layout migration and customization,
reopening an isolated SQLite database, import rollback and remaining module APIs.

Source review found no remaining frontend references to the removed sections or
imports of their deleted modules/helpers. `git diff --check` passed. Validation
used only in-memory databases, temporary files and injected network/PI fixtures.
No app/browser was launched, no GUI checks were run and production data was not
opened or modified. Earlier validation evidence is preserved unchanged.

## PI web search for JOB — 2026-10-03

The installed PI was verified to support hosted web search through the existing
OpenAI Codex login. JOB now uses that capability for discovery, then fetches the
returned pages and ranks only retrieved structured listings. A bundled extension
enables only hosted search and records completed provider source evidence; URLs
invented in assistant text cannot become candidates. User extensions, local
tools, context files and saved sessions stay disabled. Unsupported or failed PI
search falls back to the existing public sources. Normal News inference keeps
its original tool-free behavior.

The first live discovery probe found 14 URLs but still returned only the same
three unrelated remote records after filtering. Inspection identified a valid
Milan posting rejected because its source used the Italian name Milano. Matching
now accepts that alias only within Italy. An older Tokyo listing was correctly
excluded by the 30-day window; the search prompt now includes an explicit posting
cutoff and prioritizes HTML detail pages over application forms and PDFs.

Executed from `web/` with Node **25.8.2**:

```sh
npm run typecheck
KONTROL_TEST_PI_COMMAND=/opt/homebrew/bin/pi node --import tsx --test \
  tests/news-pi.test.ts tests/news-pi-cli.test.ts \
  tests/jobs-domain.test.ts tests/jobs-api.test.ts tests/jobs-client.test.ts
npm run build
```

The selected non-GUI suites passed **50 tests, 0 failures, 0 skips**. TypeScript
and the Vite production build passed. `git diff --check` passed from the repository
root. Tests cover source-evidence enforcement, unsupported providers, process
isolation/cleanup/cancellation, city aliases and PI discovery through retrieval,
ranking and persistence in an in-memory database. The installed-CLI tests use a
temporary local HTTP provider with fixture credentials and streamed Responses
events, including a valid-looking answer without actual search evidence.

Read-only live probes used `node --import tsx --input-type=module`, a synthetic
Java/Kotlin backend profile, and the selected Tokyo/Kyoto/Milan, full-time and
30-day filters. After the changes, PI returned 12 search links; retrieval produced
**7 candidates, including 4 software/backend listings**, in approximately 55
seconds without invoking Bing or DuckDuckGo. Some pages remained unavailable and
produced a coverage warning. A separate fetch of the Milano Java backend posting
confirmed that it now passes the saved filters. These are discovery results,
not live profile-fit scores or guarantees of vacancy availability. No live
ranking request used personal CV data, no production records were modified, and
no app/browser or GUI validation was run. Earlier evidence remains unchanged.

## JOB discovery reliability and complete ranking — 2026-10-03

The next user search still saved only three unrelated remote records and zero
matches. Read-only inspection confirmed that the updated server was running;
the failure remained in source discovery. A further live probe showed variable
PI results, including stale URLs, blocked pages and Italian directories whose
`/lavoro/` offer links the reader did not recognize. Some structured listings
also supplied `Milano, Italy` as the locality, which failed exact city matching.

Software searches for selected Japanese cities and Milan now retrieve TokyoDev
and Reteinformaticalavoro indexes independently of PI search. Retrieval remains
bounded, shares URL deduplication, and requires a fetched structured offer for
every candidate. Italian offer paths and locality fields containing a repeated,
matching country are accepted. Date, employment, work-mode and country filters
remain enforced. The UI and active guide describe the additional sources.

Executed from `web/` with Node **25.8.2**:

```sh
npm run typecheck
node --import tsx --test tests/jobs-domain.test.ts tests/jobs-api.test.ts tests/jobs-client.test.ts
npm run build
```

The selected non-GUI suites passed **45 tests, 0 failures, 0 skips**. TypeScript
and the Vite production build passed. `git diff --check` passed from the repository
root. New regressions cover empty/unavailable/blocked/unstructured PI discovery,
direct-board retrieval through ranking and persistence, Italian directory links,
country-qualified city names, expired offers and conflicting geography.

Two isolated live probes used `node --import tsx --input-type=module` and a
synthetic seven-year Java/Kotlin backend profile with representative skills and
languages, plus Tokyo/Kyoto/Milan, full-time and 30-day preferences:

- The complete live PI search → retrieval → live PI ranking path returned
  **15 candidates and 6 ranked matches** in approximately 84 seconds. Matches
  included Java/Kotlin backend work in Tokyo and Java backend work in Milan.
  Some source pages were unavailable and generated a coverage warning.
- With PI discovery deliberately returning no links, fresh direct-board
  retrieval still returned **10 software listings** (13 total candidates) in
  approximately 3.4 seconds, with no Bing/DuckDuckGo queries or warnings.

Synthetic inputs and public retrieved evidence from the complete run are in
`discovery.json` and `matches.json` under
`/var/folders/lz/20cqfx4x2k98r89q68w3q3ch0000gn/T/kontrol-job-live-check-FCXBss/`.
These checks did not save matches into the user's database. Production state was
read only for diagnosis; no CV text was transmitted. No app/browser was launched
or operated, and no GUI checks were run. Historical evidence above is unchanged.

## Today, saved workspace and connected learning — 2026-10-03

This change adds Today actions and layout presets, goal preferences, a saved
library, notes/links/clocks, weekly summaries, finite news briefings and bookmarks,
application tracking/comparison/follow-ups, learning paths and recall reviews.
Saved articles and offers use durable snapshots independent of discovery caches.
Web backup version 5 includes the workspace; versions 1–4 remain accepted.

Validation was non-interactive and used in-memory SQLite or uniquely named
scratch databases. No production database, personal CV or provider credentials
were accessed. No application/browser was launched or operated. No GUI,
Accessibility, screenshot, presentation or live-app checks were run or required.

The first new domain/API selection passed **12 tests**. The broader explicit
selection below then passed **120 tests, 0 failures, 2 skips**:

```sh
# From web/
./node_modules/.bin/tsx --test \
  tests/domain.test.ts tests/api.test.ts tests/projects-persistence.test.ts \
  tests/news-discovery.test.ts tests/news-ai.test.ts tests/news-api.test.ts \
  tests/news-pi.test.ts tests/news-pi-cli.test.ts \
  tests/jobs-domain.test.ts tests/jobs-api.test.ts tests/jobs-client.test.ts \
  tests/workspace-domain.test.ts tests/workspace-api.test.ts
```

The skipped tests are the opt-in installed-PI CLI fixture checks because
`KONTROL_TEST_PI_COMMAND` was not set. They are not reported as passing. The
remaining PI tests use isolated executable/provider fixtures.

Source review then tightened historical lesson handling, AI-summary provenance,
conflict recovery, shared target roles, and bounded read-marker retention.
Additional regressions cover these changes. The final affected selection passed
**54 tests, 0 failures, 0 skips**, including **15 workspace tests**:

```sh
# From web/
npm run build
./node_modules/.bin/tsx --test \
  tests/workspace-domain.test.ts tests/workspace-api.test.ts \
  tests/jobs-api.test.ts tests/jobs-client.test.ts tests/news-api.test.ts \
  tests/api.test.ts
```

The final production build passed both TypeScript and Vite compilation. During
implementation, one typecheck caught an insufficiently narrowed discovery source;
an intermediate build caught a missing Record annotation in a backup test.
Both were corrected, and the final command above passed. An earlier affected
selection passed 53 tests before the additional capacity regression was added.

Coverage includes canonical-link deduplication, saved content surviving cache/CV
replacement, manual jobs without AI, stage history, invalid follow-up dates,
revision conflicts (including edits at identical timestamps), goal validation,
full saved lesson content for reviews, separate recall answers, due scheduling,
backup round-trips and atomic import rejection, SQLite reopening, preservation
of AI provenance, and eviction of disposable read markers without loss of
bookmarks or authored notes. No test evaluates live recommendation quality.

`git diff --check` passed. A separate Python whitespace scan covered new and
edited frontend, shared, module and workspace-test sources, including untracked
files, and passed. Existing work in progress and historical validation entries
were retained.

## Bug fixes, performance and UI clarity — 2026-10-03

The pre-existing working tree was committed first as `57b7800`. Each subsequent
fix or improvement was committed separately. This pass addresses:

- PDF uploads at the advertised 5 MB limit without recursive base64 matching.
- Work-arrangement parsing that distinguishes hybrid work from hybrid cloud.
- Profile and filter drafts surviving background refreshes, with explicit
  conflict recovery when another tab changes the same saved fields.
- A shared 64 MB formatted JSON export/import limit. Oversized exports reject
  with a database-directory backup alternative instead of offering an
  unrestorable file. Other API request bodies retain their 16 MB limit.
- Cached headline tokens, dates and canonical URLs, bounded five-story grouping,
  and memoized briefing derivation. Related coverage appearing late in the
  source list is retained.
- Bounded API waits, query cancellation, slower idle polling, and a compact
  Focus status endpoint so ordinary pages do not repeatedly download history.
  Route content is isolated from shell timer updates; idle timers stop ticking.
- Shared typography sizes that avoid compounded nested text shrinkage, compact
  Today actions, and expandable Jobs source explanations with billing information
  still visible beside the search action.

Final validation ran from `web/` with Node **25.8.2**:

```sh
node --import tsx --test \
  tests/domain.test.ts tests/api.test.ts tests/projects-persistence.test.ts \
  tests/news-discovery.test.ts tests/news-ai.test.ts tests/news-api.test.ts \
  tests/news-pi.test.ts tests/news-pi-cli.test.ts \
  tests/jobs-domain.test.ts tests/jobs-api.test.ts tests/jobs-client.test.ts \
  tests/workspace-domain.test.ts tests/workspace-api.test.ts
npm run build
```

Results: **132 tests, 130 passed, 0 failed, 2 skipped**. The two skipped tests
are opt-in installed-PI CLI checks; `KONTROL_TEST_PI_COMMAND` was not set. They
are not reported as passing. The other PI tests use isolated fixtures.
TypeScript and Vite production compilation passed. `git diff --check` passed
from the repository root. Regression coverage includes a valid PDF at the exact
upload limit, malformed base64, remote/hybrid parsing, draft revision conflicts,
a formatted Unicode backup larger than 16 MB restoring every answer into a
fresh database, late related news coverage, API deadlines, and Focus completion
reconciliation while history is retained separately.

A final non-GUI microbenchmark used 1,000 distinct, equally dated synthetic
headlines, one warm-up and three measured iterations. It compared the checkpoint
implementation against the current helper in the same Node process (V8
**14.1.146.11-node.24**):

| Grouping operation | Three elapsed times (ms) |
| --- | --- |
| Checkpoint: group all, then take five | 590.22 / 589.22 / 594.76 |
| Current: group all | 29.77 / 28.80 / 28.67 |
| Current: retain five leading groups | 0.81 / 0.79 / 0.78 |

These are helper timings, not browser frame-time or end-to-end measurements.
The exact benchmark command, run from `web/`, was:

```sh
node --import tsx --input-type=module <<'NODE'
import { execFileSync } from 'node:child_process';
import { stripTypeScriptTypes } from 'node:module';
import { canonicalURL, groupStories } from './shared/workspace.ts';
const original = execFileSync('git', ['show', '57b7800:web/shared/workspace.ts'], { encoding: 'utf8' });
const source = original.slice(original.indexOf('export function groupStories')).replace('export function', 'function');
const before = new Function('canonicalURL', stripTypeScriptTypes(source) + '; return groupStories;')(canonicalURL);
const articles = Array.from({ length: 1000 }, (_, i) => ({
  title: 'Language' + i + ' compiler' + i + ' release' + i + ' benchmark' + i,
  url: 'https://example.com/story/' + i,
  publishedAt: '2026-10-03T00:00:00.000Z',
}));
const measure = fn => {
  fn();
  return Array.from({ length: 3 }, () => {
    const start = performance.now();
    const result = fn();
    return { ms: Number((performance.now() - start).toFixed(2)), groups: result.length };
  });
};
console.log(JSON.stringify({ node: process.version, v8: process.versions.v8,
  baseline: measure(() => before(articles).slice(0, 5)),
  cachedAll: measure(() => groupStories(articles)),
  boundedBriefing: measure(() => groupStories(articles, 5)),
}, null, 2));
NODE
```

Node emitted its experimental `stripTypeScriptTypes` warning; the benchmark
completed successfully. Tests used isolated in-memory or scratch persistence,
and no production data was changed. UI changes were checked through source
review and compilation. No app/browser was launched or operated, and no GUI,
Accessibility, native keyboard/focus, screenshot or presentation checks were run
or required. Earlier validation evidence remains unchanged.

## UI hierarchy and concise copy — 2026-10-03

Source review identified oversized introductory copy, persistent setup details
above results, and equally emphasized secondary controls. The update reduces
header and card spacing, uses slate surfaces with teal actions, and keeps amber
attention states and red errors distinct. Today highlights due work and previews
three briefing stories; confirmed Jobs profiles put matches before setup, with
stable section keys retaining drafts. News interests, confirmed profile details,
offer details and weekly activity use disclosure controls.

Executed from `web/`:

```sh
node --import tsx --test tests/workspace-domain.test.ts tests/jobs-client.test.ts
npm run build
```

The explicitly selected non-GUI suites passed **12 tests, 0 failures, 0 skips**.
They cover existing recommendation/recall helpers, briefing grouping, layout
presets, draft refresh/revision handling, and request/cache completion. These
are domain and client-state checks, not rendered UI validation. TypeScript and
the Vite production build passed. `git diff --check` passed from the repository
root. No dependencies, persistence schemas or production data were changed.

UI validation was limited to source review and compilation under `AGENTS.md`.
No browser/app launch, interactive journey, screenshot, accessibility, native
keyboard/focus or presentation checks were run or required. Visual appearance
has not been verified in a running app.

## PI news search returning zero results — 2026-10-03

Read-only inspection of the discovery document showed a successful AI run with
zero matches for **Programming jobs in Japan**. Direct source retrieval reproduced
the cause: Google News returned 14 candidates, none satisfying the interest's
keyword groups; Bing RSS returned no candidates. Three simpler Bing queries
also returned no candidates. PI was ranking this limited input rather than
performing web search.

News AI now uses PI's existing hosted web-search integration for OpenAI Responses
and Codex models. Public provider-cited URLs are retrieved before acceptance;
titles and publication dates come from page metadata. Providers without hosted
search retain the RSS-ranking path. Search/evidence/page failures preserve
previous results and remain errors. No persistence schema changed.

Executed from `web/`:

```sh
node --import tsx --test tests/news-ai.test.ts tests/news-api.test.ts tests/news-discovery.test.ts tests/news-pi.test.ts
KONTROL_TEST_PI_COMMAND=/opt/homebrew/bin/pi node --import tsx --test tests/news-pi-cli.test.ts
node --import tsx --test tests/news-ai.test.ts tests/news-api.test.ts
npm run build
```

The first selection passed **40 tests**, and both installed-PI fixture tests
passed (**2 tests**). The final AI/API selection, after refining metadata
selection and adding unreadable-page cache-retention assertions, passed
**23 tests**. All selections had **0 failures and 0 skips**. The installed-PI
checks use temporary credentials/configuration and local provider fixtures.
The TypeScript check and Vite production build passed. `git diff --check` passed
from the repository root.

A separate live, non-interactive adapter check used the configured
`openai-codex/gpt-6-astra` model and the shipped Japan interest, with fresh fixture
IDs. The exact command, run from `web/`, was:

```sh
node --import tsx --input-type=module <<'JS'
import { randomUUID } from 'node:crypto';
import { interestPresets } from './shared/news.ts';
import { aiDiscovery } from './server/news/ai.ts';
import { runPIWebSearch } from './server/news/pi.ts';
import { fetchFeed } from './server/news/transport.ts';
import { parseSourcePage } from './server/news/pages.ts';
const interest = { ...interestPresets[0], id: randomUUID(), revision: randomUUID() };
const started = Date.now();
const rows = await aiDiscovery({
  webSearch: async (...args) => {
    const result = await runPIWebSearch(...args);
    console.log(JSON.stringify({ providerEvidenceURLs: result.urls.length, answer: JSON.parse(result.text) }));
    return result;
  },
  fetcher: async (...args) => {
    const html = await fetchFeed(...args);
    const source = parseSourcePage(html, args[0]);
    console.log(JSON.stringify({ fetchedHost: new URL(args[0]).hostname, title: source?.title, publishedAt: source?.publishedAt }));
    return html;
  },
})(interest);
console.log(JSON.stringify({ elapsedMs: Date.now() - started, accepted: rows.length, results: rows.map(({ title, url, publishedAt }) => ({ title, url, publishedAt })) }, null, 2));
JS
```

This completed in **34,365 ms**, with **29 provider-evidence URLs** and **5 accepted
sources**: Robert Walters, TokyoDev, WorkinGames, ranked.jp and Michael Page.
These were opportunity directories with unknown publication dates; they were
kept undated, and individual job availability was not verified. The check called
the adapter directly and did not persist results or operate the application.

All automated tests used isolated fixtures. Production application data was
read only and left untouched. No app/browser launch, GUI journey, screenshot,
Accessibility, keyboard/focus or presentation validation was run or required.
Historical validation results above remain unchanged.

## Editorial UI and content hierarchy — 2026-10-04

Today now opens with a light **Start here** feature using an actual due
follow-up, recall review, lesson, briefing story or job match. Its adjacent
**On your radar** section retains direct routes and uses dashes for unavailable
counts. The shared shell uses a charcoal canvas with separate Learning, News
and Jobs accents. Lesson cards surface objectives and duration, briefings give
the lead story a headline and labeled excerpt, and job cards show estimated fit
alongside a match-reason preview. Existing save/read, notes, application,
customization and disclosure controls remain in the source.

The final source review included responsive rules, long-text wrapping, pending
and unavailable data, link destinations, source/AI labels, module styling,
large text and reduced-motion preferences. The brand mark, favicon and HTML
browser theme color were aligned. Existing work in progress was retained;
this pass changed no dependencies, persistence schemas or production data.

Executed from `web/` with Node **25.8.2**:

```sh
node --import tsx --test tests/workspace-domain.test.ts tests/jobs-client.test.ts
npm run build
```

The explicitly selected non-GUI suites passed **12 tests, 0 failures, 0 skips**.
These check recommendation/recall helpers, briefing grouping, layout presets,
draft refresh/revision handling and request/cache completion. They are domain
and client-state checks, not rendered UI tests. TypeScript and the Vite
production build passed, including a final build after the refinements.

Executed from the repository root:

```sh
git diff --check
python3 - <<'PY'
from pathlib import Path
from xml.etree import ElementTree
ElementTree.parse('web/public/favicon.svg')
assert Path('web/src/main.tsx').is_file()
assert 'href="/favicon.svg"' in Path('web/index.html').read_text()
assert 'content="#131613"' in Path('web/index.html').read_text()
print('Static SVG and HTML asset checks passed.')
PY
```

Whitespace, SVG parsing and HTML asset checks passed. No app or browser was
launched or operated. No GUI, Accessibility, keyboard/focus, screenshot or
presentation validation was run or required. Appearance in a running app remains
unverified. Earlier validation evidence remains unchanged.

## UI copy and information cleanup — 2026-10-04

Removed page slogans, repeated labels, app-usage paragraphs, setup walkthroughs,
search-method explanations, promotional panels and instructional empty states
across Today, Learning, News, Jobs, Focus, Projects, Library and Settings.
Page descriptions are optional; Today retains a user-authored goal when set.
Empty clocks are omitted, headers are smaller, and unused copy-related styles
were removed. Actual lesson material, article excerpts, match reasons and user
notes remain. Field formats, source/AI provenance, error recovery, provider
usage, CV transfer and destructive-action notices retain concise wording.

Executed from `web/` with Node **25.8.2**:

```sh
npm run build
git diff --check
```

TypeScript and the Vite production build passed after the copy changes and again
after spacing refinements. Whitespace checks passed. No new unit tests were added
or run for this presentation-only change; earlier test results above are historical.

An initial ad hoc static source audit through `node --input-type=module` stopped
before checking files with `TypeError: ts.createPrinter is not a function`.
Inspection showed the installed TypeScript package exports version metadata but
not that legacy compiler API. This was an audit-tool limitation, not a successful
check. The audit was then completed with the parser already bundled by Rolldown:

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseSync, Visitor } from 'rolldown/utils';
const baseline = '/var/folders/lz/20cqfx4x2k98r89q68w3q3ch0000gn/T/kontrol-copy-baseline-5eyy45ax/web/src';
const keys = new Set(['onClick', 'onSubmit', 'onChange', 'onKeyDown', 'disabled', 'required', 'min', 'max', 'minLength', 'maxLength', 'accept', 'type', 'value', 'checked']);
const positions = new Set(['start', 'end', 'range', 'loc', 'raw']);
function bindings(text) {
  const result = parseSync('source.tsx', text);
  assert.equal(result.errors.length, 0);
  const values = [];
  new Visitor({ JSXAttribute(node) {
    if (keys.has(node.name.name)) values.push(JSON.stringify(node, (key, value) => positions.has(key) ? undefined : value));
  } }).visit(result.program);
  return values.sort();
}
let files = 0, attributes = 0;
function check(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) check(path);
    else if (path.endsWith('.tsx')) {
      const previous = bindings(readFileSync(join(baseline, relative('src', path)), 'utf8'));
      const current = bindings(readFileSync(path, 'utf8'));
      assert.deepEqual(current, previous, path + ': event handlers or field constraints changed');
      files++; attributes += current.length;
    }
  }
}
check('src');
console.log(`Static source comparison passed: ${files} TSX files, ${attributes} unchanged event and field attributes.`);
JS
```

The source comparison passed across **27 TSX files and 408 event/field
attributes** against the snapshot taken before this copy cleanup. It verifies
source bindings and constraints, not rendered behavior. No dependencies,
server logic, persistence schemas or production data changed in this pass.
No app/browser was launched or operated, and no GUI, Accessibility,
keyboard/focus, screenshot or presentation checks were run or required.
Visual appearance remains unverified in a running app.

## Matrix visual direction — 2026-10-04

Applied the selected Matrix direction to the existing app: near-black surfaces,
electric green actions, bright text, square panel/control corners, monospace
headings and a static grid behind the Today feature. Module accent overrides and
pastel weekly totals are replaced by the shared palette. Navigation keeps its
labels with a simple divider; redundant group labels and the large decorative
feature arrow are removed. The heading underscore is decorative. Amber warning
and red error treatments remain distinct. The favicon and browser theme color
match the app. Fonts use local system stacks with no new assets or dependencies.

Executed from `web/`:

```sh
npm run build
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import { parseSync, Visitor } from 'rolldown/utils';
const baseline = '/var/folders/lz/20cqfx4x2k98r89q68w3q3ch0000gn/T/kontrol-matrix-baseline-rpj8chhg/web';
const css = postcss.parse(readFileSync('src/styles.css', 'utf8'));
const tokens = new Set();
const references = new Set();
css.walkDecls(decl => {
  if (decl.prop.startsWith('--')) tokens.add(decl.prop);
  for (const match of decl.value.matchAll(/var\((--[\w-]+)/g)) references.add(match[1]);
});
assert.deepEqual([...references].filter(name => !tokens.has(name)), []);
assert(!readFileSync('src/styles.css', 'utf8').includes('@import'));
const keys = new Set(['onClick', 'onSubmit', 'onChange', 'onKeyDown', 'disabled', 'required', 'min', 'max', 'minLength', 'maxLength', 'accept', 'type', 'value', 'checked', 'href']);
const positions = new Set(['start', 'end', 'range', 'loc', 'raw']);
function bindings(text) {
  const result = parseSync('source.tsx', text);
  assert.equal(result.errors.length, 0);
  const values = [];
  new Visitor({ JSXAttribute(node) {
    if (keys.has(node.name.name)) values.push(JSON.stringify(node, (key, value) => positions.has(key) ? undefined : value));
  } }).visit(result.program);
  return values.sort();
}
let attributes = 0;
const files = ['src/app/App.tsx', 'src/app/Dashboard.tsx', 'src/components/ui.tsx'];
for (const file of files) {
  const previous = bindings(readFileSync(baseline + '/' + file, 'utf8'));
  const current = bindings(readFileSync(file, 'utf8'));
  assert.deepEqual(current, previous, file + ': interaction bindings changed');
  attributes += current.length;
}
console.log('CSS parsed; ' + tokens.size + ' custom properties resolve. No font imports.');
console.log('Static source comparison: ' + files.length + ' TSX files, ' + attributes + ' unchanged event, field and link attributes.');
JS
```

TypeScript and the Vite production build passed: 2,070 modules, 46.67 kB CSS.
The stylesheet parsed successfully with 35 defined custom properties and no
unresolved variable references. All 45 event, field and link attributes in the
three edited TSX files match the snapshot taken before this theme change.
This is a source comparison, not evidence of rendered behavior.

Executed from the repository root:

```sh
git diff --check
python3 - <<'PY'
from pathlib import Path
from xml.etree import ElementTree
icon = ElementTree.parse('web/public/favicon.svg')
html = Path('web/index.html').read_text()
assert Path('web/src/main.tsx').is_file()
assert 'href="/favicon.svg"' in html
assert 'content="#030805"' in html
print('Whitespace, SVG and HTML asset checks passed.')
PY
```

Whitespace, SVG parsing and HTML resource checks passed. No new unit tests were
added or run for this presentation change. No server logic, persistence schemas
or production data changed in this pass. No app or browser was launched or
operated; no GUI, Accessibility, keyboard/focus, screenshot or presentation
validation was run or required. Appearance in a running app remains unverified.
Earlier validation evidence remains unchanged.

## RAL filters and salary provenance — 2026-10-04

Jobs now accepts optional annual gross EUR bounds, extracts explicitly annual
declared pay, researches missing company/role pay against retrieved source
evidence, and converts supported foreign currencies with dated ECB rates.
Research runs before RAL filtering; unknown amounts remain visible only when
the salary filter is unrestricted. Preview cards, saved applications and
comparisons distinguish declared salaries from researched estimates.

Executed from `web/` during implementation:

```sh
npm run typecheck
./node_modules/.bin/tsx --test tests/jobs-salaries.test.ts tests/jobs-domain.test.ts tests/jobs-api.test.ts tests/jobs-client.test.ts
./node_modules/.bin/tsx --test tests/jobs-salaries.test.ts tests/jobs-api.test.ts tests/workspace-domain.test.ts tests/workspace-api.test.ts
```

TypeScript and the first 62 selected tests passed. The first expanded API/
workspace run passed 44 tests and failed one new integration test: its direct
`POST /workspace/jobs` fixture omitted the required `expectedRevision`, so the
API correctly returned 400 rather than the asserted 200. The fixture now reads
the current workspace revision and supplies it, as the actual client already
does. No production revision guard was weakened.

Final validation executed from `web/`:

```sh
npm run build
./node_modules/.bin/tsx --test tests/jobs-domain.test.ts tests/jobs-api.test.ts tests/jobs-client.test.ts tests/jobs-salaries.test.ts tests/workspace-domain.test.ts tests/workspace-api.test.ts
```

The TypeScript check and Vite production build passed (2,072 modules). All **80
selected non-GUI tests passed**, with zero failures, skips or cancellations.
Coverage includes optional/invalid/reversed bounds; inclusive salary overlap;
legacy persisted defaults; annual salary parsing across all adapters; rejection
of monthly/hourly, net, bonus, ambiguous and mixed-currency pay; missing-salary
discovery retention; evidence URL/quote/company/role/location checks; original
currency and ECB conversion provenance; research failures and cancellation;
filtering before ranking; and salary/source preservation in applications and
backup import/export. PI, salary pages and exchange-rate requests use isolated
fixtures in these tests; actual PI salary-search quality was not measured.

The ECB XML endpoint was also read once with `curl --fail --silent --show-error
--max-time 15 https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml` to
confirm its documented structure and base-currency convention. No user data was
sent. `git diff --check` passed from the repository root.

No production database was changed and no app/browser was launched or operated.
GUI, Accessibility, keyboard/focus, screenshots and presentation checks were
neither run nor required. Historical evidence above remains unchanged.

## Concise controls and section colors — 2026-10-04

Removed shared page-subtitle and empty-state-description slots, unused module
slogans, lesson-card objectives, path introductions and repeated action copy.
Today, Learning, News, Jobs, Focus, Projects, Library and Settings use shorter
labels, icons and compact badges. Each module has a consistent accent across
navigation, widgets and weekly totals. Repeated icon controls retain names,
tooltips and state feedback. Match reasons, project descriptions, salary sources
and city-data attribution remain available in disclosures. Lesson material,
article excerpts, personal content and concise decision notices remain available.

Executed from `web/` with Node **25.8.2**:

```sh
npm run build
node /var/folders/lz/20cqfx4x2k98r89q68w3q3ch0000gn/T/kontrol-concise-ui-utliaa04/audit.mjs
```

TypeScript and the Vite production build passed (**2,073 modules**). The scratch
source audit compares the current TSX syntax trees against a snapshot taken
before this pass. It passed across **29 TSX files**, with **532 unchanged event,
state, link and field attributes**; the added filter-summary component contains
no interaction bindings. The same audit parsed the stylesheet and resolved all
**41 custom properties**. The audit script and starting snapshot are local
scratch evidence, not repository dependencies. An earlier inline audit also
passed its narrower selection of 447 attributes before the final refinements.

Executed from the repository root:

```sh
git diff --check
node --version
```

Whitespace checks passed. No new unit tests were added or run for this
presentation change. Existing work in progress was retained. No dependencies,
server logic, persistence schemas or production data changed in this pass.
Validation was limited to source review, static checks and compilation; no
app/browser, interactive journey, GUI, Accessibility, native keyboard/focus,
screenshot or presentation checks were run or required. Running-app appearance
remains unverified. Historical results above are unchanged.

## Restore Matrix theme with status accents — 2026-10-04

Restored the shared near-black/electric-green Matrix palette across every
section by removing module-level accent overrides. Blue is limited to
informational/progress badges, amber to warnings and red to errors/destructive
actions; success remains green. The concise copy, icons, disclosures and
controls from the preceding pass remain. The only TSX change is the AI
provenance badge's color tone.

Executed from `web/`:

```sh
npm run build
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import postcss from 'postcss';
const css = postcss.parse(readFileSync('src/styles.css', 'utf8'));
const tokens = new Set(), references = new Set();
css.walkDecls(decl => {
  if (decl.prop.startsWith('--')) tokens.add(decl.prop);
  if (decl.prop.startsWith('--accent') || decl.prop === '--on-accent') assert.equal(decl.parent.selector, ':root');
  for (const match of decl.value.matchAll(/var\((--[\w-]+)/g)) references.add(match[1]);
});
assert.deepEqual([...references].filter(name => !tokens.has(name)), []);
assert(readFileSync('src/styles.css', 'utf8').includes('--accent: #63ff98;'));
const baseline = '/var/folders/lz/20cqfx4x2k98r89q68w3q3ch0000gn/T/kontrol-matrix-restore-rg5z73v2/src/';
const files = readdirSync('src', { recursive: true }).filter(file => /\.tsx?$/.test(file));
for (const file of files) {
  const previous = readFileSync(baseline + file, 'utf8');
  const expected = file === 'modules/news/articles.tsx' ? previous.replace('tone="violet"', 'tone="info"') : previous;
  assert.equal(readFileSync('src/' + file, 'utf8'), expected, file);
}
console.log(`Matrix accents are root-only; ${tokens.size} CSS properties resolve.`);
console.log(`${files.length} source files unchanged except the AI badge tone.`);
JS
```

TypeScript and the Vite production build passed (**2,073 modules**). The static
check passed: all **38 CSS properties** resolve, the shared accent has no
section overrides, and **39 TS/TSX files** match the starting snapshot except
for the intended badge tone. `git diff --check` passed from the repository root.
No unit tests were added or run for this styling correction. No production data,
server logic or schemas changed. No app/browser or interactive validation was
run; running-app appearance remains unverified. Historical evidence is retained.

## News dates, detailed interests and match percentages — 2026-10-05

Briefing, Discover, Saved and Feeds now group articles by publication day, newest
first, with local Today/Yesterday headings and unknown dates at the end. Article
cards show the closest enabled interest's estimated percentage and disclose
per-interest reasons. Standard scores measure title/excerpt keyword coverage
without a recency bonus; current AI matches use PI's estimate, with prompts
keeping publication age separate. Saved articles are compared with current
interests. Detailed profile interests can break publication-time ties in the
briefing without requiring an exact phrase in the headline.

New and edited search descriptions require at least five words, with a word
count and example in the editor. Boolean operators, exclusions and search
filters do not satisfy the word minimum. Japanese word segmentation supports
unspaced descriptions. Stored short interests and old backups remain readable
and exportable/importable; they can be paused, but need more detail before a
new search. No production database or credentials were accessed or modified.

Executed from `web/` with Node **25.8.2**:

```sh
npm run typecheck
node --import tsx --test tests/news-domain.test.ts tests/news-discovery.test.ts tests/news-ai.test.ts tests/news-api.test.ts tests/workspace-domain.test.ts tests/workspace-api.test.ts
npm run build
```

The first typecheck passed before the new tests were added. The first selected
test run passed **38** tests and failed **19** because the sandbox rejected
temporary loopback fixture listeners with `listen EPERM`. The same selected
non-GUI tests were then run with permission to bind those isolated listeners:
**57 passed**, no failures or skips. They passed again after adding the legacy
backup-import assertion and finishing the source changes. Network and PI
responses are injected fixtures; no live provider or running application was
driven.

The first build after adding tests found three TypeScript errors in test
fixtures (excess properties in two narrowed arguments and a nonexistent feed
preferences field). Those fixtures were corrected. The final TypeScript check
and Vite production build passed (**2,075 modules**). The new domain tests cover
publication dates across UTC offsets, daylight saving and year boundaries;
undated/invalid dates; chronology over old ranks; detailed interest validation;
full/partial/unrelated keyword coverage; required alternatives and exclusions;
and stale, paused or invalid AI estimates. HTTP tests cover short-query rejection,
pausing legacy interests, editing them into valid queries and backup compatibility.

`git diff --check` passed. Validation uses source review, compilation and selected
non-GUI domain, persistence and HTTP integration tests. No app/browser, GUI,
Accessibility, keyboard/focus, screenshot or presentation validation was run or
required. Running-app appearance remains unverified. Prior work in progress and
historical validation evidence were preserved.

## News search rejects valid articles and returns directories — 2026-10-05

Source review found two contributing paths: the legacy opportunities coverage
explicitly requested job-board directories, and AI acceptance checked required
concepts in the generated summary while ignoring retrieved descriptions and
article text. News now searches for individual reporting, articles, blog posts
and announcements for every coverage type. Career interests cover hiring and
industry reporting. Homepages, directories, product pages and job postings are
excluded using URL rules and retrieved page evidence. Existing career interests
need no data rewrite. Obvious old discovery homepages are hidden without changing
stored results or saved bookmarks.

Acceptance now checks required concepts and exclusions against source titles,
descriptions and up to 10,000 characters of article text, omitting navigation,
sidebars and footers. A short AI summary can omit a source keyword; its invented
keywords cannot make an unrelated source pass. Regular English word forms are
recognized. Structured article metadata referring to another URL is ignored.
Citation matching normalizes query parameter order while preserving meaningful
parameter values. All-rejected answers identify citation, page type, publication
window, score or keyword failures and still retain prior results. Fallback web
RSS links require fetched article evidence instead of relying on index timestamps.
Descriptions such as the supplied Java/Kotlin/Backend query remove the literal
request to exclude job offers and separate adjacent Boolean groups.

Executed from `web/` with Node **25.8.2**:

```sh
npm run typecheck
node --import tsx --test tests/news-ai.test.ts tests/news-domain.test.ts
node --import tsx --test tests/news-domain.test.ts tests/news-discovery.test.ts tests/news-ai.test.ts tests/news-api.test.ts tests/news-pi.test.ts tests/workspace-domain.test.ts tests/workspace-api.test.ts
npm run build
git diff --check
```

The first typecheck identified a fixture missing the new required source-kind
field; the fixture was corrected and subsequent TypeScript checks passed. Two
focused runs had **22/23** and **31/32** passes: one fixture used `/job` for a
supposed article, and another represented a successful empty index using an
invalid empty RSS channel. Those fixtures were corrected while preserving the
transport and date assertions. The corrected focused run passed **32/32**.

The first expanded selection passed **75/77**. Two existing regressions exposed
an overly broad URL rule classifying the individual `/release` permalink as a
directory. The rule was narrowed while retaining the existing tests; a further
regression was added for vacancy content disguised as article metadata. The
final expanded selection passed **78/78**, with no failures or skips. Loopback
HTTP tests ran with permission for temporary isolated fixture listeners. PI
process tests use temporary configuration and fixture executables; network and
search results are injected. No live PI/provider search, personal credentials
or production database was accessed.

Regression coverage includes the supplied Japan programming/career interest,
Japan Dev homepage rejection with specific blog-article acceptance, vacancy
rejection, short-summary omissions, source-grounded keyword checks, article
metadata isolation, fallback freshness, citation parameter order, actionable
error reasons, old-cache visibility and HTTP retention of valid prior articles.
The final TypeScript check and Vite production build passed (**2,075 modules**),
and whitespace checks passed. Validation remained non-interactive: no app/browser
launch, GUI journey, screenshot, Accessibility, keyboard/focus or presentation
checks were run or required. Running-app and live-search behavior remain
unverified; earlier results and work in progress were preserved.

## News search page retrieval and fallback — 2026-10-05

A News AI search for **AI models & releases** returned zero results with
“PI found sources, but their pages could not be retrieved. Saved results are
retained; try again. Saved results are retained.” Source review found three
causes. First, cited article pages were fetched with the RSS transport profile:
a non-browser `Kontrol-Web/0.2` agent, no language header, three redirects, and
rejection of bodies over 2 MB. Second, when every cited page failed, the run
ended with an error even when the news index had matching dated stories. Third,
the Discover page appended the retained-results notice a second time, and the
message did not explain why retrieval failed.

Behavior changes:
- **Page requests:** News AI page reads (hosted-search citations and Bing
  wider-web results) use a browser-compatible `Mozilla/5.0` agent, an HTML
  `Accept` header and an `Accept-Language` matching the interest. They follow up
  to five redirects and truncate pages over 2 MB instead of rejecting them.
  Feeds, Standard search and Jobs keep `Kontrol-Web/0.2`, three redirects and
  reject-on-oversize. Public-IP pinning and URL, port, timeout and concurrency
  limits are unchanged.
- **Failure reasons:** Each failed page is counted in a fixed category (blocked
  automated access, rate-limited, timed out, HTTP error, verification or
  unreadable page, could not be reached). Messages never include raw error text.
- **News-index fallback:** This runs only when every cited page fails. Kontrol
  ranks Google News RSS snippets in one further PI inference, validated by the
  existing evidence rules. If it yields articles, the run succeeds with
  `mode: 'ai'`. If it finds nothing, fails or times out, the run fails with the
  retrieval reasons and “The news-index fallback found no usable articles”, and
  saved results are kept. Other failures never use the fallback.
- **Deadlines:** The shared AI discovery deadline is now 90 s (was 60 s). The
  client `/news/discover` timeout is 570,000 ms (was 390,000 ms).
- **Error text:** Discover shows the retained-results notice only once.

Executed from `web/` with Node **25.8.2**:

```sh
npm run typecheck
node --import tsx --test tests/domain.test.ts tests/api.test.ts tests/projects-persistence.test.ts tests/news-discovery.test.ts tests/news-domain.test.ts tests/news-ai.test.ts tests/news-api.test.ts tests/news-pi.test.ts tests/news-pi-cli.test.ts tests/jobs-domain.test.ts tests/jobs-api.test.ts tests/jobs-client.test.ts tests/jobs-salaries.test.ts tests/workspace-domain.test.ts tests/workspace-api.test.ts
KONTROL_TEST_PI_COMMAND=/opt/homebrew/bin/pi node --import tsx --test tests/news-pi-cli.test.ts
npm run build
```

From the repository root: `git diff --check`.

- **Typecheck:** passed.
- **Full selected suite** (the explicit non-GUI list in `package.json`):
  **186 tests, 184 passed, 0 failed, 2 skipped**. The two skipped tests are the
  installed-PI fixture tests, which need `KONTROL_TEST_PI_COMMAND`. No
  `listen EPERM` occurred, so no second run was needed for loopback permission.
- **Installed-PI fixture tests**, run separately with the variable set:
  **2 passed, 0 failed, 0 skipped**. They use temporary PI configuration and
  loopback provider fixtures.
- **Production build:** the TypeScript check and Vite build passed
  (**2,075 modules**).
- **`git diff --check`:** passed for the working tree and for the feature
  commits against their baseline.

New and updated tests cover:
- request headers for the page profile and the transport defaults;
- the body collector on plain and gzip streams (under the limit, truncated,
  rejected, wire limit, cut-off multi-byte character);
- page options received by the hosted and Bing fetchers;
- ordered failure summaries without raw text;
- fallback success, empty, throwing and deadline cases;
- no fallback for provider, evidence, format or validation failures, or for
  partial retrieval;
- news-index-only sources;
- HTTP retention and fallback replacement;
- the 570,000 ms client deadline;
- the single retained-results notice.

Optional live adapter diagnostics were run non-interactively from `web/`. They
used the configured PI default model and the network, and called `aiDiscovery`
directly with fresh fixture interest IDs. Nothing was persisted, and the app was
not launched.
- **Unmodified preset run:** this used real hosted search and real page reads.
  It finished in **25,692 ms** with **36 provider-evidence URLs** and **4
  proposed** results. Three page reads were still blocked with HTTP 403 (two
  apnews.com, one axios.com). One TechRadar page (1.88 MB) was retrieved. Partial
  retrieval succeeded without the fallback, accepting **1 article** dated
  2026-09-29.
- **Forced fallback run:** hosted search was replaced by one synthetic citation
  whose page read was forced to fail with HTTP 403. The real Google News RSS
  index supplied **30 sources**, and one real PI ranking call accepted **3
  articles** with `mode: 'ai'` (dated 2026-09-28 to 2026-09-30). It finished in
  **39,250 ms**, with one fallback call and one PI call.

These are single live samples. Publisher blocking and index coverage vary, so a
search can still end in the documented retrieval error. The 2 MB truncation path
was covered by unit tests only, not by a live page.

No test runner, watcher, dev server or loopback fixture was left running. The
tests and diagnostics ran in the foreground, and PI child processes ended with
their commands. No GUI, app/browser launch, Accessibility, keyboard/focus,
screenshot or presentation checks were run or required. No production database,
application data or stored credentials were read or modified. Kontrol never
reads PI credentials; the live diagnostics used PI's own login. Earlier
validation entries remain unchanged.

## News Explore — complete final gate, 2026-10-07

Verified Step 19 against the current specification, all Steps 1–18, the cumulative
review checklist and earlier execution/review/repair reports in
`.pi/workflows/2026-10-06T17-39-50-821Z-bLIScz/`. The first incomplete task is
Step 19. The baseline is `1d1c82051feec3cf41213d469149f63fc3b9f88a`; all 18 task
hashes in `commits.json` were verified ancestors of HEAD with
`git merge-base --is-ancestor <task-hash> HEAD`. The feature diff was inspected
with `git diff --stat <baseline> HEAD` and targeted source diffs.

Validation covers the current combined working tree, including preserved
pre-existing News/Edition work and untracked source dependencies; it is not a
claim that a clean checkout of HEAD without that pre-existing work was built.
This task changed only `web/server/app.ts`,
`web/server/modules/news-explore.ts`, `web/tests/news-explore-api.test.ts` and
this evidence file. Unrelated changes and historical evidence were preserved.
The plan was not edited and no changes were staged or committed in this builder
step; the runner owns the separate approval/commit step.

### Commands and actual results

From the repository root:

```sh
node --version
npm --version
make typecheck
make build
git diff --check
git diff --check 1d1c82051feec3cf41213d469149f63fc3b9f88a HEAD
python3 /tmp/kontrol-explore-final-a8b85aca/audit.py
```

- Node **v25.8.2**, npm **11.14.1**; required Node minimum satisfied.
- Final `make typecheck` and `make build`: **exit 0**, TypeScript and Vite passed,
  **2,076 modules** transformed. No application was started.
- Working-tree and cumulative feature whitespace checks: **exit 0**.
- Static source/resource audit: **exit 0**. All **21** local README/web-guide
  links/heading anchors, **23** links/resources in the three existing Explore
  mock HTML files, and **4** compiled index asset references resolve. No external
  resources load in those mocks. The eight new production files contain no
  fictional mock stories or mock dependencies; new client files contain no
  remote visual assets or HTML injection. Explore CSS uses eight defined
  existing tokens with no new colors, assets or fonts. Dependencies, briefing
  algorithm, backup contract and SQLite owner are unchanged from baseline.

From `web/`, the complete explicit inventory (all 18 current `.test.ts` files):

```sh
env -u KONTROL_TEST_PI_COMMAND ./node_modules/.bin/tsx --test \
  tests/domain.test.ts tests/api.test.ts tests/projects-persistence.test.ts \
  tests/news-domain.test.ts tests/news-discovery.test.ts tests/news-ai.test.ts \
  tests/news-api.test.ts tests/news-pi.test.ts tests/news-pi-cli.test.ts \
  tests/jobs-domain.test.ts tests/jobs-api.test.ts tests/jobs-client.test.ts \
  tests/workspace-domain.test.ts tests/workspace-api.test.ts \
  tests/news-explore-domain.test.ts tests/news-explore.test.ts \
  tests/news-explore-api.test.ts tests/news-explore-client.test.ts
```

Final result: **exit 0; 418 tests, 416 passed, 0 failed, 0 cancelled, 2 skipped**.
The skips are the optional installed-PI CLI fixtures with the opt-in variable
removed, not passes. Required fake-executable PI integration, Standard transport,
HTTP, SQLite reopen and backup/import tests all ran. The inventory was inspected
for non-GUI fixture use and injection before execution. No real paid provider,
public-news fetch, production database or credentials were used.

Logs and the reproducible static-audit script are retained under
`/tmp/kontrol-explore-final-a8b85aca/`: `typecheck-final-2.log`,
`build-final-2.log`, `diff-check-final-2.log`, `tests-final.log`,
`audit-final.log`, `audit.py` and `cleanup.log`. These are local scratch evidence,
not new runtime dependencies. Earlier failing logs remain alongside them.

### Failures investigated and repaired (not relabeled as passes)

The initial build/typecheck passed, but the first full suite (`tests.log`) had
**411 passes, 5 failures, 2 skips**:

- Two security-test failures supplied a hostile `Host` through Node 25 `fetch`,
  which derived Host from the URL instead. The server's native HTTP rebinding
  guard was already correct. Added a bounded `node:http` fixture request that
  actually sends the hostile header, covering recovery, generation, search and
  follow. Origin/client/fetch-site/content-type and malformed-JSON checks remain.
- The strict generation-body test exposed a real omission: Express parses a
  bodyless JSON request as `{}`. The JSON verifier now records actual body bytes;
  generation rejects missing/zero-byte bodies before availability/inference.
  Both ordinary bodyless and empty chunked requests have HTTP regressions.
- The capacity fixture's `JP` region and 30-day freshness matched its baseline,
  so the implementation correctly reused an equivalent interest. Locale and
  freshness differences now derive from the actual baseline, retaining the
  assertions that a genuinely different draft is rejected at capacity and can
  succeed after room is freed.
- The replacement fixture re-suggested its newly followed topic; duplicate
  filtering correctly rejected it. The fixture now offers three directions so
  replacement has remaining valid adjacent candidates and old reviews/receipts
  still return 410 without undoing the followed interest.

The first focused repair run still had one capacity-fixture failure because its
region also matched the baseline. After that correction,
`cd web && ./node_modules/.bin/tsx --test tests/news-explore-api.test.ts` passed
**49/49** (`repair-tests-2.log`). A repair typecheck/build caught the verifier's
HTTP `ServerResponse` typing (`TS2339: locals`); narrowing to Express's actual
Response repaired it without changing behavior. Both full checks then passed,
followed by the full suite above. A preliminary diagnostic `tsx -e` failed before
execution because its CJS transform did not support top-level await; the same
isolated fixture probe succeeded using `node --import tsx --input-type=module`.

Earlier review findings were explicitly rechecked: Boolean `OR/or`, `AND/and`
and `NOT/not` identities remain distinct (`news-explore-domain.test.ts:157–173`);
News tabs use hash-owned navigation and the Discover → Explore → Discover
regression passes (`index.tsx:9–32`, client `gallery:` cases); preview tests no
longer import the unrelated `isAISummary` helper (client test imports:1–24).
Prior compiler/whitespace repairs are covered by the passing complete checks.

### Acceptance closure and source review

All earlier **DEFERRED TO FINAL GATE** build, transport/process, HTTP/import,
trusted-reading persistence, follow transaction, regression, link and cumulative
source-review checks were executed/completed here. No required deferral remains.

| Requirement / earlier tasks | Passing final evidence |
| --- | --- |
| Explicit-only generation, navigation retention (1, 4, 11, 14) | `client-session:` disabled QueryObserver/remount and MutationObserver counters; `gallery:` navigation/selection cases; API local-recovery and service-isolation counters. `explore-api.ts:20–99,157–244` uses disabled local queries, no focus/mount/reconnect work, no retries and explicit commands only. |
| Context privacy and one-call PI (1, 3) | `ideation:` whitelist and distinct forbidden CV/profile/notes/history/credential/disabled/filter sentinels; literal-input fixtures; fake executable asserts one invocation, isolation flags, dedicated system prompt, retry disablement and child closure. `explore-ideation.ts:21–97` serializes only enabled News fields. |
| Three/partial/zero-valid output and no fabricated evidence (1, 3, 14) | Complete domain/ideation cases for bounds, malformed envelopes, unknown sources, short English/Japanese queries, URLs/evidence and duplicate siblings; no-filler/no-retry assertions. `explore.tsx:104–133,177–195` renders only actual cards and an honest partial notice. |
| Eligible Standard previews and persistence/briefing isolation (2, 5, 7, 15) | Standard URL/type/date/unknown-date/cap and real transport cancellation/public-network cases; service normalization and strict HTTP requests; all stored-document and non-empty fixed-clock briefing equality assertions pass. `explore.ts:108–138,349–421` retains results only in memory; no AI search or persisted synthetic interests. |
| Topic ownership, retained failure and empty success (5, 12, 15) | Out-of-order/deferred service/client cases, edited-query failed refresh, same-topic original parameters/time, successful-empty replacement and explicit local recovery. `explore-preview.tsx:13–63,117–144` keeps producing, attempted and editable searches separate. |
| Revocation/import/late-response protection (4–9, 11–13) | Source edit/disable/delete service and route fixtures, exposure/resolver checks, generation/search legacy/current import races, failed-import/rollback preservation, follow source/revision checks, client import/status races. Both server and client revoke only after successful import; saved workspace reading remains independent. |
| Finite bounds, replacement, expiry/restart and uncertainty (1, 4, 5, 9, 11–13) | Fake clocks, exact byte/count reservations, FIFO receipt eviction, generation/search deadlines and gate release, fresh-app missing identities, late completion and explicit timeout recovery cases. Named contracts in `news-explore.ts:13–44` match `docs/web-app.md:463–478`. |
| Trusted save/read/notes and survival (8) | Every `explore reading:` HTTP trust/precedence/canonical/revision/note/capacity case; cache disposal/loss; SQLite reopen with zero new network calls (`workspace-api.test.ts:180–239`); version-5 backup/import equality. `workspace.ts:53–77` resolves only server-known evidence after existing records/discovery/feeds. |
| Deliberate editable follow (9, 10, 13, 16) | `editor:`, `follow:`, `follow HTTP:`, `client-follow:` and `follow-presentation:` cases cover cancel no-op, dirty/error drafts, pending/concurrent/repeated/lost-response submissions, token conflict, equivalence-before-capacity, rollback, stale state, receipt eviction and zero-search counters. `news-explore.ts:48–65` follows transactionally; UI success provides only an explicit Discover link. |
| Existing behavior (all) | All named News domain/briefing/Discover/feeds/optional-AI, workspace provenance/notes/backup and unrelated module regressions passed. `shared/briefing.ts` is unchanged. |
| Selected Option 1, readability and semantics (14–17) | Compared selected mock source with `explore.tsx:136–206`: invitation/disclosure → actual topic cards/connections → preview → deliberate follow. `explore-preview.tsx:72–157` has named/labelled reviewable controls, native disclosures, unknown dates/source excerpts, heuristic related coverage and end cue. `interest-editor.tsx:67–120` pins edit/create identity, nests the heading correctly and preserves failures. |
| Narrow/large-text, errors and links (15–18) | `styles.css:534–606` uses shrinkable grids, wrapping, existing typography, bounded reading width, narrow and large-text single columns. Existing focus rule at line 42 is inherited. Named sections, card selected-state/accessible names, status/live announcements, recovery and capacity/conflict copy are in `explore.tsx:69–99,150–193` and `explore-preview.tsx:89–139`; shared ErrorMessage uses `role="alert"`. Publisher links retain `noopener noreferrer` (`articles.tsx:59`). Save/note errors and draft protection reuse existing actions. Saved/library access uses workspace records (`briefing.tsx:28–37`, `workspace/library.tsx:15,31`), not the temporary cache. |

This is source/fixture evidence, not rendered appearance or live model relevance.
No browser/app launch, hosted UI, screenshots/comparisons, synthetic input,
AX/VoiceOver, native focus, or manual journey was executed or required; these are
excluded by `AGENTS.md`, not outstanding deferrals. The existing selected mocks
were checked as source/resources only. Native signing/packaging/notarization and
release/distribution approval are not applicable to this web-only gate. Semantic
novelty, live PI quality, index coverage and running-app appearance remain
unmeasured; no engagement/verification guarantee is claimed.

### Resource teardown

All commands were bounded foreground checks. No dev server, application,
browser, watcher, container or remote resource was started. Fixture listeners
close connections/listeners in `finally`; apps dispose exploration, SQLite
stores close, temporary fixture directories are removed, and QueryClients,
subscriptions, deadlines and timers are cleared. Standard cancellation tests
await request closure; fake PI tests verify exact child PIDs no longer exist
(`ESRCH`) and isolated configurations are removed (`ENOENT`), including timeout
and cancellation. Service teardown asserts zero remaining fixture timers.

Final build/typecheck shell **90326** and full-suite shell **90435** were verified
absent using `os.kill(pid, 0)` → `ProcessLookupError`. Registry-recorded full-suite
descendants **90444** and **90622** were likewise absent. Earlier task resource
reports and cleanup history were inspected; none introduced containers or remote
resources needing separate teardown.

After the suite/static gate, ran the mandatory feature-wide owned-process sweep:

```sh
'/opt/homebrew/Cellar/node/25.8.2/bin/node' \
  '/Users/marcoandreose/.pi/agent/workflows/feature/process-cleanup.mjs' \
  --cleanup '/Users/marcoandreose/DEV/lab/kontrol/.pi/workflows/2026-10-06T17-39-50-821Z-bLIScz/process-registry.json'
```

Actual report at `2026-10-07T00:28:11.489Z`: **exit 0, SUCCESSFUL**,
`signalled: []`, `remaining: []`, `errors: []`. No owned local processes remained;
no resource-specific external shutdown was necessary. Pre-existing/shared
services were preserved. The runner's subsequent sweep remains an additional
safety check, not the evidence substituted for this teardown.

## News card layout and labels — 2026-10-07

Replaced the briefing's undefined spacing, font and color tokens with the app's
existing tokens and explicit spacing. Cards now use paired columns when their
container is at least 680px wide, with a full-width lead for odd counts. Four
stories fill two complete rows. Narrow containers and large-text mode use one
column. Source review covered counts from one through five, wrapping headlines
and labels, and retained reading actions, notes, related coverage and errors.
Topic/read-status badges, excerpt provenance and News form labels now have
distinct styling.

Executed from `web/`:

```sh
npm run build
node --import tsx --test tests/news-domain.test.ts
```

The TypeScript check and Vite production build passed. All **30 selected domain
tests passed**, with zero failures or skips. An inline `node --input-type=module`
source audit using PostCSS parsed `src/styles.css` and confirmed that all **28
referenced CSS custom properties are defined**; the edited untracked
`edition.tsx` also had no trailing whitespace. `git diff --check` passed from the
repository root.

Validation used source analysis, the build and isolated domain fixtures. No
browser/app launch, GUI validation or screenshot comparison was run or required,
and production data was untouched. These results do not claim rendered visual
verification.

## App review: Learning and News priority — 2026-10-07

Reviewed the app shell, Today, Learning, News (briefing, discovery, Explore,
feeds and saved reading), Jobs, Library, Focus, Projects and Settings. Learning
and News now lead the navigation and Today cards. Shared tabs, form labels,
filter resets, wrapping, narrow layouts and large-text layouts were refined.
Existing layouts and user data are retained.

Corrections made during this review:

- Learning answer saves now serialize requests and drain edits made during an
  in-flight save before completion or navigation can finish. Browser draft
  recovery validates the stored text/revision and uses the current revision when
  recovered text already matches the saved answer. Oversized drafts from older editors stay available for correction rather
  than being discarded. Lesson actions stay disabled during completion; response
  limits match the server.
- Learning views, topics and lesson return destinations use the hash route.
  Recall practice pins the current exercise while background updates change the
  due queue. Missing lesson/review content has an actionable state.
- News freshness includes current enabled-interest search attempts, with their
  date as well as time. Empty briefings account for feed-only workspaces and
  unselected topics. Today displays the first three briefing groups. Discover
  and feeds use the existing local-publication-date grouping helper.
- Reading-note drafts survive closing their editor on the same page, refresh
  clean values, and preserve conflicting edits. Bookmark/read actions cannot
  hide a card with unsaved notes. Saved reading searches publisher names and
  distinguishes an empty library from filters with no matches.
- Jobs view navigation is URL-owned, application fields survive closing details,
  and comparisons show/enforce the three-offer selection limit. Library and
  Focus no longer show empty results while relevant saved content is loading.
  Projects no longer display a removed feature's stale details. Settings
  preference drafts no longer disappear on a background preference refresh.
- The explicit npm test list now includes the previously omitted News domain and
  four Explore suites, along with the new Learning client-domain regressions.

### Commands and results

Executed `npm run build` from `web/` before changes and after implementation:
**exit 0**, TypeScript and the Vite production build passed. The final build
following source-review refinements is in
`/tmp/kontrol-review-build-final-3.log`; earlier build logs are retained under
`/tmp/kontrol-review-build*.log`. A separate `npm run typecheck` also passed.

Inspected the test inventory for non-GUI fixture execution. Executed from `web/`:

```sh
env -u KONTROL_TEST_PI_COMMAND node --import tsx --test \
  tests/domain.test.ts tests/api.test.ts tests/projects-persistence.test.ts \
  tests/learning-client.test.ts tests/news-domain.test.ts \
  tests/news-discovery.test.ts tests/news-ai.test.ts tests/news-api.test.ts \
  tests/news-pi.test.ts tests/news-pi-cli.test.ts \
  tests/jobs-domain.test.ts tests/jobs-api.test.ts tests/jobs-client.test.ts \
  tests/workspace-domain.test.ts tests/workspace-api.test.ts \
  tests/news-explore-domain.test.ts tests/news-explore.test.ts \
  tests/news-explore-api.test.ts tests/news-explore-client.test.ts
```

**Exit 0: 427 tests; 425 passed, 0 failed, 0 cancelled, 2 skipped.** The two
optional installed-PI CLI fixtures were skipped because their explicit opt-in
variable was unset. The other tests used pure models, injected transports,
fake executables and isolated in-memory/temporary persistence. The runner
terminated normally. Full output: `/tmp/kontrol-review-tests-final-2.log`.
An earlier full run passed 424 of 426 tests with the same two skips; its output
remains `/tmp/kontrol-review-tests-final.log`. The final run includes the additional
oversized-draft recovery regression found during source review.
New regressions exercise edits/reverts during pending saves, concurrent callers,
failed saves and retries, malformed/stale browser drafts, route round-tripping,
draft conflicts, feed-only empty states and discovery freshness.

The initial attempt with the `tsx --test` CLI could not start: the sandbox
rejected its local IPC listener with `listen EPERM`. No tests ran in that
attempt; its log remains `/tmp/kontrol-review-tests.log`. The successful command
above used Node's `--import tsx` runner with approved access for isolated fixture
listeners. This was not an application launch or a GUI test.

Executed from the repository root:

```sh
git diff --check
node /tmp/kontrol-review-audit.mjs
```

Both passed. The audit parses CSS with PostCSS, verifies all **28** referenced
custom properties are defined, resolves **4** built asset references and **21**
local document links, checks **29** static in-app route links, and confirms the
explicit test command covers all **19** current test files. It also checks
whitespace in edited/new sources, including the pre-existing untracked
`edition.tsx`. Audit script and output: `/tmp/kontrol-review-audit.mjs` and
`/tmp/kontrol-review-audit.log`.

Results cover the combined working tree, which already included untracked News
source dependencies before this review. Unrelated pre-existing files were
preserved. No production database, credentials or user project files were used
or changed; no application, browser, dev server, hosted UI/presentation test,
screenshot comparison, synthetic input or manual journey was run. Per
`AGENTS.md`, those interactive checks are excluded, not deferred. Layout evidence
is source review and compilation, not a claim of rendered visual verification.
