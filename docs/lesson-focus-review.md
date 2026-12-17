# Lesson focus review · 18–19 November 2026

Catalog v12 removed the Japan career course and started a focused edition of the remaining 125
lessons; catalog v13 completed it. This review covers every lesson: what is wrong with the v11 text, the standard the new
edition is written to, and, lesson by lesson, the one subject each lesson teaches and what leaves it.

**Status.** All 125 lessons are rewritten to the standard. Three were bundled in v12
(`engineering.reasoning.invariants`, `design.traffic.load-balancing`, `java.collections.key-contract`)
and the other 122 in v13 on 19 November 2026. The tables below are the plan each lesson was
written to: its subject, its running example, and what left it. Where an author found that another
example carried the subject better, the lesson's description in the catalog names the one it uses. The findings in the next section describe the v11 text that was
replaced; [the course-format guide](course-reading.md#catalog-v13-the-focused-edition-across-all-125-lessons)
has the before-and-after figures and how the examples were checked.

## What is wrong with the v11 lessons

The v11 edition asked every lesson to be a 2,000-word first-principles chapter with one table and two
or three callouts. Authors met the length by adding material around the subject. Measured over the
125 lessons:

| Finding | Count |
| --- | ---: |
| Section headings that list several topics ("Hot Keys, Negative Caching, Eviction Policies, and Safety Boundaries") | 278 of 785 |
| Lesson descriptions written as a bridge to neighbouring lessons instead of saying what this lesson teaches | 83 |
| Lessons that end by introducing the next chapter, or refer to the previous one | 91 |
| Lessons containing LaTeX (`$t = 2.0\text{ s}$`), which the reader shows as raw symbols | 56 (1,192 formulas) |
| Sections that say "the code above" or "the diagram above" for content the reader renders below the text | 29 |
| Bold phrases per lesson (median) | 48 |
| Exclamation marks per lesson (median) | 10 |

Four structural habits cause the loss of focus:

1. **The lesson starts two levels below its subject.** The HashMap-keys lesson opened with bitwise
   hash spreading and CPU division cost; try-with-resources opens with kernel file descriptors; the
   Go cancellation lesson with the runtime's goroutine descriptor. The subject named in the title
   arrives around section 3.
2. **Each section covers three or four things.** A heading joined by commas is a list of topics, and
   the body gives each a paragraph. Nothing is developed.
3. **Section 5 is a collection of unrelated pitfalls**, each with a new example: SSRF and DNS
   rebinding in the input-validation lesson, integer overflow in the immutability lesson, JPA entities
   and `ConcurrentHashMap` null rules in the HashMap-keys lesson.
4. **Section 6 leaves the subject** for operations advice, a trade-off survey, and a preview of the
   next lesson. The same side topics recur across the catalog: Little's law appears in 23 lessons,
   the transactional outbox in 32, retry jitter in 20, and fencing tokens in 13.

## The focus contract

Every lesson in the focused edition meets these rules. The validator in the authoring kit (kept in
the project notes as `kontrol-focused-edition-kit`) checks the mechanical ones.

1. **One subject.** The lesson has a one-sentence focus statement (the column "The one thing it
   teaches" in the tables below). Every paragraph serves it. The title names the subject, not a list.
2. **The introduction says what the lesson teaches.** One short paragraph with the concrete problem,
   one paragraph that states the subject and what the reader will know at the end.
3. **One running example**, introduced at the start and used in every section. No second scenario.
4. **Six to eight sections, one idea per heading.** No comma-separated headings. The order is: the
   problem, the idea, how it works, the worked example, where it stops, then **In brief**.
5. **Only what the subject needs.** Internals below the subject appear only when the behaviour cannot
   be explained without them, and then in a paragraph. A neighbouring subject gets one sentence that
   names the lesson that owns it.
6. **The last section is "In brief"**: four to six bullets that restate this lesson's points. No
   preview of another lesson; lessons appear in several courses, so "the next chapter" is often wrong.
7. **1,200 to 1,800 words.** Shorter than v11 on purpose.
8. **Plain presentation.** No LaTeX; write numbers and formulas as text. No exclamation marks. Bold
   only for a term at the point it is defined. At most one table and one callout. Code and the
   diagram render after the section text, so the text introduces them as "below".
9. **Code is real.** One to three blocks, compiled or run where a toolchain exists, with the output
   stated in comments taken from an actual run.

## Who owns the shared subjects

These subjects were taught in several v11 lessons. In the focused edition one lesson owns each;
the others refer to it by title.

| Subject | Owner | Lessons that stop re-teaching it |
| --- | --- | --- |
| Little's law (in-flight = rate × time) | `engineering.capacity.queueing` | requirements-capacity, retry-budget, bounded-load, perf.concurrency.queueing, spring.transaction-scope, go bounded-workers, job-scheduler |
| Behaviour under overload (bounded queues, shedding) | `design.queues.bounded-load` | perf.concurrency.queueing, engineering.capacity.queueing |
| Sizing a worker or connection pool | `perf.concurrency.queueing` | kubernetes.resources-scaling, go.database.transaction-invariants |
| Transactional outbox | `design.queues.delivery-guarantees` | spring.transaction-scope, go.database.transaction-invariants, mvcc-isolation, distributed-tracing |
| Deduplicating a consumer's effect (code) | `go.messaging.idempotent-consumer` | delivery-guarantees keeps the principle only |
| Idempotency keys for API writes | `design.api.deduplicate-writes` | engineering.reliability.partial-failure |
| Unknown outcomes of a remote call | `engineering.reliability.partial-failure` | deadline-boundaries, tcp-flow-control |
| Retries, backoff, jitter | `design.reliability.retry-budget` | partial-failure, tail-latency, request-diagnosis |
| Conditional update as an atomic check | `engineering.reasoning.invariants` | go.database.transaction-invariants uses it, does not derive it |
| Write skew and snapshots | `cs.database.mvcc-isolation` | isolation-levels |
| Isolation levels and lost updates | `cs.database.isolation-levels` | mvcc-isolation |
| Linearizability | `engineering.concurrency.histories` | consistency.models-tradeoffs, quorum-consistency, raft |
| CAP and PACELC | `design.consistency.models-tradeoffs` | quorum-consistency |
| Cache staleness and invalidation | `design.cache.freshness` | perf.cache.hit-rate-tradeoff |
| Cache stampedes and origin load | `perf.cache.hit-rate-tradeoff` | design.cache.freshness |
| Goroutine cancellation (writing it) | `go.concurrency.cancel-work` | leak-diagnosis keeps diagnosis only |
| Slice aliasing | `go.memory.slice-ownership` | heap-retention keeps retention only |
| Draining during a rollout | `devops.kubernetes.graceful-rollouts` | load-balancing, go server-shutdown, java shutdown, probes |
| Burn-rate alert rules | `devops.observability.prometheus-metrics` | arch.reliability.slo-error-budgets keeps the budget arithmetic |
| Reading a flame graph | `perf.cpu.hot-path` | java.jvm.profile-interpretation keeps JVM tooling |
| Non-heap JVM memory | `java.jvm.container-memory` | virtual-memory, perf.memory.allocations |
| Garbage collector designs | `cs.runtime.garbage-collection` | container-memory, perf.memory.allocations |
| Spring proxy rules (self-invocation) | `java.spring.proxies-bean-lifecycle` | spring.transaction-scope |
| Fencing tokens | `cs.distributed.fencing-leases` | invariants, recovery-plan, job-scheduler, raft |
| Consistent hashing | `design.storage.consistent-hashing` | load-balancing, partition-key |
| Build once, promote by digest | `devops.delivery.artifact-promotion` | go.delivery.modules-supply-chain, image-lifecycle |
| Expand-and-contract migrations | `arch.database.expand-contract` | artifact-promotion, api.contract-evolution |

## Lesson by lesson

"Leaves the lesson" lists material in the v11 text that did not serve the focus. It was dropped unless
an owner is named above. Titles in the first column are the focused titles now in the catalog; objective
keys and lesson IDs did not change.

### Go

| Lesson | The one thing it teaches | Running example | Leaves the lesson |
| --- | --- | --- | --- |
| `go.concurrency.cancel-work` · Contexts and cancellation | A context carries one stop signal down a call tree, and work stops only where code checks it. | A search handler with a 2 s timeout and one worker goroutine | `cancelCtx` internals, timer heap, select randomisation, `WithoutCancel`, the Java/Kotlin table |
| `go.testing.case-design` · Table-driven tests | Choose cases from the boundaries of each input range and run them as named subtests from one table. | A fee function with a minimum and a maximum | `testing.T` internals, parallel subtests, fixtures |
| `go.interfaces.consumer-contract` · Interfaces defined by the consumer | Declare a small interface where it is used, listing only the methods that code calls. | An order service that needs one method of a payment client | Optional capability upgrades, import cycles |
| `go.performance.comparable-benchmarks` · Writing a benchmark you can trust | A benchmark is valid only if setup is excluded, the result is used, and runs are compared statistically. | Two implementations of one encoder | Amdahl's law, production profiles, GC effects |
| `go.concurrency.leak-diagnosis` · Finding a leaked goroutine | A goroutine blocked forever is never collected; a goroutine profile shows where each one is stuck. | The same handler as cancel-work, observed from pprof | The catalogue of four leak types, buffered-versus-select discussion |
| `go.concurrency.channel-close-owner` · Who closes a channel | Only the sending side closes a channel, once, after its last send. | Three producers feeding one results channel | `hchan` internals, nil-channel select trick |
| `go.errors.preserve-context` · Wrapping errors | `%w` adds context and keeps the original error findable with `errors.Is` and `errors.As`. | A "not found" from a repository becoming a 404 | Exceptions comparison, `errors.Join`, module contracts |
| `go.network.deadline-boundaries` · Deadlines on outbound HTTP calls | An outbound call needs one deadline for the whole exchange, taken from the request context, and a cap on the body. | A handler calling a slow upstream | Transport pool tuning, ambiguous outcomes, backpressure |
| `go.design.package-boundaries` · Packages and the composition root | Packages depend inward on the domain, and `main` is the one place that builds concrete types. | An order service with domain, postgres and http packages | `init()` wiring, ordered shutdown |
| `go.memory.slice-ownership` · Slices share their array | A slice is a view onto an array; copies of the slice share it until someone copies the data. | A function returning part of a cached buffer | Retention, nested struct cloning |
| `go.types.nil-interfaces` · A nil pointer is not a nil interface | An interface value holds a type and a value and is nil only when both are. | `validate()` returning a nil `*ValidationError` as `error` | Machine-level conversion, comparable panics |
| `go.concurrency.bounded-workers` · A worker pool with a fixed size | A fixed number of goroutines reading one channel bounds concurrent work, and the owner waits for all of them. | 10,000 thumbnails with 8 workers | Little's law, process-wide budgets, `errgroup` survey (one paragraph) |
| `go.concurrency.memory-model` · Sharing data between goroutines | A write is guaranteed visible to another goroutine only through a mutex, channel or atomic. | A config registry read by handlers and replaced by a reloader | Store buffers, vector clocks, RWMutex versus copy-on-write |
| `go.network.server-shutdown` · Shutting down an HTTP server | On SIGTERM: stop accepting, let requests finish within a deadline, stop workers, close resources, in that order. | An API server with one background worker | Container termination, hijacked streams, crash-only recovery |
| `go.database.transaction-invariants` · Transactions with database/sql | A `sql.Tx` pins one connection; every statement of the unit of work goes through it and it ends in commit or rollback. | Reserving stock for an order | Outbox, pool sizing, isolation levels |
| `go.api.input-contract` · Decoding a JSON request safely | A request body is untrusted bytes: cap its size, reject unknown fields and trailing data, then validate values. | The decoder for `POST /orders` | Schema evolution policy, time limits |
| `go.messaging.idempotent-consumer` · A consumer that survives redelivery | Record the message ID and apply the effect in one transaction, so a redelivery does nothing. | A payment-confirmed event updating an order | Partition retention, poison messages, state-machine guards |
| `go.testing.fuzz-properties` · Fuzz tests | State a property that holds for every input and let the fuzzer search for a counterexample. | Parsing and printing a quantity | Parser differentials, coverage-engine internals, CI setup |
| `go.performance.heap-retention` · A small slice can keep a large array alive | The collector frees an array only when no slice refers to any part of it. | A 16-byte prefix of a 4 MB buffer kept in a cache | Span allocator, `GOGC` thrashing |
| `go.delivery.modules-supply-chain` · What go.mod and go.sum guarantee | `go.mod` selects versions and `go.sum` proves the bytes are unchanged; neither says the code is safe. | Adding one dependency and building in CI | SLSA provenance, digest promotion |
| `go.runtime.scheduler` · How the Go scheduler runs goroutines | Goroutines run on OS threads only while holding one of `GOMAXPROCS` processors. | 10,000 goroutines on 4 cores | The 61-tick rule, CFS arithmetic, `schedtrace` |
| `go.generics.type-constraints` · Type parameters and constraints | A constraint lists the types a parameter may be, and generic code may use only what all of them support. | A generic `Max` and a typed cache | GC shapes and dictionaries (one paragraph) |

### Java

| Lesson | The one thing it teaches | Running example | Leaves the lesson |
| --- | --- | --- | --- |
| `java.io.resource-ownership` · try-with-resources | Whoever opens a resource closes it; try-with-resources does so in reverse order on every path and keeps the first exception. | Copying a file through a reader and a writer | File descriptors, bytecode, `Files.lines`, leak diagnosis |
| `java.concurrency.task-lifecycle` · Virtual threads | A virtual thread releases its carrier while blocked, so a thread per task is affordable; it adds no capacity to what the task calls. | One request fanning out to three services | Continuation internals, ThreadLocal bloat, pinning detail (one paragraph) |
| `java.collections.key-contract` · What a HashMap needs from its keys | **Rewritten in v12; cross-references updated in v13.** | A cache with a mutable key | Hash spreading, treeification, resize, `ConcurrentHashMap`, pre-sizing |
| `java.testing.case-design` · Parameterized tests | Put the boundaries of each input range in the rows of one parameterized test. | A shipping fee by weight | Mocking, clocks, conservation laws |
| `java.jvm.profile-interpretation` · Profiling a JVM service | Choose a CPU, wall-clock or allocation profile by the symptom, and record it on a warmed-up process. | An endpoint slow at p99 with low CPU | Container throttling, flame-graph reading (owner: perf.cpu.hot-path) |
| `java.language.value-boundaries` · Immutable values and defensive copies | An object is immutable only if nothing reachable from it can change; copy mutable inputs on the way in and out. | An `Order` record holding a list of lines | Integer overflow, deserializers, structural sharing |
| `java.concurrency.shutdown` · Shutting down an ExecutorService | `shutdown` stops intake, `awaitTermination` waits a bounded time, `shutdownNow` interrupts, and tasks must respond. | A pool sending emails when SIGTERM arrives | `SmartLifecycle`, Kubernetes budgets, durable queues |
| `java.spring.transaction-scope` · What @Transactional covers | One database transaction is bound to the thread for one proxied method call; nothing outside the database is part of it. | `placeOrder` writing an order and calling a payment API | Hikari starvation maths, outbox, propagation catalogue |
| `java.concurrency.memory-model` · Visibility between threads | Without a happens-before edge (volatile, lock, final field, start/join) a thread may never see another thread's write. | A stop flag that a worker never sees | Store buffers, `VarHandle` modes |
| `java.jvm.container-memory` · JVM memory in a container | The container limit counts the whole process; the heap is one part of it. | A 2 GiB pod killed with the heap at 60% | Collector comparison, CPU-limit detection, NMT diffing |
| `java.spring.proxies-bean-lifecycle` · Spring proxies | `@Transactional`, `@Async` and `@Cacheable` act only when the call passes through the proxy around the bean. | A service calling its own `@Transactional` method | Auto-configuration conditions, scoped proxies |

### Kotlin

| Lesson | The one thing it teaches | Running example | Leaves the lesson |
| --- | --- | --- | --- |
| `kotlin.coroutines.structured-concurrency` · Coroutine scopes | A scope does not complete until its children do, and one failing child cancels the others. | A dashboard loaded from three services | `JobSupport` states, sizing |
| `kotlin.coroutines.cancellation-boundaries` · Cancelling a coroutine | Cancellation arrives as a `CancellationException` at suspension points and must be allowed to propagate. | An export job cancelled by its user | `CancellableContinuation` internals, timeout variants |
| `kotlin.modeling.sealed-hierarchies` · Sealed types for domain states | A sealed type lists every variant, so `when` must handle each and each variant carries only its own data. | A payment that is pending, authorized or failed | Type algebra, bytecode, JSON and SQL adapters |
| `kotlin.flows.backpressure-operators` · A slow Flow collector | By default the emitter waits; `buffer`, `conflate` and `collectLatest` each give up something different. | Price ticks into a slow writer | Operator fusion, `StateFlow` traps, durable brokers |
| `kotlin.performance.value-classes` · Value classes | A value class is a distinct type at compile time and the bare value at run time, except where it is boxed. | `UserId` and `OrderId`, both `Long` | Object layout, escape analysis, array wrappers |
| `kotlin.interop.platform-nullability` · Nullability at the Java boundary | A type from Java has unknown nullability; declare it at the boundary so a null fails there. | Wrapping a Java SDK client | Jackson reflection, Gradle flags |
| `kotlin.testing.virtual-time` · Testing coroutines with virtual time | `runTest` replaces real delays with a clock the test advances. | A retry with 1 s, 2 s and 4 s backoff | Scheduler internals, hot flows |
| `kotlin.backend.context-propagation` · Coroutine context | A coroutine can resume on another thread, so request data must travel as a context element, not a `ThreadLocal`. | A trace ID in logs across a suspending call | JDBC transaction boundaries, R2DBC |
| `kotlin.coroutines.suspend-internals` · How a suspend function works | The compiler turns a suspend function into a state machine that returns its thread when it waits. | A function with two suspending calls | Virtual-thread comparison, inline optimisations |

### System design

| Lesson | The one thing it teaches | Running example | Leaves the lesson |
| --- | --- | --- | --- |
| `design.foundations.requirements-capacity` · From a product request to numbers | Write down operations and targets, then estimate peak load with arithmetic; the numbers decide what the design needs. | A card-activity API for 4 million customers | Latency table, Little's law, cost of extra nines |
| `design.foundations.request-flow` · Anatomy of a request | Follow one call hop by hop and know what each hop costs and how it fails. | `POST /payments` from Lisbon to Frankfurt | Monolith versus microservices, JVM DNS caching, WAL detail |
| `design.traffic.load-balancing` · How a load balancer spreads work across backends | **Rewritten in v12; cross-references updated in v13.** | Three overloaded pods next to three idle ones | Anycast, ring hash and Maglev, slow start, draining manifest |
| `design.foundations.data-model` · A schema from queries and rules | List the queries and the rules that must never break; constraints enforce the rules, indexes serve the queries. | An orders schema | DynamoDB mapping, storage families |
| `design.foundations.replication-consistency` · Replication lag | Followers apply the leader's log later, so a read from a follower can be stale; decide per read. | A user who edits a profile and reloads | Quorum commits, multi-leader, failover |
| `design.consistency.models-tradeoffs` · Consistency models | A consistency model is a promise about what a read may return after a write, and stronger promises cost latency or availability. | A balance read after a deposit | Per-database settings tour, TrueTime |
| `design.storage.partition-key` · Choosing a partition key | The key decides which requests share a machine; choose it so load spreads and common queries touch one partition. | An events table keyed by tenant and day | Secondary indexes, cross-partition transactions |
| `design.storage.consistent-hashing` · Consistent hashing | Place keys so that adding or removing a node moves about 1/N of them. | Growing a cache from 10 to 11 nodes | Rendezvous and jump hashing, live relational resharding |
| `design.storage.unique-ids` · Generating unique IDs | An ID scheme trades ordering, size, coordination and what it reveals. | Order IDs issued in three regions | Collision maths, enumeration |
| `design.cache.freshness` · Keeping a cache correct | A cache is a copy that goes stale; choose how stale is acceptable and how entries are invalidated. | A product price cache | Stampedes, eviction policies, negative caching |
| `design.content.object-storage-cdn` · Storing and serving large files | Files go to object storage, metadata to the database, and clients transfer directly with signed URLs. | Invoice PDFs | Storage classes, cache-header tour, upload scanning |
| `design.realtime.push-delivery` · Pushing updates to clients | Polling, SSE and WebSockets differ in who starts the exchange and what stays open. | Live balance updates | Kernel limits, mobile push, reconnect storms |
| `design.api.deduplicate-writes` · Idempotency keys | The client sends one key per operation and the server stores the result under it, so a retry returns the stored result. | `POST /charges` that timed out | Retention sizing, downstream keys |
| `design.reliability.retry-budget` · Timeouts and retries | A timeout bounds waiting; a retry is safe only for idempotent work and must back off and be limited. | Checkout calling payment calling a bank | Hedging, metastable failures, Little's law |
| `design.api.rate-limit-consistency` · Rate limiting | A limiter counts requests per key over time, and with several replicas the count must be shared. | 100 requests a minute per API key on 6 replicas | The six-algorithm tour, GCRA, weighted costs |
| `design.queues.bounded-load` · Staying up under overload | An unbounded queue turns overload into rising latency for everyone; bound it and reject early. | 1,300 requests a second into a service that handles 1,000 | Adaptive concurrency, CoDel, reactive streams |
| `design.reliability.recovery-plan` · Backups and disaster recovery | For each failure decide how much data may be lost and how long recovery may take; replicas do not replace backups. | A payments database | Cells, multi-region survey, fencing |
| `design.queues.delivery-guarantees` · At-least-once delivery | A broker can lose or repeat a message; publish atomically with the write and make the consumer idempotent. | An order-placed event | Relay internals, visibility timeouts, ordering |
| `design.messaging.kafka-consumer-groups` · Kafka consumer groups and offsets | A group shares partitions among its members, and the committed offset is where a member resumes. | An order-events topic with 6 partitions | Transactions, KIP-848 detail, partition sizing |
| `design.transactions.sagas` · Sagas | An operation across services is a sequence of local transactions, each with a compensation. | Booking a flight, a hotel and a payment | Two-phase commit critique, step taxonomy |
| `design.data.cdc-read-models` · Change data capture | Read the database's commit log to feed a derived copy, which follows committed changes in order and lags. | A products table feeding a search index | Lucene refresh, alias swaps |
| `arch.interview.tradeoff-defense` · Case study: a flash sale | One place counts the stock, and everything in front of it limits how many requests reach it. | 5,000 tickets, 200,000 buyers | Scaling to ten times, comparing designs |
| `design.cases.payment-ledger` · Case study: a payment ledger | Every movement of money is recorded as balanced entries that are never updated. | A marketplace taking card payments | Hot accounts, fee-bug repair |
| `design.cases.news-feed` · Case study: a home timeline | Timelines are built when a post is written, except for accounts with very many followers. | A timeline read in milliseconds | Redis memory maths, rack-loss walkthroughs |
| `design.cases.job-scheduler` · Case study: a job scheduler | Each job is run by one worker at a time, and a job whose worker dies is run again. | Nightly per-tenant exports | DST rules across cron engines, scaling to ten times |

### Performance

| Lesson | The one thing it teaches | Running example | Leaves the lesson |
| --- | --- | --- | --- |
| `perf.database.query-count` · The N+1 query problem | One query per parent costs N round trips; fetch the children in one batch. | 50 orders and their lines | Parameter limits, snapshot consistency |
| `perf.cpu.hot-path` · Reading a CPU profile | Self time shows where CPU is spent and inclusive time shows the path that leads there. | A slow JSON endpoint | Off-CPU analysis, Amdahl's law |
| `perf.memory.allocations` · Allocation rate and retained memory | High allocation and growing retention are different problems with different signatures. | An export that allocates 200 KB per request | TLABs, escape analysis, off-heap memory |
| `perf.network.tail-latency` · Why fan-out makes p99 worse | Percentiles do not add, and a request that makes many calls is likely to meet one slow one. | A page calling 10 services | Deadline budgets, hedging |
| `perf.database.index-access` · Composite indexes | Column order decides which queries an index serves: equality first, then sort, then range. | Orders by customer, status and date | Page layout, concurrent index builds, partial indexes |
| `perf.cache.hit-rate-tradeoff` · What a hit rate buys | Origin load follows the miss rate, so 99% to 98% doubles it. | A product API with a 20 ms cache and a 200 ms origin | Eviction filters, invalidation races |
| `perf.testing.representative-load` · Designing a load test | A fixed arrival rate shows queueing that a fixed number of users hides. | A 500 requests-per-second test | Data shaping, generator limits |
| `perf.concurrency.queueing` · Sizing a worker pool | Throughput is capped at workers divided by service time, and extra workers help only until a shared dependency saturates. | 20 workers, 50 ms tasks | Kingman's formula, LIFO, adaptive limits |

### Security

| Lesson | The one thing it teaches | Running example | Leaves the lesson |
| --- | --- | --- | --- |
| `security.api.object-access` · Object-level authorization | Knowing who the caller is does not say whether they may touch this object; check it on every access. | `GET /invoices/{id}` | Row-level security, async boundaries |
| `security.auth.token-validation` · Verifying a JWT | A token is trusted only after its signature, algorithm, issuer, audience and expiry are checked. | An API receiving a bearer token | Key rotation mechanics, encrypted tokens |
| `security.secrets.lifecycle` · Rotating a secret | Rotation without downtime needs a period in which the old and new secret are both valid. | A database password | Envelope encryption, secret sprawl |
| `security.design.trust-boundaries` · Trust boundaries | Data that crosses into a more trusted component is checked again, and a permission checked earlier can be stale later. | An export job that runs minutes after the request | Forwarded-header parsing, pre-signed URLs |
| `security.input.boundary-validation` · SQL injection and parameterized queries | Input must never become part of the statement text; parameters keep it as data. | A search endpoint | SSRF, output encoding, Unicode normalisation |
| `security.auth.session-lifecycle` · Server-side sessions | A session is a random ID pointing at a server record with an idle and an absolute expiry. | A web login | Refresh-token rotation, cookie attributes (one paragraph) |
| `security.dependencies.risk-review` · A vulnerable dependency | Find the version that actually runs and whether the vulnerable code is reachable, then upgrade and verify the artifact. | An advisory for a transitive JSON library | SLSA, minimal images |
| `security.observability.safe-audit` · Audit logs | An audit event records who did what to which object, from an allowlist of fields. | A refund approval | Hash chaining, retention |

### Architecture

| Lesson | The one thing it teaches | Running example | Leaves the lesson |
| --- | --- | --- | --- |
| `arch.japan.rfc-ringi-alignment` · Writing an architecture proposal | A proposal states the problem in numbers, the options, the decision and the way back, so that reviewers can decide. | Moving settlement to an asynchronous flow | One-way doors, rollback protocols |
| `arch.migration.strangler-rollout` · Migrating step by step | Move traffic in stages while exactly one system is the writer for each record. | A legacy billing module | Bulkheads, parity dashboards |
| `arch.database.expand-contract` · Changing a schema without downtime | Old and new code run together during a deploy, so every schema step must work with both. | Renaming a column | Lock queues, table rewrites, ORM pitfalls |
| `arch.reliability.slo-error-budgets` · SLOs and error budgets | An SLO is a target for a measured ratio, and the error budget is the failure it allows. | 99.9% over 30 days | Alert rules, postmortems |
| `arch.domain.monetary-timezones` · Representing money | Money is an integer count of minor units with a currency and an explicit rounding rule. | A fee and tax calculation in yen and euro | Time zones and business-day cut-offs |
| `arch.observability.distributed-tracing` · Distributed tracing | A trace ID created at the edge travels in a header on every call, so spans join into one trace. | Checkout, payment and ledger | Metric label cardinality, sampling, exemplars |
| `arch.api.contract-evolution` · Changing an API without breaking clients | A change is safe when existing clients keep working: add optional things and remove nothing. | Adding a field to an order response | Protobuf encoding, dated versions, sunset headers |

### DevOps and cloud

| Lesson | The one thing it teaches | Running example | Leaves the lesson |
| --- | --- | --- | --- |
| `devops.network.request-diagnosis` · Diagnosing a failed request | Check DNS, TCP, TLS and HTTP in order; the first stage that fails names the problem. | One `curl` timing breakdown | Port exhaustion, client timeouts |
| `devops.containers.image-lifecycle` · Images and containers | An image is an immutable filesystem with a digest; a container is a disposable process started from it. | A Dockerfile for a Spring Boot service | Namespaces, PID 1, base-image policy |
| `devops.aws.network-identity` · Two gates to a cloud resource | A call must pass a network path and an identity permission, and each is configured separately. | A service in a private subnet reading a bucket | OIDC federation, network ACL detail |
| `devops.kubernetes.workloads-services` · Deployments, Pods and Services | A Deployment keeps N Pods running and a Service gives them one stable name. | A three-replica API | StatefulSets, reconciliation internals |
| `devops.kubernetes.probes-rollouts` · Startup, readiness and liveness probes | Each probe answers a different question and triggers a different action. | A service that takes 40 s to start | Rollout gating |
| `devops.kubernetes.resources-scaling` · Requests and limits | Requests are for scheduling; limits are enforced, by throttling for CPU and by killing for memory. | A Pod with 500m CPU and 1 Gi | Connection multiplication, autoscaler maths |
| `devops.terraform.plan-review` · Reading a Terraform plan | A plan is the difference between configuration and state; read whether each resource is updated or replaced. | A change that replaces a database | Provider graph, module design |
| `devops.terraform.state-drift` · Terraform state and drift | State maps configuration to real resources, and drift is a change made outside it. | A security group edited by hand | Backend hardening, lock recovery |
| `devops.delivery.artifact-promotion` · Build once, promote the same artifact | What was tested is an artifact with a digest; deploy that digest everywhere. | One image from staging to production | OIDC trust policy, deploy versus release |
| `devops.operations.signals-runbooks` · From an alert to a diagnosis | Symptoms say users are affected; narrowing by rate, errors and duration finds where. | A p99 alert on checkout | Incident roles, postmortems |
| `devops.kubernetes.graceful-rollouts` · Rolling updates without dropped requests | A Pod being removed still receives traffic for a moment, so it delays shutdown and then drains. | A six-replica rollout | Node drains and budgets (one section), force deletes |
| `devops.kubernetes.autoscaling` · How the HorizontalPodAutoscaler decides | Desired replicas are current replicas times metric over target, damped by stabilisation windows. | 4 Pods at 90% CPU with a 60% target | Metrics APIs, node provisioning |
| `devops.kubernetes.networking` · How a request reaches a Pod | A name resolves to a ClusterIP, which node rules translate to one Pod IP. | One service calling another | NetworkPolicy, proxy modes |
| `devops.observability.prometheus-metrics` · Counters, rates and histograms | Prometheus stores counters that only rise; `rate()` and bucket histograms turn them into rates and quantiles. | `http_requests_total` for one service | Native histograms, burn-rate rules (one section) |

### Engineering depth

| Lesson | The one thing it teaches | Running example | Leaves the lesson |
| --- | --- | --- | --- |
| `engineering.reasoning.invariants` · State models and invariants | **Rewritten in v12; cross-references updated in v13.** | One concert seat sold twice | Fairness assumptions, outbox, Redis locks, implementation survey |
| `engineering.algorithms.cost-model` · Estimating the cost of an operation | Growth rate is half the answer; multiply by the size and by what one step costs. | 10,000 lookups against 100,000 IDs | Amortised bounds, memory layout |
| `engineering.concurrency.histories` · Linearizability | Behaviour is linearizable if the operations can be ordered, respecting real time, so that every read returns the latest write. | A register written once and read twice | Transaction isolation, read routing |
| `engineering.capacity.queueing` · Little's law | Work in flight equals arrival rate times time in the system. | 120 requests a second at 250 ms against a pool of 20 | Variance, shedding |
| `engineering.reliability.partial-failure` · When a remote call times out | A call has three outcomes, and the unknown one is handled by retrying with the same operation ID. | A payment request with no reply | Retry budgets, ledger SQL |
| `engineering.decisions.experiments` · Decision records | Record a decision with the prediction that would prove it wrong and how it will be measured. | Putting a queue between two services | Confounders, sample sizes, bulkhead code |

### Computer science

| Lesson | The one thing it teaches | Running example | Leaves the lesson |
| --- | --- | --- | --- |
| `cs.hardware.cache-locality` · CPU caches and locality | Access cost depends on whether the data is in cache, so contiguous data is far cheaper than chasing pointers. | Summing an array and a linked list | False sharing, `LongAdder` |
| `cs.os.scheduling-io` · Threads and blocking | A blocked thread uses no CPU and still holds memory; runtimes make waiting cheap by sharing threads. | 10,000 requests waiting on a database | Three-runtime comparison, capacity model |
| `cs.memory.virtual-memory` · Virtual memory and RSS | Physical memory is assigned when a page is touched, and resident pages are what a limit counts. | A JVM that reserves 4 GB and uses 600 MB | Copy-on-write, native memory tracking |
| `cs.network.tcp-flow-control` · TCP is a byte stream | TCP delivers bytes in order with no message boundaries, so the application frames them. | A length-prefixed protocol | Congestion control, pooling, timeouts |
| `cs.storage.index-structures` · B-trees and LSM trees | A B-tree updates pages in place; an LSM tree appends and merges later. | One insert and one lookup in each | Hash indexes, HOT updates |
| `cs.algorithms.bloom-filters` · Bloom filters | A bit array and a few hashes answer "certainly absent" or "possibly present". | Skipping disk reads for a million keys | Cache-line blocking, rotation |
| `cs.database.mvcc-isolation` · Snapshots and write skew | Two transactions can each read a snapshot, decide, and write different rows that together break a rule. | Two doctors going off call | SSI memory, outbox, replicas |
| `cs.storage.wal-recovery` · Write-ahead logging | A change is logged and flushed before the data page is written, so a crash is repaired by replaying the log. | An update followed by a power loss | Torn pages, group commit, replication |
| `cs.distributed.raft-consensus` · Raft | A leader replicates a log, and an entry is committed when a majority stores it. | Five nodes and a partitioned leader | PreVote, snapshots, read optimisations |
| `cs.distributed.fencing-leases` · Leases and fencing tokens | A lease can expire while its holder still acts, so the resource rejects writes that carry an older token. | Two workers and a long pause | Object stores, TTL tuning |
| `cs.distributed.clocks-causality` · Clocks | Wall clocks on different machines disagree, so timestamps cannot order events across them. | A last-write-wins update that is lost | NTP figures, vector clocks |
| `cs.distributed.quorum-consistency` · Quorums | With N replicas, W + R > N makes every read overlap the latest write. | N = 3, W = 2, R = 2 | Sloppy quorums, anti-entropy, CAP |
| `cs.database.isolation-levels` · Isolation levels | Each level permits specific anomalies, and PostgreSQL and InnoDB differ in which. | A lost update on a counter | Gap-lock deadlocks, re-evaluation internals |
| `cs.runtime.garbage-collection` · Tracing garbage collection | A collector finds live objects from roots; its cost follows live data and allocation rate. | 2 GB live, 500 MB allocated per second | Collector architecture tour, pacer tuning |
| `cs.os.io-multiplexing` · One thread, many sockets | The kernel reports which sockets are ready, so one thread serves thousands. | An `epoll_wait` loop | `io_uring`, virtual-thread pinning |

## Subjects left without a lesson

Narrowing these lessons removed subjects that were a second topic inside them. No lesson teaches them
now; they are candidates for new lessons if wanted:

- Time zones and business-day cut-offs (from `arch.domain.monetary-timezones`)
- False sharing (from `cs.hardware.cache-locality`)
- Envelope encryption with a KMS (from `security.secrets.lifecycle`)
- Refresh-token rotation (from `security.auth.session-lifecycle`)
- SSRF and outbound URL validation (from `security.input.boundary-validation`)
- NetworkPolicy (from `devops.kubernetes.networking`)
- Database transactions inside coroutines (from `kotlin.backend.context-propagation`)
- Spring Boot auto-configuration (from `java.spring.proxies-bean-lifecycle`)
- Circuit breakers and hedged requests (from `design.reliability.retry-budget`)
- Choosing a storage family: relational, key-value, document, wide-column (from `design.foundations.data-model`)
- Metric label cardinality (from `arch.observability.distributed-tracing`)

## Software Architecture Foundations · catalog v14

Each example follows the same theatre. Java 21 output is printed with the listing.

- **Architecture and implementation** — How the promise made when a theatre sells seat B12 determines which parts of its booking software can change independently.
- **Quality attributes** — How a theatre turns a promise about booking speed into a measurable response under a stated load.
- **Architectural constraints** — How an offline box office changes which seats the theatre can safely sell online.
- **Cohesion and coupling** — How a change to the lifetime of a seat hold reveals which theatre rules belong together.
- **Dependency direction** — Why a theatre's late payment rule can call a clock without depending on the terminal that supplies the time.
- **Module boundaries** — How the booking module lets the box office cancel a reservation without granting access to the seat register.
- **Layered architecture** — How the theatre separates presentation, booking decisions and storage while moving a reservation to a different seat.
- **Hexagonal architecture** — How two ways of requesting a seat transfer share one operation through ports and adapters.
- **Clean architecture** — How the theatre keeps a price rule independent of the use case that transfers R17 and of the terminal that displays the outcome.
- **The modular monolith** — How booking and notification can have separate ownership while sharing one theatre application and one release.
- **A microservice boundary** — How an independently deployed ticket delivery service changes the guarantees of a seat transfer.
- **Event-driven architecture** — How a theatre publishes a completed seat change and lets delivery and the entrance display react independently.

## Specialist courses · catalog v16

Shared readings retain the same objective and completion. Six original lessons extend the existing examples.

- **Bounded contexts** — Why a theatre ticket means a claim on a seat to the box office and permission to enter to the usher.
- **The reservation aggregate** — How a theatre keeps the seat assignments and remaining capacity of one group reservation consistent through its public operations.
- **Typed configuration in Spring Boot** — How a theatre binds the duration and maximum size of a seat hold to one validated settings object.
- **The Strategy pattern** — How a theatre keeps one checkout flow while choosing a different fee calculation for each sales channel.
- **Testing a repository contract** — How the theatre checks that a replacement seat store preserves the behaviour of a failed move.
- **Cloud cost per booking** — How a theatre compares two deployment sizes by calculating the cost of a confirmed reservation.
