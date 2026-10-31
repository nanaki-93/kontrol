import type { LessonVisual } from './lesson-visuals';

// Catalog v9 deep dives: runtimes, JVM internals, data correctness, and Kubernetes operations. Dashed edges are conditional or delayed as labeled.
export const DEEP_DIVE_VISUALS: Record<string, LessonVisual> = {
  "design.messaging.kafka-consumer-groups": {
    "title": "Partitions, group ownership, and commits",
    "caption": "Follow a record from the keyed append through the owning member's database transaction to the committed offset that the next owner resumes from.",
    "nodes": [
      {
        "id": "producer",
        "title": "Idempotent producer",
        "detail": "Hashes the key to choose a partition. The broker deduplicates the producer's own retries by producer ID and sequence.",
        "column": 0,
        "row": 0
      },
      {
        "id": "partition",
        "title": "Partition log",
        "detail": "Append-only and ordered within the partition only. Records stay for the retention period after being read.",
        "column": 1,
        "row": 0
      },
      {
        "id": "member",
        "title": "Owning group member",
        "detail": "The only member of its group reading this partition; polls a batch, applies it, then commits.",
        "column": 2,
        "row": 0
      },
      {
        "id": "coordinator",
        "title": "Group coordinator",
        "detail": "Assigns partitions and rebalances on join, leave, missed heartbeats, or a poll interval exceeded.",
        "column": 1,
        "row": 1
      },
      {
        "id": "db",
        "title": "DB effect + event claim",
        "detail": "One local transaction applies the effect and inserts a unique event-id claim, so redelivery is a no-op.",
        "column": 2,
        "row": 1
      },
      {
        "id": "offset",
        "title": "Committed offset",
        "detail": "The next offset to read for the group; the restart point for whichever member owns the partition next.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "producer",
        "to": "partition",
        "label": "appends by key hash",
        "dashed": false
      },
      {
        "from": "partition",
        "to": "member",
        "label": "fetched by owner",
        "dashed": false
      },
      {
        "from": "coordinator",
        "to": "member",
        "label": "assigns partitions",
        "dashed": false
      },
      {
        "from": "member",
        "to": "db",
        "label": "applies once",
        "dashed": false
      },
      {
        "from": "db",
        "to": "offset",
        "label": "commit only after DB commit",
        "dashed": false
      },
      {
        "from": "offset",
        "to": "coordinator",
        "label": "resume point after rebalance",
        "dashed": true
      }
    ]
  },
  "design.transactions.sagas": {
    "title": "Orchestrated booking saga",
    "caption": "The orchestrator drives a compensable hold, a pivot payment, and a retryable confirm; dashed edges are the timeout path that must be resolved before any compensation.",
    "nodes": [
      {
        "id": "orch",
        "title": "Orchestrator state row",
        "detail": "One versioned row per saga; each reply is one local transaction that also writes the next outbox command.",
        "column": 1,
        "row": 0
      },
      {
        "id": "hold",
        "title": "Seat hold (compensable)",
        "detail": "Writes HELD as a semantic lock keyed by the saga id; other requests treat it as unavailable.",
        "column": 0,
        "row": 1
      },
      {
        "id": "pay",
        "title": "Payment capture (pivot)",
        "detail": "Point of no return. Uses the idempotency key sagaId/pay so a resend cannot charge twice.",
        "column": 1,
        "row": 1
      },
      {
        "id": "confirm",
        "title": "Confirm seats (retryable)",
        "detail": "Must eventually succeed after the pivot; the hold guarantees the seats are still available.",
        "column": 2,
        "row": 1
      },
      {
        "id": "release",
        "title": "Release seats",
        "detail": "Compensation: a forward, idempotent action remembered by hold id so a late hold is rejected.",
        "column": 0,
        "row": 2
      },
      {
        "id": "unknown",
        "title": "Payment outcome unknown",
        "detail": "A timeout is not a decline. Query or retry with the same key; escalate to manual review after a deadline.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "orch",
        "to": "hold",
        "label": "HoldSeats",
        "dashed": false
      },
      {
        "from": "orch",
        "to": "pay",
        "label": "CapturePayment",
        "dashed": false
      },
      {
        "from": "pay",
        "to": "confirm",
        "label": "captured",
        "dashed": false
      },
      {
        "from": "pay",
        "to": "release",
        "label": "declined",
        "dashed": false
      },
      {
        "from": "pay",
        "to": "unknown",
        "label": "timed out",
        "dashed": true
      },
      {
        "from": "unknown",
        "to": "orch",
        "label": "status with same key",
        "dashed": true
      }
    ]
  },
  "design.data.cdc-read-models": {
    "title": "From commit log to search index",
    "caption": "Changes flow clockwise from the service's commit to the versioned sink; the dashed edge is the read path that falls back to the database while the index lags.",
    "nodes": [
      {
        "id": "svc",
        "title": "Service transaction",
        "detail": "Commits the row with an incremented version column and never calls the index directly.",
        "column": 0,
        "row": 0
      },
      {
        "id": "log",
        "title": "WAL or binlog",
        "detail": "Commit-ordered log. A replication slot retains WAL until the connector confirms it.",
        "column": 1,
        "row": 0
      },
      {
        "id": "dbz",
        "title": "Debezium connector",
        "detail": "Decodes committed row changes into before/after events keyed by primary key; at-least-once.",
        "column": 2,
        "row": 0
      },
      {
        "id": "topic",
        "title": "Kafka change topic",
        "detail": "Records are keyed by primary key, so each row's changes stay in one partition, in order; deletes add a tombstone.",
        "column": 2,
        "row": 1
      },
      {
        "id": "sink",
        "title": "Versioned sink",
        "detail": "Writes only when the row version is newer; a 409 conflict means the change is already applied.",
        "column": 1,
        "row": 1
      },
      {
        "id": "index",
        "title": "Index behind alias",
        "detail": "Searchable after refresh; rebuilt as a new index and switched with an atomic alias change.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "svc",
        "to": "log",
        "label": "commit appends",
        "dashed": false
      },
      {
        "from": "log",
        "to": "dbz",
        "label": "logical decoding",
        "dashed": false
      },
      {
        "from": "dbz",
        "to": "topic",
        "label": "publishes changes",
        "dashed": false
      },
      {
        "from": "topic",
        "to": "sink",
        "label": "consumed in key order",
        "dashed": false
      },
      {
        "from": "sink",
        "to": "index",
        "label": "external-version upsert",
        "dashed": false
      },
      {
        "from": "index",
        "to": "svc",
        "label": "lagging reads fall back",
        "dashed": true
      }
    ]
  },
  "cs.database.isolation-levels": {
    "title": "Where each engine stops anomalies",
    "caption": "The top row reads left to right as stronger PostgreSQL levels; the middle row is InnoDB's lock-based path, and both paths end in a whole-transaction retry.",
    "nodes": [
      {
        "id": "rc",
        "title": "PG Read Committed",
        "detail": "Snapshot per statement. UPDATE re-checks WHERE on the newest version, so app-side read-modify-write loses updates.",
        "column": 0,
        "row": 0
      },
      {
        "id": "rr",
        "title": "PG Repeatable Read",
        "detail": "Snapshot per transaction, no phantoms. Updating a row changed since the snapshot raises 40001.",
        "column": 1,
        "row": 0
      },
      {
        "id": "ser",
        "title": "PG Serializable (SSI)",
        "detail": "Non-blocking predicate locks track dependencies; unsafe patterns, including write skew, abort with 40001.",
        "column": 2,
        "row": 0
      },
      {
        "id": "inno",
        "title": "InnoDB Repeatable Read",
        "detail": "Plain SELECT reads a snapshot; UPDATE, DELETE and locking reads act on the latest committed rows.",
        "column": 0,
        "row": 1
      },
      {
        "id": "locks",
        "title": "Next-key and gap locks",
        "detail": "Block inserts into scanned ranges. Gap locks coexist, so check-then-insert can deadlock.",
        "column": 1,
        "row": 1
      },
      {
        "id": "retry",
        "title": "Whole-transaction retry",
        "detail": "Needed after 40001 or a deadlock: rerun reads and decisions, not just the failed statement.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "rc",
        "to": "rr",
        "label": "lost update becomes 40001",
        "dashed": false
      },
      {
        "from": "rr",
        "to": "ser",
        "label": "write skew becomes 40001",
        "dashed": false
      },
      {
        "from": "ser",
        "to": "retry",
        "label": "abort requires",
        "dashed": false
      },
      {
        "from": "inno",
        "to": "locks",
        "label": "locking reads take",
        "dashed": false
      },
      {
        "from": "locks",
        "to": "retry",
        "label": "deadlock victim needs",
        "dashed": true
      },
      {
        "from": "inno",
        "to": "rc",
        "label": "same silent lost update",
        "dashed": true
      }
    ]
  },
  "devops.kubernetes.graceful-rollouts": {
    "title": "The termination race",
    "caption": "Read from the deletion on the left: the upper path is the node shutting the container down, the lower path is traffic being withdrawn, and the lower path should finish before the listener closes.",
    "nodes": [
      {
        "id": "del",
        "title": "Pod deleted",
        "detail": "A rollout step, scale-down, or admitted eviction sets a deletion timestamp and a grace deadline.",
        "column": 0,
        "row": 1
      },
      {
        "id": "pre",
        "title": "kubelet runs preStop",
        "detail": "The sleep or exec hook runs first; the grace countdown is already running.",
        "column": 1,
        "row": 0
      },
      {
        "id": "term",
        "title": "SIGTERM, app drains",
        "detail": "The server stops accepting, finishes in-flight work, and exits before the deadline.",
        "column": 2,
        "row": 0
      },
      {
        "id": "kill",
        "title": "SIGKILL at deadline",
        "detail": "Anything still running when terminationGracePeriodSeconds expires is killed.",
        "column": 2,
        "row": 1
      },
      {
        "id": "eps",
        "title": "Endpoint marked not ready",
        "detail": "The EndpointSlice keeps the endpoint with ready=false and terminating=true.",
        "column": 1,
        "row": 2
      },
      {
        "id": "route",
        "title": "Routers converge",
        "detail": "kube-proxy, gateways, meshes, and cloud load balancers stop new connections, each on its own schedule.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "del",
        "to": "pre",
        "label": "starts node shutdown",
        "dashed": false
      },
      {
        "from": "pre",
        "to": "term",
        "label": "hook completes",
        "dashed": false
      },
      {
        "from": "term",
        "to": "kill",
        "label": "if still running",
        "dashed": true
      },
      {
        "from": "del",
        "to": "eps",
        "label": "starts endpoint update",
        "dashed": false
      },
      {
        "from": "eps",
        "to": "route",
        "label": "watched asynchronously",
        "dashed": true
      },
      {
        "from": "route",
        "to": "term",
        "label": "should finish first",
        "dashed": true
      }
    ]
  },
  "devops.kubernetes.autoscaling": {
    "title": "From metrics to replicas",
    "caption": "Follow the loop left to right: metrics become a proposal, the proposal is smoothed and limited, and the new replica count feeds back into the metrics after Pods start.",
    "nodes": [
      {
        "id": "m",
        "title": "Metrics APIs",
        "detail": "Metrics Server for CPU and memory, adapters for custom and external metrics, read every 15 seconds.",
        "column": 0,
        "row": 1
      },
      {
        "id": "f",
        "title": "Ratio per metric",
        "detail": "ceil(current replicas x current / target) for each metric; the largest proposal wins.",
        "column": 1,
        "row": 0
      },
      {
        "id": "t",
        "title": "Tolerance check",
        "detail": "A ratio within 0.1 of 1.0 means no change; per-HPA tolerance is configurable on newer clusters.",
        "column": 1,
        "row": 1
      },
      {
        "id": "w",
        "title": "Window and policies",
        "detail": "Stabilization picks the highest or lowest recent proposal; policies cap change per period.",
        "column": 1,
        "row": 2
      },
      {
        "id": "r",
        "title": "Deployment replicas",
        "detail": "The HPA writes spec.replicas, clamped to minReplicas and maxReplicas.",
        "column": 2,
        "row": 1
      },
      {
        "id": "n",
        "title": "Pending Pods, new nodes",
        "detail": "Pods that do not fit stay Pending until a node autoscaler adds capacity from requests.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "m",
        "to": "f",
        "label": "averaged per Pod",
        "dashed": false
      },
      {
        "from": "f",
        "to": "t",
        "label": "proposal",
        "dashed": false
      },
      {
        "from": "t",
        "to": "w",
        "label": "outside tolerance",
        "dashed": false
      },
      {
        "from": "w",
        "to": "r",
        "label": "bounded change",
        "dashed": false
      },
      {
        "from": "r",
        "to": "n",
        "label": "if nodes are full",
        "dashed": true
      },
      {
        "from": "r",
        "to": "m",
        "label": "new Pods change load",
        "dashed": true
      }
    ]
  },
  "devops.kubernetes.networking": {
    "title": "Two paths to an orders Pod",
    "caption": "The top row is an external request through Gateway API; the bottom row is an in-cluster call through DNS and the ClusterIP; both end at a Pod whose NetworkPolicy must admit the connection.",
    "nodes": [
      {
        "id": "ext",
        "title": "External client",
        "detail": "Resolves api.example.com to the Gateway's address and connects to a listener.",
        "column": 0,
        "row": 0
      },
      {
        "id": "gw",
        "title": "Gateway and HTTPRoute",
        "detail": "The listener accepts the route; host and path matching pick weighted backendRefs.",
        "column": 1,
        "row": 0
      },
      {
        "id": "eps",
        "title": "EndpointSlices",
        "detail": "Ready Pod IPs and ports for each Service selector, maintained by the control plane.",
        "column": 1,
        "row": 1
      },
      {
        "id": "pod",
        "title": "orders Pod on 8080",
        "detail": "Its NetworkPolicies decide whether the incoming connection is admitted.",
        "column": 2,
        "row": 1
      },
      {
        "id": "caller",
        "title": "Caller Pod and CoreDNS",
        "detail": "orders resolves to orders.shop.svc.cluster.local and then to the ClusterIP.",
        "column": 0,
        "row": 2
      },
      {
        "id": "cip",
        "title": "ClusterIP rules",
        "detail": "kube-proxy or an eBPF data plane rewrites each new connection to one ready Pod IP.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "ext",
        "to": "gw",
        "label": "connects to listener",
        "dashed": false
      },
      {
        "from": "gw",
        "to": "eps",
        "label": "resolves backendRefs",
        "dashed": false
      },
      {
        "from": "caller",
        "to": "cip",
        "label": "connects to ClusterIP",
        "dashed": false
      },
      {
        "from": "cip",
        "to": "eps",
        "label": "translates using",
        "dashed": false
      },
      {
        "from": "eps",
        "to": "pod",
        "label": "selects a Pod IP",
        "dashed": false
      }
    ]
  },
  "devops.observability.prometheus-metrics": {
    "title": "From samples to alerts",
    "caption": "Read along the top row first: samples are scraped and turned into per-series rates, which then either aggregate into a service-wide quantile or feed the burn-rate ratio.",
    "nodes": [
      {
        "id": "app",
        "title": "App exposes /metrics",
        "detail": "Counters, gauges, and histogram buckets for one process, with bounded labels.",
        "column": 0,
        "row": 0
      },
      {
        "id": "scrape",
        "title": "Scrape adds job, instance",
        "detail": "Each pull appends one sample per series and records up and scrape duration.",
        "column": 1,
        "row": 0
      },
      {
        "id": "rate",
        "title": "rate() per series",
        "detail": "Per-second increase with reset correction and window-edge extrapolation.",
        "column": 2,
        "row": 0
      },
      {
        "id": "sum",
        "title": "sum by (le) across Pods",
        "detail": "Adds compatible bucket rates into one service-wide histogram.",
        "column": 2,
        "row": 1
      },
      {
        "id": "q",
        "title": "histogram_quantile once",
        "detail": "Linear interpolation inside one bucket; error bounded by that bucket's width.",
        "column": 2,
        "row": 2
      },
      {
        "id": "burn",
        "title": "Burn-rate rules",
        "detail": "Error ratio over a long and a short window compared with 14.4x or 6x the budget.",
        "column": 1,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "app",
        "to": "scrape",
        "label": "pulled over HTTP",
        "dashed": false
      },
      {
        "from": "scrape",
        "to": "rate",
        "label": "stored as series",
        "dashed": false
      },
      {
        "from": "rate",
        "to": "sum",
        "label": "then aggregate",
        "dashed": false
      },
      {
        "from": "sum",
        "to": "q",
        "label": "estimate quantile",
        "dashed": false
      },
      {
        "from": "rate",
        "to": "burn",
        "label": "summed into ratios",
        "dashed": false
      }
    ]
  },
  "go.runtime.scheduler": {
    "title": "How goroutines reach a CPU",
    "caption": "Follow a goroutine from creation through a P's queue to a running thread; dashed edges are periodic or conditional runtime interventions.",
    "nodes": [
      {
        "id": "g",
        "title": "Runnable goroutine (G)",
        "detail": "Created by a go statement or woken from a wait; it needs a P before it can run Go code.",
        "column": 0,
        "row": 0
      },
      {
        "id": "lrq",
        "title": "P: runnext + local queue",
        "detail": "One per GOMAXPROCS slot; a 256-entry ring owned by the P and stolen from in halves by idle Ps.",
        "column": 1,
        "row": 0
      },
      {
        "id": "m",
        "title": "M: OS thread",
        "detail": "Runs Go code only while holding a P; the kernel schedules it onto a CPU.",
        "column": 2,
        "row": 0
      },
      {
        "id": "grq",
        "title": "Global run queue",
        "detail": "Shared, lock-protected queue for overflow and preempted goroutines.",
        "column": 1,
        "row": 1
      },
      {
        "id": "np",
        "title": "Netpoller (epoll/kqueue)",
        "detail": "Holds goroutines parked on sockets and reports which ones became ready.",
        "column": 0,
        "row": 1
      },
      {
        "id": "sysmon",
        "title": "sysmon thread",
        "detail": "Runs without a P; preempts goroutines after about 10 ms and retakes Ps stuck in system calls.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "g",
        "to": "lrq",
        "label": "go f() enqueues",
        "dashed": false
      },
      {
        "from": "lrq",
        "to": "m",
        "label": "M with the P runs it",
        "dashed": false
      },
      {
        "from": "m",
        "to": "grq",
        "label": "preempted G requeued",
        "dashed": true
      },
      {
        "from": "grq",
        "to": "lrq",
        "label": "checked every 61 ticks",
        "dashed": true
      },
      {
        "from": "np",
        "to": "lrq",
        "label": "readied Gs injected",
        "dashed": false
      },
      {
        "from": "sysmon",
        "to": "m",
        "label": "signals or retakes P",
        "dashed": true
      }
    ]
  },
  "go.generics.type-constraints": {
    "title": "From type parameter to machine code",
    "caption": "Read left to right for compile-time checking, then down for how the gc compiler emits shared code plus per-instantiation dictionaries.",
    "nodes": [
      {
        "id": "params",
        "title": "Type parameter list",
        "detail": "Names placeholders such as [K comparable, V any] and the constraint each must satisfy.",
        "column": 0,
        "row": 0
      },
      {
        "id": "set",
        "title": "Constraint type set",
        "detail": "Methods, unions and ~T terms; an operation compiles only if valid for every member.",
        "column": 1,
        "row": 0
      },
      {
        "id": "inst",
        "title": "Instantiation",
        "detail": "Explicit, as in New[UserID, *User], or inferred from function arguments, then checked against constraints.",
        "column": 2,
        "row": 0
      },
      {
        "id": "shape",
        "title": "GC-shape body",
        "detail": "One compiled body per GC shape; all pointer type arguments share a shape.",
        "column": 1,
        "row": 1
      },
      {
        "id": "dict",
        "title": "Dictionary",
        "detail": "Hidden argument holding type descriptors, sub-dictionaries and itabs for type-dependent operations.",
        "column": 2,
        "row": 1
      },
      {
        "id": "iface",
        "title": "Plain interface value",
        "detail": "Run-time dispatch for values whose concrete type varies; often the simpler design.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "params",
        "to": "set",
        "label": "constrained by",
        "dashed": false
      },
      {
        "from": "set",
        "to": "inst",
        "label": "checked at",
        "dashed": false
      },
      {
        "from": "inst",
        "to": "shape",
        "label": "compiled to",
        "dashed": false
      },
      {
        "from": "inst",
        "to": "dict",
        "label": "supplies",
        "dashed": false
      },
      {
        "from": "dict",
        "to": "shape",
        "label": "consulted at run time",
        "dashed": true
      },
      {
        "from": "iface",
        "to": "set",
        "label": "basic interfaces can constrain",
        "dashed": true
      }
    ]
  },
  "cs.runtime.garbage-collection": {
    "title": "Concurrent tri-color marking",
    "caption": "Objects move from white to grey to black as marking proceeds; the dashed edge is the barrier work the running program performs to keep that progress correct.",
    "nodes": [
      {
        "id": "roots",
        "title": "Roots",
        "detail": "Globals, goroutine or thread stacks, and registers: where tracing starts.",
        "column": 0,
        "row": 0
      },
      {
        "id": "grey",
        "title": "Grey: reached, unscanned",
        "detail": "Work queue of objects whose outgoing pointers still need scanning.",
        "column": 1,
        "row": 0
      },
      {
        "id": "black",
        "title": "Black: scanned",
        "detail": "Reachable and fully scanned; under the strong invariant it never points to a white object.",
        "column": 2,
        "row": 0
      },
      {
        "id": "white",
        "title": "White: not yet reached",
        "detail": "Anything still white when marking ends is garbage.",
        "column": 1,
        "row": 1
      },
      {
        "id": "barrier",
        "title": "Write barrier",
        "detail": "Compiler-inserted code on pointer writes during marking that shades the affected objects grey.",
        "column": 0,
        "row": 1
      },
      {
        "id": "reclaim",
        "title": "Sweep or evacuate",
        "detail": "Go sweeps white slots in place; G1 and ZGC copy live objects out of selected regions.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "roots",
        "to": "grey",
        "label": "shaded first",
        "dashed": false
      },
      {
        "from": "grey",
        "to": "black",
        "label": "scanned",
        "dashed": false
      },
      {
        "from": "white",
        "to": "grey",
        "label": "shaded when found",
        "dashed": false
      },
      {
        "from": "barrier",
        "to": "grey",
        "label": "shades on pointer write",
        "dashed": true
      },
      {
        "from": "white",
        "to": "reclaim",
        "label": "reclaimed after marking",
        "dashed": false
      }
    ]
  },
  "cs.os.io-multiplexing": {
    "title": "A parked socket read",
    "caption": "Follow one read from the task's call to EAGAIN, parking, kernel readiness and the retry; the dashed edge closes the loop when the task resumes.",
    "nodes": [
      {
        "id": "task",
        "title": "Goroutine or virtual thread",
        "detail": "Calls a blocking-style read on a socket.",
        "column": 0,
        "row": 0
      },
      {
        "id": "read",
        "title": "Non-blocking read(2)",
        "detail": "The runtime reads an O_NONBLOCK socket; an empty buffer returns EAGAIN.",
        "column": 1,
        "row": 0
      },
      {
        "id": "park",
        "title": "Task parked",
        "detail": "The task waits on a poll descriptor; its thread or carrier runs other work.",
        "column": 2,
        "row": 0
      },
      {
        "id": "rcv",
        "title": "Kernel receive buffer",
        "detail": "Arriving TCP data lands here and changes the descriptor's readiness.",
        "column": 0,
        "row": 1
      },
      {
        "id": "epoll",
        "title": "epoll interest list",
        "detail": "Go registers each fd once, edge-triggered; OpenJDK 21 arms a one-shot event per wait.",
        "column": 1,
        "row": 1
      },
      {
        "id": "runq",
        "title": "Runnable again",
        "detail": "The poller hands the task to a run queue; the retried read returns bytes.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "task",
        "to": "read",
        "label": "calls",
        "dashed": false
      },
      {
        "from": "read",
        "to": "park",
        "label": "EAGAIN parks",
        "dashed": false
      },
      {
        "from": "rcv",
        "to": "epoll",
        "label": "data marks fd ready",
        "dashed": false
      },
      {
        "from": "park",
        "to": "epoll",
        "label": "waits via",
        "dashed": false
      },
      {
        "from": "epoll",
        "to": "runq",
        "label": "epoll_wait returns fd",
        "dashed": false
      },
      {
        "from": "runq",
        "to": "task",
        "label": "resumes and retries",
        "dashed": true
      }
    ]
  },
  "java.concurrency.memory-model": {
    "title": "Building a happens-before chain",
    "caption": "Read the top row left to right: publication is safe only when an unbroken chain of JLS edges links the writer's field writes to the reader's field reads.",
    "nodes": [
      {
        "id": "write",
        "title": "Writer initializes object",
        "detail": "The constructor or loader writes the fields; program order puts these writes before the publishing step.",
        "column": 0,
        "row": 0
      },
      {
        "id": "release",
        "title": "Volatile write or unlock",
        "detail": "The releasing action: a store to a volatile field, leaving a synchronized block, or a java.util.concurrent handoff.",
        "column": 1,
        "row": 0
      },
      {
        "id": "acquire",
        "title": "Matching read or lock",
        "detail": "The reader's volatile read of the same field, or acquisition of the same monitor.",
        "column": 2,
        "row": 0
      },
      {
        "id": "use",
        "title": "Reader uses the fields",
        "detail": "Program order puts the field reads after the acquiring action, so transitivity orders them after the writes.",
        "column": 2,
        "row": 1
      },
      {
        "id": "plain",
        "title": "Plain-field publish",
        "detail": "Storing the reference in a non-volatile field without a lock creates no edge, so readers race with the writer.",
        "column": 1,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "write",
        "to": "release",
        "label": "program order",
        "dashed": false
      },
      {
        "from": "release",
        "to": "acquire",
        "label": "synchronizes-with",
        "dashed": false
      },
      {
        "from": "acquire",
        "to": "use",
        "label": "program order",
        "dashed": false
      },
      {
        "from": "write",
        "to": "plain",
        "label": "racy store",
        "dashed": false
      },
      {
        "from": "plain",
        "to": "use",
        "label": "no ordering: data race",
        "dashed": true
      }
    ]
  },
  "java.jvm.container-memory": {
    "title": "Container memory budget for a JVM",
    "caption": "Every area in the bottom rows is charged to one cgroup limit; NMT sees only the JVM-owned areas, and exceeding the limit ends in a kernel kill rather than a Java error.",
    "nodes": [
      {
        "id": "heap",
        "title": "Java heap",
        "detail": "Sized by MaxRAMPercentage of the limit or by -Xmx; overflow is a Java OutOfMemoryError with a stack trace.",
        "column": 0,
        "row": 1
      },
      {
        "id": "jvmnative",
        "title": "JVM native areas",
        "detail": "Metaspace, class space, code cache, thread stacks, GC structures, and direct buffers.",
        "column": 1,
        "row": 1
      },
      {
        "id": "outside",
        "title": "Outside NMT",
        "detail": "JNI libraries, C-library malloc arenas, and charged page cache, visible only as the gap between cgroup usage and NMT.",
        "column": 2,
        "row": 1
      },
      {
        "id": "limit",
        "title": "cgroup memory.max",
        "detail": "The Kubernetes memory limit; the kernel reclaims what it can, then OOM-kills.",
        "column": 1,
        "row": 0
      },
      {
        "id": "oom",
        "title": "OOMKilled, exit 137",
        "detail": "SIGKILL from the kernel: no Java exception, no heap dump, and a restart by the kubelet.",
        "column": 2,
        "row": 0
      },
      {
        "id": "nmt",
        "title": "NMT and jcmd diff",
        "detail": "Baseline and summary.diff show which JVM-tracked category grows under load.",
        "column": 0,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "heap",
        "to": "limit",
        "label": "charged to",
        "dashed": false
      },
      {
        "from": "jvmnative",
        "to": "limit",
        "label": "charged to",
        "dashed": false
      },
      {
        "from": "outside",
        "to": "limit",
        "label": "charged to",
        "dashed": false
      },
      {
        "from": "limit",
        "to": "oom",
        "label": "exceeded, unreclaimable",
        "dashed": true
      },
      {
        "from": "nmt",
        "to": "heap",
        "label": "reports",
        "dashed": false
      },
      {
        "from": "nmt",
        "to": "jvmnative",
        "label": "reports per category",
        "dashed": false
      }
    ]
  },
  "java.spring.proxies-bean-lifecycle": {
    "title": "Bean lifecycle and the proxy boundary",
    "caption": "The top row is creation order; callers on the middle row get the proxy, while self-calls and final methods reach the target without passing any interceptor.",
    "nodes": [
      {
        "id": "defs",
        "title": "Bean definitions",
        "detail": "Scanning, @Bean methods, and auto-configuration register metadata; BeanFactoryPostProcessors may rewrite it.",
        "column": 0,
        "row": 0
      },
      {
        "id": "inst",
        "title": "Instantiate and inject",
        "detail": "The constructor runs and dependencies are injected into the raw object.",
        "column": 1,
        "row": 0
      },
      {
        "id": "init",
        "title": "Initialization callbacks",
        "detail": "Before-init post-processors, @PostConstruct, afterPropertiesSet, and init methods, all on the raw object.",
        "column": 2,
        "row": 0
      },
      {
        "id": "proxy",
        "title": "Proxy with interceptors",
        "detail": "After-init post-processors return a JDK or CGLIB proxy when transaction, async, or caching advice applies.",
        "column": 2,
        "row": 1
      },
      {
        "id": "caller",
        "title": "External caller",
        "detail": "Holds the injected proxy, so its calls run the interceptor chain before reaching the target.",
        "column": 1,
        "row": 1
      },
      {
        "id": "target",
        "title": "Target object",
        "detail": "Your instance; this.method(), final, and private calls run here directly and skip every interceptor.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "defs",
        "to": "inst",
        "label": "instantiate",
        "dashed": false
      },
      {
        "from": "inst",
        "to": "init",
        "label": "initialize",
        "dashed": false
      },
      {
        "from": "init",
        "to": "proxy",
        "label": "wrap if advised",
        "dashed": true
      },
      {
        "from": "caller",
        "to": "proxy",
        "label": "call enters proxy",
        "dashed": false
      },
      {
        "from": "proxy",
        "to": "target",
        "label": "delegates after advice",
        "dashed": false
      }
    ]
  },
  "kotlin.coroutines.suspend-internals": {
    "title": "Suspend, unwind, dispatch, resume",
    "caption": "Follow the arrows clockwise from the call: the marker unwinds the thread, completion later goes through the dispatcher, and invokeSuspend continues from the saved label.",
    "nodes": [
      {
        "id": "call",
        "title": "Call with continuation",
        "detail": "The caller passes its continuation object; the callee may return a value or the suspension marker.",
        "column": 0,
        "row": 0
      },
      {
        "id": "marker",
        "title": "Returns COROUTINE_SUSPENDED",
        "detail": "The callee registered a callback; every caller returns the marker and the thread unwinds to the dispatcher loop.",
        "column": 1,
        "row": 0
      },
      {
        "id": "io",
        "title": "Operation completes",
        "detail": "An I/O or timer thread resumes the intercepted continuation the library captured.",
        "column": 2,
        "row": 0
      },
      {
        "id": "dispatch",
        "title": "Dispatcher queues task",
        "detail": "The ContinuationInterceptor schedules the resumption onto a dispatcher thread, possibly a different one.",
        "column": 2,
        "row": 1
      },
      {
        "id": "resume",
        "title": "invokeSuspend re-enters",
        "detail": "The function jumps to the saved label, restores spilled locals, and runs to the next suspension or its result.",
        "column": 1,
        "row": 1
      },
      {
        "id": "sm",
        "title": "State machine object",
        "detail": "Heap object holding the label and spilled locals, reused for every suspension point of this call.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "call",
        "to": "sm",
        "label": "saves label and locals",
        "dashed": false
      },
      {
        "from": "call",
        "to": "marker",
        "label": "if not ready",
        "dashed": false
      },
      {
        "from": "marker",
        "to": "io",
        "label": "later",
        "dashed": true
      },
      {
        "from": "io",
        "to": "dispatch",
        "label": "resume intercepted",
        "dashed": false
      },
      {
        "from": "dispatch",
        "to": "resume",
        "label": "runs on a worker",
        "dashed": false
      },
      {
        "from": "resume",
        "to": "sm",
        "label": "reads state",
        "dashed": false
      }
    ]
  }
};
