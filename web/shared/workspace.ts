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
  'domain-design', 'distributed-architecture', 'spring-advanced', 'database-engineering', 'software-patterns', 'backend-testing', 'cloud-cost',
  'architecture-foundations',
  'go-backend', 'java-backend', 'system-design', 'backend-deep-dives',
  'kotlin-mastery', 'go-mastery', 'design-mastery', 'japan-senior-backend', 'perf-security-mastery', 'devops-backend', 'go-production', 'engineering-depth', 'computer-science-backend',
] as const;
// Courses removed from the catalog. A profile or backup that still follows one parses as following no course.
export const retiredPathIDs: readonly string[] = ['japan-career-move'];
export const workspaceProfileSchema = z.object({
  goal: z.string().trim().max(500), targetRoles: z.array(line).max(5), interests: z.array(line).max(12),
  topicIDs: z.array(line).max(20), weeklyTarget: z.number().int().min(1).max(14),
  pathID: z.preprocess(value => typeof value === 'string' && retiredPathIDs.includes(value) ? null : value, z.enum(pathIDs).nullable()),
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
    { id: 'news', visible: true, width: 'wide' }, { id: 'learning', visible: true, width: 'normal' },
    { id: 'focus', visible: true, width: 'normal' }, { id: 'jobs', visible: true, width: 'normal' }, { id: 'projects', visible: true, width: 'normal' },
  ],
  learning: [
    { id: 'learning', visible: true, width: 'wide' }, { id: 'focus', visible: true, width: 'normal' },
    { id: 'news', visible: true, width: 'normal' }, { id: 'projects', visible: true, width: 'wide' }, { id: 'jobs', visible: false, width: 'wide' },
  ],
  'job-search': [
    { id: 'jobs', visible: true, width: 'wide' }, { id: 'news', visible: true, width: 'normal' },
    { id: 'learning', visible: true, width: 'normal' }, { id: 'focus', visible: true, width: 'normal' }, { id: 'projects', visible: true, width: 'normal' },
  ],
};
// Course and objective IDs retain their legacy names for saved plans and links.
// The project field is legacy authoring data and is never projected into Learning.
export const learningPaths = [
  {
    "id": "architecture-foundations",
    "title": "Software Architecture Foundations",
    "description": "Twelve lessons on the decisions behind a theatre reservation system, from the ownership of a seat to the delivery of a ticket.",
    "category": "topic-mastery",
    "level": "Foundations",
    "focusTopics": [
      "architecture"
    ],
    "japanNote": "The examples use Java 21. Each chapter can be read independently, and the seating plan keeps the same references throughout.",
    "phases": [
      {
        "title": "Chapter 1 · Architectural decisions",
        "summary": "Follow a seat from two competing ticket desks to a shared promise, a measurable wait and a design for a disconnected hall.",
        "objectives": [
          "arch.foundations.structure",
          "arch.foundations.qualities",
          "arch.foundations.constraints"
        ]
      },
      {
        "title": "Chapter 2 · Managing complexity",
        "summary": "Trace a deadline, a clock and a cancellation to see which knowledge belongs inside each part of the booking application.",
        "objectives": [
          "arch.foundations.cohesion",
          "arch.foundations.dependencies",
          "arch.foundations.modules"
        ]
      },
      {
        "title": "Chapter 3 · Application architecture",
        "summary": "Compare three accounts of the same seat transfer. Follow the layers, identify the conversations and locate the price rule.",
        "objectives": [
          "arch.foundations.layers",
          "arch.foundations.ports",
          "arch.foundations.clean"
        ]
      },
      {
        "title": "Chapter 4 · System architecture",
        "summary": "Follow a replacement ticket through a shared release, a separate delivery service and a stream of seat changes.",
        "objectives": [
          "arch.foundations.monolith",
          "arch.foundations.services",
          "arch.foundations.events"
        ]
      }
    ],
    "project": "",
    "introduction": "Two customers arrive with tickets for B12. The first chapter establishes which promises the theatre must keep. The second locates responsibility for those promises in code. The third compares three ways of organising a seat transfer. The fourth follows its effects across a deployment boundary as the theatre grows.",
    "assumedKnowledge": "Basic familiarity with a method call, a database row and a booking form is sufficient. The Java examples include their results.",
    "objectives": [
      "arch.foundations.structure",
      "arch.foundations.qualities",
      "arch.foundations.constraints",
      "arch.foundations.cohesion",
      "arch.foundations.dependencies",
      "arch.foundations.modules",
      "arch.foundations.layers",
      "arch.foundations.ports",
      "arch.foundations.clean",
      "arch.foundations.monolith",
      "arch.foundations.services",
      "arch.foundations.events"
    ]
  },
  {
    "id": "domain-design",
    "title": "Domain-Driven Design",
    "description": "How a team uses domain language to decide which objects, rules and changes belong together.",
    "category": "topic-mastery",
    "level": "Applied reading",
    "focusTopics": [
      "architecture",
      "kotlin",
      "engineering",
      "design"
    ],
    "japanNote": "A lesson read in another course is already credited here. The same saved edition stays in your reading history.",
    "phases": [
      {
        "title": "Chapter 1 · Words and boundaries",
        "summary": "The box office and the entrance staff describe one ticket differently. A bounded context makes each meaning precise. A module gives that distinction a place in code.",
        "objectives": [
          "architecture.practice.domain.contexts",
          "arch.foundations.modules",
          "arch.foundations.cohesion"
        ]
      },
      {
        "title": "Chapter 2 · Representing the domain",
        "summary": "A price, a reference and a lifecycle state each have their own meaning. The examples show how types and precise representations prevent invalid combinations.",
        "objectives": [
          "kotlin.performance.value-classes",
          "arch.domain.monetary-timezones",
          "kotlin.modeling.sealed-hierarchies"
        ]
      },
      {
        "title": "Chapter 3 · Consistency and ownership",
        "summary": "An invariant states a rule across changes. A reservation aggregate protects the group locally. Events communicate a committed fact and a ledger preserves the history of money moving between accounts.",
        "objectives": [
          "engineering.reasoning.invariants",
          "architecture.practice.domain.aggregate",
          "arch.foundations.events",
          "design.cases.payment-ledger"
        ]
      }
    ],
    "project": "",
    "introduction": "How a team uses domain language to decide which objects, rules and changes belong together. The box office and the entrance staff describe one ticket differently. A price, a reference and a lifecycle state each have their own meaning. An invariant states a rule across changes.",
    "assumedKnowledge": "Familiarity with basic classes and database records is sufficient.",
    "objectives": [
      "architecture.practice.domain.contexts",
      "arch.foundations.modules",
      "arch.foundations.cohesion",
      "kotlin.performance.value-classes",
      "arch.domain.monetary-timezones",
      "kotlin.modeling.sealed-hierarchies",
      "engineering.reasoning.invariants",
      "architecture.practice.domain.aggregate",
      "arch.foundations.events",
      "design.cases.payment-ledger"
    ]
  },
  {
    "id": "distributed-architecture",
    "title": "Distributed Systems Architecture",
    "description": "How partial failure, replication and delayed messages shape service boundaries.",
    "category": "topic-mastery",
    "level": "Applied reading",
    "focusTopics": [
      "engineering",
      "cs",
      "design"
    ],
    "japanNote": "A lesson read in another course is already credited here. The same saved edition stays in your reading history.",
    "phases": [
      {
        "title": "Chapter 1 · Observing distributed state",
        "summary": "A timeout leaves a remote outcome unknown. Clocks, linearizability and consistency models describe what a caller can conclude from observations on different machines.",
        "objectives": [
          "engineering.reliability.partial-failure",
          "cs.distributed.clocks-causality",
          "engineering.concurrency.histories",
          "design.consistency.models-tradeoffs"
        ]
      },
      {
        "title": "Chapter 2 · Agreement and authority",
        "summary": "A quorum describes which groups must overlap. Raft gives a concrete account of agreement, while fencing protects a resource from a former owner that still believes it can write.",
        "objectives": [
          "cs.distributed.quorum-consistency",
          "cs.distributed.raft-consensus",
          "cs.distributed.fencing-leases"
        ]
      },
      {
        "title": "Chapter 3 · Delivering work",
        "summary": "A stable request key makes retries recognisable. Delivery guarantees and consumer offsets explain duplicate work. A saga coordinates local decisions, and a scheduler case study brings ownership and recovery together.",
        "objectives": [
          "design.api.deduplicate-writes",
          "design.queues.delivery-guarantees",
          "design.messaging.kafka-consumer-groups",
          "design.transactions.sagas",
          "design.cases.job-scheduler"
        ]
      }
    ],
    "project": "",
    "introduction": "How partial failure, replication and delayed messages shape service boundaries. A timeout leaves a remote outcome unknown. A quorum describes which groups must overlap. A stable request key makes retries recognisable.",
    "assumedKnowledge": "A working understanding of transactions, HTTP requests and database replication is useful.",
    "objectives": [
      "engineering.reliability.partial-failure",
      "cs.distributed.clocks-causality",
      "engineering.concurrency.histories",
      "design.consistency.models-tradeoffs",
      "cs.distributed.quorum-consistency",
      "cs.distributed.raft-consensus",
      "cs.distributed.fencing-leases",
      "design.api.deduplicate-writes",
      "design.queues.delivery-guarantees",
      "design.messaging.kafka-consumer-groups",
      "design.transactions.sagas",
      "design.cases.job-scheduler"
    ]
  },
  {
    "id": "spring-advanced",
    "title": "Advanced Spring Boot",
    "description": "What happens between binding a service’s settings, opening a transaction and serving requests under load.",
    "category": "topic-mastery",
    "level": "Applied reading",
    "focusTopics": [
      "java",
      "perf",
      "devops"
    ],
    "japanNote": "A lesson read in another course is already credited here. The same saved edition stays in your reading history.",
    "phases": [
      {
        "title": "Chapter 1 · From startup to a method call",
        "summary": "The binding example turns external strings into a checked booking policy. A transaction then illustrates the effect of framework code around a method. The proxy lesson explains which calls reach that code.",
        "objectives": [
          "java.practice.settings.binding",
          "java.spring.transaction-scope",
          "java.spring.proxies-bean-lifecycle"
        ]
      },
      {
        "title": "Chapter 2 · The cost of a request",
        "summary": "A series of extra queries can dominate the time spent handling a request. Index order changes the cost of each read. Virtual threads change the cost of waiting, and a profile distinguishes CPU work from waiting.",
        "objectives": [
          "perf.database.query-count",
          "perf.database.index-access",
          "java.concurrency.task-lifecycle",
          "java.jvm.profile-interpretation"
        ]
      },
      {
        "title": "Chapter 3 · A service in production",
        "summary": "A memory budget must cover the whole JVM. Readiness and shutdown decisions determine whether a running instance should receive requests as a new version replaces it.",
        "objectives": [
          "java.jvm.container-memory",
          "devops.kubernetes.probes-rollouts",
          "devops.kubernetes.graceful-rollouts"
        ]
      }
    ],
    "project": "",
    "introduction": "What happens between binding a service’s settings, opening a transaction and serving requests under load. The binding example turns external strings into a checked booking policy. A series of extra queries can dominate the time spent handling a request. A memory budget must cover the whole JVM.",
    "assumedKnowledge": "Experience with Java, dependency injection and simple Spring controllers will help.",
    "objectives": [
      "java.practice.settings.binding",
      "java.spring.transaction-scope",
      "java.spring.proxies-bean-lifecycle",
      "perf.database.query-count",
      "perf.database.index-access",
      "java.concurrency.task-lifecycle",
      "java.jvm.profile-interpretation",
      "java.jvm.container-memory",
      "devops.kubernetes.probes-rollouts",
      "devops.kubernetes.graceful-rollouts"
    ]
  },
  {
    "id": "database-engineering",
    "title": "Database Engineering",
    "description": "From the queries an application must answer to the evidence that its data survives a failure.",
    "category": "topic-mastery",
    "level": "Applied reading",
    "focusTopics": [
      "design",
      "cs",
      "perf",
      "engineering",
      "architecture"
    ],
    "japanNote": "A lesson read in another course is already credited here. The same saved edition stays in your reading history.",
    "phases": [
      {
        "title": "Chapter 1 · Storage and access paths",
        "summary": "Queries establish the shape of the data. Storage structures, composite indexes and Bloom filters explain the amount of work involved in finding a particular record.",
        "objectives": [
          "design.foundations.data-model",
          "cs.storage.index-structures",
          "perf.database.index-access",
          "cs.algorithms.bloom-filters"
        ]
      },
      {
        "title": "Chapter 2 · Correctness under concurrency",
        "summary": "A model states the rule a database must preserve. The two-doctor example shows write skew. The counter example separates different isolation guarantees, and a ledger demonstrates constraints across writes.",
        "objectives": [
          "engineering.reasoning.invariants",
          "cs.database.mvcc-isolation",
          "cs.database.isolation-levels",
          "design.cases.payment-ledger"
        ]
      },
      {
        "title": "Chapter 3 · Change and recovery",
        "summary": "A write-ahead log explains crash recovery. Replicas can lag behind a writer. Schema changes must survive a mixed deployment, and a backup becomes useful when it can restore a consistent service.",
        "objectives": [
          "cs.storage.wal-recovery",
          "design.foundations.replication-consistency",
          "arch.database.expand-contract",
          "design.reliability.recovery-plan"
        ]
      }
    ],
    "project": "",
    "introduction": "From the queries an application must answer to the evidence that its data survives a failure. Queries establish the shape of the data. A model states the rule a database must preserve. A write-ahead log explains crash recovery.",
    "assumedKnowledge": "The examples assume basic SQL including joins, primary keys and transactions.",
    "objectives": [
      "design.foundations.data-model",
      "cs.storage.index-structures",
      "perf.database.index-access",
      "cs.algorithms.bloom-filters",
      "engineering.reasoning.invariants",
      "cs.database.mvcc-isolation",
      "cs.database.isolation-levels",
      "design.cases.payment-ledger",
      "cs.storage.wal-recovery",
      "design.foundations.replication-consistency",
      "arch.database.expand-contract",
      "design.reliability.recovery-plan"
    ]
  },
  {
    "id": "software-patterns",
    "title": "Software Design Patterns",
    "description": "A collection of worked implementations of Strategy, Adapter, Proxy, Repository and patterns for coordinating work.",
    "category": "topic-mastery",
    "level": "Applied reading",
    "focusTopics": [
      "architecture",
      "go",
      "java",
      "design"
    ],
    "japanNote": "A lesson read in another course is already credited here. The same saved edition stays in your reading history.",
    "phases": [
      {
        "title": "Chapter 1 · Choosing an implementation",
        "summary": "One fee calculation changes between channels. Strategy gives the choice a name. Dependency direction and a consumer-defined interface determine which part of a program owns that choice.",
        "objectives": [
          "architecture.practice.patterns.strategy",
          "arch.foundations.dependencies",
          "go.interfaces.consumer-contract"
        ]
      },
      {
        "title": "Chapter 2 · Crossing a boundary",
        "summary": "An adapter translates a request while a proxy adds behaviour around a call. A repository presents a storage operation to its client and the composition root connects implementations to their callers.",
        "objectives": [
          "arch.foundations.ports",
          "java.spring.proxies-bean-lifecycle",
          "java.practice.contracts.contract",
          "go.design.package-boundaries"
        ]
      },
      {
        "title": "Chapter 3 · Coordinating work",
        "summary": "A worker pool bounds concurrent work. Idempotency keys recognise repeated requests, and a saga gives a sequence of local decisions a way to handle later failure.",
        "objectives": [
          "go.concurrency.bounded-workers",
          "design.api.deduplicate-writes",
          "design.transactions.sagas"
        ]
      }
    ],
    "project": "",
    "introduction": "A collection of worked implementations of Strategy, Adapter, Proxy, Repository and patterns for coordinating work. One fee calculation changes between channels. An adapter translates a request while a proxy adds behaviour around a call. A worker pool bounds concurrent work.",
    "assumedKnowledge": "The examples use Java and Go. Familiarity with ordinary methods and interfaces is enough.",
    "objectives": [
      "architecture.practice.patterns.strategy",
      "arch.foundations.dependencies",
      "go.interfaces.consumer-contract",
      "arch.foundations.ports",
      "java.spring.proxies-bean-lifecycle",
      "java.practice.contracts.contract",
      "go.design.package-boundaries",
      "go.concurrency.bounded-workers",
      "design.api.deduplicate-writes",
      "design.transactions.sagas"
    ]
  },
  {
    "id": "backend-testing",
    "title": "Testing Strategies for Backend Systems",
    "description": "What evidence different tests provide about a backend service and where each kind of evidence ends.",
    "category": "topic-mastery",
    "level": "Applied reading",
    "focusTopics": [
      "java",
      "go",
      "kotlin",
      "engineering",
      "perf"
    ],
    "japanNote": "A lesson read in another course is already credited here. The same saved edition stays in your reading history.",
    "phases": [
      {
        "title": "Chapter 1 · Examples and contracts",
        "summary": "A named set of inputs can expose a boundary error. Java and Go organise those inputs differently. A repository contract then adds a second observation of the state after a failed move.",
        "objectives": [
          "java.testing.case-design",
          "go.testing.case-design",
          "java.practice.contracts.contract"
        ]
      },
      {
        "title": "Chapter 2 · Time and unexpected inputs",
        "summary": "A controlled clock makes asynchronous behaviour reproducible. Fuzzing explores inputs beyond the examples supplied by the author. State models explain which property must remain true for every input.",
        "objectives": [
          "kotlin.testing.virtual-time",
          "go.testing.fuzz-properties",
          "engineering.reasoning.invariants"
        ]
      },
      {
        "title": "Chapter 3 · Performance evidence",
        "summary": "An isolated benchmark measures a small operation. A service load test captures how requests interact under pressure. Both require an explicit description of the work being measured.",
        "objectives": [
          "go.performance.comparable-benchmarks",
          "perf.testing.representative-load"
        ]
      }
    ],
    "project": "",
    "introduction": "What evidence different tests provide about a backend service and where each kind of evidence ends. A named set of inputs can expose a boundary error. A controlled clock makes asynchronous behaviour reproducible. An isolated benchmark measures a small operation.",
    "assumedKnowledge": "Basic familiarity with a unit test and with the role of a repository is useful.",
    "objectives": [
      "java.testing.case-design",
      "go.testing.case-design",
      "java.practice.contracts.contract",
      "kotlin.testing.virtual-time",
      "go.testing.fuzz-properties",
      "engineering.reasoning.invariants",
      "go.performance.comparable-benchmarks",
      "perf.testing.representative-load"
    ]
  },
  {
    "id": "cloud-cost",
    "title": "Cloud Architecture and Cost",
    "description": "How the capacity assigned to a service affects the cost of supplying a business result.",
    "category": "topic-mastery",
    "level": "Applied reading",
    "focusTopics": [
      "design",
      "devops",
      "perf"
    ],
    "japanNote": "A lesson read in another course is already credited here. The same saved edition stays in your reading history.",
    "phases": [
      {
        "title": "Chapter 1 · Demand and provisioned capacity",
        "summary": "Demand estimates give capacity planning a unit. A deployment translates that demand into running copies, while requests and limits determine how much of a machine each copy can use.",
        "objectives": [
          "design.foundations.requirements-capacity",
          "devops.kubernetes.workloads-services",
          "devops.kubernetes.resources-scaling"
        ]
      },
      {
        "title": "Chapter 2 · Responding to load",
        "summary": "Autoscaling changes the number of copies in response to measured load. A load test checks what those copies can actually serve. A daily comparison then calculates the cost of each confirmed booking.",
        "objectives": [
          "devops.kubernetes.autoscaling",
          "perf.testing.representative-load",
          "devops.practice.cost.unit-cost"
        ]
      },
      {
        "title": "Chapter 3 · Accounting for infrastructure changes",
        "summary": "A Terraform plan describes the resources a change may create or replace. State and drift explain why the live infrastructure can diverge from the intended resources and their expected cost.",
        "objectives": [
          "devops.terraform.plan-review",
          "devops.terraform.state-drift"
        ]
      }
    ],
    "project": "",
    "introduction": "How the capacity assigned to a service affects the cost of supplying a business result. Demand estimates give capacity planning a unit. Autoscaling changes the number of copies in response to measured load. A Terraform plan describes the resources a change may create or replace.",
    "assumedKnowledge": "Some experience deploying a backend is helpful. The course defines its billing units.",
    "objectives": [
      "design.foundations.requirements-capacity",
      "devops.kubernetes.workloads-services",
      "devops.kubernetes.resources-scaling",
      "devops.kubernetes.autoscaling",
      "perf.testing.representative-load",
      "devops.practice.cost.unit-cost",
      "devops.terraform.plan-review",
      "devops.terraform.state-drift"
    ]
  },
  {
    "id": "backend-deep-dives",
    "title": "Backend Deep Dives: Runtimes, Data, and Platforms",
    "description": "Sixteen lessons one level below the topic courses: schedulers, garbage collection, the Java Memory Model and Spring proxies, isolation levels, event streams, and Kubernetes operations.",
    "category": "topic-mastery",
    "level": "Advanced reading course",
    "focusTopics": [
      "cs",
      "go",
      "java",
      "kotlin",
      "design",
      "devops"
    ],
    "japanNote": "Each lesson names the versions its code and commands refer to, such as Go 1.24, Java 21, Kotlin 2, PostgreSQL 16, MySQL 8.4, Kafka 4.4, and Kubernetes 1.37. Lessons also appear in the topic courses where they fit.",
    "phases": [
      {
        "title": "Chapter 1 · How Runtimes Execute Your Code",
        "summary": "Readiness-based I/O, the Go scheduler, compiled suspend functions, and tracing garbage collectors explain where a request actually waits and allocates.",
        "objectives": [
          "cs.os.io-multiplexing",
          "go.runtime.scheduler",
          "kotlin.coroutines.suspend-internals",
          "cs.runtime.garbage-collection"
        ]
      },
      {
        "title": "Chapter 2 · Language Contracts and Frameworks",
        "summary": "What the Java Memory Model guarantees about visibility, what a Go constraint lets generic code do, and where a Spring proxy applies.",
        "objectives": [
          "java.concurrency.memory-model",
          "go.generics.type-constraints",
          "java.spring.proxies-bean-lifecycle"
        ]
      },
      {
        "title": "Chapter 3 · Data Correctness Across Services",
        "summary": "Isolation anomalies inside one database, then partitioned logs, sagas, and change data capture once work spans services.",
        "objectives": [
          "cs.database.isolation-levels",
          "design.messaging.kafka-consumer-groups",
          "design.transactions.sagas",
          "design.data.cdc-read-models"
        ]
      },
      {
        "title": "Chapter 4 · Running Services on Kubernetes",
        "summary": "JVM memory inside a container limit, the path from a Service name to a Pod, rolling updates without dropped requests, the autoscaler's formula, and Prometheus rates and quantiles.",
        "objectives": [
          "java.jvm.container-memory",
          "devops.kubernetes.networking",
          "devops.kubernetes.graceful-rollouts",
          "devops.kubernetes.autoscaling",
          "devops.observability.prometheus-metrics"
        ]
      }
    ],
    "project": "",
    "introduction": "These lessons go one level below the topic courses. The first explains how operating systems and language runtimes turn blocking-looking code into scheduled work and reclaim memory. The second covers the contracts that languages and frameworks promise about visibility, types, and proxied behavior. The third follows correctness from a single database transaction to workflows spread across services. The last connects those runtimes to Kubernetes, where memory limits, rollouts, scaling, routing, and metrics determine how the service behaves in production.",
    "assumedKnowledge": "Several years of backend development and familiarity with the earlier topic courses help. Each lesson defines its terms, but it assumes you have written concurrent code, used SQL transactions, and deployed a service.",
    "objectives": [
      "cs.os.io-multiplexing",
      "go.runtime.scheduler",
      "kotlin.coroutines.suspend-internals",
      "cs.runtime.garbage-collection",
      "java.concurrency.memory-model",
      "go.generics.type-constraints",
      "java.spring.proxies-bean-lifecycle",
      "cs.database.isolation-levels",
      "design.messaging.kafka-consumer-groups",
      "design.transactions.sagas",
      "design.data.cdc-read-models",
      "java.jvm.container-memory",
      "devops.kubernetes.networking",
      "devops.kubernetes.graceful-rollouts",
      "devops.kubernetes.autoscaling",
      "devops.observability.prometheus-metrics"
    ]
  },
  {
    "id": "japan-senior-backend",
    "title": "Backend Systems with Java, Kotlin, and Spring",
    "description": "A service from first requirements to durable writes, deployment, recovery, and architectural evolution.",
    "category": "japan-career",
    "level": "Progressive reading course",
    "focusTopics": [
      "design",
      "cs",
      "java",
      "kotlin",
      "devops",
      "architecture"
    ],
    "japanNote": "The lesson on architecture proposals describes how a proposal is circulated for agreement in a Japanese organization. Organization and domain policies vary; the technical mechanisms are explained independently of a particular employer.",
    "phases": [
      {
        "title": "Chapter 1 · System Design Foundations",
        "summary": "Start with requirements, workload estimates, a request topology, data invariants, and replica lag.",
        "objectives": [
          "design.foundations.requirements-capacity",
          "design.foundations.request-flow",
          "design.foundations.data-model",
          "design.foundations.replication-consistency"
        ]
      },
      {
        "title": "Chapter 2 · CS Behind Reliable Services",
        "summary": "Message framing on a TCP byte stream, snapshots and isolation levels, the write-ahead log, and fencing tokens for a stale lease holder.",
        "objectives": [
          "cs.network.tcp-flow-control",
          "cs.database.mvcc-isolation",
          "cs.database.isolation-levels",
          "cs.storage.wal-recovery",
          "cs.distributed.fencing-leases"
        ]
      },
      {
        "title": "Chapter 3 · JVM & Spring Service Boundaries",
        "summary": "What one @Transactional call covers, where a Spring proxy applies, Java virtual threads, and Kotlin coroutine scopes and context.",
        "objectives": [
          "java.spring.transaction-scope",
          "java.spring.proxies-bean-lifecycle",
          "java.concurrency.task-lifecycle",
          "kotlin.coroutines.structured-concurrency",
          "kotlin.backend.context-propagation"
        ]
      },
      {
        "title": "Chapter 4 · Reliable Writes & Safe Evolution",
        "summary": "Design idempotent writes and durable notifications, then evolve APIs, schemas, and service boundaries safely.",
        "objectives": [
          "design.api.deduplicate-writes",
          "design.queues.delivery-guarantees",
          "design.messaging.kafka-consumer-groups",
          "arch.api.contract-evolution",
          "arch.database.expand-contract",
          "arch.migration.strangler-rollout"
        ]
      },
      {
        "title": "Chapter 5 · Deploy & Scale the Service",
        "summary": "Diagnose a failed request, package the process as an image, and follow it through cloud access, Kubernetes workloads, probes, resource limits, JVM memory, rollouts, autoscaling, and Service routing.",
        "objectives": [
          "devops.network.request-diagnosis",
          "devops.containers.image-lifecycle",
          "devops.aws.network-identity",
          "devops.kubernetes.workloads-services",
          "devops.kubernetes.probes-rollouts",
          "devops.kubernetes.resources-scaling",
          "java.jvm.container-memory",
          "devops.kubernetes.graceful-rollouts",
          "devops.kubernetes.autoscaling",
          "devops.kubernetes.networking"
        ]
      },
      {
        "title": "Chapter 6 · Infrastructure, Delivery & Incidents",
        "summary": "Read a Terraform plan, understand state and drift, promote one built artifact, and work from an alert to a diagnosis.",
        "objectives": [
          "devops.terraform.plan-review",
          "devops.terraform.state-drift",
          "devops.delivery.artifact-promotion",
          "devops.operations.signals-runbooks"
        ]
      },
      {
        "title": "Chapter 7 · Observability, Domain Rules, and Architecture",
        "summary": "Tracing, service objectives, and Prometheus metrics show how the service behaves. A flash-sale case study, an architecture proposal, and a model for money apply that evidence to design and domain decisions.",
        "objectives": [
          "arch.observability.distributed-tracing",
          "arch.reliability.slo-error-budgets",
          "devops.observability.prometheus-metrics",
          "arch.interview.tradeoff-defense",
          "arch.japan.rfc-ringi-alignment",
          "arch.domain.monetary-timezones"
        ]
      }
    ],
    "objectives": [
      "design.foundations.requirements-capacity",
      "design.foundations.request-flow",
      "design.foundations.data-model",
      "design.foundations.replication-consistency",
      "cs.network.tcp-flow-control",
      "cs.database.mvcc-isolation",
      "cs.database.isolation-levels",
      "cs.storage.wal-recovery",
      "cs.distributed.fencing-leases",
      "java.spring.transaction-scope",
      "java.spring.proxies-bean-lifecycle",
      "java.concurrency.task-lifecycle",
      "kotlin.coroutines.structured-concurrency",
      "kotlin.backend.context-propagation",
      "design.api.deduplicate-writes",
      "design.queues.delivery-guarantees",
      "design.messaging.kafka-consumer-groups",
      "arch.api.contract-evolution",
      "arch.database.expand-contract",
      "arch.migration.strangler-rollout",
      "devops.network.request-diagnosis",
      "devops.containers.image-lifecycle",
      "devops.aws.network-identity",
      "devops.kubernetes.workloads-services",
      "devops.kubernetes.probes-rollouts",
      "devops.kubernetes.resources-scaling",
      "java.jvm.container-memory",
      "devops.kubernetes.graceful-rollouts",
      "devops.kubernetes.autoscaling",
      "devops.kubernetes.networking",
      "devops.terraform.plan-review",
      "devops.terraform.state-drift",
      "devops.delivery.artifact-promotion",
      "devops.operations.signals-runbooks",
      "arch.observability.distributed-tracing",
      "arch.reliability.slo-error-budgets",
      "devops.observability.prometheus-metrics",
      "arch.interview.tradeoff-defense",
      "arch.japan.rfc-ringi-alignment",
      "arch.domain.monetary-timezones"
    ],
    "project": "Build or specify a Spring Boot reservation service in Java or Kotlin with PostgreSQL. Deliver requirements and capacity estimates; request/data/replication diagrams; a concurrency-safe schema with idempotency and an outbox; explicit transaction, coroutine/task, and database-pool boundaries; container and Kubernetes configuration; Terraform plan/state review; a release/rollback scheme; and an incident runbook. Explain it in English in ten minutes and write a one-page English RFC covering alternatives and failure cases. Use isolated fixtures; cloud spending is optional. Add currency or JST rules when a target domain requires them.",
    "introduction": "The course moves through the layers of a backend service. It begins with the workload and the path of one request, then explains the computer science and JVM mechanisms behind that request. Later chapters connect the write boundary to messaging, deployment, and operations. The final chapter covers observability and closes with a flash-sale case study, an architecture proposal, and a model for money. Each lesson works through its own example.",
    "assumedKnowledge": "Familiarity with basic Java or Kotlin syntax and simple SQL is useful. Concurrency, consistency, cloud boundaries, and operational terms are introduced in the lessons that use them."
  },
  {
    "id": "devops-backend",
    "title": "DevOps for Backend Services",
    "description": "Networks, containers, Kubernetes, infrastructure state, releases, and service operations explained in sequence.",
    "category": "topic-mastery",
    "level": "Progressive reading course",
    "focusTopics": [
      "devops"
    ],
    "japanNote": "The course uses Kubernetes, AWS, and Terraform as concrete examples of routing, identity, desired state, and artifact promotion. Each lesson states the limits of its example.",
    "phases": [
      {
        "title": "Chapter 1 · Network, Container & Cloud Boundaries",
        "summary": "Trace DNS/TCP/TLS/HTTP, package a replaceable process, and separate AWS routing from IAM permissions.",
        "objectives": [
          "devops.network.request-diagnosis",
          "devops.containers.image-lifecycle",
          "devops.aws.network-identity"
        ]
      },
      {
        "title": "Chapter 2 · Kubernetes Service Operations",
        "summary": "How a Deployment owns Pods and a Service selects them, what each probe decides, and what requests and limits do.",
        "objectives": [
          "devops.kubernetes.workloads-services",
          "devops.kubernetes.probes-rollouts",
          "devops.kubernetes.resources-scaling"
        ]
      },
      {
        "title": "Chapter 3 · Infrastructure, Delivery & Recovery",
        "summary": "Read a Terraform plan, understand state and drift, promote one built artifact, and work from an alert to a diagnosis.",
        "objectives": [
          "devops.terraform.plan-review",
          "devops.terraform.state-drift",
          "devops.delivery.artifact-promotion",
          "devops.operations.signals-runbooks"
        ]
      },
      {
        "title": "Chapter 4 · Rollouts, Scaling, Traffic, and Metrics",
        "summary": "Replacing Pods without dropping requests, the autoscaler's calculation, the path from a Service name to a Pod, and turning counters and histograms into rates and quantiles.",
        "objectives": [
          "devops.kubernetes.graceful-rollouts",
          "devops.kubernetes.autoscaling",
          "devops.kubernetes.networking",
          "devops.observability.prometheus-metrics"
        ]
      }
    ],
    "objectives": [
      "devops.network.request-diagnosis",
      "devops.containers.image-lifecycle",
      "devops.aws.network-identity",
      "devops.kubernetes.workloads-services",
      "devops.kubernetes.probes-rollouts",
      "devops.kubernetes.resources-scaling",
      "devops.terraform.plan-review",
      "devops.terraform.state-drift",
      "devops.delivery.artifact-promotion",
      "devops.operations.signals-runbooks",
      "devops.kubernetes.graceful-rollouts",
      "devops.kubernetes.autoscaling",
      "devops.kubernetes.networking",
      "devops.observability.prometheus-metrics"
    ],
    "project": "For a sandbox reservation API, produce a container lifecycle scheme, a Kubernetes Deployment/Service/probe design, a maximum connection budget, a Terraform change-review and state policy, a same-digest promotion pipeline, and a runbook for a dependency outage. Start with diagrams and isolated fixtures; a cloud account and paid resources are optional.",
    "introduction": "This course starts at the network path of one HTTP request and gradually builds the environment around it. Containers establish the executable process, and Kubernetes manages replaceable instances, checks them with probes, and enforces their resource requests and limits. The third chapter explains how infrastructure and release changes are recorded and how an alert leads to a diagnosis. The fourth covers rolling updates, autoscaling, in-cluster routing, and Prometheus metrics.",
    "assumedKnowledge": "Basic HTTP and command-line familiarity help with the examples. Configuration fragments and commands are explained as reading material; no cluster, cloud account, or deployment is required."
  },
  {
    "id": "kotlin-mastery",
    "title": "Kotlin Types, Coroutines, and Backend Services",
    "description": "From explicit domain values to coroutine lifetimes, Flow behavior, and transaction boundaries.",
    "category": "topic-mastery",
    "level": "Progressive reading course",
    "focusTopics": [
      "kotlin",
      "design"
    ],
    "japanNote": "Examples use JVM Kotlin and kotlinx.coroutines. Library and runtime assumptions are stated in each lesson.",
    "phases": [
      {
        "title": "Chapter 1 · Type-Safe Domain Modeling & Interop",
        "summary": "Model exhaustive domain states, declare nullability where Java values enter, and see where a value class is boxed.",
        "objectives": [
          "kotlin.modeling.sealed-hierarchies",
          "kotlin.interop.platform-nullability",
          "kotlin.performance.value-classes"
        ]
      },
      {
        "title": "Chapter 2 · Structured Concurrency & Cancellation",
        "summary": "Understand coroutineScope and supervisorScope, cooperative cancellation, and deterministic virtual-time testing.",
        "objectives": [
          "kotlin.coroutines.structured-concurrency",
          "kotlin.coroutines.cancellation-boundaries",
          "kotlin.coroutines.suspend-internals",
          "kotlin.testing.virtual-time"
        ]
      },
      {
        "title": "Chapter 3 · Reactive Flows & Production Service Boundaries",
        "summary": "What a slow Flow collector does to its emitter, how request data travels in the coroutine context, and how an idempotency key makes a retried write safe.",
        "objectives": [
          "kotlin.flows.backpressure-operators",
          "kotlin.backend.context-propagation",
          "design.api.deduplicate-writes"
        ]
      }
    ],
    "objectives": [
      "kotlin.modeling.sealed-hierarchies",
      "kotlin.interop.platform-nullability",
      "kotlin.performance.value-classes",
      "kotlin.coroutines.structured-concurrency",
      "kotlin.coroutines.cancellation-boundaries",
      "kotlin.coroutines.suspend-internals",
      "kotlin.testing.virtual-time",
      "kotlin.flows.backpressure-operators",
      "kotlin.backend.context-propagation",
      "design.api.deduplicate-writes"
    ],
    "project": "Build or specify a Kotlin coroutine-based payment orchestrator: model states with a sealed interface, isolate optional enrichment with supervisorScope, keep JDBC transactions off the event loop with limitedParallelism, and verify retry backoff with runTest.",
    "introduction": "The opening chapter explains how types express valid states and protect the boundary with Java and external data. The next chapter builds the coroutine lifetime model, including failure, cancellation, and virtual time. The final chapter covers a slow Flow collector, request data in the coroutine context, and retried writes at the service boundary.",
    "assumedKnowledge": "Basic Kotlin syntax, functions, and classes are assumed. Coroutine scopes, Flow operators, boxing, and the coroutine context are explained in the lessons that use them."
  },
  {
    "id": "go-mastery",
    "title": "Go Concurrency and Service Essentials",
    "description": "A focused course in contracts, errors, tests, worker lifetimes, and request costs.",
    "category": "topic-mastery",
    "level": "Progressive reading course",
    "focusTopics": [
      "go",
      "perf"
    ],
    "japanNote": "This shorter course covers the core service mechanisms. Go Production Engineering extends them into memory ownership, persistence, delivery, and operational decisions.",
    "phases": [
      {
        "title": "Chapter 1 · Idiomatic Contracts, Errors & Testing",
        "summary": "Design consumer-owned interfaces, preserve error identity with %w, and write table-driven boundary tests.",
        "objectives": [
          "go.interfaces.consumer-contract",
          "go.errors.preserve-context",
          "go.testing.case-design"
        ]
      },
      {
        "title": "Chapter 2 · Concurrency Lifecycles & Leak Diagnosis",
        "summary": "Coordinate context cancellation, multi-producer channel closing, and goroutine leak diagnosis.",
        "objectives": [
          "go.concurrency.cancel-work",
          "go.concurrency.channel-close-owner",
          "go.concurrency.leak-diagnosis"
        ]
      },
      {
        "title": "Chapter 3 · Network Deadlines & Benchmark Rigor",
        "summary": "Put one deadline on an outbound HTTP call, and write a benchmark whose result can be trusted.",
        "objectives": [
          "go.network.deadline-boundaries",
          "go.performance.comparable-benchmarks"
        ]
      }
    ],
    "objectives": [
      "go.interfaces.consumer-contract",
      "go.errors.preserve-context",
      "go.testing.case-design",
      "go.concurrency.cancel-work",
      "go.concurrency.channel-close-owner",
      "go.concurrency.leak-diagnosis",
      "go.network.deadline-boundaries",
      "go.performance.comparable-benchmarks"
    ],
    "project": "Architect a Go ingestion worker pool: enforce per-request deadlines, fan out work across bounded goroutines with clear channel close ownership, verify owned workers exit on client disconnect, and benchmark allocations.",
    "introduction": "The course first explains the small contracts between functions and packages, then follows work across goroutines and channels. Cancellation, completion, and failure are treated as distinct parts of one lifetime model. The final chapter applies those ideas to HTTP deadlines and explains how benchmarks measure the cost of an implementation.",
    "assumedKnowledge": "Basic Go syntax and functions are useful. Interfaces, contexts, channels, error wrapping, and benchmark terminology are introduced in the chapters."
  },
  {
    "id": "go-production",
    "title": "Go Production Engineering",
    "description": "Ownership, contracts, concurrency, database invariants, and delivery explained as one service lifecycle.",
    "category": "topic-mastery",
    "level": "Progressive reading course",
    "focusTopics": [
      "go",
      "engineering",
      "security",
      "perf",
      "architecture",
      "devops"
    ],
    "japanNote": "Complete standard-library examples accompany the service mechanisms. All lessons are explanatory reading; examples, tests, and command listings are supplied rather than assigned.",
    "phases": [
      {
        "title": "Chapter 1 · Values, Types & Ownership",
        "summary": "Slices that share an array, nil pointers inside interfaces, interfaces declared by the consumer, and type-parameter constraints.",
        "objectives": [
          "go.memory.slice-ownership",
          "go.types.nil-interfaces",
          "go.interfaces.consumer-contract",
          "go.generics.type-constraints"
        ]
      },
      {
        "title": "Chapter 2 · Maintainable Boundaries & Tests",
        "summary": "Wire packages explicitly, preserve error contracts, and combine example tests with useful properties.",
        "objectives": [
          "go.design.package-boundaries",
          "go.errors.preserve-context",
          "go.testing.case-design",
          "go.testing.fuzz-properties"
        ]
      },
      {
        "title": "Chapter 3 · Correct Concurrent Work",
        "summary": "State invariants, justify happens-before, budget workers, and own cancellation, channels, and joins.",
        "objectives": [
          "engineering.reasoning.invariants",
          "go.concurrency.memory-model",
          "go.concurrency.cancel-work",
          "go.concurrency.bounded-workers",
          "go.concurrency.channel-close-owner",
          "go.concurrency.leak-diagnosis"
        ]
      },
      {
        "title": "Chapter 4 · API, Database & Message Contracts",
        "summary": "Bound input and deadlines, protect SQL invariants, survive redelivery, and distinguish consistency promises.",
        "objectives": [
          "go.api.input-contract",
          "security.api.object-access",
          "go.network.deadline-boundaries",
          "go.database.transaction-invariants",
          "go.messaging.idempotent-consumer",
          "engineering.concurrency.histories"
        ]
      },
      {
        "title": "Chapter 5 · Capacity & Runtime Evidence",
        "summary": "Connect cost estimates and Little's law to trustworthy benchmarks, memory retention, and the scheduler's limit on running goroutines.",
        "objectives": [
          "engineering.algorithms.cost-model",
          "engineering.capacity.queueing",
          "go.performance.comparable-benchmarks",
          "go.performance.heap-retention",
          "go.runtime.scheduler"
        ]
      },
      {
        "title": "Chapter 6 · Release & Operational Ownership",
        "summary": "Shut a server down in order, know what go.mod and go.sum guarantee, keep audit logs safe, propagate traces, and work from an alert to a diagnosis.",
        "objectives": [
          "go.network.server-shutdown",
          "go.delivery.modules-supply-chain",
          "security.observability.safe-audit",
          "arch.observability.distributed-tracing",
          "devops.operations.signals-runbooks"
        ]
      },
      {
        "title": "Chapter 7 · Failure Models and Architecture Decisions",
        "summary": "Resolve a call whose outcome is unknown, record a decision with a testable prediction, design a load test, and read a flash-sale case study.",
        "objectives": [
          "engineering.reliability.partial-failure",
          "engineering.decisions.experiments",
          "perf.testing.representative-load",
          "arch.interview.tradeoff-defense"
        ]
      }
    ],
    "objectives": [
      "go.memory.slice-ownership",
      "go.types.nil-interfaces",
      "go.interfaces.consumer-contract",
      "go.generics.type-constraints",
      "go.design.package-boundaries",
      "go.errors.preserve-context",
      "go.testing.case-design",
      "go.testing.fuzz-properties",
      "engineering.reasoning.invariants",
      "go.concurrency.memory-model",
      "go.concurrency.cancel-work",
      "go.concurrency.bounded-workers",
      "go.concurrency.channel-close-owner",
      "go.concurrency.leak-diagnosis",
      "go.api.input-contract",
      "security.api.object-access",
      "go.network.deadline-boundaries",
      "go.database.transaction-invariants",
      "go.messaging.idempotent-consumer",
      "engineering.concurrency.histories",
      "engineering.algorithms.cost-model",
      "engineering.capacity.queueing",
      "go.performance.comparable-benchmarks",
      "go.performance.heap-retention",
      "go.runtime.scheduler",
      "go.network.server-shutdown",
      "go.delivery.modules-supply-chain",
      "security.observability.safe-audit",
      "arch.observability.distributed-tracing",
      "devops.operations.signals-runbooks",
      "engineering.reliability.partial-failure",
      "engineering.decisions.experiments",
      "perf.testing.representative-load",
      "arch.interview.tradeoff-defense"
    ],
    "project": "Build a Go reservation API and message consumer with PostgreSQL. Deliver package/dependency and ownership diagrams; bounded JSON input and request deadlines; a guarded stock transaction with outbox intent; durable consumer deduplication; bounded workers and coordinated shutdown. Add race, property/seed, and isolated database tests, then collect representative load/heap evidence. Write an English ADR comparing this design with your Spring approach, document release identity and a runbook, and explain uncertain outcomes after commit. Use isolated fixtures. No degree or paid cloud account is a course prerequisite; completion reflects study coverage, while the capstone rubric checks evidence.",
    "introduction": "This course starts with the representation and ownership of values, then explains how packages and contracts organize a service. The concurrency chapter builds from state invariants to cancellation and bounded workers. Request handling, transactions, and messaging establish the write path; runtime evidence, shutdown, and release identity complete the operational picture. The closing chapter reads through failure and architecture decisions using those mechanisms.",
    "assumedKnowledge": "Basic Go syntax and simple SQL are assumed. The course introduces its memory, synchronization, transaction, and queueing models before applying them."
  },
  {
    "id": "computer-science-backend",
    "title": "Computer Science for Backend Systems",
    "description": "Hardware, operating systems, transport, storage, and distributed correctness connected to service behavior.",
    "category": "topic-mastery",
    "level": "Progressive reading course",
    "focusTopics": [
      "cs",
      "engineering",
      "java",
      "go",
      "architecture"
    ],
    "japanNote": "The examples state their assumptions and distinguish models from measured performance. Java, Kotlin, and Go appear where runtime behavior makes the underlying concept concrete.",
    "phases": [
      {
        "title": "Chapter 1 · Precise Reasoning",
        "summary": "State invariants, count costs, distinguish operation histories, and model uncertain outcomes.",
        "objectives": [
          "engineering.reasoning.invariants",
          "engineering.algorithms.cost-model",
          "engineering.concurrency.histories",
          "engineering.reliability.partial-failure"
        ]
      },
      {
        "title": "Chapter 2 · Hardware, OS & Managed Runtimes",
        "summary": "Connect CPU locality, task scheduling, page residency, and profiler evidence to JVM and Go services.",
        "objectives": [
          "cs.hardware.cache-locality",
          "cs.os.scheduling-io",
          "cs.os.io-multiplexing",
          "cs.memory.virtual-memory",
          "java.jvm.profile-interpretation",
          "go.performance.heap-retention",
          "cs.runtime.garbage-collection"
        ]
      },
      {
        "title": "Chapter 3 · Transport & Durable Data",
        "summary": "Frame messages on a TCP byte stream, compare B-trees with LSM trees, size a Bloom filter, then follow a write through the log, snapshots, and isolation levels.",
        "objectives": [
          "cs.network.tcp-flow-control",
          "cs.storage.index-structures",
          "cs.algorithms.bloom-filters",
          "cs.storage.wal-recovery",
          "cs.database.mvcc-isolation",
          "cs.database.isolation-levels"
        ]
      },
      {
        "title": "Chapter 4 · Distributed Correctness",
        "summary": "Why machine clocks cannot order events, how Raft commits a log entry, how a fencing token stops a stale lease holder, and when read and write quorums overlap.",
        "objectives": [
          "cs.distributed.clocks-causality",
          "cs.distributed.raft-consensus",
          "cs.distributed.fencing-leases",
          "cs.distributed.quorum-consistency"
        ]
      },
      {
        "title": "Chapter 5 · Engineering Decisions",
        "summary": "Little's law, decision records that state a testable prediction, and a flash-sale case study.",
        "objectives": [
          "engineering.capacity.queueing",
          "engineering.decisions.experiments",
          "arch.interview.tradeoff-defense"
        ]
      }
    ],
    "objectives": [
      "engineering.reasoning.invariants",
      "engineering.algorithms.cost-model",
      "engineering.concurrency.histories",
      "engineering.reliability.partial-failure",
      "cs.hardware.cache-locality",
      "cs.os.scheduling-io",
      "cs.os.io-multiplexing",
      "cs.memory.virtual-memory",
      "java.jvm.profile-interpretation",
      "go.performance.heap-retention",
      "cs.runtime.garbage-collection",
      "cs.network.tcp-flow-control",
      "cs.storage.index-structures",
      "cs.algorithms.bloom-filters",
      "cs.storage.wal-recovery",
      "cs.database.mvcc-isolation",
      "cs.database.isolation-levels",
      "cs.distributed.clocks-causality",
      "cs.distributed.raft-consensus",
      "cs.distributed.fencing-leases",
      "cs.distributed.quorum-consistency",
      "engineering.capacity.queueing",
      "engineering.decisions.experiments",
      "arch.interview.tradeoff-defense"
    ],
    "project": "",
    "introduction": "The course begins with the language of invariants, cost models, and operation histories. It then moves down to processors and memory, through network transport and durable storage, and back up to replicated services. Each chapter explains a mechanism and follows a numerical example or event history. The final chapter connects those mechanisms to capacity and architecture decisions.",
    "assumedKnowledge": "Basic programming and database familiarity are useful. Mathematical symbols, concurrency histories, and distributed-systems terminology are introduced in context; no particular credential is assumed."
  },
  {
    "id": "engineering-depth",
    "title": "Engineering Models, Correctness, and Decisions",
    "description": "A connected explanation of invariants, cost, consistency, queues, uncertainty, and experiments.",
    "category": "topic-mastery",
    "level": "Progressive reading course",
    "focusTopics": [
      "engineering",
      "design",
      "perf",
      "architecture"
    ],
    "japanNote": "Java, Kotlin, and Go services share these principles. Reading progress records coverage of the material and does not imply a measured level of proficiency.",
    "phases": [
      {
        "title": "Chapter 1 · Models & Cost",
        "summary": "State the rule a feature must never break, and turn a growth rate into an estimated time.",
        "objectives": [
          "engineering.reasoning.invariants",
          "engineering.algorithms.cost-model"
        ]
      },
      {
        "title": "Chapter 2 · Concurrent & Distributed Observations",
        "summary": "Decide whether a history of operations is linearizable, and resolve a remote call whose outcome is unknown.",
        "objectives": [
          "engineering.concurrency.histories",
          "engineering.reliability.partial-failure"
        ]
      },
      {
        "title": "Chapter 3 · Capacity & Evidence",
        "summary": "Relate arrival rate, time in the system, and requests in flight, and record a decision with the prediction that would prove it wrong.",
        "objectives": [
          "engineering.capacity.queueing",
          "engineering.decisions.experiments"
        ]
      },
      {
        "title": "Chapter 4 · Apply the Models to a Service",
        "summary": "Apply the models to a schema, reads from a replica, a worker pool, a load test, and a flash-sale case study.",
        "objectives": [
          "design.foundations.data-model",
          "design.foundations.replication-consistency",
          "perf.concurrency.queueing",
          "perf.testing.representative-load",
          "arch.interview.tradeoff-defense"
        ]
      }
    ],
    "objectives": [
      "engineering.reasoning.invariants",
      "engineering.algorithms.cost-model",
      "engineering.concurrency.histories",
      "engineering.reliability.partial-failure",
      "engineering.capacity.queueing",
      "engineering.decisions.experiments",
      "design.foundations.data-model",
      "design.foundations.replication-consistency",
      "perf.concurrency.queueing",
      "perf.testing.representative-load",
      "arch.interview.tradeoff-defense"
    ],
    "project": "For one reservation operation, produce a state model with safety and progress assumptions, a cost estimate with units and distributions, two operation histories, a concurrency/queue budget, a partial-failure recovery table, and an ADR with a controlled experiment and revisit trigger. Implement or specify the counterexamples in your chosen language, preserve actual evidence, and defend one rejected alternative in English.",
    "introduction": "This course builds a reasoning vocabulary one concept at a time. State models establish what must remain true, cost models explain growth, and operation histories describe what concurrent clients may observe. Queueing and partial failure connect these models to real service behavior. The final chapter applies them to a schema, replica reads, a worker pool, a load test, and a flash-sale case study.",
    "assumedKnowledge": "Basic programming is sufficient to follow the models. Examples define their units, states, and assumptions rather than relying on a language-specific implementation."
  },
  {
    "id": "design-mastery",
    "title": "System Design: Foundations to Distributed Systems",
    "description": "Requirements and estimates, storage and replication, partitioning, caching, reliability under failure and overload, event-driven systems, and four complete case studies.",
    "category": "topic-mastery",
    "level": "Progressive reading course",
    "focusTopics": [
      "design",
      "architecture"
    ],
    "japanNote": "Each lesson is one focused read of about 8 to 12 minutes, built around a single running example with its numbers and code. The chapters build on each other; the case studies in the last chapter are easiest once the earlier ideas are familiar.",
    "phases": [
      {
        "title": "Chapter 1 · Framing a Design: Requirements, Numbers, and the Request Path",
        "summary": "Turn a product request into operations, measurable targets, and load estimates; follow one request hop by hop from DNS to the database; and see how a load balancer spreads work across backends.",
        "objectives": [
          "design.foundations.requirements-capacity",
          "design.foundations.request-flow",
          "design.traffic.load-balancing"
        ]
      },
      {
        "title": "Chapter 2 · Storing Data Correctly",
        "summary": "Model data from named queries and invariants, send each read to a copy that is fresh enough, and choose the consistency guarantee each operation actually needs.",
        "objectives": [
          "design.foundations.data-model",
          "design.foundations.replication-consistency",
          "design.consistency.models-tradeoffs"
        ]
      },
      {
        "title": "Chapter 3 · Scaling Data Out",
        "summary": "Split data across partitions without creating hot spots, move it when the cluster changes size, and generate identifiers that stay unique and index-friendly at any scale.",
        "objectives": [
          "design.storage.partition-key",
          "design.storage.consistent-hashing",
          "design.storage.unique-ids"
        ]
      },
      {
        "title": "Chapter 4 · Caching and Content Delivery",
        "summary": "Keep cached data fresh enough, store and serve large files through object storage and signed URLs, and push updates to connected clients.",
        "objectives": [
          "design.cache.freshness",
          "design.content.object-storage-cdn",
          "design.realtime.push-delivery"
        ]
      },
      {
        "title": "Chapter 5 · Reliability Under Failure and Overload",
        "summary": "Make retried writes safe, retry without amplifying an outage, limit and shed load before it turns into collapse, and plan backups and recovery around how much data and time a failure may cost.",
        "objectives": [
          "design.api.deduplicate-writes",
          "design.reliability.retry-budget",
          "design.api.rate-limit-consistency",
          "design.queues.bounded-load",
          "design.reliability.recovery-plan"
        ]
      },
      {
        "title": "Chapter 6 · Asynchronous Work and Event-Driven Systems",
        "summary": "Hand work off reliably with outboxes and idempotent consumers, then follow it into partitioned logs, multi-service workflows with compensation, and read models built from the database change stream.",
        "objectives": [
          "design.queues.delivery-guarantees",
          "design.messaging.kafka-consumer-groups",
          "design.transactions.sagas",
          "design.data.cdc-read-models"
        ]
      },
      {
        "title": "Chapter 7 · Case Studies",
        "summary": "Four complete designs that combine the earlier chapters: flash-sale ticket reservations, a payment system with a double-entry ledger, a home timeline built by fan-out, and a job scheduler that survives a dead worker.",
        "objectives": [
          "arch.interview.tradeoff-defense",
          "design.cases.payment-ledger",
          "design.cases.news-feed",
          "design.cases.job-scheduler"
        ]
      }
    ],
    "objectives": [
      "design.foundations.requirements-capacity",
      "design.foundations.request-flow",
      "design.traffic.load-balancing",
      "design.foundations.data-model",
      "design.foundations.replication-consistency",
      "design.consistency.models-tradeoffs",
      "design.storage.partition-key",
      "design.storage.consistent-hashing",
      "design.storage.unique-ids",
      "design.cache.freshness",
      "design.content.object-storage-cdn",
      "design.realtime.push-delivery",
      "design.api.deduplicate-writes",
      "design.reliability.retry-budget",
      "design.api.rate-limit-consistency",
      "design.queues.bounded-load",
      "design.reliability.recovery-plan",
      "design.queues.delivery-guarantees",
      "design.messaging.kafka-consumer-groups",
      "design.transactions.sagas",
      "design.data.cdc-read-models",
      "arch.interview.tradeoff-defense",
      "design.cases.payment-ledger",
      "design.cases.news-feed",
      "design.cases.job-scheduler"
    ],
    "project": "Design a payment-adjacent service end to end: requirements and capacity estimates, a data model with its invariants, replication and consistency choices, partitioning, caching, idempotent writes, retry and overload policy, asynchronous delivery, and a recovery plan with RPO and RTO.",
    "introduction": "This course follows the decisions behind a backend system in the order they come up in practice. It starts by turning a vague request into measurable targets and load estimates, then follows one request through the network to a durable commit. The middle chapters cover where data lives and how it is copied, split, cached, and served, and how a system stays correct when calls time out, clients retry, and traffic exceeds capacity. The asynchronous chapter moves work out of the request path with outboxes, logs, sagas, and change data capture. Four case studies close the course. Each builds one design around a single central decision, with its numbers and its failure cases.",
    "assumedKnowledge": "Working experience building backend services: HTTP APIs, SQL and transactions, indexes, threads or coroutines, and containers. System design vocabulary such as SLO, replication lag, linearizability, idempotency key, or fencing token is defined where it first appears. Code examples use SQL, Go, Java, Python, and Redis Lua scripts, and each is explained in the text."
  },
  {
    "id": "perf-security-mastery",
    "title": "Service Performance and Security",
    "description": "Database and runtime costs followed by identity, authorization, input boundaries, and secure operations.",
    "category": "topic-mastery",
    "level": "Progressive reading course",
    "focusTopics": [
      "perf",
      "security"
    ],
    "japanNote": "Performance and security are treated as observable contracts. Numerical results are illustrative, and security examples retain explicit trust and authorization boundaries.",
    "phases": [
      {
        "title": "Chapter 1 · Database & Runtime Performance",
        "summary": "Eliminate N+1 queries, design composite B-tree indexes, and interpret CPU/allocation profiles.",
        "objectives": [
          "perf.database.query-count",
          "perf.database.index-access",
          "perf.cpu.hot-path",
          "perf.memory.allocations"
        ]
      },
      {
        "title": "Chapter 2 · Tail Latency, Caching & Saturation",
        "summary": "Why fan-out raises p99, what a cache hit rate buys, how many workers a pool needs, and how to design a load test.",
        "objectives": [
          "perf.network.tail-latency",
          "perf.cache.hit-rate-tradeoff",
          "perf.concurrency.queueing",
          "perf.testing.representative-load"
        ]
      },
      {
        "title": "Chapter 3 · Auth, Trust Boundaries & Safe Auditing",
        "summary": "Enforce object-level authorization, validate JWT/session lifecycles, model trust boundaries, and log safely.",
        "objectives": [
          "security.api.object-access",
          "security.auth.token-validation",
          "security.auth.session-lifecycle",
          "security.design.trust-boundaries",
          "security.observability.safe-audit"
        ]
      },
      {
        "title": "Chapter 4 · Input and Operational Security",
        "summary": "Parameterized queries keep input out of SQL text. Secret rotation and the response to a vulnerable dependency keep the service protected through releases.",
        "objectives": [
          "security.input.boundary-validation",
          "security.secrets.lifecycle",
          "security.dependencies.risk-review"
        ]
      }
    ],
    "objectives": [
      "perf.database.query-count",
      "perf.database.index-access",
      "perf.cpu.hot-path",
      "perf.memory.allocations",
      "perf.network.tail-latency",
      "perf.cache.hit-rate-tradeoff",
      "perf.concurrency.queueing",
      "perf.testing.representative-load",
      "security.api.object-access",
      "security.auth.token-validation",
      "security.auth.session-lifecycle",
      "security.design.trust-boundaries",
      "security.observability.safe-audit",
      "security.input.boundary-validation",
      "security.secrets.lifecycle",
      "security.dependencies.risk-review"
    ],
    "project": "Conduct a performance and security audit of a multi-tenant order API: design composite indexes, set p99 deadline budgets, verify tenant ownership at every write boundary, and define a redaction-safe audit trail.",
    "introduction": "The first half explains how queries, allocations, CPU work, and waiting contribute to service cost. The second half follows trust from credentials to object access and asynchronous exports, then covers SQL injection, secrets, dependencies, and auditing. Each topic uses a completed example to connect a local mechanism to its service-wide effect.",
    "assumedKnowledge": "Basic HTTP, SQL, and application-code familiarity are useful. Profiling metrics, latency distributions, token claims, and security terminology are explained in place."
  },
  {
    "id": "go-backend",
    "title": "Go Backend Fundamentals",
    "description": "A compact introduction to Go service contracts, testing, cancellation, and safe API writes.",
    "category": "japan-career",
    "level": "Progressive reading course",
    "focusTopics": [
      "go",
      "design",
      "security"
    ],
    "japanNote": "Continue with Go Concurrency and Service Essentials for channel ownership and diagnostics, or Go Production Engineering for the complete service lifecycle.",
    "phases": [
      {
        "title": "Chapter 1 · Go Contracts & Concurrency",
        "summary": "Consumer interfaces, table-driven tests, and cooperative context cancellation.",
        "objectives": [
          "go.interfaces.consumer-contract",
          "go.testing.case-design",
          "go.concurrency.cancel-work"
        ]
      },
      {
        "title": "Chapter 2 · Reliable & Secure API Boundaries",
        "summary": "HTTP deadlines, idempotent writes, and object-level authorization.",
        "objectives": [
          "go.network.deadline-boundaries",
          "design.api.deduplicate-writes",
          "security.api.object-access"
        ]
      }
    ],
    "objectives": [
      "go.interfaces.consumer-contract",
      "go.testing.case-design",
      "go.concurrency.cancel-work",
      "go.network.deadline-boundaries",
      "design.api.deduplicate-writes",
      "security.api.object-access"
    ],
    "project": "Design a small Go API with an idempotent write endpoint, cancellation, table-driven tests, and an authorization check. Record your design, tradeoffs, and a link to your implementation.",
    "introduction": "The opening chapter connects interfaces and table-driven tests to a service contract, then explains the lifetime of request-scoped work. The second chapter follows an HTTP operation through deadlines, retries, and authorization. Together the lessons explain a small backend boundary before the broader concurrency and production courses.",
    "assumedKnowledge": "Basic Go syntax and the idea of an HTTP endpoint are useful. The course explains contexts, interfaces, idempotency, and object-level access as they appear."
  },
  {
    "id": "java-backend",
    "title": "Java and Spring Backend Foundations",
    "description": "Values, resources, tests, task lifetimes, transactions, and asynchronous delivery in one sequence.",
    "category": "japan-career",
    "level": "Progressive reading course",
    "focusTopics": [
      "java",
      "design",
      "perf"
    ],
    "japanNote": "Java 21 provides the baseline for the illustrated runtime APIs. The broader Java/Kotlin/Spring course extends this foundation into distributed behavior and deployment.",
    "phases": [
      {
        "title": "Chapter 1 · Values, Equality, and Resource Ownership",
        "summary": "Stable keys and immutable values establish safe data boundaries; resource ownership extends the same reasoning to streams.",
        "objectives": [
          "java.collections.key-contract",
          "java.language.value-boundaries",
          "java.io.resource-ownership"
        ]
      },
      {
        "title": "Chapter 2 · Tests and Task Lifetimes",
        "summary": "Parameterized examples describe behavior, then virtual threads and executors explain how accepted tasks finish or stop.",
        "objectives": [
          "java.testing.case-design",
          "java.concurrency.task-lifecycle",
          "java.concurrency.shutdown"
        ]
      },
      {
        "title": "Chapter 3 · Transactions, Delivery, and Runtime Evidence",
        "summary": "What one @Transactional call covers, at-least-once delivery of its event, the N+1 query problem, and profiling a JVM service.",
        "objectives": [
          "java.spring.transaction-scope",
          "design.queues.delivery-guarantees",
          "perf.database.query-count",
          "java.jvm.profile-interpretation"
        ]
      },
      {
        "title": "Chapter 4 · JVM Internals in Production",
        "summary": "The memory model explains what other threads may observe, the container lesson accounts for the memory the JVM uses beyond the heap, and the Spring lesson shows where proxies add behavior.",
        "objectives": [
          "java.concurrency.memory-model",
          "java.jvm.container-memory",
          "java.spring.proxies-bean-lifecycle"
        ]
      }
    ],
    "objectives": [
      "java.collections.key-contract",
      "java.language.value-boundaries",
      "java.io.resource-ownership",
      "java.testing.case-design",
      "java.concurrency.task-lifecycle",
      "java.concurrency.shutdown",
      "java.spring.transaction-scope",
      "design.queues.delivery-guarantees",
      "perf.database.query-count",
      "java.jvm.profile-interpretation",
      "java.concurrency.memory-model",
      "java.jvm.container-memory",
      "java.spring.proxies-bean-lifecycle"
    ],
    "project": "Design an order service with a transactional outbox, duplicate-safe delivery, and parameterized tests. Record the failure cases you considered and a link to your implementation.",
    "introduction": "The course begins with object identity and immutable values, then explains deterministic cleanup of files and task lifetimes. Completed tests show how these contracts can be expressed. The final chapter moves from local resource ownership to database transactions, durable notification intent, and efficient queries, tying the language mechanisms to a service request. A fourth chapter goes beneath the API: the Java Memory Model, JVM memory inside a container, and the Spring container that creates proxies.",
    "assumedKnowledge": "Basic Java syntax, classes, and simple SQL are assumed. Records, virtual threads, executors, transaction proxies, and outboxes are introduced within the lessons."
  },
  {
    "id": "system-design",
    "title": "System Design Fundamentals",
    "description": "The first complete service: requirements, the request path, data and replication, caching, safe retries, durable asynchronous work, and one end-to-end case study.",
    "category": "japan-career",
    "level": "Progressive reading course",
    "focusTopics": [
      "design"
    ],
    "japanNote": "A shorter path through the full System Design course. Continue there for consistency models, partitioning, object storage, real-time delivery, rate limiting, overload, disaster recovery, and three more case studies.",
    "phases": [
      {
        "title": "Chapter 1 · Requirements and the Request Path",
        "summary": "Turn a product request into targets and load estimates, follow one request to a durable commit, and spread traffic across replicas.",
        "objectives": [
          "design.foundations.requirements-capacity",
          "design.foundations.request-flow",
          "design.traffic.load-balancing"
        ]
      },
      {
        "title": "Chapter 2 · Data and Consistency",
        "summary": "Model data around its invariants and handle the replication lag that every read replica brings.",
        "objectives": [
          "design.foundations.data-model",
          "design.foundations.replication-consistency"
        ]
      },
      {
        "title": "Chapter 3 · Caching, Retries, and Async Work",
        "summary": "Cache without serving dangerous stale data, make retried writes safe, and hand work to a background worker without losing it.",
        "objectives": [
          "design.cache.freshness",
          "design.api.deduplicate-writes",
          "design.queues.delivery-guarantees"
        ]
      },
      {
        "title": "Chapter 4 · A Complete Design",
        "summary": "Combine the earlier lessons in one case study: ticket reservations during a flash sale.",
        "objectives": [
          "arch.interview.tradeoff-defense"
        ]
      }
    ],
    "objectives": [
      "design.foundations.requirements-capacity",
      "design.foundations.request-flow",
      "design.traffic.load-balancing",
      "design.foundations.data-model",
      "design.foundations.replication-consistency",
      "design.cache.freshness",
      "design.api.deduplicate-writes",
      "design.queues.delivery-guarantees",
      "arch.interview.tradeoff-defense"
    ],
    "project": "Design a reservation API and notification worker: requirements and capacity estimates, a request path, a concurrency-safe data model, a read consistency policy, caching rules, idempotent writes, and durable notification delivery.",
    "introduction": "This shorter course covers the ideas almost every backend design needs. It starts with requirements and load estimates and follows one request from DNS to a committed transaction, then spreads that traffic across replicas. It continues with modeling data around the facts that must never break, reading from replicas without surprising users, caching safely, making retried writes harmless, and handing work to background workers without losing it. A flash-sale reservation case study then puts all of it together in one design.",
    "assumedKnowledge": "Working experience building backend services: HTTP APIs, SQL and transactions, and indexes. System design terms such as SLO, replication lag, and idempotency key are defined where they first appear."
  }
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
export interface ReadingOrder {
  lessonIDs?: readonly string[];
  objectives?: readonly string[];
}

export function orderedLessons(state: Learning, course: ReadingOrder): Definition[] {
  return course.lessonIDs
    ? course.lessonIDs.flatMap(id => state.definitions.find(d => d.id === id) ?? [])
    : (course.objectives ?? []).flatMap(key => state.definitions.find(d => d.objectiveKey === key) ?? []);
}

/** Follow the last unfinished reading inside this sequence, then its first unread title. */
export function nextInSequence(state: Learning, lessons: readonly Definition[]): Definition | undefined {
  const progress = new Map(state.progress.map(p => [p.lessonID, p]));
  let resume: Definition | undefined;
  let first: Definition | undefined;
  for (const lesson of lessons) {
    const item = progress.get(lesson.id);
    if (item?.status === 'completed' || item?.status === 'dismissed') continue;
    first ??= lesson;
    if (item?.status === 'started' && (!resume ||
        (item.lastOpenedAt ?? '') > (progress.get(resume.id)?.lastOpenedAt ?? ''))) resume = lesson;
  }
  return resume ?? first;
}

export function nextLesson(state: Learning, workspace?: Workspace): Definition | undefined {
  const followed = workspace?.studyPlans.find(plan => plan.active)
    ?? learningPaths.find(p => p.id === workspace?.profile.pathID);
  if (followed) return nextInSequence(state, orderedLessons(state, followed));

  // Outside a course, open readings can be outside the discovery slots.
  const started = state.progress.filter(p => p.status === 'started')
    .flatMap(p => lessonDefinition(state, p.lessonID) ?? []);
  const slots = state.slots.flatMap(s => lessonDefinition(state, s.lessonID) ?? []);
  const preferred = slots.filter(d => workspace?.profile.topicIDs.includes(d.topicID));
  return nextInSequence(state, [...started, ...preferred, ...slots]);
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
  devops: /\b(devops|cloud|infrastructure as code)\b/i,
  cs: /\b(computer science|cpu caches?|false sharing|virtual memory|page faults?|tcp|bloom filters?|mvcc|write skew|write.ahead|wal|raft|consensus|fencing|causality|quorums?)\b/i,
  engineering: /\b(engineering|invariants?|linearizability|queueing|complexity|cost model\w*|partial failure|amortiz\w*)\b/i,
};
export function relatedLessons(state: Learning, value: string): Definition[] {
  if (value.trim().toLowerCase() === 'sql') return state.definitions.filter(d => ['perf.database.query-count', 'perf.database.index-access'].includes(d.objectiveKey));
  const normalized = value.toLowerCase().replace(/\bk8s\b/g, 'kubernetes').replace(/\bci\/cd\b/g, 'cicd');
  const words = normalized.match(/[a-z][a-z0-9+]{2,}/g) ?? [];
  const aliases: Record<string, string> = { 'devops.containers': 'docker containers', 'devops.delivery': 'delivery pipeline cicd', 'devops.aws': 'aws cloud iam' };
  const topicNames = new Map(state.topics.map(topic => [topic.id, topic.name]));
  return state.definitions.map(lesson => {
    const corpus = [lesson.title, lesson.objective, topicNames.get(lesson.topicID), lesson.subtopicID, lesson.objectiveKey, aliases[lesson.subtopicID]].join(' ').toLowerCase();
    const specific = words.filter(word => !['experience', 'knowledge', 'skills', 'with', 'have', 'your', 'profile', 'evidenced'].includes(word) && corpus.includes(word)).length;
    const topicMatch = topicTerms[lesson.topicID]?.test(value) ?? false;
    return { lesson, score: specific >= 1 ? specific + 2 + Number(topicMatch) : topicMatch ? 1 : 0 };
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score || a.lesson.id.localeCompare(b.lesson.id)).slice(0, 3).map(item => item.lesson);
}
export function jobSkillCandidates(job: TrackedJob): string[] {
  const source = job.job.title + ' ' + job.job.description;
  const skills: [string, RegExp][] = [['Go', /\b(go|golang)\b/i], ['Kotlin', /\b(kotlin|coroutines?|ktor)\b/i], ['Java', /\bjava\b/i],
    ['System design', /\b(system design|distributed systems)\b/i], ['Architecture', /\b(architecture|rfc|slo|migration|observability)\b/i],
    ['Performance', /\b(performance|profiling|latency)\b/i], ['Security', /\b(security|authorization|authentication)\b/i],
    ['Kubernetes', /\b(kubernetes|k8s)\b/i], ['Terraform', /\bterraform\b/i], ['AWS', /\baws\b/i], ['Docker', /\bdocker\b/i],
    ['React', /\breact\b/i], ['Python', /\bpython\b/i], ['SQL', /\bsql\b/i]];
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
