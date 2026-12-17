# Learning curriculum and historical authoring records

[Bundled catalog](../web/resources/starter-catalog.json) · [Learning guide](web-app.md#dashboard-and-modules)

Catalog version 13 contains 125 lessons across ten topics: fifteen in Computer Science; twenty-two in Go; eleven in Java; nine in Kotlin; eight each in Performance, Security, and Architecture; twenty-four in System Design; fourteen in DevOps & Cloud; and six in Engineering Depth. Version 12 removed the eight-lesson Japan Career topic and began the focused edition described in [the lesson focus review](lesson-focus-review.md); version 13 completed it for all 125 lessons, with new titles that name each lesson's subject. The 24 version-9 additions are listed in [the course-format guide](course-reading.md#catalog-v9-japan-career-course-and-backend-deep-dives), the version-10 System Design rebuild in [its v10 section](course-reading.md#catalog-v10-system-design-rebuilt-as-a-deep-reading-course), and the version-11 full-catalog textbook edition [at its end](course-reading.md#catalog-v11-first-principles-textbook-edition-across-all-eleven-topics). The table below preserves the original 56-lesson authoring brief; the version-5 additions are documented in [the learning review](learning-review.md), the version-6 Go/engineering expansion and learning order in [the Go course guide](go-production-course.md), and the version-7 additions in [the CS course guide](computer-science-course.md). The [28 October audit](lesson-audit.md) records the review of all 88 prior lessons, including 35 revised definitions. Historical per-topic reviews below describe their original scope. Current lessons need stable IDs/objective keys, canonical concept IDs, a time estimate, clear explanations, useful diagrams, worked examples, and completed walkthroughs with references. Learning is a reading experience: no quizzes, exercises to complete, response editors, self-check tasks, prediction prompts, recall drills, or required projects. Legacy exercise/reference/self-check fields remain in the schema and historical snapshots for data compatibility; they are not used to construct the current chapters. Every lesson now has a reading-native focused explanation and an authored SVG concept map, and all thirteen courses have introductions, chapter summaries, and stated assumed knowledge; see [the course-format guide](course-reading.md). Historical authoring briefs below describe earlier content formats, not requirements to expose assessments. Do not infer mastery from experience or credentials.

| Topic | Lesson brief | Format | Objective / concept |
| --- | --- | --- | --- |
| Go | Context cancellation | Learn | go.concurrency.cancel-work |
| Go | Table-driven tests | Code | go.testing.case-design |
| Go | Small interfaces | Design | go.interfaces.consumer-contract |
| Go | Benchmarking Go | Question | go.performance.comparable-benchmarks |
| Go | Goroutine leak diagnosis | Code | go.concurrency.leak-diagnosis |
| Go | Channel ownership | Learn | go.concurrency.channel-close-owner |
| Go | Error wrapping | Code | go.errors.preserve-context |
| Go | HTTP timeouts | Design | go.network.deadline-boundaries |
| Java | Virtual thread lifecycle | Learn | java.concurrency.task-lifecycle |
| Java | HashMap tradeoffs | Question | java.collections.key-contract |
| Java | Parameterized tests | Code | java.testing.case-design |
| Java | JVM profiling | Learn | java.jvm.profile-interpretation |
| Java | Resource cleanup | Code | java.io.resource-ownership |
| Java | Immutability | Design | java.language.value-boundaries |
| Java | Executor shutdown | Code | java.concurrency.shutdown |
| Java | Spring transaction boundaries | Design | java.spring.transaction-scope |
| System Design | Rate limiter | Design | design.api.rate-limit-consistency |
| System Design | Notification delivery | Design | design.queues.delivery-guarantees |
| System Design | Retry policies | Question | design.reliability.retry-budget |
| System Design | Cache invalidation | Learn | design.cache.freshness |
| System Design | API idempotency | Design | design.api.deduplicate-writes |
| System Design | Backpressure | Learn | design.queues.bounded-load |
| System Design | Data partitioning | Design | design.storage.partition-key |
| System Design | Failure recovery | Question | design.reliability.recovery-plan |
| Performance | N+1 query diagnosis | Code | perf.database.query-count |
| Performance | CPU profile reading | Learn | perf.cpu.hot-path |
| Performance | Allocation analysis | Question | perf.memory.allocations |
| Performance | Latency budgets | Design | perf.network.tail-latency |
| Performance | Index a query | Code | perf.database.index-access |
| Performance | Cache measurement | Question | perf.cache.hit-rate-tradeoff |
| Performance | Load-test design | Design | perf.testing.representative-load |
| Performance | Pool saturation | Learn | perf.concurrency.queueing |
| Security | JWT validation | Question | security.auth.token-validation |
| Security | Authorization checks | Code | security.api.object-access |
| Security | Secret storage | Learn | security.secrets.lifecycle |
| Security | API threat model | Design | security.design.trust-boundaries |
| Security | Input validation | Code | security.input.boundary-validation |
| Security | Session expiry | Design | security.auth.session-lifecycle |
| Security | Dependency updates | Question | security.dependencies.risk-review |
| Security | Audit logging | Learn | security.observability.safe-audit |
| Kotlin | Structured concurrency scopes | Learn | kotlin.coroutines.structured-concurrency |
| Kotlin | Cooperative cancellation | Code | kotlin.coroutines.cancellation-boundaries |
| Kotlin | Sealed domain hierarchies | Design | kotlin.modeling.sealed-hierarchies |
| Kotlin | Flow backpressure | Code | kotlin.flows.backpressure-operators |
| Kotlin | Inline value classes | Question | kotlin.performance.value-classes |
| Kotlin | Platform nullability boundaries | Code | kotlin.interop.platform-nullability |
| Kotlin | Virtual time coroutine tests | Code | kotlin.testing.virtual-time |
| Kotlin | Suspend context & transactions | Design | kotlin.backend.context-propagation |
| Architecture & Japan | Consensus RFCs & Ringi alignment | Design | arch.japan.rfc-ringi-alignment |
| Architecture & Japan | Strangler rollout & shadow reads | Design | arch.migration.strangler-rollout |
| Architecture & Japan | Expand-and-contract DDL | Code | arch.database.expand-contract |
| Architecture & Japan | SLO burn rates & postmortems | Question | arch.reliability.slo-error-budgets |
| Architecture & Japan | Multi-currency & JST cutoffs | Code | arch.domain.monetary-timezones |
| Architecture & Japan | Trace propagation & cardinality | Learn | arch.observability.distributed-tracing |
| Architecture & Japan | Backward-compatible API evolution | Design | arch.api.contract-evolution |
| Architecture & Japan | Senior trade-off & capacity defense | Question | arch.interview.tradeoff-defense |

Authoring rules: use original examples, show one principal objective per lesson, distinguish language/library-version assumptions, and verify technical examples against primary documentation at authoring time. Never import snippets solely because the AI produced them. Lesson titles may evolve; stable IDs and objective keys must not change with a cosmetic rename.

## Go content review (catalog version 2)

Assumption for all Go lessons: Go 1.22 or later, standard-library APIs unless explicitly noted. `go.performance.comparable-benchmarks` mentions the optional `benchstat` analysis tool; the exercises require no external package. All eight concepts have no prerequisites, so four initial choices can be filled without completing work and four distinct eligible reserves remain. Exercises and answers were reviewed for the stated contract and primary API semantics; they are explanatory examples, not executable code shipped by the app. Fingerprints are computed from explanation, worked example, exercise, reference answer, and each ordered self-check criterion by the catalog validator; they do not cover title or objective metadata.

| Lesson ID / objective key | Primary documentation consulted | Review outcome |
| --- | --- | --- |
| `go.concurrency.cancel-work.v1` / `go.concurrency.cancel-work` | [context](https://pkg.go.dev/context), [net/http Request.Context](https://pkg.go.dev/net/http#Request.Context) | Retained original ID and example; verified derived cancellation signals rather than killing the worker, and a selectable send avoids waiting on a departed receiver. |
| `go.testing.case-design.v1` / `go.testing.case-design` | [testing and subtests](https://pkg.go.dev/testing#hdr-Subtests_and_Sub_benchmarks), [Go 1.22 loop variables](https://go.dev/blog/loopvar-preview) | Checked named cases and `t.Run` usage; reference covers five clamp partitions and does not promise behavior for unsupported inverted bounds. |
| `go.interfaces.consumer-contract.v1` / `go.interfaces.consumer-contract` | [interface types](https://go.dev/ref/spec#Interface_types), [method sets](https://go.dev/ref/spec#Method_sets), [Go interface guidance](https://go.dev/wiki/CodeReviewComments#interfaces) | Checked implicit method-set satisfaction and consumer-owned minimal interface; design answer includes a concrete-type alternative. |
| `go.performance.comparable-benchmarks.v1` / `go.performance.comparable-benchmarks` | [testing benchmarks](https://pkg.go.dev/testing#hdr-Benchmarks), [go test flags](https://pkg.go.dev/cmd/go#hdr-Testing_flags), [benchstat](https://pkg.go.dev/golang.org/x/perf/cmd/benchstat) | Checked `b.N`, `ResetTimer`, `-benchmem` and repeated measurement; reference distinguishes latency from allocations and rejects unequal timed work. |
| `go.concurrency.leak-diagnosis.v1` / `go.concurrency.leak-diagnosis` | [context](https://pkg.go.dev/context), [goroutine profiles](https://pkg.go.dev/runtime/pprof), [pipelines and cancellation](https://go.dev/blog/pipelines) | Checked that cancellation needs an explicit selectable send; answer avoids brittle global goroutine-count assertions and closing a live sender's channel. |
| `go.concurrency.channel-close-owner.v1` / `go.concurrency.channel-close-owner` | [Go spec: Close](https://go.dev/ref/spec#Close), [pipelines](https://go.dev/blog/pipelines), [sync.WaitGroup](https://pkg.go.dev/sync#WaitGroup) | Checked multi-producer close only after `Wait`, with context for early consumer exit; receiver-initiated close is rejected. |
| `go.errors.preserve-context.v1` / `go.errors.preserve-context` | [errors.Is](https://pkg.go.dev/errors#Is), [fmt.Errorf](https://pkg.go.dev/fmt#Errorf), [os.ReadFile](https://pkg.go.dev/os#ReadFile) | Checked `%w` retains error identity for `errors.Is`; answer does not log file contents or turn a failed read into success. |
| `go.network.deadline-boundaries.v1` / `go.network.deadline-boundaries` | [net/http Client and Transport](https://pkg.go.dev/net/http#Client), [NewRequestWithContext](https://pkg.go.dev/net/http#NewRequestWithContext), [Request.Context](https://pkg.go.dev/net/http#Request.Context), [context.WithTimeout](https://pkg.go.dev/context#WithTimeout) | Checked parent request context propagation, deferred cancel and body close on successful `Do`; answer separates overall timeout from transport phase limits. |

Review scope: documentation/API and example-contract review; no Go compiler or executable sample suite is part of the packaged Swift resource. Security has its own per-lesson review below.

## Java content review (catalog version 2)

Assume Java 21 LTS and its standard library for Java lessons unless noted. Parameterized tests assume JUnit Jupiter 5.10 with `junit-jupiter-params`; transaction scope assumes Spring Framework 6.1 proxy-mode declarative transactions and one transactional database. All eight Java concepts have no prerequisites: four can be selected immediately and four distinct eligible reserves remain. Each example was checked against the stated API contract and its exercise/reference answer reviewed for technical consistency. These are teaching examples in an offline JSON resource, not compiled Java source.

| Lesson ID / objective key | Primary documentation consulted | Review outcome |
| --- | --- | --- |
| `java.concurrency.task-lifecycle.v1` / `java.concurrency.task-lifecycle` | [JDK 21 Thread.startVirtualThread](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html#startVirtualThread(java.lang.Runnable)), [virtual threads](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html), [Semaphore](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Semaphore.html) | Checked that interruption is cooperative, task ownership needs a join/cancellation boundary, and scarce service concurrency is limited with permits, not a virtual-thread pool. |
| `java.collections.key-contract.v1` / `java.collections.key-contract` | [HashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html), [Object.hashCode](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode()), [List.copyOf](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection)) | Checked collision versus equality, changed-key lookup risk, and a defensive snapshot alternative; no iteration-order or thread-safety guarantee is implied. |
| `java.testing.case-design.v1` / `java.testing.case-design` | [JUnit 5.10 parameterized tests](https://docs.junit.org/5.10.2/user-guide/#writing-tests-parameterized-tests), [CsvSource](https://docs.junit.org/5.10.2/api/org.junit.jupiter.params/org/junit/jupiter/params/provider/CsvSource.html) | Checked five scalar boundary rows, required params dependency, and a separate contract-dependent invalid-input assertion. |
| `java.jvm.profile-interpretation.v1` / `java.jvm.profile-interpretation` | [JDK Flight Recorder guide](https://docs.oracle.com/en/java/javase/21/jfapi/flight-recorder-api-programmers-guide.pdf), [jcmd JFR.start](https://docs.oracle.com/en/java/javase/21/docs/specs/man/jcmd.html) | Checked that sampled stacks and allocation/GC events are distinct evidence; answer requires warmup, comparable workload and before/after latency, not a claimed causal diagnosis. |
| `java.io.resource-ownership.v1` / `java.io.resource-ownership` | [Java try-with-resources](https://docs.oracle.com/javase/tutorial/essential/exceptions/tryResourceClose.html), [AutoCloseable](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/AutoCloseable.html), [Files.newBufferedReader](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html#newBufferedReader(java.nio.file.Path)) | Retained original ID and code boundary; reviewed reverse close order, suppression, and that only the newly opened reader is closed on read failure. |
| `java.language.value-boundaries.v1` / `java.language.value-boundaries` | [record classes](https://docs.oracle.com/en/java/javase/21/language/records.html), [List.copyOf](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection)) | Checked compact-constructor defensive copying, source/accessor mutation tests and shallow-versus-deep immutability limitation. |
| `java.concurrency.shutdown.v1` / `java.concurrency.shutdown` | [ExecutorService shutdown, awaitTermination and shutdownNow](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ExecutorService.html) | Checked two bounded waits, interrupted-caller flag restoration and that terminated is not equivalent to every task succeeding. |
| `java.spring.transaction-scope.v1` / `java.spring.transaction-scope` | [Spring 6.1 declarative transactions](https://docs.spring.io/spring-framework/reference/6.1/data-access/transaction/declarative/annotations.html), [rollback rules](https://docs.spring.io/spring-framework/reference/6.1/data-access/transaction/declarative/rolling-back.html) | Checked proxy self-invocation, unchecked versus checked rollback defaults and atomic local order/outbox writes; external email needs duplicate-safe retries. |

Java review scope is API and example-contract review, not running a Java compiler or integration test. Security has its own per-lesson review below.

## System Design content review (catalog version 2)

Assumptions: these are technology-neutral scenarios, not vendor-specific SLA guarantees. Numeric capacities and deadlines are exercise inputs, not production defaults. Eight independent concepts have no prerequisites, so four choices and four distinct reserves are eligible without inventing completion records. Each exercise, reference response, and rubric was reviewed against the cited primary protocol or provider documentation; designs must state their consistency and external-side-effect limits. Examples are teaching material, not an operational runbook or integration-tested implementation.

| Lesson ID / objective key | Primary documentation consulted | Review outcome |
| --- | --- | --- |
| `design.api.rate-limit-consistency.v1` / `design.api.rate-limit-consistency` | [RFC 6585 §4 (429)](https://www.rfc-editor.org/rfc/rfc6585#section-4), [RFC 9110 Retry-After](https://www.rfc-editor.org/rfc/rfc9110#section-10.2.3) | Corrected the worked example: capacity five permits an initial burst of five, then one refill per 12 seconds (average five/minute), not a hard five-attempt cap in any rolling minute. Checked authenticated key and cross-replica atomicity; separate local buckets allow an initial burst of fifteen across three replicas, and outage fallback may overshoot. A strict rolling-window limit would require a different policy; the 429 response does not claim an exact retry time. |
| `design.queues.delivery-guarantees.v1` / `design.queues.delivery-guarantees` | [Amazon SQS at-least-once delivery](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html), [AWS prescriptive guidance: transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) | Checked crash-after-send redelivery and atomic order/outbox intent; broker acknowledgement and provider acceptance are not user receipt or an exactly-once guarantee. |
| `design.reliability.retry-budget.v1` / `design.reliability.retry-budget` | [AWS Builders' Library: timeouts, retries and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/), [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110#section-9.2.2) | Checked 3×3×3 leaf amplification and remaining-deadline logic; uncertain writes need a stable idempotency contract or reconciliation, not automatic retry. |
| `design.cache.freshness.v1` / `design.cache.freshness` | [AWS Builders' Library: caching challenges](https://aws.amazon.com/builders-library/caching-challenges-and-strategies/), [Redis cache-aside](https://redis.io/docs/latest/develop/use/patterns/cache-aside/) | Checked read-before-write/late-fill invalidation race and separated tolerant display reads from authoritative checkout; TTL alone is not a serialization guarantee. |
| `design.api.deduplicate-writes.v1` / `design.api.deduplicate-writes` | [Stripe idempotent requests](https://docs.stripe.com/api/idempotent_requests), [AWS prescriptive guidance: idempotency](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/idempotency.html) | Retained starter ID and teaching payload; reviewed scoped unique claim, payload conflict and lost-response replay. Provider idempotency depends on provider contract and retention; local database commit cannot atomically commit a remote charge. |
| `design.queues.bounded-load.v1` / `design.queues.bounded-load` | [AWS Builders' Library: avoiding queue backlogs](https://aws.amazon.com/builders-library/avoiding-insurmountable-queue-backlogs/), [RFC 6585 §4](https://www.rfc-editor.org/rfc/rfc6585#section-4) | Checked 150 − 100 = 50 jobs/s deficit and 500 / 50 = 10 seconds from empty; rejected jobs are not acknowledged as durably accepted. |
| `design.storage.partition-key.v1` / `design.storage.partition-key` | [DynamoDB partition key best practices](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html), [Bigtable schema design](https://cloud.google.com/bigtable/docs/schema-design) | Checked hot-tenant bucketing and read fan-out; merged timestamps need a tie-breaker and no global transaction/order is inferred from sharding. |
| `design.reliability.recovery-plan.v1` / `design.reliability.recovery-plan` | [AWS Well-Architected: disaster recovery](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/plan-for-disaster-recovery-dr.html), [Google Cloud disaster recovery planning](https://cloud.google.com/architecture/dr-scenarios-planning-guide) | Checked eight-minute replica lag violates five-minute RPO absent recovered logs; fencing, measured restore and external payment reconciliation are part of the drill. |

System Design review scope is scenario arithmetic, architecture tradeoffs, and reference/rubric consistency against cited documentation; no live queue, database, provider, or failover drill was executed. Security is reviewed below.

## Performance content review (catalog version 2)

Assumptions: numeric rates, distributions, and budgets are illustrative exercise inputs, not production SLOs. The index example assumes PostgreSQL 16 and its B-tree index and `EXPLAIN` syntax; the other examples are language- and engine-independent. All eight concepts have empty prerequisites, allowing four initial choices and four eligible reserves. Reviewed each exercise against its reference arithmetic and the cited primary documentation; the SQL is teaching text in an offline resource, not executed against a database. Profiles, cache hit rates and mean-capacity arithmetic are not tail-latency guarantees.

| Lesson ID / objective key | Primary documentation consulted | Review outcome |
| --- | --- | --- |
| `perf.database.query-count.v1` / `perf.database.query-count` | [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/16/using-explain.html), [SQL SELECT](https://www.postgresql.org/docs/16/sql-select.html) | Retained starter ID; checked 1 + 30 = 31 reads and two-query batched rewrite, bounded parameter lists and fan-out/latency caveat. |
| `perf.cpu.hot-path.v1` / `perf.cpu.hot-path` | [Linux perf report overhead and children](https://man7.org/linux/man-pages/man1/perf-report.1.html), [Go pprof profiling guide](https://go.dev/blog/pprof) | Checked inclusive versus self samples (60% versus 5% for renderPage); re-profile after changes and compare end-to-end latency under fixed load. |
| `perf.memory.allocations.v1` / `perf.memory.allocations` | [JDK 21 Flight Recorder allocation events](https://docs.oracle.com/en/java/javase/21/jfapi/flight-recorder-api-programmers-guide.pdf), [Go runtime MemStats](https://pkg.go.dev/runtime#MemStats) | Checked 120 MB/s / 600 = 200 KB/request and 80 MB/s / 600 ≈ 133 KB/request (decimal units); stable versus growing post-GC live heap distinguishes churn from retention. |
| `perf.network.tail-latency.v1` / `perf.network.tail-latency` | [Google SRE: handling overload](https://sre.google/sre-book/handling-overload/), [gRPC deadlines](https://grpc.io/docs/guides/deadlines/) | Checked parallel max rather than sum: 30 + max(90,140) + 30 = 200 ms with 50 ms slack under 250 ms. End-to-end deadline and bounded retries are not p99 guarantees. |
| `perf.database.index-access.v1` / `perf.database.index-access` | [PostgreSQL 16 multicolumn indexes](https://www.postgresql.org/docs/16/indexes-multicolumn.html), [CREATE INDEX CONCURRENTLY](https://www.postgresql.org/docs/16/sql-createindex.html), [EXPLAIN ANALYZE](https://www.postgresql.org/docs/16/sql-explain.html) | Checked tenant equality followed by descending timestamp, valid concurrent DDL outside transaction block, representative plan/buffer measurements and write overhead. |
| `perf.cache.hit-rate-tradeoff.v1` / `perf.cache.hit-rate-tradeoff` | [Redis cache-aside pattern](https://redis.io/docs/latest/develop/use/patterns/cache-aside/), [AWS caching challenges](https://aws.amazon.com/builders-library/caching-challenges-and-strategies/) | Checked 200/s → 100/s origin reads and 11 ms → 9.8 ms illustrative means; miss tails and staleness still require measurement. |
| `perf.testing.representative-load.v1` / `perf.testing.representative-load` | [Google SRE: load test recommendations](https://sre.google/sre-book/handling-overload/), [Gil Tene: coordinated omission](https://www.infoq.com/presentations/latency-pitfalls/) | Checked 600 × 600 = 360,000 offered requests at peak; scheduled arrivals, late starts, failures and generator capacity must all be reported. |
| `perf.concurrency.queueing.v1` / `perf.concurrency.queueing` | [AWS Builders' Library: avoiding queue backlogs](https://aws.amazon.com/builders-library/avoiding-insurmountable-queue-backlogs/), [Google SRE: handling overload](https://sre.google/sre-book/handling-overload/) | Checked 12 / 0.15 = 80 jobs/s, 20 jobs/s deficit, 120 / 20 = 6 seconds; downstream saturation can make a larger pool worse. |

Performance review scope is documentation, arithmetic and exercise/reference consistency, not live profiling, load testing or database execution. Security is reviewed below.

## Security content review (catalog version 2)

Assumptions: the JWT scenario uses a configured issuer, key set and API audience as in RFC 7519/8725; it does not specify a particular signing library. The SQL examples are parameterized, dialect-neutral pseudocode, not copy/paste-ready database code. The session example assumes a server-side revocable session store and browser cookies; deadlines are illustrative policy choices, not universal defaults. Dependency versions and advisory in the exercise are **hypothetical**, not an actual vulnerability notice. All eight concepts have no prerequisites, leaving four initially eligible choices and four distinct reserves. The resource contains teaching text only: it does not evaluate SQL, run sample code, embed live credentials or provide a token-verification implementation.

| Lesson ID / objective key | Primary documentation consulted | Review outcome |
| --- | --- | --- |
| `security.auth.token-validation.v1` / `security.auth.token-validation` | [RFC 7519 §§4.1, 7.2 (registered claims and validation)](https://www.rfc-editor.org/rfc/rfc7519), [RFC 8725 §§2.1, 3.1–3.4, 3.8–3.9 (JWT BCP)](https://www.rfc-editor.org/rfc/rfc8725) | Checked signature/allowed algorithm, trusted key configuration, issuer, audience, expiration and not-before decisions independently; rejects a correctly signed wrong-audience token and never equates authentication with object authorization. |
| `security.api.object-access.v1` / `security.api.object-access` | [OWASP API Security 2023: Broken Object Level Authorization](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/), [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) | Retained starter ID/hash; checked server-derived identity and ownership predicate at the write boundary, including a generic zero-row result rather than confirming another account's object exists. |
| `security.secrets.lifecycle.v1` / `security.secrets.lifecycle` | [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html), [NIST SP 800-57 Part 1 Rev. 5](https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final) | Reviewed issuance, least-privilege access, rotation, revocation and incident response for a committed key; deleting the file alone does not undo exposure, and no real secret is present. |
| `security.design.trust-boundaries.v1` / `security.design.trust-boundaries` | [OWASP Threat Modeling Process](https://owasp.org/www-community/Threat_Modeling_Process), [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) | Reviewed assets, actors, client/API/queue/storage boundaries and two explicit abuse paths. The rubric requires rechecking delayed work after revocation and notes the residual forwarding risk of bearer download links. |
| `security.input.boundary-validation.v1` / `security.input.boundary-validation` | [OWASP Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html), [OWASP SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html) | Checked server-side type/range validation, bound values and allowlisted SQL identifiers; the reference also scopes tenant identity to the verified principal. Parameterization alone is not an authorization or output-encoding control. |
| `security.auth.session-lifecycle.v1` / `security.auth.session-lifecycle` | [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), [RFC 6265bis cookie draft](https://datatracker.ietf.org/doc/draft-ietf-httpbis-rfc6265bis/) | Checked independent idle/absolute expiration, revocation and privilege-change ID rotation; cookie flags do not remove the need to assess CSRF. The answer assumes a revocable server-side store, not stateless immediate logout. |
| `security.dependencies.risk-review.v1` / `security.dependencies.risk-review` | [NIST SP 800-218 SSDF: respond to vulnerabilities](https://csrc.nist.gov/pubs/sp/800/218/final), [CISA Known Exploited Vulnerabilities catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) | Reviewed exact deployed version, reachable untrusted parser path, bounded mitigation and artifact verification; the absence of a public exploit is not evidence of safety. The numbered advisory is invented for the exercise. |
| `security.observability.safe-audit.v1` / `security.observability.safe-audit` | [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html), [NIST SP 800-92 log management](https://csrc.nist.gov/pubs/sp/800/92/final) | Checked decision-boundary correlation, finite outcome codes, access control and retention while excluding token values, session IDs and raw payloads; logging does not substitute for authorization. |

Security review scope is API/specification and example-contract review against the cited primary standards and project guidance; no live identity service, database, advisory feed or browser session was exercised. All examples remain inert strings in the offline catalog.

## Version 5 review scope (27 October 2026)

Added four System Design foundations and ten DevOps & Cloud lessons, all with
authored concept maps, scenarios, reference answers, self-checks, and linked
primary documentation. See [the learning review](learning-review.md) for the
lesson inventory, study order, and remaining coverage gaps. The existing Go
cancellation lesson keeps its ID and objective while moving to content version
4: result delivery now includes worker errors. Its reference handler was compiled
and checked in isolated non-GUI success, failure, and cancellation fixtures.
Other language examples were not compiled in this review.

New and revised content fingerprints normalize whitespace in explanation, worked
example, exercise, reference answer, and ordered self-check strings, then join
those fields with newlines before SHA-256. Existing fingerprints remain intact
for unchanged lessons. Diagram specifications are currently frontend resources,
not part of those content fingerprints or historical lesson pins.

## Version 6 review scope (28 October 2026)

Added twelve Go and six Engineering Depth lessons with explicit concept maps,
production scenarios, assumptions, references, and self-checks. The new
32-lesson Go Production Engineering path combines all twenty Go lessons with
engineering, security, performance, and operational reasoning; the separate
Engineering Depth path has eleven lessons. The original Go essentials path
retains its eight lessons and stable ID.

The course assumes professional backend experience and an ITPEC FE foundation,
with optional theory refreshers and no degree prerequisite. It emphasizes
implementation evidence and English design explanations rather than inferring
mastery from years or credentials.

Eleven new Go worked examples are extracted directly from the catalog by the
opt-in `npm run test:go-lessons` command and checked with standard-library
fixtures and the race detector. The remaining new Go lesson is a reviewed
module/release command scheme. See [the course guide](go-production-course.md)
for the reading sequence, example inventory, fixture scope, and exclusions, and
[validation evidence](validation.md) for actual results.
