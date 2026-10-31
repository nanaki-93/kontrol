Historical review of the earlier interview-oriented curriculum. Its roadmap, response workflow, and assessment suggestions are superseded by [catalog v8 explanatory courses](course-reading.md); they are not current authoring or learner requirements.

Current follow-up: the [28 October all-lesson audit](lesson-audit.md) records 35 corrected definitions and the [new CS course](computer-science-course.md). Historical review counts and earlier validation below retain their original scope.

# Historical learning review and senior backend preparation

**Current experience, 28 October 2026:** lessons are reading only. Quizzes, response editors, self-check tasks, prediction prompts, recall controls, and required projects have been removed. The descriptions of those features below are historical review evidence and are superseded by the [current learning guide](web-app.md#lessons-courses-and-reading-history).

Reviewed 27 October 2026 through source, catalog, primary documentation, builds, and selected non-GUI tests. A [Go production and engineering expansion](go-production-course.md) on 28 October adds twelve Go lessons, six Engineering Depth lessons, and two paths, bringing the current catalog to 88 lessons in version 6. The findings below retain the original review scope. This review concentrates on Learning and its connections to Today, job skill suggestions, saved answers, and backup history. It is not an audit of every module or an executable verification of every language example.

The existing lesson structure is a useful foundation: objectives, production context, worked examples, scenarios, reference answers, and self-check criteria already exist. The largest gap was the learning sequence and practice loop. A senior developer with little system design experience needs an entry point before distributed rate limits and partitioning.

The learner confirmed **Java / Kotlin / Spring** as their current stack and
**English-speaking international teams in Japan** as their target. The built-in
Japan path now keeps that stack, starts with design foundations, includes the
existing JVM/Spring concurrency and transaction lessons plus all ten DevOps
lessons, and ends with an English design defense. Language-specific tracks remain
available for deeper study.

## Findings and changes

| Finding | Why it matters | Change |
| --- | --- | --- |
| The catalog had 56 lessons and no DevOps topic. | Kubernetes and Terraform job gaps produced no useful lesson suggestions. | Catalog v5 has 70 lessons: four system design foundations and ten DevOps lessons. Tool names and k8s/CI/CD aliases now find relevant lessons. |
| The introductory design track began with distributed rate limiting. | It assumed requirements, capacity estimation, topology, data modeling, and replication knowledge. | The starting track now teaches these foundations before idempotency and reliable delivery. The deeper and Japan tracks also begin with foundations. |
| Every visual used a four-stage linear production flow and three-stage failure flow. | This flattens ownership, branching, asynchronous boundaries, and independent permission paths into the same shape. | The 14 additions have authored SVG concept maps for their actual relationships. They include questions to predict behavior, full text outlines, and node details. SVG keeps text selectable and the diagrams available offline. |
| Clicking an existing diagram node selected an explanation pillar by array index. | The pillar often described a different concern than the visible node. | Details now come from the selected node itself. Full labels and edge information are available outside the truncated SVG text; long lane summaries moved into ordinary text. |
| A case-study solution was visible immediately, and the active lesson workspace lacked a response editor. | Reading an answer can feel like understanding without producing an independent explanation. | Solutions have an optional reveal. A response editor supports outlines, explicit saves, browser recovery, revision conflicts, and saving before lesson navigation or completion. Direct study remains available. |
| The recall component existed, but the page redirected its view to lesson choices. | Completed-lesson review links could not reach the implemented recall exercise. | Recall practice is again a visible tab and resolves its own route. Its existing separate responses and spaced self-assessments remain intact. |
| Completed lessons automatically displayed every takeaway as checked. | Coverage was presented as if the learner had just verified each criterion. | Revisiting begins with unchecked criteria. Studied coverage and current self-checks remain distinct. |
| The Go cancellation example silently discarded worker errors. | A failed fetch could leave the handler waiting until cancellation. | Worked/reference examples now forward errors through the cancellable result channel; the lesson content version increased and isolated Go handler fixtures cover success, error, and cancellation. |
| README and guide counts were stale; career copy implied broad mastery or predictable offer outcomes. | Progress labels and years of experience can overstate readiness. | Current counts and paths are documented. The revised Japan/design paths describe preparation and role-specific requirements rather than promising hiring outcomes. |

## Curriculum added

| Sequence | Lesson | Principal visual |
| --- | --- | --- |
| Design 1 | Requirements and capacity | Read/write workload fan-out into a measured baseline |
| Design 2 | First architecture and request flow | Synchronous write plus asynchronous outbox/notification path |
| Design 3 | Data model and invariants | Entity relationships, uniqueness, and a read access path |
| Design 4 | Replica lag and read-your-writes | Primary, delayed replay, and different read policies |
| DevOps 1 | DNS, TCP, TLS, HTTP diagnosis | Request boundaries and evidence |
| DevOps 2 | Docker image and container lifecycle | Artifact, runtime, durable state, and termination |
| DevOps 3 | AWS networking and IAM | Separate network and temporary-identity paths |
| DevOps 4 | Kubernetes Pods, Deployments, Services | Controller ownership versus service routing |
| DevOps 5 | Kubernetes probes and rollouts | Startup, readiness, and liveness responsibilities |
| DevOps 6 | Kubernetes resources and scaling | Replica pools sharing a finite database budget |
| DevOps 7 | Terraform plan review | Configuration, state/provider observations, review, apply |
| DevOps 8 | Terraform state and drift | Declared intent, observed resources, and reconciliation |
| DevOps 9 | CI/CD artifact promotion | One digest, scoped deployment identity, observation |
| DevOps 10 | Service signals and runbooks | Symptoms, evidence, mitigation, recovery feedback |

The examples follow a reservation service. Each addition includes a scenario, three response deliverables, a reference answer, three self-check criteria, version/context caveats, and links to primary documentation. Configuration fragments are labelled as fragments; the curriculum does not require a cloud account or provision resources. All concepts remain directly browsable. Paths provide recommended order rather than hiding lessons behind completion gates.

## What to prioritize for Japan

These are recommendations based on a small sample of current employer postings, not a complete survey of Japan or a universal list of requirements.

[PayPay's Backend Engineer posting](https://job-boards.greenhouse.io/paypay/jobs/5683668004), checked 27 October 2026, describes large-scale system design and production ownership. Its stack includes JVM languages, relational and NoSQL storage, Kafka, Redis, Docker, Kubernetes, and cloud platforms. It also names data structures, concurrency, and English or Japanese communication. The practical implication is to keep a strong backend specialty while improving design and operational reasoning.

[Money Forward's SRE and Platform Engineering Lead posting](https://hrmos.co/pages/moneyforward/jobs/2313161636023238670), checked the same day, explicitly requires AWS, EKS, and Terraform, alongside platform ownership and technical leadership. This is a platform/SRE role with a different depth requirement from backend product development. Use such postings to choose how deeply to study infrastructure; they do not establish that every backend senior needs cluster-administration expertise.

For this learner, prioritize:

1. **System design reasoning:** requirements, workload estimates, data invariants, transactions, consistency, API contracts, failures, and rejected alternatives.
2. **Build on Java/Kotlin/Spring:** use a Spring Boot reservation service in Java or Kotlin for the capstone. Study transaction boundaries, JVM task lifecycles, coroutine ownership, and database-pool budgets in context. Keep Go as an optional role-specific extension; there is no need to rewrite every exercise in two JVM languages.
3. **Data and asynchronous work:** SQL access patterns/indexes, isolation and concurrency, Redis freshness, queues/Kafka delivery semantics, outbox/idempotency, and backpressure. Existing lessons cover several of these, but dedicated Kafka and deeper transaction-isolation lessons remain useful additions.
4. **Operational ownership:** Linux/network fundamentals, Docker, a cloud's networking and IAM model, useful Kubernetes operations, Terraform review/state, CI/CD, observability, and incident response.
5. **Senior communication in English:** write a one-page RFC, explain a diagram and its trade-offs in ten minutes, and answer follow-up questions about failures, scale, and rejected alternatives. Prepare mentoring and incident examples from actual work. Check team language requirements for each English-speaking role.

Verify relocation support and language expectations against each live posting. Technical study alone does not establish relocation eligibility or hiring readiness. No immigration or legal assessment is included here.

## Suggested learning order

Assume about 4–6 hours per week; adjust to available time and existing knowledge. The schedule is a planning example, not a completion or interview-readiness guarantee. Lesson time estimates cover study and a short response; a capstone takes longer.

| Weeks | Focus | Evidence to produce |
| --- | --- | --- |
| 1–2 | System design foundations | Requirements sheet, estimates with units, request diagram, schema, stale-read explanation |
| 3 | JVM/Spring boundaries: transactions, Java tasks, Kotlin scopes/context | Transaction boundary diagram, task/coroutine ownership, blocking database access and pool-budget notes |
| 4 | Idempotency, outbox delivery, API evolution, schema migration, and strangler rollout | Duplicate-write trace, durable delivery scheme, compatibility and migration plan |
| 5 | DevOps network, container, and AWS lessons | Request diagnosis outline, container/state lifecycle, network and identity diagram |
| 6 | Kubernetes ownership, probes, resources | Deployment/Service design, warmup and shutdown policy, replica/connection budget |
| 7 | Terraform plan and state lessons | Annotated example change review, state-access and drift-reconciliation policy |
| 8 | CI/CD and operations | Digest promotion scheme, rollback compatibility notes, user-signal runbook |
| 9–10 | Build/specify the Java/Kotlin Spring Boot capstone with PostgreSQL; integrate security, SLOs, and tracing | Working isolated service fixtures or a detailed specification, diagrams, release notes, operational failure cases |
| 11–12 | English design defense, recall, and employer-specific gaps | Two timed English design discussions, a one-page English RFC, three evidence-based career stories, a short list of target-role gaps |

Use the **Japan Senior Backend · Java/Kotlin & Spring** path for this combined sequence. Currency/JST domain lessons and Ringi-specific context remain optional additions when relevant to a target team or product.

For each lesson: inspect the diagram, trace one operation, predict a failure, write a partial answer, compare with the reference, then explain the main trade-off from memory. Return to Recall practice when lessons become due. Marking studied records coverage; it is not an assessment of mastery.

## Remaining improvements and limits

- **Existing lessons still need individual example hardening.** The older 56 lessons were structurally reviewed here. The Go cancellation example was corrected and its reference handler checked with isolated success/error/cancellation fixtures; the other snippets were not compiled across Go, Java, and Kotlin. Do not treat a labelled production example as a complete deployable service.
- **Some older diagram claims are too absolute.** Statements such as zero leaks, guaranteed closure, or zero breakage depend on conditions beyond a four-box picture. The new diagrams state assumptions, but the older authored diagrams deserve a focused accuracy pass.
- **Historical visuals are not pinned.** Lesson text is pinned in saved attempts; diagrams are still selected from current frontend maps by objective. A future content-format revision should pin authored visual specifications with the lesson version so historical visuals match historical text.
- **Imported catalogs remain independent.** Catalog synchronization deliberately skips stores marked imported. New lessons appear in normal bundled-catalog workspaces; imported libraries need a separately designed, explicit catalog-merge feature. This change does not overwrite or merge personal imports.
- **Reading depth can improve.** Add completed design variants, explained configuration failures, and comparisons of architectural alternatives. Preserve the reading-only flow; do not reintroduce exercises, rubrics to complete, or recall tasks.
- **The roadmap is intentionally broader than the additions.** Dedicated Linux process/file-descriptor labs, transaction isolation/deadlocks, Kafka partition/rebalance/replay, Redis failure modes, and target-role interview exercises would be valuable next content. Helm, Argo CD, service meshes, and multi-cloud depth should follow a concrete job or project need.
- **No bitmap illustrations were added.** The additions use meaningful vector diagrams with full text outlines. Screenshots or raster images are best reserved for a specific visual task, such as interpreting a profiler or plan output, with provenance and text equivalents. Decorative images alone would not improve the reasoning exercises.

Validation evidence and commands are recorded in [validation.md](validation.md). No application journeys, screenshot comparisons, or accessibility/keyboard checks were run or required under the repository policy.
