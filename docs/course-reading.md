# Reading in Kontrol · catalog v16

Start in **Learning → Courses → Software Architecture Foundations**.
The course follows one theatre as its box office changes how it reserves seats.
Its twelve lessons take an estimated 84 minutes. Each chapter develops a decision
in the same system, so readers can follow the consequences of a change.

| Chapter | Lessons in order | Question the chapter explains |
| --- | --- | --- |
| Architectural decisions | Architecture and implementation · Quality attributes · Architectural constraints | What must stay true when the theatre sells seat B12? |
| Managing complexity | Cohesion and coupling · Dependency direction · Module boundaries | Which module can change a seat hold, and which details can it keep private? |
| Application architecture | Layered architecture · Hexagonal architecture · Clean architecture | How does the box office move a reservation without moving its pricing rules into the terminal? |
| System architecture | The modular monolith · A microservice boundary · Event-driven architecture | What changes when ticket delivery runs independently of booking? |

For a backend reading sequence, continue with **Domain-Driven Design** to study
ownership of a reservation. **Database Engineering** explains the transaction
that protects it. **Distributed Systems Architecture** covers the consequences
when a request crosses service boundaries. Each course can also stand alone.

## Reading structure

A lesson opens in one column with a short introduction, numbered sections, a
worked example, a figure with a caption and text descriptions, and an **In brief**
summary. The example includes the explanation of its result. **In this lesson**
expands the section list. The browser remembers the current section for unfinished
reading on this device. A section link returns to that position.

**Previous** and **Next** move within the chosen sequence. **Mark as read** records
one completion and keeps the page open. A lesson shared by several courses counts
in each. **Skip this lesson for now** removes it from recommendations, Previous
and Next, and course time remaining. The read count stays the same. A skipped
lesson remains available through **History** or a direct link. **Restore lesson**
returns it to the sequence.

Today and Learning look first in the active custom plan or followed course.
They resume the most recently opened unfinished lesson in that sequence, then
take the first available unread lesson. If every remaining item was skipped,
restore one in History or choose another course. Opening a different course
preserves its order during that visit without changing the followed course.

## Print a lesson or book

- For one lesson, open **Lesson options → Print / Save as PDF**. To print an
  earlier edition, select **Read saved edition** first, when available.
- For a whole course, open **Course options → Print / Save as PDF**. For System
  Design, select **Introduction** or **Full course** before printing.
- For a custom sequence, open **Plan options → Print / Save as PDF**.

Choose a printer or the browser’s PDF destination. Books include a contents
page, the available lessons in order, code, diagrams and source links. They
include read and skipped lessons. Private notes, legacy responses and progress
controls stay out of the document. Printing gives no reading credit.

## Courses and coverage

Catalog v16 has **143 unique lessons** in ten topics. The Courses tab shows
20 authored cards plus custom plans. System Design has two reading lengths,
so there are 21 paths in the inventory. Both keep their original links. Times
are estimates for a first reading. Adding rows would count shared lessons more than once.

| Reading path | Lessons | Minutes |
| --- | ---: | ---: |
| Software Architecture Foundations | 12 | 84 |
| Domain-Driven Design | 10 | 80 |
| Distributed Systems Architecture | 12 | 109 |
| Advanced Spring Boot | 10 | 89 |
| Database Engineering | 12 | 109 |
| Software Design Patterns | 10 | 84 |
| Testing Strategies for Backend Systems | 8 | 69 |
| Cloud Architecture and Cost | 8 | 68 |
| Backend Deep Dives: Runtimes, Data, and Platforms | 16 | 145 |
| Backend Systems with Java, Kotlin, and Spring | 40 | 346 |
| DevOps for Backend Services | 14 | 118 |
| Kotlin Types, Coroutines, and Backend Services | 10 | 81 |
| Go Concurrency and Service Essentials | 8 | 75 |
| Go Production Engineering | 34 | 311 |
| Computer Science for Backend Systems | 24 | 214 |
| Engineering Models, Correctness, and Decisions | 11 | 103 |
| System Design: Foundations to Distributed Systems | 25 | 242 |
| Service Performance and Security | 16 | 136 |
| Go Backend Fundamentals | 6 | 55 |
| Java and Spring Backend Foundations | 13 | 114 |
| System Design Fundamentals | 9 | 84 |

## Versions and history

Catalog v14 added the architecture course. Version 15 corrected the sold-out
retry example, Spring rollback behavior and the serializable execution diagram.
Version 16 added seven specialist courses with six new lessons. Shared readings
retain their objective keys. The [focus review](lesson-focus-review.md) lists
the individual subjects, and the [curriculum](learning-curriculum.md) gives topic totals.

A lesson stores an introduction and ordered sections in its optional `reading`
field. Older records without that field use their explanatory text and example.
The original assessment fields remain available to the backup format.

Catalog v8 introduced the chapter hash. Its input consists of the
ordered explanation/example/exercise/reference/checklist strings, followed by
`reading.introduction` and each section's heading, body, code (empty if absent),
and diagram boolean (`false` if absent). Each string is trimmed and whitespace
collapsed, then joined with newlines and hashed with SHA-256. Diagrams live
in the frontend. Historical editions use the current illustration for that objective.

Normal bundled workspaces receive the catalog on server restart. Imported
catalogs remain independent and are not silently replaced. No production store
is edited by the authoring or validation workflow.

Completed records and skipped lesson pins retain their saved edition during
catalog upgrades. The reader defaults to the current authored course edition,
labels that choice when an earlier record exists, and offers **Read saved edition**
under Lesson options when saved content is available. It never invents missing
historical text or marks the current edition newly read merely by showing it.
Explicitly restoring a skipped lesson resumes the current edition while keeping
its existing answer text. Mark as read requires no answer or assessment evidence.
New completions preserve the authored chapter in their snapshot and backup.

## Authoring and verification

Define unfamiliar terms before relying on them. Explain each example's relevant
steps, outcomes, units, and assumptions. Keep model inputs distinct from measured
results. Course introductions must describe the actual syllabus and examples;
no interview framing, quizzes, recall prompts, or required projects belong in
Learning. Legacy authoring fields and historical reports are not templates for
new content.

Selected resource/domain/API tests cover all chapters, syllabus coverage,
content hashes, edition selection, catalog upgrades, and backup round trips.
The Go harness extracts the code actually shown by the reader and checks twelve
complete examples in isolated fixtures. The architecture and specialist course
checks also compile and run 18 Java examples. See
[validation history](validation.md) for commands, failures, and final results.

## Catalog v9: Japan career course and backend deep dives

Catalog v9 (31 October 2026) adds 24 reading-native lessons and two courses, for
124 lessons in fourteen courses. Reading-native lessons have empty legacy
exercise, reference and self-check fields; their worked example equals the first
code section of the chapter. Hashes use the same canonical input described above.
Existing lesson IDs, objective keys, content versions and hashes are unchanged.

**Moving to Japan as a Software Engineer** (`japan-career-move`, new topic
`career`) explains, for a backend engineer without a degree who has passed the
ITPEC FE exam:

| Chapter | Lessons |
| --- | --- |
| Eligibility and residence status | The engineer visa and the IT-qualification route · Highly Skilled Professional points for engineers |
| The market and your documents | Japan's software employer landscape for English speakers · English CVs, rirekisho, and shokumu keirekisho |
| Hiring stages and offers | How software hiring in Japan runs, from casual meeting to start · Reading a Japanese offer and estimating take-home pay |
| Language and arrival | Japanese for an English-speaking engineering team · From COE to settled: the first weeks in Japan |

The visa chapter is based on MOJ Notice No. 437 of 2013 (the "IT notice", last
amended by Notice No. 118 of 20 July 2020). Item 3 lists the PhilNITS Fundamental
and Applied IT Engineer exams, so a passed FE replaces the degree or ten-year
experience requirement for information-processing work. Rates and dates in the
career chapters were checked against official sources on 31 October 2026 and
carry that date; they are background, not legal or tax advice.

**Backend Deep Dives: Runtimes, Data, and Platforms** (`backend-deep-dives`)
collects sixteen deeper chapters, each also placed in its topic course:

| Chapter | Lessons | Also in |
| --- | --- | --- |
| How runtimes execute your code | I/O multiplexing (epoll, io_uring, runtime pollers) · The Go scheduler · How suspend functions compile · Tracing garbage collection | CS, Go Production, Kotlin |
| Language contracts and frameworks | The Java Memory Model · Go generics · Spring bean lifecycle and AOP proxies | Java, Go Production, Java/Kotlin/Spring |
| Data correctness across services | Isolation levels in PostgreSQL and InnoDB · Kafka partitions, consumer groups, and offsets · Sagas · Change data capture and read models | CS, System Design |
| Running services on Kubernetes | JVM memory in containers · Services, DNS, Gateway API, and NetworkPolicy · Rolling updates and disruption budgets · HPA math · Prometheus metrics and burn-rate alerts | DevOps, Java/Kotlin/Spring |

Each deep dive states the versions it describes and cites primary documentation
(go.dev, openjdk.org, docs.oracle.com, docs.spring.io, kotlinlang.org,
kubernetes.io, prometheus.io, postgresql.org, dev.mysql.com, kafka.apache.org).
Go, Java and YAML examples were compiled or schema-checked while authoring; other
snippets are source-reviewed teaching material.

Concept-map edge labels now draw above the nodes, and on narrow screens the map is
shown as an ordered list of steps. Single-asterisk emphasis in lesson prose now
renders as italics.

## Catalog v10: System Design rebuilt as a deep reading course

Catalog v10 (8 November 2026) rewrites the thirteen System Design lessons that
still used the short six-heading template (twelve `design.*` lessons and the
reservation case study, `arch.interview.tradeoff-defense`) and adds nine new
lessons, for 133 lessons in fourteen courses. Every rewritten and new lesson is
reading-native: roughly 3,000 to 4,300 words of prose in six to ten sections with
lesson-specific headings, one to four explained code or calculation blocks, one
concept map, decision guidance at the end, and three to ten primary sources. The
three v9 deep dives in the course (Kafka, sagas, CDC) are unchanged.

The new edition of each rewritten lesson has empty legacy exercise, reference and
self-check fields, like the v9 lessons; earlier editions, with those fields, stay
in saved snapshots, and a completed lesson still offers **Read saved edition**.
Content versions increase by one and hashes use the canonical input described
above. Cross-references to other lessons are set in italics.

**System Design: Foundations to Distributed Systems** (`design-mastery`) now has
25 lessons in seven chapters:

| Chapter | Lessons (new in v10 in italics) |
| --- | --- |
| 1 · Framing a design | Requirements, service-level targets, and estimates · Anatomy of a request · *Load balancing* |
| 2 · Storing data correctly | Data modeling from access patterns and invariants · Replication and lag · *Consistency models, CAP, and PACELC* |
| 3 · Scaling data out | Partitioning and hot spots · *Consistent hashing and resharding* · *Unique IDs: sequences, UUIDv7, Snowflake* |
| 4 · Caching and content delivery | Caching patterns and stampedes · *Object storage and CDNs* · *Real-time updates: SSE and WebSockets* |
| 5 · Reliability under failure and overload | Idempotency keys · Timeouts, retries, backoff, circuit breakers · Rate limiting · Backpressure and load shedding · Disaster recovery |
| 6 · Asynchronous work and event-driven systems | Delivery semantics and the outbox · Kafka consumer groups · Sagas · CDC read models |
| 7 · Case studies | Flash-sale reservations · *Payment system and double-entry ledger* · *Home timeline fan-out* · *Distributed job scheduler for batch and cron* |

**System Design Fundamentals** (`system-design`) is the short path through the
same material: nine lessons from requirements to the flash-sale case study.

New objectives: `design.traffic.load-balancing`, `design.consistency.models-tradeoffs`,
`design.storage.consistent-hashing`, `design.storage.unique-ids`,
`design.content.object-storage-cdn`, `design.realtime.push-delivery`,
`design.cases.payment-ledger`, `design.cases.news-feed`, `design.cases.job-scheduler`
(new subtopics `design.traffic`, `design.consistency`, `design.content`,
`design.realtime`, `design.cases`). Existing lesson IDs and objective keys are
unchanged, so saved plans, links and reading records keep working.

Claims were checked against primary documentation while authoring and again in an
independent technical review. Much of the SQL was executed on PostgreSQL 16 (with
`gen_random_uuid()` standing in for PostgreSQL 18's `uuidv7()`), the Go examples
were compiled and vetted, the Redis Lua token bucket was run on Redis 7, and the
Java examples were compiled on JDK 21. Kotlin snippets were compiled against stubs
or reviewed by reading, and the Envoy excerpt was checked against the v3 API
protos. Order-of-magnitude figures (single-machine capacity, network round trips,
per-connection memory) are labelled as estimates in the text.

Code blocks also get better language labels: a leading `// Java 21`, `// Kotlin …`
or `# postgresql.conf` comment names the language, Redis Lua scripts and HTTP
transcripts are recognised, and SQL lines that begin with `FROM` are no longer
mistaken for a Dockerfile.

## Catalog v11: First-principles textbook edition across all eleven topics

Catalog v11 (11 November 2026) upgrades all 133 bundled lessons into uniform,
first-principles textbook chapters designed for deep study across computer science
foundations, runtimes, backend languages, architecture, infrastructure, system
design, and moving to Japan. Every chapter is now reading-native (`exercise: ""`,
`referenceAnswer: ""`, `selfCheckCriteria: []`, with `workedExample` equal to the
chapter's first code block), increments `contentVersion` by one, and preserves
all lesson IDs, objective keys, course IDs, and saved historical editions.

Across the catalog:

- **First-principles exposition across all 133 chapters** (`296,900` prose words;
  `2,002` to `2,887` words per chapter, median `2,174`): replaces the remaining
  87 short six-heading v8 summaries (including all Computer Science, Engineering
  Depth, Java, Kotlin, Go, Performance, Security, Architecture, and DevOps
  lessons) with ground-up explanations that open from concrete production
  behavior, define hardware/OS/runtime/protocol/mathematical concepts before
  relying on them, walk through worked code and numerical examples (`279` code
  and trace blocks), and close with structured operational trade-offs. The 24
  v9 chapters and 22 v10 System Design chapters are likewise tightened and
  structured with comparison tables and callouts while keeping verified official
  sources, `31 October 2026` check dates, and individual-decision disclaimers in
  the Japan career course.
- **Structured single-column prose (`LessonProse`)**: `parseLessonProseBlocks`
  supports `###` subheadings, `> ` callout blocks (`335` across the catalog),
  and code-safe Markdown comparison/state tables (`136` across the catalog,
  ignoring `|` inside backticks and supporting `\|` escapes), alongside nested
  inline code inside bold and italic spans. Non-source model/trace blocks render
  in plain monospaced mode rather than highlighting English prose as code.
- **133/133 authored SVG concept maps**: `jvm-architecture-visuals.ts` (23 maps
  for Java, Kotlin, and Architecture) and `go-quality-visuals.ts` (24 maps for
  Go, Performance, and Security) complete `LESSON_VISUALS` so every bundled
  lesson renders a lesson-specific concept map in the reader.
- **Goal-course tracking**: `computer-science-backend` joins `japan-career-move`
  and `backend-deep-dives` in `GOAL_COURSE_IDS` so Today and Learning surface
  progress across all three primary study tracks.

## Catalog v12: Japan career course removed and the focused edition

Catalog v12 (18 November 2026) makes two changes.

**The Japan career course is removed.** The course `japan-career-move`, the topic `career`,
its seven subtopics and eight concepts, and its eight lessons (`career.*`) are no longer in
the bundled catalog, the course list, the goal courses, or the concept maps. The catalog has
125 lessons in ten topics and thirteen courses. `arch.japan.rfc-ringi-alignment` belongs to
the Architecture topic and stays.

On the next start, `syncCatalog` retires content that the previous bundled catalog seeded and
the current one no longer contains:

- the retired lessons, topic, subtopics, concepts and topic choices are removed;
- a retired lesson that was finished or skipped stays in History with the edition that was read;
- a retired lesson that was only opened is forgotten, so it is never offered as "Continue reading";
  if it has saved notes it moves to History as skipped and the notes are kept;
- lessons the bundled catalog did not seed are not touched, and imported workspaces are not synced.

A profile or backup that still follows `japan-career-move` parses as following no course.

**The focused edition begins.** A review of all 125 lessons
([lesson focus review](lesson-focus-review.md)) found that the v11 chapters lost their subject:
278 of 785 section headings list several topics, 83 lesson descriptions describe neighbouring
lessons, 91 lessons end by previewing another chapter, and 56 contain LaTeX that the reader shows
as raw symbols. The focused edition gives each lesson one subject, one running example, one idea
per section, a closing "In brief" section and 1,200 to 1,800 words.

Three lessons were rewritten in v12; the remaining 122 followed in v13 (next section):

| Objective | Focused title | Running example |
| --- | --- | --- |
| `engineering.reasoning.invariants` | State models and invariants | One concert seat sold twice |
| `design.traffic.load-balancing` | How a load balancer spreads work across backends | Three overloaded pods next to three idle ones |
| `java.collections.key-contract` | What a HashMap needs from its keys | A cache with a mutable key |

Each rewritten lesson increments `contentVersion`, keeps its lesson ID and objective key, and is
reading-native (empty legacy exercise, reference and self-check fields; the worked example equals
the first code block). A reader who finished the earlier edition keeps it under **Read saved
edition**. Their concept maps are in `focused-visuals.ts`, which is applied last so that it
replaces the earlier map for the same objective.

The Go example in the load-balancing lesson was formatted, vetted and tested on Go 1.24. Both
Java examples in the HashMap lesson were compiled and run on OpenJDK 21, and the values in their
comments are the program's output. The Spring `JdbcClient` fragment in the invariants lesson was
reviewed by reading.

## Catalog v13: the focused edition across all 125 lessons

Catalog v13 (19 November 2026) rewrites the remaining 122 lessons to the focus contract in
[the lesson focus review](lesson-focus-review.md) and updates the three v12 pilots so that their
cross-references use the new titles. Every lesson now has:

- one subject, stated as a single sentence in the review's column "The one thing it teaches";
- a description that says what the lesson teaches and names its running example;
- a two-paragraph introduction: the concrete problem, then what the lesson explains;
- one running example used in every section;
- six to eight sections with one idea per heading (case studies up to nine), ending with **In brief**;
- one to three code blocks and one concept map drawn in the terms of the running example;
- plain text for numbers and formulas (no LaTeX), no next-chapter preview, and references to
  another lesson only by its exact title.

Measured over the 125 lessons, before and after:

| | v11 text | v13 focused edition |
| --- | ---: | ---: |
| Prose words, total | 278,573 | 201,256 |
| Words per lesson (min / median / max) | 2,002 / 2,174 / 2,887 | 1,221 / 1,593 / 2,174 |
| Estimated reading time, all lessons | 3,094 min | 1,112 min |
| Sections | 785 | 961 |
| Headings that contain a comma | 281 | 13, none of them a list of topics |
| LaTeX formulas | 1,192 | 0 |
| Exclamation marks in prose | 1,595 | 0 |
| Bold phrases per lesson (median) | 47 | 4 |
| Lessons ending with "In brief" | 0 | 125 |

The catalog keeps its 125 lesson IDs and objective keys, ten topics, and thirteen courses. 122
titles changed to name the lesson's subject (for example *Rolling updates, Pod termination, and
disruption budgets* is now *Rolling updates without dropped requests*); 14 lessons changed
format and 9 changed difficulty to match what they now contain. Formats are 44 design, 43 learn
and 38 code. `estimatedMinutes` is computed from the text (words / 230 plus code lines / 30) and
ranges from 7 to 12 minutes. `contentVersion` is one higher than in v11 for 122 lessons and two
higher for the three pilots. The chapter summaries, introductions and notes of the thirteen
courses in `web/shared/workspace.ts` were revised where they described v11 content.

All 125 concept maps live in `web/src/modules/learning/focused-visuals.ts` and are exported as `LESSON_VISUALS` from `lesson-visuals.ts`; the superseded v8–v11 visual map files have been removed. Each concept map also supports step-by-step node focus so readers can step through nodes and read each node's detail and outgoing links below the diagram.

**Upgrade behaviour.** On the next start `syncCatalog` replaces the bundled definitions. A lesson
that was finished keeps the edition that was read under **Read saved edition**; a lesson in
progress moves to the new edition and keeps its notes; topic choices are unchanged.

**How the examples were checked.** Each lesson was written and then reviewed separately against
the contract and against primary documentation; the references are listed in each lesson's
`provenance`.

- Run, with comments and transcripts taken from the run: Go on Go 1.24.7 (`gofmt`, `go vet`,
  `go test`, and the twelve fixture lessons through `npm run test:go-lessons`), Java on
  OpenJDK 21, SQL on PostgreSQL 16.15, Redis commands and Lua scripts on Redis 7.0.15, Python 3,
  and C with gcc 13.
- Reviewed against documentation or source and not executed: Kotlin (no compiler was available),
  Spring and JUnit code, Kafka clients, Kubernetes manifests and `kubectl` output, PromQL and
  Prometheus rules, Terraform, Dockerfiles, AWS CLI and IAM policies, k6 scripts, MySQL
  transcripts, `govulncheck` and async-profiler output. Lessons label such listings as
  illustrative or as reviewed and not executed.

Versions named in the lessons are the ones the examples were checked or reviewed against. Newer
releases exist for several of them (Go 1.27, PostgreSQL 18, Spring Boot 4); the lessons do not
depend on features that changed.
