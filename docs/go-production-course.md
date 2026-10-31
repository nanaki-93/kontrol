# Go production engineering and engineering depth

Open Learning → Courses and choose **Go Production Engineering** or
**Engineering Models, Correctness, and Decisions**.

The courses explain their models before applying them to a service. Basic Go
syntax and simple SQL are useful background; concurrency, ownership, consistency,
and capacity terminology are introduced in context. See the
[course-format guide](course-reading.md) for the catalog-wide teaching format.

The learning experience is reading only: explanations, diagrams, code examples,
and completed walkthroughs. There are no quizzes, response forms, self-checks,
recall drills, or project requirements. Mark as read is optional progress tracking.
This reading policy, clarified on 28 October 2026, supersedes earlier exercise
and capstone instructions.

The Go course contains **32 lessons in seven phases**: all 20 Go lessons, six
Engineering Depth lessons, and six security, performance, observability, and
operational/design lessons. Engineering Depth contains **eleven lessons in four
phases**. Catalog version 8 has 100 lessons across ten topics and twelve courses; the [CS course](computer-science-course.md) adds a deeper theory track.
Overlapping lessons share their saved reading history.

## Go course sequence

| Phase | Reading focus |
| --- | --- |
| Values, Types & Ownership | Slice aliasing, typed nils, and consumer-owned interfaces |
| Maintainable Boundaries & Tests | Package dependencies, composition roots, error contracts, table tests, and fuzzing |
| Correct Concurrent Work | Invariants, happens-before, cancellation, worker budgets, channel ownership, and goroutine lifetimes |
| API, Database & Message Contracts | JSON boundaries, object authorization, deadlines, SQL transactions, redelivery, and consistency |
| Capacity & Runtime Evidence | Algorithm costs, queueing, benchmark interpretation, allocation pressure, and retained heap |
| Release & Operational Ownership | Shutdown, modules, safe logs, trace propagation, and incident response |
| Failure Models & Architecture Decisions | Partial failures, unknown outcomes, controlled experiments, load evidence, and architectural alternatives |

The shorter **Go Concurrency and Service Essentials** course retains its eight
lessons and original path ID. The Backend Systems with Java, Kotlin, and Spring course remains available.
Following a course changes recommendations; opening one also preserves its
sequence through previous/next navigation without requiring you to follow it.

## Engineering depth

The Engineering Depth course introduces six models, then connects them to data
modeling, replica lag, pool saturation, load-test design, and architecture decisions.

| Model | What the lesson explains |
| --- | --- |
| Invariants and state transitions | Safety properties, legal actions, progress assumptions, and counterexamples |
| Algorithm cost models | Input size, constants, storage, expected/worst-case growth, and amortized costs |
| Operation histories | Overlapping calls, real-time order, linearizability, isolation, and retry identity |
| Queueing and headroom | Matching units and boundaries, stable averages, backlog growth, and tail-latency limits |
| Partial failure | The difference between a remote action and the caller's observation of its outcome |
| Decision evidence | Alternatives, predictions, controlled comparisons, uncertainty, and revisit conditions |

Optional deeper references include the [Go memory model](https://go.dev/ref/mem),
[Go transaction guidance](https://go.dev/doc/database/execute-transactions),
[Go fuzzing tutorial](https://go.dev/doc/tutorial/fuzz),
[Lamport's specification material](https://lamport.azurewebsites.net/tla/book.html),
the [linearizability paper](https://cs.brown.edu/~mph/HerlihyW90/p463-herlihy.pdf),
[MIT's algorithm course](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/pages/syllabus/),
and [Google's applied system design chapter](https://sre.google/workbook/non-abstract-design/).
The in-app explanations include the working models needed to follow the examples.

## Worked service architecture

The examples use a reservation service to connect application structure,
concurrency, and durable state. This is an explained design, not a required project.

```mermaid
flowchart LR
    H[HTTP adapter] --> A[Reservation use case]
    A --> T[SQL transaction: guarded stock + outbox]
    T --> D[Outbox dispatcher]
    D --> Q[Delivery adapter]
    Q --> C[Consumer]
    C --> P[SQL transaction: event claim + projection]
    R[Process root: config, pools, lifecycle] -. constructs and owns .-> A
    R -. shutdown policy .-> C
```

| Concern | Explained behavior |
| --- | --- |
| Ownership | Narrow package contracts and explicit owners for data, pools, tasks, and shutdown |
| Correctness | A guarded stock update and outbox intent share a transaction; consumer claims and effects do likewise |
| API/security | Bounded input and deadlines are separate from object authorization and data invariants |
| Concurrency | Worker budgets protect finite dependencies; cancellation signals and joins serve different purposes |
| Failure | A lost response or acknowledgment can follow a durable commit, requiring identity and recovery policies |
| Performance | Allocation counts, retained memory, average concurrency, and tail latency answer different questions |
| Delivery | The deployed artifact has an identified source, toolchain, module graph, and compatible recovery policy |

The Spring comparison is a bridge to familiar concepts: Go makes composition,
transaction handles, contexts, and resource ownership explicit in ordinary code.

## Maintainer validation of code examples

The optional authoring command from `web/` is:

```sh
npm run test:go-lessons
```

It extracts twelve complete Go examples from the catalog, combines them with
standard-library fixtures in a temporary module, and runs selected non-GUI tests
and fuzz seeds with `-race`. It requires a local Go toolchain with race-detector
support; `KONTROL_TEST_GO_COMMAND` can select the executable. Module-network
access and automatic toolchain downloads are disabled. The release-workflow
lesson remains a command scheme rather than an executed deployment.

This is maintainer verification of example code, not a learner quiz or grading
feature. The examples use Go 1.22-era APIs; authoring verification used Go 1.27.1,
without a compiler-version matrix. SQL fixtures check Go control flow with a fake
driver, not PostgreSQL isolation or real contention. Shutdown fixtures do not
exercise live connection draining; memory fixtures check ownership rather than a
numeric heap improvement. Fuzz seeds ran; an exploratory fuzz campaign, load/heap
benchmark, vulnerability scan, and deployment were not run.

Normal bundled-catalog workspaces receive catalog additions on server restart.
Imported catalogs remain independent. Historical text, answers, and review records
are preserved for compatibility; the reader does not expose their old assessment
workflow. Historical diagrams still use the current frontend definitions.
