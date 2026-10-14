import { z } from 'zod';
import { instant, id as contentID, type Article, type Definition, type Layout, type Learning } from './schema';
import { jobMatchSchema, jobSourceSchema } from './jobs';

const line = z.string().trim().min(1).max(200);
export const safeURL = z.url().max(4096).refine(value => {
  const url = new URL(value);
  return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password;
}, 'Use an HTTP or HTTPS link without credentials.');
export const calendarDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const date = new Date(value + 'T12:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}, 'Choose a valid date.');
export function canonicalURL(value: string): string {
  const url = new URL(value);
  url.hash = '';
  for (const key of [...url.searchParams.keys()]) if (/^(utm_.+|fbclid|gclid)$/i.test(key)) url.searchParams.delete(key);
  url.searchParams.sort();
  return url.href;
}
export const pathIDs = [
  'go-backend', 'java-backend', 'system-design',
  'kotlin-mastery', 'go-mastery', 'design-mastery', 'japan-senior-backend', 'perf-security-mastery',
] as const;
export const workspaceProfileSchema = z.object({
  goal: z.string().trim().max(500), targetRoles: z.array(line).max(5), interests: z.array(line).max(12),
  topicIDs: z.array(line).max(20), weeklyTarget: z.number().int().min(1).max(14),
  pathID: z.enum(pathIDs).nullable(),
  timeZones: z.array(z.object({ label: line, zone: line.refine(value => {
    try { new Intl.DateTimeFormat('en', { timeZone: value }); return true; } catch { return false; }
  }, 'Use a time zone such as Asia/Tokyo.') })).max(3),
});
export const articleSnapshotSchema = z.object({
  title: z.string().min(1).max(2000), url: safeURL, source: z.string().max(2000), summary: z.string().max(50_000),
  publishedAt: instant.nullable(), fetchedAt: instant,
  summaryKind: z.enum(['source', 'ai-snippet']).default('source'),
});
export const savedArticleSchema = z.object({
  id: z.uuid(), article: articleSnapshotSchema, savedAt: instant.nullable(), readAt: instant.nullable(),
  notes: z.string().max(20_000), updatedAt: instant,
});
export const stages = ['saved', 'applied', 'interviewing', 'offer', 'archived'] as const;
export const stageLabels = { saved: 'Saved', applied: 'Applied', interviewing: 'Interviewing', offer: 'Offer', archived: 'Archived' };
export const skillDecisionSchema = z.object({ label: line, decision: z.enum(['unconfirmed', 'experienced', 'practice']) });
export const trackedJobSchema = z.object({
  id: z.uuid(), revision: z.uuid(), job: jobSourceSchema, fit: jobMatchSchema.pick({ score: true, reason: true, gaps: true }).nullable(),
  stage: z.enum(stages), notes: z.string().max(20_000), followUpOn: calendarDay.nullable(),
  savedAt: instant, updatedAt: instant,
  history: z.array(z.object({ stage: z.enum(stages), at: instant })).min(1).max(1000),
  skills: z.array(skillDecisionSchema).max(30).refine(items => new Set(items.map(i => i.label.toLowerCase())).size === items.length),
});
export const noteDraftSchema = z.object({
  title: line, body: z.string().max(20_000), url: safeURL.nullable(), kind: z.enum(['note', 'link', 'project']),
}).refine(note => note.kind !== 'link' || !!note.url, 'A pinned link needs a URL.');
export const noteSchema = noteDraftSchema.safeExtend({ id: z.uuid(), revision: z.uuid(), createdAt: instant, updatedAt: instant });
export const reviewRating = z.enum(['again', 'okay', 'confident']);
export const reviewSchema = z.object({
  lessonID: contentID, nextAt: instant,
  history: z.array(z.object({ at: instant, rating: reviewRating, response: z.string().max(20_000) })).min(1).max(1000),
});
export const collectionItemSchema = z.object({ kind: z.enum(['article', 'lesson', 'job', 'note']), id: contentID });
export const collectionSchema = z.object({
  id: z.uuid(), revision: z.uuid(), title: line, description: z.string().trim().max(1000), createdAt: instant,
  items: z.array(collectionItemSchema).max(200).refine(items => new Set(items.map(i => i.kind + ':' + i.id)).size === items.length, 'Duplicate collection items.'),
});
export const studyPlanDraftSchema = z.object({
  title: line,
  topicIDs: z.array(contentID).max(10).refine(ids => new Set(ids).size === ids.length, 'Duplicate topics in study plan.'),
  targetRole: z.string().trim().max(200).default(''),
  targetDate: calendarDay.nullable().default(null),
  weeklyTarget: z.number().int().min(1).max(20).default(4),
  lessonIDs: z.array(contentID).min(1).max(60).refine(ids => new Set(ids).size === ids.length, 'Duplicate lessons in study plan.'),
  notes: z.string().max(20_000).default(''),
  active: z.boolean().default(true),
});
export const studyPlanSchema = studyPlanDraftSchema.safeExtend({
  id: z.uuid(), revision: z.uuid(), createdAt: instant, updatedAt: instant,
});
export const readingPreferencesSchema = z.object({
  dismissedURLs: z.array(safeURL).max(1000), mutedPublishers: z.array(line).max(100),
});
export const dailySessionSchema = z.object({
  id: z.uuid(), day: calendarDay, budget: z.union([z.literal(10), z.literal(25), z.literal(45)]), startedAt: instant,
  steps: z.array(z.object({ kind: z.enum(['review', 'lesson', 'news']), id: contentID, title: line,
    minutes: z.number().int().min(1).max(45), state: z.enum(['ready', 'done', 'skipped']) })).min(1).max(3),
}).refine(session => session.steps.reduce((sum, step) => sum + step.minutes, 0) <= session.budget, 'Session exceeds the time available.');
export const workspaceSchema = z.object({
  schemaVersion: z.literal(1), revision: z.uuid(), profile: workspaceProfileSchema,
  articles: z.array(savedArticleSchema).max(1000), jobs: z.array(trackedJobSchema).max(500),
  notes: z.array(noteSchema).max(1000), savedLessons: z.array(contentID).max(1000), reviews: z.array(reviewSchema).max(1000),
  collections: z.array(collectionSchema).max(100).default(() => []),
  studyPlans: z.array(studyPlanSchema).max(50).default(() => []),
  readingPreferences: readingPreferencesSchema.default(() => ({ dismissedURLs: [], mutedPublishers: [] })),
  dailySession: dailySessionSchema.nullable().default(null),
}).superRefine((state, ctx) => {
  const unique = (values: string[], name: string) => {
    if (new Set(values).size !== values.length) ctx.addIssue({ code: 'custom', message: 'Duplicate ' + name + '.' });
  };
  for (const key of ['articles', 'jobs', 'notes'] as const) unique(state[key].map(item => item.id), key + ' IDs');
  unique(state.articles.map(a => canonicalURL(a.article.url)), 'article links');
  unique(state.jobs.map(j => canonicalURL(j.job.url)), 'job links');
  unique(state.savedLessons, 'saved lessons'); unique(state.reviews.map(r => r.lessonID), 'lesson reviews');
  unique(state.collections.map(c => c.id), 'collection IDs');
  unique(state.studyPlans.map(p => p.id), 'study plan IDs');
  unique(state.readingPreferences.dismissedURLs.map(canonicalURL), 'dismissed stories');
  unique(state.readingPreferences.mutedPublishers, 'muted publishers');
  for (const collection of state.collections) for (const item of collection.items) {
    const records = item.kind === 'article' ? state.articles : item.kind === 'job' ? state.jobs : item.kind === 'note' ? state.notes : null;
    if (records && !records.some(record => record.id === item.id)) ctx.addIssue({ code: 'custom', message: 'A collection points to a missing saved item.' });
  }
  if (new TextEncoder().encode(JSON.stringify(state)).byteLength > 8 * 1024 * 1024) ctx.addIssue({ code: 'custom', message: 'Your saved library exceeds 8 MB. Shorten large notes or remove unneeded items before saving.' });
});
export type Workspace = z.infer<typeof workspaceSchema>;
export type WorkspaceProfile = Workspace['profile'];
export type SavedArticle = z.infer<typeof savedArticleSchema>;
export type TrackedJob = z.infer<typeof trackedJobSchema>;
export type Note = z.infer<typeof noteSchema>;
export type CollectionItem = z.infer<typeof collectionItemSchema>;
export type StudyPlan = z.infer<typeof studyPlanSchema>;
export type StudyPlanDraft = z.infer<typeof studyPlanDraftSchema>;
export type DailySession = z.infer<typeof dailySessionSchema>;
export function emptyWorkspace(revision: string): Workspace {
  return { schemaVersion: 1, revision, profile: { goal: '', targetRoles: [], interests: [], topicIDs: [], weeklyTarget: 3, pathID: null, timeZones: [] },
    articles: [], jobs: [], notes: [], savedLessons: [], reviews: [], collections: [], studyPlans: [],
    readingPreferences: { dismissedURLs: [], mutedPublishers: [] }, dailySession: null };
}
export function hasWorkspaceWork(state: Workspace): boolean {
  const baseline = emptyWorkspace(state.revision);
  return !!(state.articles.length || state.jobs.length || state.notes.length || state.savedLessons.length || state.reviews.length || state.collections.length || state.studyPlans.length || state.dailySession ||
    state.readingPreferences.dismissedURLs.length || state.readingPreferences.mutedPublishers.length ||
    JSON.stringify(state.profile) !== JSON.stringify(baseline.profile));
}
export const layoutPresets: Record<'balanced' | 'learning' | 'job-search', Layout> = {
  balanced: [
    { id: 'learning', visible: true, width: 'normal' }, { id: 'news', visible: true, width: 'normal' },
    { id: 'jobs', visible: true, width: 'wide' }, { id: 'focus', visible: false, width: 'normal' }, { id: 'projects', visible: false, width: 'normal' },
  ],
  learning: [
    { id: 'learning', visible: true, width: 'wide' }, { id: 'focus', visible: true, width: 'normal' },
    { id: 'news', visible: true, width: 'normal' }, { id: 'jobs', visible: false, width: 'wide' }, { id: 'projects', visible: true, width: 'normal' },
  ],
  'job-search': [
    { id: 'jobs', visible: true, width: 'wide' }, { id: 'learning', visible: true, width: 'normal' },
    { id: 'news', visible: true, width: 'normal' }, { id: 'focus', visible: false, width: 'normal' }, { id: 'projects', visible: false, width: 'normal' },
  ],
};
export const learningPaths = [
  {
    id: 'japan-senior-backend',
    title: 'Japan Senior & Staff Engineer Track (7+ YoE)',
    description: 'End-to-end preparation for senior backend & architecture interviews in Japan: RFC/Ringi consensus, zero-downtime migrations, JST/JPY ledgers, idempotency, and capacity defense.',
    category: 'japan-career',
    level: 'Senior · 7+ YoE',
    focusTopics: ['architecture', 'design', 'perf'],
    japanNote: 'Designed for Senior/Staff loops at global tech companies in Tokyo (fintech, marketplace, mobility) where RFC clarity, operational rigor, and distributed trade-offs decide the offer level.',
    phases: [
      { title: 'Phase 1 · Consensus, Contracts & Domain Precision', summary: 'Lead cross-team RFCs, evolve APIs safely, and handle JPY/multi-currency and Asia/Tokyo cutoffs.',
        objectives: ['arch.japan.rfc-ringi-alignment', 'arch.domain.monetary-timezones', 'arch.api.contract-evolution'] },
      { title: 'Phase 2 · Zero-Downtime Evolution & Distributed Reliability', summary: 'Execute live schema migrations, strangler rollouts, and idempotent payment/queue boundaries.',
        objectives: ['arch.database.expand-contract', 'arch.migration.strangler-rollout', 'design.api.deduplicate-writes'] },
      { title: 'Phase 3 · Observability, SLOs & Senior Interview Defense', summary: 'Drive blameless SLO governance, trace propagation, and quantitative architecture defense.',
        objectives: ['arch.observability.distributed-tracing', 'arch.reliability.slo-error-budgets', 'arch.interview.tradeoff-defense'] },
    ],
    objectives: [
      'arch.japan.rfc-ringi-alignment', 'arch.domain.monetary-timezones', 'arch.api.contract-evolution',
      'arch.database.expand-contract', 'arch.migration.strangler-rollout', 'design.api.deduplicate-writes',
      'arch.observability.distributed-tracing', 'arch.reliability.slo-error-budgets', 'arch.interview.tradeoff-defense',
    ],
    project: 'Write a complete Tokyo Fintech Settlement & Migration RFC: specify an idempotent JPY/multi-currency ledger with 23:59:59 JST cutoffs, an expand-and-contract schema rollout plan, SLO burn-rate alerts, and a strangler shadow-read verification gate.',
  },
  {
    id: 'kotlin-mastery',
    title: 'Master Kotlin for Backend & Distributed Services',
    description: 'Deep mastery of Kotlin 2.0 coroutines, structured concurrency, Flow backpressure, sealed state machines, value classes, and suspend transaction boundaries.',
    category: 'topic-mastery',
    level: 'Senior · 7+ YoE',
    focusTopics: ['kotlin', 'design'],
    japanNote: 'Kotlin is a primary backend language across major Japanese fintech, super-app, and HR/SaaS platforms using Spring Boot + Kotlin or Ktor.',
    phases: [
      { title: 'Phase 1 · Type-Safe Domain Modeling & Interop', summary: 'Model exhaustive domain states, eliminate Java/JSON platform nullability bugs, and avoid value-class boxing.',
        objectives: ['kotlin.modeling.sealed-hierarchies', 'kotlin.interop.platform-nullability', 'kotlin.performance.value-classes'] },
      { title: 'Phase 2 · Structured Concurrency & Cancellation', summary: 'Master coroutineScope vs supervisorScope, cooperative cancellation, and deterministic virtual-time testing.',
        objectives: ['kotlin.coroutines.structured-concurrency', 'kotlin.coroutines.cancellation-boundaries', 'kotlin.testing.virtual-time'] },
      { title: 'Phase 3 · Reactive Flows & Production Service Boundaries', summary: 'Control Flow backpressure and propagate JDBC transactions and MDC context across suspend points.',
        objectives: ['kotlin.flows.backpressure-operators', 'kotlin.backend.context-propagation', 'design.api.deduplicate-writes'] },
    ],
    objectives: [
      'kotlin.modeling.sealed-hierarchies', 'kotlin.interop.platform-nullability', 'kotlin.performance.value-classes',
      'kotlin.coroutines.structured-concurrency', 'kotlin.coroutines.cancellation-boundaries', 'kotlin.testing.virtual-time',
      'kotlin.flows.backpressure-operators', 'kotlin.backend.context-propagation', 'design.api.deduplicate-writes',
    ],
    project: 'Build or specify a Kotlin coroutine-based payment orchestrator: model states with a sealed interface, isolate optional enrichment with supervisorScope, keep JDBC transactions off the event loop with limitedParallelism, and verify retry backoff with runTest.',
  },
  {
    id: 'go-mastery',
    title: 'Master Go Concurrency & Production Services',
    description: 'Complete mastery of all 8 Go production engineering concepts: cancellation, channel ownership, leak diagnosis, small interfaces, error wrapping, benchmarks, and HTTP deadlines.',
    category: 'topic-mastery',
    level: 'Senior · 7+ YoE',
    focusTopics: ['go', 'perf'],
    japanNote: 'Go powers high-throughput microservices at leading Tokyo marketplaces, payment providers, medtech, and cloud platforms.',
    phases: [
      { title: 'Phase 1 · Idiomatic Contracts, Errors & Testing', summary: 'Design consumer-owned interfaces, preserve error identity with %w, and write table-driven boundary tests.',
        objectives: ['go.interfaces.consumer-contract', 'go.errors.preserve-context', 'go.testing.case-design'] },
      { title: 'Phase 2 · Concurrency Lifecycles & Leak Diagnosis', summary: 'Coordinate context cancellation, multi-producer channel closing, and goroutine leak diagnosis.',
        objectives: ['go.concurrency.cancel-work', 'go.concurrency.channel-close-owner', 'go.concurrency.leak-diagnosis'] },
      { title: 'Phase 3 · Network Deadlines & Benchmark Rigor', summary: 'Bound end-to-end HTTP client/server timeouts and verify optimizations with comparable allocation benchmarks.',
        objectives: ['go.network.deadline-boundaries', 'go.performance.comparable-benchmarks'] },
    ],
    objectives: [
      'go.interfaces.consumer-contract', 'go.errors.preserve-context', 'go.testing.case-design',
      'go.concurrency.cancel-work', 'go.concurrency.channel-close-owner', 'go.concurrency.leak-diagnosis',
      'go.network.deadline-boundaries', 'go.performance.comparable-benchmarks',
    ],
    project: 'Architect a high-throughput Go ingestion worker pool: enforce per-request deadlines, fan out work across bounded goroutines with clean channel close ownership, verify zero goroutine leaks on client disconnect, and benchmark allocations.',
  },
  {
    id: 'design-mastery',
    title: 'Master Distributed System Design (7+ YoE)',
    description: 'Comprehensive 8-part system design mastery covering rate limiting, queues, retry budgets, cache consistency, idempotency, backpressure, sharding, and disaster recovery.',
    category: 'topic-mastery',
    level: 'Senior · 7+ YoE',
    focusTopics: ['design', 'architecture'],
    japanNote: 'Senior system design loops in Japan emphasize concrete consistency boundaries, hot-tenant sharding, and failure recovery over generic box-and-arrow diagrams.',
    phases: [
      { title: 'Phase 1 · API Edge, Idempotency & Rate Limits', summary: 'Protect write correctness under retries and enforce distributed rate limits with explicit fallback trade-offs.',
        objectives: ['design.api.deduplicate-writes', 'design.api.rate-limit-consistency', 'design.reliability.retry-budget'] },
      { title: 'Phase 2 · Queues, Backpressure & Cache Freshness', summary: 'Guarantee at-least-once delivery via transactional outbox, shed excess load, and prevent stale cache races.',
        objectives: ['design.queues.delivery-guarantees', 'design.queues.bounded-load', 'design.cache.freshness'] },
      { title: 'Phase 3 · Data Partitioning, DR & Capacity Defense', summary: 'Eliminate hot partitions, validate RPO/RTO failover plans, and defend trade-offs with capacity math.',
        objectives: ['design.storage.partition-key', 'design.reliability.recovery-plan', 'arch.interview.tradeoff-defense'] },
    ],
    objectives: [
      'design.api.deduplicate-writes', 'design.api.rate-limit-consistency', 'design.reliability.retry-budget',
      'design.queues.delivery-guarantees', 'design.queues.bounded-load', 'design.cache.freshness',
      'design.storage.partition-key', 'design.reliability.recovery-plan', 'arch.interview.tradeoff-defense',
    ],
    project: 'Produce a complete System Design specification for a nationwide flash-sale and notification platform: include capacity math, rate-limiter atomicity, idempotent checkout, hot-merchant partition bucketing, retry budget math, and a multi-AZ recovery drill.',
  },
  {
    id: 'perf-security-mastery',
    title: 'Production Performance & Security Hardening',
    description: 'Master database query/index optimization, CPU & memory profiling, tail-latency budgets, BOLA authorization, JWT/session security, and threat modeling.',
    category: 'topic-mastery',
    level: 'Senior · 7+ YoE',
    focusTopics: ['perf', 'security'],
    japanNote: 'Essential for staff/senior technical deep-dives in regulated fintech, payments, and high-scale consumer platforms.',
    phases: [
      { title: 'Phase 1 · Database & Runtime Performance', summary: 'Eliminate N+1 queries, design composite B-tree indexes, and interpret CPU/allocation profiles.',
        objectives: ['perf.database.query-count', 'perf.database.index-access', 'perf.cpu.hot-path', 'perf.memory.allocations'] },
      { title: 'Phase 2 · Tail Latency, Caching & Saturation', summary: 'Budget parallel RPC deadlines, measure cache hit-rate trade-offs, and prevent worker pool queueing collapse.',
        objectives: ['perf.network.tail-latency', 'perf.cache.hit-rate-tradeoff', 'perf.concurrency.queueing', 'perf.testing.representative-load'] },
      { title: 'Phase 3 · Auth, Trust Boundaries & Safe Auditing', summary: 'Enforce object-level authorization, validate JWT/session lifecycles, model trust boundaries, and log safely.',
        objectives: ['security.api.object-access', 'security.auth.token-validation', 'security.auth.session-lifecycle', 'security.design.trust-boundaries', 'security.observability.safe-audit'] },
    ],
    objectives: [
      'perf.database.query-count', 'perf.database.index-access', 'perf.cpu.hot-path', 'perf.memory.allocations',
      'perf.network.tail-latency', 'perf.cache.hit-rate-tradeoff', 'perf.concurrency.queueing', 'perf.testing.representative-load',
      'security.api.object-access', 'security.auth.token-validation', 'security.auth.session-lifecycle', 'security.design.trust-boundaries', 'security.observability.safe-audit',
    ],
    project: 'Conduct a performance and security audit of a multi-tenant order API: design composite indexes, set p99 deadline budgets, verify tenant ownership at every write boundary, and define a redaction-safe audit trail.',
  },
  {
    id: 'go-backend',
    title: 'Prepare for Go backend interviews',
    description: 'Practice Go contracts, testing, concurrency, and reliable APIs.',
    category: 'japan-career',
    level: 'Core → Senior',
    focusTopics: ['go', 'design', 'security'],
    japanNote: 'Focused 6-step sprint for Go backend technical interviews.',
    phases: [
      { title: 'Phase 1 · Go Contracts & Concurrency', summary: 'Consumer interfaces, table-driven tests, and cooperative context cancellation.',
        objectives: ['go.interfaces.consumer-contract', 'go.testing.case-design', 'go.concurrency.cancel-work'] },
      { title: 'Phase 2 · Reliable & Secure API Boundaries', summary: 'HTTP deadlines, idempotent writes, and object-level authorization.',
        objectives: ['go.network.deadline-boundaries', 'design.api.deduplicate-writes', 'security.api.object-access'] },
    ],
    objectives: ['go.interfaces.consumer-contract', 'go.testing.case-design', 'go.concurrency.cancel-work', 'go.network.deadline-boundaries', 'design.api.deduplicate-writes', 'security.api.object-access'],
    project: 'Design a small Go API with an idempotent write endpoint, cancellation, table-driven tests, and an authorization check. Record your design, tradeoffs, and a link to your implementation.',
  },
  {
    id: 'java-backend',
    title: 'Strengthen Java backend skills',
    description: 'Practice lifecycle management, tests, and transaction boundaries.',
    category: 'japan-career',
    level: 'Core → Senior',
    focusTopics: ['java', 'design', 'perf'],
    japanNote: 'Focused 6-step sprint for Java 21 / Spring backend interviews.',
    phases: [
      { title: 'Phase 1 · Java 21 Value & Concurrency Boundaries', summary: 'Immutable records, parameterized tests, and virtual-thread task lifecycles.',
        objectives: ['java.language.value-boundaries', 'java.testing.case-design', 'java.concurrency.task-lifecycle'] },
      { title: 'Phase 2 · Transactions, Outbox & Query Efficiency', summary: 'Spring transaction proxies, at-least-once delivery, and N+1 query elimination.',
        objectives: ['java.spring.transaction-scope', 'design.queues.delivery-guarantees', 'perf.database.query-count'] },
    ],
    objectives: ['java.language.value-boundaries', 'java.testing.case-design', 'java.concurrency.task-lifecycle', 'java.spring.transaction-scope', 'design.queues.delivery-guarantees', 'perf.database.query-count'],
    project: 'Design an order service with a transactional outbox, duplicate-safe delivery, and parameterized tests. Record the failure cases you considered and a link to your implementation.',
  },
  {
    id: 'system-design',
    title: 'Improve system design',
    description: 'Work through consistency, throughput, and recovery decisions.',
    category: 'japan-career',
    level: 'Core → Senior',
    focusTopics: ['design'],
    japanNote: 'Focused 6-step sprint for architecture and distributed systems interviews.',
    phases: [
      { title: 'Phase 1 · Rate Limits, Retries & Caching', summary: 'Distributed token buckets, retry budgets, and cache invalidation races.',
        objectives: ['design.api.rate-limit-consistency', 'design.reliability.retry-budget', 'design.cache.freshness'] },
      { title: 'Phase 2 · Backpressure, Sharding & Recovery', summary: 'Bounded queues, hot-tenant partition keys, and RPO/RTO recovery drills.',
        objectives: ['design.queues.bounded-load', 'design.storage.partition-key', 'design.reliability.recovery-plan'] },
    ],
    objectives: ['design.api.rate-limit-consistency', 'design.reliability.retry-budget', 'design.cache.freshness', 'design.queues.bounded-load', 'design.storage.partition-key', 'design.reliability.recovery-plan'],
    project: 'Design a notification service. Describe queue boundaries, retry budgets, backpressure, partition keys, and a recovery plan. Save your design and explain one tradeoff you would revisit at higher traffic.',
  },
] as const;
export function lessonDefinition(state: Learning, id: string): Definition | undefined {
  const status = state.progress.find(p => p.lessonID === id)?.status;
  if (status === 'completed') return state.attempts.filter(a => a.lessonID === id && a.completedAt)
    .sort((a, b) => b.completedAt!.localeCompare(a.completedAt!))[0]?.pinnedContent?.definition;
  if (status === 'dismissed') return state.attempts.find(a => a.lessonID === id && a.pinnedContent)?.pinnedContent?.definition ??
    state.terminalRecords.find(t => t.lessonID === id)?.dismissalTimeDefinition ?? undefined;
  return state.attempts.find(a => a.lessonID === id && !a.completedAt)?.pinnedContent?.definition ??
    state.definitions.find(d => d.id === id);
}
export function dueReviews(state: Learning, workspace: Workspace, now = Date.now()) {
  return state.progress.filter(p => p.status === 'completed' && p.completedAt && lessonDefinition(state, p.lessonID))
    .map(p => ({ lessonID: p.lessonID, dueAt: workspace.reviews.find(r => r.lessonID === p.lessonID)?.nextAt ?? new Date(Date.parse(p.completedAt!) + 86_400_000).toISOString() }))
    .filter(r => Date.parse(r.dueAt) <= now).sort((a, b) => a.dueAt.localeCompare(b.dueAt));
}
export function nextLesson(state: Learning, workspace?: Workspace): Definition | undefined {
  const started = state.progress.filter(p => p.status === 'started').sort((a, b) => (b.lastOpenedAt ?? '').localeCompare(a.lastOpenedAt ?? ''));
  for (const progress of started) { const definition = lessonDefinition(state, progress.lessonID); if (definition) return definition; }
  const terminal = new Set(state.progress.filter(p => ['completed', 'dismissed'].includes(p.status)).map(p => p.lessonID));
  const activePlan = workspace?.studyPlans?.find(p => p.active);
  if (activePlan) {
    for (const id of activePlan.lessonIDs) {
      if (!terminal.has(id)) {
        const def = lessonDefinition(state, id);
        if (def) return def;
      }
    }
  }
  const path = learningPaths.find(p => p.id === workspace?.profile.pathID);
  const eligible = state.slots.map(s => lessonDefinition(state, s.lessonID)).filter((d): d is Definition => !!d && !terminal.has(d.id));
  if (path) {
    const slotted = path.objectives.flatMap(objective => eligible.find(d => d.objectiveKey === objective) ?? [])[0];
    if (slotted) return slotted;
    const direct = path.objectives.flatMap(objective => state.definitions.find(d => d.objectiveKey === objective && !terminal.has(d.id)) ?? [])[0];
    if (direct) return direct;
  }
  return eligible.find(d => workspace?.profile.topicIDs.includes(d.topicID)) ?? eligible[0];
}
export interface TopicMasterySummary {
  topicID: string;
  name: string;
  totalLessons: number;
  completedLessons: number;
  startedLessons: number;
  practicedConcepts: number;
  totalConcepts: number;
  totalMinutes: number;
  remainingMinutes: number;
  dueReviews: number;
  stage: 'Start topic' | 'Building foundations' | 'Deepening practice' | 'All lessons practiced';
}
export function topicMasterySummary(state: Learning, workspace?: Workspace, now = Date.now()): TopicMasterySummary[] {
  const completedIDs = new Set(state.progress.filter(p => p.status === 'completed').map(p => p.lessonID));
  const startedIDs = new Set(state.progress.filter(p => p.status === 'started').map(p => p.lessonID));
  const practiced = new Set(state.attempts.filter(a => a.completedAt).flatMap(a => a.pinnedContent?.definition.conceptIDs ?? a.completedContentSnapshot?.conceptIDs ?? [])
    .concat(state.terminalRecords.filter(t => completedIDs.has(t.lessonID)).flatMap(t => t.conceptIDs ?? [])));
  const dueByLesson = new Set(workspace ? dueReviews(state, workspace, now).map(r => r.lessonID) : []);
  return state.topics.map(topic => {
    const lessons = state.definitions.filter(d => d.topicID === topic.id);
    const subIds = new Set(state.subtopics.filter(s => s.topicID === topic.id).map(s => s.id));
    const concepts = state.concepts.filter(c => subIds.has(c.subtopicID));
    const completedLessons = lessons.filter(d => completedIDs.has(d.id)).length;
    const startedLessons = lessons.filter(d => startedIDs.has(d.id)).length;
    const practicedConcepts = concepts.filter(c => practiced.has(c.id)).length;
    const totalMinutes = lessons.reduce((sum, d) => sum + d.estimatedMinutes, 0);
    const remainingMinutes = lessons.filter(d => !completedIDs.has(d.id)).reduce((sum, d) => sum + d.estimatedMinutes, 0);
    const dueCount = lessons.filter(d => dueByLesson.has(d.id)).length;
    const stage = completedLessons === 0 ? 'Start topic' : completedLessons >= lessons.length && lessons.length > 0 ? 'All lessons practiced' :
      completedLessons < Math.ceil(lessons.length / 2) ? 'Building foundations' : 'Deepening practice';
    return {
      topicID: topic.id, name: topic.name, totalLessons: lessons.length, completedLessons, startedLessons,
      practicedConcepts, totalConcepts: concepts.length, totalMinutes, remainingMinutes, dueReviews: dueCount, stage,
    };
  });
}
const topicTerms: Record<string, RegExp> = {
  go: /\b(go|golang|goroutines?)\b/i, java: /\b(java|jvm|spring)\b/i,
  kotlin: /\b(kotlin|coroutines?|ktor|multiplatform)\b/i,
  design: /\b(system design|distributed|idempotenc\w*|backpressure|rate limit\w*|queues?|retry|retries|partition\w*|cach\w*)\b/i,
  perf: /\b(performance|profil\w*|latency|benchmark\w*|load test\w*|n\+1|indexes|indexing)\b/i,
  security: /\b(security|authorization|authentication|jwt|threat|secrets?)\b/i,
  architecture: /\b(architecture|rfc|ringi|migration|strangler|slo|observability|tracing)\b/i,
};
export function relatedLessons(state: Learning, value: string): Definition[] {
  if (value.trim().toLowerCase() === 'sql') return state.definitions.filter(d => ['perf.database.query-count', 'perf.database.index-access'].includes(d.objectiveKey));
  const words = value.toLowerCase().match(/[a-z][a-z0-9+]{3,}/g) ?? [];
  return state.definitions.map(lesson => {
    const corpus = (lesson.title + ' ' + lesson.objective).toLowerCase();
    const specific = words.filter(word => !['experience', 'knowledge', 'skills', 'with', 'have', 'your', 'profile', 'evidenced'].includes(word) && corpus.includes(word)).length;
    const topicMatch = topicTerms[lesson.topicID]?.test(value) ?? false;
    return { lesson, score: specific >= 2 ? specific + 2 : topicMatch ? specific + 1 : 0 };
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score || a.lesson.id.localeCompare(b.lesson.id)).slice(0, 3).map(item => item.lesson);
}
export function jobSkillCandidates(job: TrackedJob): string[] {
  const source = job.job.title + ' ' + job.job.description;
  const skills: [string, RegExp][] = [['Go', /\b(go|golang)\b/i], ['Kotlin', /\b(kotlin|coroutines?|ktor)\b/i], ['Java', /\bjava\b/i],
    ['System design', /\b(system design|distributed systems)\b/i], ['Architecture', /\b(architecture|rfc|slo|migration|observability)\b/i],
    ['Performance', /\b(performance|profiling|latency)\b/i], ['Security', /\b(security|authorization|authentication)\b/i],
    ['Kubernetes', /\bkubernetes\b/i], ['React', /\breact\b/i], ['Python', /\bpython\b/i], ['SQL', /\bsql\b/i]];
  return [...new Set([...job.skills.map(s => s.label), ...skills.filter(([, pattern]) => pattern.test(source)).map(([label]) => label)])].slice(0, 30);
}
export interface StoryGroup<T> { lead: T; related: T[] }
export function groupStories<T extends Pick<Article, 'title' | 'url' | 'publishedAt'>>(articles: T[], limit = Infinity): StoryGroup<T>[] {
  const groups: { story: StoryGroup<T>; url: string; urls: Set<string>; words: Set<string>; published: number | null }[] = [];
  const tokens = (title: string) => new Set((title.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter(w => w.length > 2 && !['the', 'and', 'for', 'with', 'from', 'that', 'this'].includes(w)));
  for (const article of articles) {
    const words = tokens(article.title), url = canonicalURL(article.url);
    const published = article.publishedAt ? Date.parse(article.publishedAt) : null;
    const existing = groups.find(group => {
      if (group.url === url) return true;
      if (published === null || group.published === null || Math.abs(published - group.published) > 3 * 86_400_000) return false;
      let shared = 0;
      for (const word of words) if (group.words.has(word)) shared++;
      return shared >= 4 && shared / (words.size + group.words.size - shared) >= 0.65;
    });
    if (existing) {
      if (!existing.urls.has(url)) { existing.story.related.push(article); existing.urls.add(url); }
    } else if (groups.length < limit) {
      groups.push({ story: { lead: article, related: [] }, url, urls: new Set([url]), words, published });
    }
  }
  return groups.map(group => group.story);
}
