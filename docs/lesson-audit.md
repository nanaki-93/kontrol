# Lesson audit · 28 October 2026

Catalog v7 contains 100 lessons: the 88 prior definitions plus twelve new Computer Science lessons. This review checked the existing explanations and worked examples, diagram/lesson alignment, course references and ordering, source attribution, and the reading-only projection. Targeted walkthrough review followed the technical findings; schema/parser checks cover the entire catalog. This is source and non-interactive validation, not a claim that every snippet was compiled or every guarantee mechanically proved.

**35 existing definitions were corrected.** Eighteen inherited diagram flows were rewritten to match their lessons or remove overstated guarantees; other inherited labels were tightened. The twelve new lessons have explicit concept maps. New CS definitions have empty exercise/check fields. Forty-three older attributions now expose clickable primary links; the source parser also preserves parenthesized API anchors. Legacy assessment fields and saved records are retained for history compatibility and excluded from the reading model.

Important corrections include retained cache-fill generations; cooperative task termination and executor close; scoped coroutine MDC and synchronous JDBC boundaries; overflow-safe money and half-open calendar windows; conditional migration rollback and DDL locks; quantile boundary/censored-timeout claims; JWT profile versus JWS/JWE distinctions; logical versus physical partition fan-out; and authoritative stock conservation rather than Redis-only flash-sale guarantees.

## Existing lesson ledger

“Reviewed” records source/resource review with no definition change in this pass. It is not an executable certification. “Revised” records the new definition version below; specific findings are included. Some unchanged lessons received diagram-only corrections.

| Objective | Result | Scope or correction |
| --- | --- | --- |
| `go.concurrency.cancel-work` | Reviewed; v4 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `go.testing.case-design` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `go.interfaces.consumer-contract` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `go.performance.comparable-benchmarks` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `go.concurrency.leak-diagnosis` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `go.concurrency.channel-close-owner` | Revised v2 → v3 | Propagate cancellation into the upstream generator, too. Explain that a canceled send does not unblock an unrelated receive. |
| `go.errors.preserve-context` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `go.network.deadline-boundaries` | Revised v2 → v3 | Detect oversized responses instead of silently forwarding a truncated success. Reject oversize upstream bodies before committing response status. Closing alone does not assure HTTP/1 connection reuse. Limit target selection to trusted endpoints. Remove a second walkthrough example that silently truncated the upstream body. |
| `java.io.resource-ownership` | Revised v3 → v4 | Distinguish invoking close from successful release and fix API baseline. Fix Files/Path baseline. |
| `java.concurrency.task-lifecycle` | Revised v2 → v3 | Explain that executor close has no bounded termination guarantee. Cancel siblings when a task fails as well as when the caller is interrupted. Align completed walkthrough with executor and admission limits. |
| `java.collections.key-contract` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `java.testing.case-design` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `java.jvm.profile-interpretation` | Revised v2 → v3 | GC event duration is not necessarily stop-the-world pause duration. Use actual pause events when correlating latency. |
| `java.language.value-boundaries` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `java.concurrency.shutdown` | Revised v2 → v3 | Avoid claiming shutdown permits normal non-daemon JVM exit. |
| `java.spring.transaction-scope` | Revised v2 → v3 | Correct Spring proxy visibility rules. Make omitted constructor wiring explicit. |
| `design.foundations.requirements-capacity` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `design.foundations.request-flow` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `design.foundations.data-model` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `design.foundations.replication-consistency` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `design.api.deduplicate-writes` | Reviewed; v3 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `design.api.rate-limit-consistency` | Revised v2 → v3 | Atomicity is scoped to one Redis execution and retained state. Use authenticated report traffic in the authenticated limiter example. Use an authenticated operation key. Do not describe token-bucket refill as a strict per-minute cap. |
| `design.queues.delivery-guarantees` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `design.reliability.retry-budget` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `design.cache.freshness` | Revised v2 → v3 | A version guard must survive delete/expiry and compare atomically. TTL starts at fill, not database commit. Prevent the empty-cache version comparison bug. Replace contradictory cached-version-only walkthrough. |
| `design.queues.bounded-load` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `design.storage.partition-key` | Revised v2 → v3 | Account for both day buckets and distinguish logical from physical partitions. Hash lanes do not guarantee different physical shards. |
| `design.reliability.recovery-plan` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `perf.database.query-count` | Reviewed; v3 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `security.api.object-access` | Reviewed; v3 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `perf.cpu.hot-path` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `perf.memory.allocations` | Revised v2 → v3 | A stable managed heap over one window is not proof of no leak. Limit a no-leak inference to measured evidence. |
| `perf.network.tail-latency` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `perf.database.index-access` | Revised v2 → v3 | LIMIT counts visible qualifying rows, not necessarily inspected index entries. |
| `perf.cache.hit-rate-tradeoff` | Revised v2 → v3 | Do not identify p95 with the slowest five percent by fiat. Correct the worked percentile boundary. Remove contradictory p95 claim from the completed walkthrough. |
| `perf.testing.representative-load` | Revised v2 → v3 | Treat timed-out durations as censored observations. Avoid fabricating completion latency for timed-out work. |
| `perf.concurrency.queueing` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `security.auth.token-validation` | Revised v2 → v3 | Distinguish application-required claims from optional RFC claims. JWS payloads are readable; JWT can also use JWE encryption. |
| `security.secrets.lifecycle` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `security.design.trust-boundaries` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `security.input.boundary-validation` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `security.auth.session-lifecycle` | Revised v2 → v3 | Use strict expiry comparisons. Clarify equality at expiration. |
| `security.dependencies.risk-review` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `security.observability.safe-audit` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `kotlin.coroutines.structured-concurrency` | Revised v2 → v3 | Cancellation requests are cooperative, not immediate child termination. |
| `kotlin.coroutines.cancellation-boundaries` | Revised v2 → v3 | Not every suspend function checks cancellation or suspends. NonCancellable is not itself a timeout. Remove blanket suspend-function claims and unbounded NonCancellable audit work. |
| `kotlin.modeling.sealed-hierarchies` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `kotlin.flows.backpressure-operators` | Revised v2 → v3 | A bounded Flow buffer is not durable. |
| `kotlin.performance.value-classes` | Revised v2 → v3 | Separate bytecode boxing from guaranteed heap allocation after JIT. |
| `kotlin.interop.platform-nullability` | Revised v2 → v3 | Do not silently default a required domain region. |
| `kotlin.testing.virtual-time` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `kotlin.backend.context-propagation` | Revised v2 → v3 | Scope MDC state to the coroutine and describe JDBC/R2DBC boundaries accurately. |
| `arch.japan.rfc-ringi-alignment` | Revised v2 → v3 | Avoid generalizing organizational culture. Shadow writes and rollback require duplicate protection and catch-up gates. Align the completed RFC with compatibility-aware financial handover. |
| `arch.migration.strangler-rollout` | Revised v2 → v3 | Rollback requires synchronized data and measured gates, not a fixed promise. Timestamps alone are not safe mutation ordering. Observed parity does not prove correctness for unseen inputs. Budget all shadow resources; async work still consumes shared capacity. Replace a non-compilable coroutine/executor mixture with a clearly labeled scheme. Align migration walkthrough with fencing and bounded shadow work. |
| `arch.database.expand-contract` | Revised v2 → v3 | Use a lossless display-name migration, account for old writers and DDL locks. |
| `arch.reliability.slo-error-budgets` | Reviewed; v2 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `arch.domain.monetary-timezones` | Revised v2 → v3 | Avoid overflow and ambiguous end-of-day precision. Use half-open calendar windows. Checked monetary subtraction. Make the monetary worked calculation concrete. |
| `arch.observability.distributed-tracing` | Revised v2 → v3 | Fix metric series arithmetic. |
| `arch.api.contract-evolution` | Revised v2 → v3 | Telemetry cannot prove field parsing or all future client use. Additive JSON compatibility is conditional. Retirement needs an explicit support contract. |
| `arch.interview.tradeoff-defense` | Revised v2 → v3 | Replace unfounded Japan workload claims and Redis-only correctness guarantees. |
| `devops.network.request-diagnosis` | Revised v1 → v2 | Remove obsolete learner-task wording. |
| `devops.containers.image-lifecycle` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `devops.aws.network-identity` | Revised v1 → v2 | Remove obsolete learner-task wording. |
| `devops.kubernetes.workloads-services` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `devops.kubernetes.probes-rollouts` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `devops.kubernetes.resources-scaling` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `devops.terraform.plan-review` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `devops.terraform.state-drift` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `devops.delivery.artifact-promotion` | Revised v1 → v2 | Remove obsolete learner-task wording. |
| `devops.operations.signals-runbooks` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `go.design.package-boundaries` | Revised v1 → v2 | Remove an obsolete required-capstone reference and name the real interface. |
| `go.memory.slice-ownership` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `go.types.nil-interfaces` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `go.concurrency.bounded-workers` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `go.concurrency.memory-model` | Revised v1 → v2 | Make the completed walkthrough declarative, not a practice task. |
| `go.network.server-shutdown` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `go.database.transaction-invariants` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `go.api.input-contract` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `go.messaging.idempotent-consumer` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `go.testing.fuzz-properties` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `go.performance.heap-retention` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `go.delivery.modules-supply-chain` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `engineering.reasoning.invariants` | Revised v1 → v2 | Replace an embedded question with a completed liveness explanation. |
| `engineering.algorithms.cost-model` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `engineering.concurrency.histories` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `engineering.capacity.queueing` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `engineering.reliability.partial-failure` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |
| `engineering.decisions.experiments` | Reviewed; v1 retained | Explanation, example, diagram/resource alignment and reading projection. |

## New content and limits

The [CS course guide](computer-science-course.md) maps the twelve new lessons and their production relevance. All 100 lesson objectives resolve to a diagram; course phases resolve to unique existing objectives in authored order. Counts, source URL parsing, map endpoints/positions, new reading-only fields, hashes for revised/new content, and v5/v6 catalog-upgrade preservation are checked non-interactively.

Primary references were consulted for risky technical changes (Oracle JDK, Kotlin coroutine APIs, PostgreSQL, IETF JWT/TCP specifications, Linux memory documentation, RocksDB, Raft, etcd, original Dynamo and Gilbert/Lynch papers). Source links are attribution, not a claim that every external page remains reachable indefinitely. One proposed Microsoft paper URL returned 404 during authoring and was replaced with the verified Gilbert/Lynch paper for the quorum/CAP lesson.

No production store was opened or migrated during validation. Bundled-catalog stores receive v7 through the existing startup sync; completed content snapshots and historical answers/reviews remain intact. Imported catalogs stay independent. Frontend diagram revisions also appear beside historical snapshots; the full historical diagram is not archived in a content pin.

Actual commands/results and exclusions are recorded in [validation.md](validation.md). Java/Kotlin compilation, real PostgreSQL interleavings/crash recovery, a consensus implementation, hardware/heap/load benchmarks, and an exploratory fuzz campaign were not run. The authored histories and numerical models explicitly state their assumptions. These are scope limits, not deferred GUI gates.
