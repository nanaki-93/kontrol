# Computer science for backend systems

In Learning → Courses, open **Computer Science for Backend Systems**.
The course has **21 lessons in five phases**, including **12 new CS lessons**.
Catalog version 8 has **100 lessons, ten topics, and twelve courses**.
The Backend Systems with Java, Kotlin, and Spring course has **32 lessons**; its second phase brings in
TCP, MVCC/isolation, WAL/recovery, and fencing before the JVM service material.

This course introduces the models and terms behind hardware, runtimes,
transport, storage, and distributed correctness. Basic programming and database
familiarity are useful. Examples explain their notation and assumptions without
presuming a particular credential. See the [current course format](course-reading.md).

Every lesson contains an explanation, an authored concept diagram, a worked
numerical example or completed history, explicit assumptions, a completed case
walkthrough, and primary references. There are no quizzes, practice tasks,
response editors, self-check lists, or required projects. The existing focused
reader and optional disclosures are used without adding navigation toolbars.

## Course order

| Phase | Reading sequence |
| --- | --- |
| Precise reasoning | Invariants → algorithm cost models → concurrent histories → partial failure |
| Hardware, OS and managed runtimes | Cache locality → scheduling/I/O → virtual memory → JVM profile interpretation → Go heap ownership |
| Transport and durable data | TCP → index/storage structures → Bloom filters → WAL → MVCC/isolation |
| Distributed correctness | Clocks/causality → Raft → leases/fencing → quorum consistency |
| Engineering decisions | Queueing → controlled decision evidence → architecture trade-off walkthrough |

The twelve new lessons are available independently under **Computer Science**.
Course order supplies the reading context; discovery does not impose an
assessment-based prerequisite gate. Existing lessons shared by courses retain
one reading history.

## New lesson depth

| Lesson | Mechanism and completed example | Production connection |
| --- | --- | --- |
| CPU caches, locality, and false sharing | Cache-line transfers, true/false sharing, per-worker aggregation and its visibility cost | Explains why race-free Java/Go counters stop scaling |
| OS scheduling, blocking I/O, and runtime concurrency | Runnable versus parked work; 5 ms CPU + 95 ms I/O model | Distinguishes coroutines, virtual threads, goroutines and actual CPU/pool capacity |
| Virtual memory, page faults, RSS, and GC budgets | Reservation/residency, minor/major faults, whole-process 1 GiB budget | Connects Xmx/GOMEMLIMIT to native memory and container accounting |
| TCP byte streams, flow control, and latency | Framing, rwnd/cwnd, 100 Mbit/s × 40 ms bandwidth-delay product | Explains backpressure, transport acknowledgments and uncertain application outcomes |
| Hash tables, B-trees, and LSM storage costs | Equality/range access, high fanout, WAL/flush/compaction amplification | Supports SQL indexes and storage-engine trade-offs without product slogans |
| Bloom filters, probability, and negative lookup cost | Approximately 9.585 bits/key for 1% false positives; ten-million-key budget | Separates storage optimization from stale-summary correctness and authorization |
| MVCC snapshots, write skew, and serializable isolation | Two on-call rows, concurrent disjoint writes, PostgreSQL SSI and full-transaction retry | Makes transaction isolation meaningful in Spring and Go |
| Write-ahead logs, durable commits, and crash recovery | WAL-before-page ordering, lost commit reply, checkpoint and replica boundaries | Distinguishes local durability, visibility, failover data loss and backups |
| Raft consensus, quorum, and committed history | Five voters, current-term commit, a 2/3 partition and stale-leader reads | Explains coordination systems such as etcd without implying a universal API guarantee |
| Leases, paused owners, and fencing tokens | Epoch 41 pauses, epoch 42 establishes ownership, atomic resource guard | Prevents stale-owner mutations under the stated handover contract |
| Wall clocks, monotonic time, and causality | Inverted wall timestamps, Lamport receive rule, incomparable vector versions | Supports deadlines, event ordering and incident reasoning |
| Read/write quorums, conflicts, and partitions | N=3/R=2/W=2 intersection and the missing ordering/failure rules | Connects per-operation consistency with seat allocation and stale browsing |

The examples are explained models, not measured benchmark results, mechanical
proofs, or database/consensus implementations. Fixed-version API baselines in
older courses do not recommend deploying unsupported runtimes. Primary sources
are linked from each lesson's Sources disclosure.

## Historical context for the version-7 topic selection

The curriculum choice is an inference from a small employer sample, not a survey
of every Japan role. On 28 October 2026, [PayPay's Backend Engineer
posting](https://job-boards.greenhouse.io/paypay/jobs/5683668004) asks for large-scale
design, data structures/algorithms, concurrency/distributed computing, and
production ownership, alongside a Java/Kotlin/Spring and cloud stack. Its listed
degree-or-equivalent-experience route is one employer's requirement, not a
universal rule. The learner's seven years are relevant context, not an automatic
hiring or immigration qualification.

[Money Forward's SRE and Platform Engineering Lead
posting](https://hrmos.co/pages/moneyforward/jobs/2313161636023238670) provides a
separate platform-depth reference for AWS/EKS/Terraform, Go, technical leadership,
and English communication. It is an SRE/platform role, so its depth is not treated
as mandatory for every backend position. This particular listing also specifies beginner Japanese and TOEIC 700 or an equivalent interview-stage language check. Existing DevOps and Go courses provide
those adjacent tracks; this CS course explains mechanisms that transfer across
them. Specific team language, location, relocation, and experience requirements
still come from the actual posting.

The practical emphasis is on explaining an invariant, showing a concurrent or
crash history, quantifying a cost with units, and naming an honest failure
boundary. Worked explanations connect those habits to services an experienced
backend engineer already knows.

## Maintenance and validation

See [the lesson audit](lesson-audit.md) for all 88 prior lesson entries and the
35 corrected definitions. IDs remain stable; changed definitions have a new
content version and canonical hash. Completed snapshots, answers, and reviews
remain historical evidence. Current diagrams are frontend resources and are not
versioned inside historical content snapshots. Imported catalogs remain independent
of bundled-catalog upgrades.

Validation uses schema/resource checks, selected non-GUI domain/API tests,
TypeScript/Vite build, and isolated standard-library Go fixtures. The Go harness
now checks twelve complete catalog examples, including body-size boundaries,
parent cancellation, and response-body closure for the GET adapter. SQL fixtures
use a fake driver and do not establish PostgreSQL isolation behavior. Java/Kotlin
snippets received source review; they were not compiled against a dependency
matrix. No app launch, GUI journey, screenshot comparison, live cloud change,
production dataset, or learner assessment is a validation requirement.
