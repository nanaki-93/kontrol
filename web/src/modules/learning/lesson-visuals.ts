import { COMPUTER_SCIENCE_VISUALS } from './computer-science-visuals';
import { PRODUCTION_VISUALS } from './production-visuals';
import { DEEP_DIVE_VISUALS } from './deep-dive-visuals';
import { CAREER_VISUALS } from './career-visuals';

export interface VisualNode {
  id: string;
  title: string;
  detail: string;
  column: number;
  row: number;
}
export interface VisualEdge { from: string; to: string; label: string; dashed?: boolean }
export interface LessonVisual {
  title: string;
  caption: string;
  nodes: VisualNode[];
  edges: VisualEdge[];
}
const node = (id: string, title: string, detail: string, column: number, row: number): VisualNode => ({ id, title, detail, column, row });
const edge = (from: string, to: string, label: string, dashed = false): VisualEdge => ({ from, to, label, dashed });

// Explicit relationships for these authored lessons, independent of prose ordering.
// Dashed arrows show a delayed, conditional, or feedback relationship named by its label.
export const LESSON_VISUALS: Record<string, LessonVisual> = {
  ...PRODUCTION_VISUALS,
  ...COMPUTER_SCIENCE_VISUALS,
  ...DEEP_DIVE_VISUALS,
  ...CAREER_VISUALS,
  'design.foundations.requirements-capacity': {
    title: 'From product requirements to a measured baseline',
    caption: 'Split reads and writes before estimating load. Numbers are teaching assumptions, not measured throughput.',
    nodes: [
      node('users', '100,000 daily users', 'Ask what users need to do and what failure they can tolerate.', 1, 0),
      node('reads', '20 reads per user/day', '2,000,000 reads/day ÷ 86,400 ≈ 23.1 average RPS; at 10× peak ≈ 231 RPS.', 0, 1),
      node('writes', '2 writes per user/day', '200,000 writes/day ≈ 23.1 peak write RPS at 10× average; 1,000 bytes each gives 200 MB raw/day.', 2, 1),
      node('baseline', 'API + transactional DB', 'Use the load estimate and no-double-booking invariant to propose a small baseline. Measure contention before adding infrastructure.', 1, 2),
    ],
    edges: [edge('users', 'reads', 'read workload'), edge('users', 'writes', 'write workload'), edge('reads', 'baseline', 'latency + volume'), edge('writes', 'baseline', 'durability + volume')],
  },
  'design.foundations.request-flow': {
    title: 'Synchronous request, asynchronous notification',
    caption: 'The database is the durable boundary. The outbox dispatcher decouples a committed reservation from email delivery.',
    nodes: [
      node('client', 'Client', 'Sends a keyed request over HTTPS; a timeout may leave the outcome uncertain.', 0, 0),
      node('edge', 'HTTPS edge', 'Terminates or forwards TLS and routes traffic. Authorization still belongs at application boundaries.', 1, 0),
      node('api', 'Reservation API', 'Replaceable application replicas contain modules; local memory is not authoritative.', 2, 0),
      node('db', 'Database + outbox', 'Commit the reservation and durable delivery intent atomically, including the idempotency outcome.', 2, 1),
      node('queue', 'Dispatcher + queue', 'Dispatch committed outbox records with retry and duplicate handling.', 1, 1),
      node('worker', 'Notification worker', 'Consumes delivery work; downstream email failure does not erase a reservation.', 0, 1),
    ],
    edges: [edge('client', 'edge', 'HTTPS'), edge('edge', 'api', 'route'), edge('api', 'db', 'transaction'), edge('db', 'queue', 'after commit', true), edge('queue', 'worker', 'delivery')],
  },
  'design.foundations.data-model': {
    title: 'Data model: ownership and concurrency constraints',
    caption: 'Arrows identify conceptual relationships and protections, rather than a temporal execution order. The example assumes seats are permanently booked.',
    nodes: [
      node('customer', 'Customer', 'One customer can own many reservations. A real schema may add a foreign key to the customer table.', 0, 0),
      node('reservation', 'Reservation', 'Primary key id; non-null customer_id, event_id, seat_no, and created_at.', 1, 0),
      node('seat', 'Event + seat', 'UNIQUE(event_id, seat_no) rejects concurrent bookings of the same seat.', 2, 0),
      node('timeline', 'Customer timeline index', '(customer_id, created_at DESC) supports the bounded list; add an id tie-breaker for stable cursor pagination.', 1, 1),
    ],
    edges: [edge('customer', 'reservation', '1 owns many'), edge('reservation', 'seat', 'unique pair'), edge('reservation', 'timeline', 'read access path')],
  },
  'design.foundations.replication-consistency': {
    title: 'Primary commit and delayed replica replay',
    caption: 'The dashed replication arrow can lag. A read from the replica can observe older state even after the client receives a successful write response.',
    nodes: [
      node('client', 'Client', 'Receives success after primary commit; its next read still needs an explicit consistency policy.', 0, 0),
      node('primary', 'Primary database', 'Owns writes in this example. The confirmation path reads the authoritative writer.', 1, 0),
      node('replica', 'Async read replica', 'Replays changes later; independent failover and backup policies remain necessary.', 2, 0),
      node('confirm', 'Confirmation read', 'Requires the just-committed result. Route appropriately or return committed state in the write response.', 1, 1),
      node('browse', 'Catalog read', 'May use stale data only when the product contract permits it.', 2, 1),
    ],
    edges: [edge('client', 'primary', 'write + commit'), edge('primary', 'replica', 'replay later', true), edge('confirm', 'primary', 'current result'), edge('browse', 'replica', 'stale allowed')],
  },
  'devops.network.request-diagnosis': {
    title: 'Locate the boundary before increasing a timeout',
    caption: 'A response at a later layer is evidence that earlier work succeeded for that request. It does not establish another caller’s route or permissions.',
    nodes: [
      node('dns', 'DNS lookup', 'Resolve the intended name from the actual caller environment; compare split-DNS answers.', 0, 0),
      node('tcp', 'TCP connection', 'Check address, route, firewall, listener, and connection budget.', 1, 0),
      node('tls', 'TLS handshake', 'Validate certificate identity and trust. Do not disable verification to hide a configuration problem.', 2, 0),
      node('http', 'HTTP response', 'Identify status, first-byte latency, and the component that responded.', 2, 1),
      node('dependency', 'Application dependency', 'Correlate request timing with downstream pool waits, errors, and saturation.', 1, 1),
    ],
    edges: [edge('dns', 'tcp', 'resolved address'), edge('tcp', 'tls', 'connection open'), edge('tls', 'http', 'secure request'), edge('http', 'dependency', 'trace slow work')],
  },
  'devops.containers.image-lifecycle': {
    title: 'One image, replaceable runtime, external durable state',
    caption: 'Build output and running state have different owners. Replacement should preserve the records users depend on.',
    nodes: [
      node('build', 'Build + test', 'Compile the application and verify its contract before packaging.', 0, 0),
      node('image', 'Image digest', 'Identifies the artifact promoted through environments. Rebuild intentionally for dependency updates.', 1, 0),
      node('runtime', 'Non-root container', 'Receives runtime configuration and secrets, serves traffic, and logs to stdout/stderr.', 2, 0),
      node('data', 'Durable data store', 'Owns uploads and authoritative records independently of the container lifecycle.', 2, 1),
      node('shutdown', 'Bounded shutdown', 'On SIGTERM stop new work, drain owned requests, then exit within the grace period.', 1, 1),
    ],
    edges: [edge('build', 'image', 'package'), edge('image', 'runtime', 'start instance'), edge('runtime', 'data', 'persist records'), edge('runtime', 'shutdown', 'SIGTERM', true)],
  },
  'devops.aws.network-identity': {
    title: 'AWS: network reachability and workload identity',
    caption: 'Solid arrows are network paths. The dashed arrow represents temporary workload credentials; it is a separate permission boundary.',
    nodes: [
      node('edge', 'Public HTTPS ALB', 'Accepts public traffic and forwards only to the intended application target.', 0, 0),
      node('api', 'Private application', 'Allows inbound application traffic from the edge; limits dependency egress.', 1, 0),
      node('db', 'Private database', 'Allows the required database port from the application security group.', 2, 0),
      node('role', 'Workload IAM role', 'Issues scoped temporary credentials using the platform identity mechanism.', 1, 1),
      node('objects', 'Receipt object storage', 'Requires both a network path and authorized actions on the intended prefix.', 2, 1),
    ],
    edges: [edge('edge', 'api', 'API port'), edge('api', 'db', 'DB port'), edge('role', 'api', 'credentials', true), edge('api', 'objects', 'authorized write')],
  },
  'devops.kubernetes.workloads-services': {
    title: 'Kubernetes ownership differs from traffic routing',
    caption: 'The top row is controller ownership. The bottom path shows a Service selecting ready Pod endpoints by labels.',
    nodes: [
      node('deploy', 'Deployment', 'Declares a desired stateless workload and rollout policy.', 0, 0),
      node('rs', 'ReplicaSet', 'Maintains the required number of Pods for its selector.', 1, 0),
      node('pods', 'Replaceable Pods', 'Carry app: reservations labels and listen on port 8080. Their IPs can change.', 2, 0),
      node('caller', 'In-cluster caller', 'Resolves the reservations Service name and connects to port 80.', 0, 1),
      node('service', 'Service :80', 'Selects matching ready endpoints and routes to targetPort 8080; does not own Pod replacement.', 1, 1),
    ],
    edges: [edge('deploy', 'rs', 'owns'), edge('rs', 'pods', 'maintains'), edge('caller', 'service', 'stable name'), edge('service', 'pods', 'selector + ready')],
  },
  'devops.kubernetes.probes-rollouts': {
    title: 'Health checks answer three different questions',
    caption: 'Startup success enables the other probes. Readiness affects normal Service traffic; liveness can restart a stuck container.',
    nodes: [
      node('start', 'Application starts', 'Warmup may take 70 seconds. Measure the startup distribution.', 1, 0),
      node('startup', 'Startup probe', 'Example: 24 failures at 5-second periods provide roughly 120 seconds of startup allowance.', 1, 1),
      node('ready', 'Readiness', 'Can this Pod serve its intended traffic? Failure removes it from normal ready endpoints.', 0, 2),
      node('live', 'Liveness', 'Is the local process stuck in a condition that restarting can fix? Avoid remote dependencies.', 2, 2),
    ],
    edges: [edge('start', 'startup', 'warmup window'), edge('startup', 'ready', 'after success'), edge('startup', 'live', 'after success')],
  },
  'devops.kubernetes.resources-scaling': {
    title: 'Scaling the API multiplies its connection pools',
    caption: 'Pool capacity is allocated even when CPU is low. Include rollout surge and operational reserve before raising replica limits.',
    nodes: [
      node('api', '10 API Pods × 12', 'At the HPA maximum, the API alone allocates 120 database connections.', 0, 0),
      node('surge', '1 surge Pod × 12', 'A rollout can add another 12 connections beyond the steady maximum.', 1, 0),
      node('other', 'Workers 20 + reserve 20', 'Background consumers and operational tasks share the same database budget.', 2, 0),
      node('db', '172 / 180 connections', 'The assumed safe budget has only 8 connections of remaining headroom. Measure throughput and wait time.', 1, 1),
    ],
    edges: [edge('api', 'db', '120'), edge('surge', 'db', '12'), edge('other', 'db', '40')],
  },
  'devops.terraform.plan-review': {
    title: 'Terraform: desired configuration meets real resources',
    caption: 'The plan proposes changes using configuration, state, and provider observations. It remains a sensitive artifact tied to one context.',
    nodes: [
      node('config', 'Configuration + modules', 'Desired resources and explicit reusable interfaces, versioned with provider selections.', 0, 0),
      node('plan', 'Saved plan', 'Review actions, replacements, access changes, and the intended account/environment.', 1, 0),
      node('review', 'Review + authorization', 'Bind the decision to a source revision, protected artifact, environment, and freshness policy.', 2, 0),
      node('state', 'State + provider', 'State maps resource addresses to real objects; the provider reads service APIs.', 1, 1),
      node('apply', 'Apply approved artifact', 'Use the authorized saved plan in the same intended context; do not silently re-plan.', 2, 1),
    ],
    edges: [edge('config', 'plan', 'desired state'), edge('state', 'plan', 'observations'), edge('plan', 'review', 'inspect diff'), edge('review', 'apply', 'same plan')],
  },
  'devops.terraform.state-drift': {
    title: 'State ownership and deliberate drift reconciliation',
    caption: 'A console hotfix changes the real object. Refresh-only updates Terraform observations, while keeping the hotfix requires reviewing configuration too.',
    nodes: [
      node('config', 'Versioned configuration', 'The declared source of intended capacity and permissions.', 0, 0),
      node('state', 'Remote state + lock', 'One writer per state; restrict readers, encrypt, and keep recoverable versions.', 1, 0),
      node('real', 'Real infrastructure', 'May drift when incident responders make a console change.', 2, 0),
      node('decision', 'Review the hotfix', 'Either restore the declaration or update the declaration intentionally and re-plan.', 1, 1),
    ],
    edges: [edge('config', 'state', 'resource mapping'), edge('real', 'state', 'refresh observes', true), edge('real', 'decision', 'drift detected'), edge('decision', 'config', 'reconcile intent')],
  },
  'devops.delivery.artifact-promotion': {
    title: 'Release the artifact that staging actually verified',
    caption: 'The source revision and digest travel with the release. Short-lived deployment identity and observation are separate release controls.',
    nodes: [
      node('build', 'Build + test once', 'Produce an immutable artifact and record the source revision and provenance.', 0, 0),
      node('stage', 'Staging: digest A', 'Check behavior and migration compatibility using the release artifact.', 1, 0),
      node('prod', 'Production: digest A', 'Promote the same digest after the required environment decision.', 2, 0),
      node('identity', 'Scoped OIDC identity', 'Restrict trusted repository/environment claims and issue temporary deployment credentials.', 1, 1),
      node('observe', 'Observe user signals', 'Continue, pause, or roll back using agreed thresholds and schema compatibility.', 2, 1),
    ],
    edges: [edge('build', 'stage', 'same artifact'), edge('stage', 'prod', 'approve + promote'), edge('identity', 'prod', 'temporary role', true), edge('prod', 'observe', 'verify outcome')],
  },
  'devops.operations.signals-runbooks': {
    title: 'User symptoms guide investigation and recovery',
    caption: 'Use traces and logs for context, metrics for bounded aggregates, and a runbook for the decision and owner. The return arrow is verification.',
    nodes: [
      node('users', 'User success + latency', 'Measure eligible outcomes and a service-wide latency distribution.', 0, 0),
      node('evidence', 'Correlated evidence', 'Compare release timing, dependency errors, pool waits, and queue age. Keep metric labels bounded.', 1, 0),
      node('decision', 'Incident owner', 'Chooses an evidence-based, bounded mitigation and records a timeline.', 2, 0),
      node('recover', 'Verify recovery', 'Check user outcomes and backlog behavior over an agreed observation interval.', 1, 1),
    ],
    edges: [edge('users', 'evidence', 'symptom'), edge('evidence', 'decision', 'localize cause'), edge('decision', 'recover', 'mitigate'), edge('recover', 'users', 'recheck promise', true)],
  },
};
