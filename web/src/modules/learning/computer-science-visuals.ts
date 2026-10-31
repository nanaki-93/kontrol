import type { LessonVisual } from './lesson-visuals';

// Authored relationships; dashed edges are conditional/alternative links as labeled.
export const COMPUTER_SCIENCE_VISUALS: Record<string, LessonVisual> = {
  "cs.hardware.cache-locality": {
    "title": "CPU caches, locality, and false sharing",
    "caption": "Arrows show both cores writing one coherence unit. The lower node is an alternative design, not an automatic optimization.",
    "nodes": [
      {
        "id": "a",
        "title": "Core A",
        "detail": "Writes its own counter.",
        "column": 0,
        "row": 0
      },
      {
        "id": "line",
        "title": "Shared cache line",
        "detail": "Independent fields can share the coherence unit.",
        "column": 1,
        "row": 0
      },
      {
        "id": "b",
        "title": "Core B",
        "detail": "Its writes can invalidate A’s copy.",
        "column": 2,
        "row": 0
      },
      {
        "id": "local",
        "title": "Worker-owned totals",
        "detail": "Reduce shared writes; merge has a different visibility contract.",
        "column": 1,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "a",
        "to": "line",
        "label": "write"
      },
      {
        "from": "b",
        "to": "line",
        "label": "write"
      },
      {
        "from": "line",
        "to": "local",
        "label": "alternative layout",
        "dashed": true
      }
    ]
  },
  "cs.os.scheduling-io": {
    "title": "OS scheduling, blocking I/O, and runtime concurrency",
    "caption": "Logical task count, runnable thread count, and CPU parallelism are separate quantities. Readiness is not immediate execution.",
    "nodes": [
      {
        "id": "tasks",
        "title": "Logical tasks",
        "detail": "Many requests can be parked without running.",
        "column": 0,
        "row": 0
      },
      {
        "id": "runtime",
        "title": "Runtime scheduler",
        "detail": "Maps eligible work onto OS threads.",
        "column": 1,
        "row": 0
      },
      {
        "id": "cpu",
        "title": "OS scheduler + CPU",
        "detail": "Only runnable threads consume execution capacity.",
        "column": 2,
        "row": 0
      },
      {
        "id": "io",
        "title": "Socket / DB wait",
        "detail": "Readiness eventually makes a waiting task eligible.",
        "column": 1,
        "row": 1
      },
      {
        "id": "limit",
        "title": "Admission + pool",
        "detail": "Bounds accumulated work and scarce connections.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "tasks",
        "to": "runtime",
        "label": "runnable work"
      },
      {
        "from": "runtime",
        "to": "cpu",
        "label": "OS threads"
      },
      {
        "from": "runtime",
        "to": "io",
        "label": "park for I/O"
      },
      {
        "from": "io",
        "to": "runtime",
        "label": "ready",
        "dashed": true
      },
      {
        "from": "limit",
        "to": "tasks",
        "label": "admit"
      }
    ]
  },
  "cs.memory.virtual-memory": {
    "title": "Virtual memory, page faults, RSS, and GC budgets",
    "caption": "The diagram separates address space, resident pages, and charged memory. GC does not own every category.",
    "nodes": [
      {
        "id": "virtual",
        "title": "Virtual mappings",
        "detail": "An address-space reservation need not be resident.",
        "column": 0,
        "row": 0
      },
      {
        "id": "pages",
        "title": "Resident pages",
        "detail": "Touching/accessing a page can fault and establish residency.",
        "column": 1,
        "row": 0
      },
      {
        "id": "account",
        "title": "Container accounting",
        "detail": "Charges depend on mappings and configured kernel policy.",
        "column": 2,
        "row": 0
      },
      {
        "id": "objects",
        "title": "Runtime objects",
        "detail": "Reachability and GC operate inside one part of the budget.",
        "column": 0,
        "row": 1
      },
      {
        "id": "native",
        "title": "Native + stacks + cache",
        "detail": "Memory outside the managed heap still consumes resources.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "virtual",
        "to": "pages",
        "label": "page access"
      },
      {
        "from": "pages",
        "to": "account",
        "label": "charged memory"
      },
      {
        "from": "objects",
        "to": "pages",
        "label": "allocation / reuse"
      },
      {
        "from": "native",
        "to": "account",
        "label": "additional costs"
      }
    ]
  },
  "cs.network.tcp-flow-control": {
    "title": "TCP byte streams, flow control, and latency",
    "caption": "TCP acknowledgments and application outcomes cross different boundaries. Arrows describe protocol roles, not exactly one packet each.",
    "nodes": [
      {
        "id": "app",
        "title": "Sender application",
        "detail": "Writes framed bytes; local success is not a commit.",
        "column": 0,
        "row": 0
      },
      {
        "id": "send",
        "title": "TCP sender",
        "detail": "Flight constrained by rwnd, cwnd, and outstanding bytes.",
        "column": 1,
        "row": 0
      },
      {
        "id": "recv",
        "title": "Peer TCP stack",
        "detail": "ACKs bytes and advertises receive capacity.",
        "column": 2,
        "row": 0
      },
      {
        "id": "business",
        "title": "Receiver application",
        "detail": "Parses messages and establishes a durable business outcome.",
        "column": 2,
        "row": 1
      },
      {
        "id": "result",
        "title": "Client observation",
        "detail": "A lost reply leaves an uncertain outcome.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "app",
        "to": "send",
        "label": "write bytes"
      },
      {
        "from": "send",
        "to": "recv",
        "label": "segments"
      },
      {
        "from": "recv",
        "to": "send",
        "label": "ACK + rwnd",
        "dashed": true
      },
      {
        "from": "recv",
        "to": "business",
        "label": "read stream"
      },
      {
        "from": "business",
        "to": "result",
        "label": "application reply",
        "dashed": true
      }
    ]
  },
  "cs.storage.index-structures": {
    "title": "Hash tables, B-trees, and LSM storage costs",
    "caption": "The two storage families are alternatives with different maintenance paths; the diagram does not imply PostgreSQL uses an LSM index.",
    "nodes": [
      {
        "id": "query",
        "title": "Access pattern",
        "detail": "Equality lookup and ordered range scans need different support.",
        "column": 0,
        "row": 0
      },
      {
        "id": "btree",
        "title": "Ordered B-tree pages",
        "detail": "High fanout; cached internal pages; ordered leaf traversal.",
        "column": 1,
        "row": 0
      },
      {
        "id": "lsm",
        "title": "LSM memory + files",
        "detail": "Buffer, flush, then compact sorted storage.",
        "column": 2,
        "row": 0
      },
      {
        "id": "cost",
        "title": "Maintenance costs",
        "detail": "Compare read/write/space amplification at the same boundary.",
        "column": 1,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "query",
        "to": "btree",
        "label": "ordered access"
      },
      {
        "from": "query",
        "to": "lsm",
        "label": "engine alternative"
      },
      {
        "from": "btree",
        "to": "cost",
        "label": "index maintenance"
      },
      {
        "from": "lsm",
        "to": "cost",
        "label": "compaction + reads"
      }
    ]
  },
  "cs.algorithms.bloom-filters": {
    "title": "Bloom filters, probability, and negative lookup cost",
    "caption": "A negative result is conditional on the represented set being complete. The filter is an optimization, not an independent source of truth.",
    "nodes": [
      {
        "id": "key",
        "title": "Candidate key",
        "detail": "Uses the same canonical bytes and hash policy as insertion.",
        "column": 0,
        "row": 0
      },
      {
        "id": "bits",
        "title": "m-bit summary",
        "detail": "Any zero means absent only from the represented set.",
        "column": 1,
        "row": 0
      },
      {
        "id": "source",
        "title": "Authoritative source",
        "detail": "All-one results still need an actual lookup and authorization.",
        "column": 2,
        "row": 0
      },
      {
        "id": "generation",
        "title": "Filter generation",
        "detail": "Freshness, rebuild, and missing-summary policies preserve correctness.",
        "column": 1,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "key",
        "to": "bits",
        "label": "k probes"
      },
      {
        "from": "bits",
        "to": "source",
        "label": "possibly present"
      },
      {
        "from": "generation",
        "to": "bits",
        "label": "complete summary"
      },
      {
        "from": "generation",
        "to": "source",
        "label": "fallback if stale",
        "dashed": true
      }
    ]
  },
  "cs.database.mvcc-isolation": {
    "title": "MVCC snapshots, write skew, and serializable isolation",
    "caption": "The anomaly involves different updated rows. A transaction boundary or snapshot alone does not establish the team-level invariant.",
    "nodes": [
      {
        "id": "snapshot",
        "title": "Shared initial snapshot",
        "detail": "A=true and B=true; each reader counts two.",
        "column": 1,
        "row": 0
      },
      {
        "id": "a",
        "title": "Transaction A",
        "detail": "Reads the predicate, then changes only A.",
        "column": 0,
        "row": 1
      },
      {
        "id": "b",
        "title": "Transaction B",
        "detail": "Reads the predicate, then changes only B.",
        "column": 2,
        "row": 1
      },
      {
        "id": "cycle",
        "title": "Cross-row dependency",
        "detail": "Both commits would leave zero owners.",
        "column": 1,
        "row": 1
      },
      {
        "id": "retry",
        "title": "Serializable response",
        "detail": "Abort/retry a full transaction with a fresh decision.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "snapshot",
        "to": "a",
        "label": "read"
      },
      {
        "from": "snapshot",
        "to": "b",
        "label": "read"
      },
      {
        "from": "a",
        "to": "cycle",
        "label": "write A"
      },
      {
        "from": "b",
        "to": "cycle",
        "label": "write B"
      },
      {
        "from": "cycle",
        "to": "retry",
        "label": "prevent anomaly"
      }
    ]
  },
  "cs.storage.wal-recovery": {
    "title": "Write-ahead logs, durable commits, and crash recovery",
    "caption": "WAL persistence can precede table-page persistence. The acknowledged fault domain depends on configuration and storage guarantees.",
    "nodes": [
      {
        "id": "change",
        "title": "Transaction changes",
        "detail": "Modify buffers and generate recovery records.",
        "column": 0,
        "row": 0
      },
      {
        "id": "log",
        "title": "WAL durable boundary",
        "detail": "Flush through the required commit position.",
        "column": 1,
        "row": 0
      },
      {
        "id": "ack",
        "title": "Client acknowledgment",
        "detail": "Local durability follows the configured contract.",
        "column": 2,
        "row": 0
      },
      {
        "id": "page",
        "title": "Table data pages",
        "detail": "May be written later after required WAL ordering.",
        "column": 1,
        "row": 1
      },
      {
        "id": "redo",
        "title": "Crash recovery",
        "detail": "Replay retained durable records from the recovery start.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "change",
        "to": "log",
        "label": "log first"
      },
      {
        "from": "log",
        "to": "ack",
        "label": "commit condition"
      },
      {
        "from": "log",
        "to": "page",
        "label": "before page flush"
      },
      {
        "from": "log",
        "to": "redo",
        "label": "durable history"
      },
      {
        "from": "page",
        "to": "redo",
        "label": "base state"
      }
    ]
  },
  "cs.distributed.raft-consensus": {
    "title": "Raft consensus, quorum, and committed history",
    "caption": "A majority is one ingredient of the protocol. An old leader without quorum cannot promise successful new writes.",
    "nodes": [
      {
        "id": "leader",
        "title": "Leader in term 8",
        "detail": "Proposes a current-term log entry.",
        "column": 0,
        "row": 0
      },
      {
        "id": "majority",
        "title": "Majority of 3 / 5",
        "detail": "Durably follows replication and election rules.",
        "column": 1,
        "row": 0
      },
      {
        "id": "commit",
        "title": "Committed prefix",
        "detail": "Applied in order to the state machine.",
        "column": 2,
        "row": 0
      },
      {
        "id": "minority",
        "title": "Partition of 2",
        "detail": "Can retain local state but cannot commit new history.",
        "column": 0,
        "row": 1
      },
      {
        "id": "client",
        "title": "Client protocol",
        "detail": "Deduplicates retries and chooses a documented read mode.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "leader",
        "to": "majority",
        "label": "replicate"
      },
      {
        "from": "majority",
        "to": "commit",
        "label": "commit rule"
      },
      {
        "from": "leader",
        "to": "minority",
        "label": "partition",
        "dashed": true
      },
      {
        "from": "commit",
        "to": "client",
        "label": "result / read"
      }
    ]
  },
  "cs.distributed.fencing-leases": {
    "title": "Leases, paused owners, and fencing tokens",
    "caption": "The resource enforces handover after the newer epoch is established. A lease timer alone cannot stop the old process.",
    "nodes": [
      {
        "id": "a",
        "title": "Old owner A · epoch 41",
        "detail": "Pauses past its lease, then resumes.",
        "column": 0,
        "row": 0
      },
      {
        "id": "issuer",
        "title": "Trusted epoch issuer",
        "detail": "A new ownership epoch is strictly newer.",
        "column": 1,
        "row": 0
      },
      {
        "id": "b",
        "title": "New owner B · epoch 42",
        "detail": "Establishes the newer epoch at the resource.",
        "column": 2,
        "row": 0
      },
      {
        "id": "resource",
        "title": "Atomic resource guard",
        "detail": "Retains max_epoch; rejects 41 after accepting 42.",
        "column": 1,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "issuer",
        "to": "a",
        "label": "older epoch"
      },
      {
        "from": "issuer",
        "to": "b",
        "label": "newer epoch"
      },
      {
        "from": "b",
        "to": "resource",
        "label": "accept 42"
      },
      {
        "from": "a",
        "to": "resource",
        "label": "reject 41",
        "dashed": true
      }
    ]
  },
  "cs.distributed.clocks-causality": {
    "title": "Wall clocks, monotonic time, and causality",
    "caption": "Only the message arrow asserts causality. Logical ordering and wall-clock ordering answer different questions.",
    "nodes": [
      {
        "id": "send",
        "title": "A sends · L=8",
        "detail": "Wall clock may look later than B’s receive timestamp.",
        "column": 0,
        "row": 0
      },
      {
        "id": "recv",
        "title": "B receives · L=9",
        "detail": "max(local, received) + 1 preserves causal order.",
        "column": 1,
        "row": 0
      },
      {
        "id": "other",
        "title": "Unrelated event C",
        "detail": "A smaller logical counter does not prove a causal path.",
        "column": 2,
        "row": 0
      },
      {
        "id": "elapsed",
        "title": "Local monotonic clock",
        "detail": "Measures elapsed budget within its clock domain.",
        "column": 0,
        "row": 1
      },
      {
        "id": "wall",
        "title": "Wall-clock instant",
        "detail": "Calendar/audit meaning with synchronization uncertainty.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "send",
        "to": "recv",
        "label": "message causes"
      },
      {
        "from": "other",
        "to": "recv",
        "label": "no inferred cause",
        "dashed": true
      },
      {
        "from": "elapsed",
        "to": "wall",
        "label": "different purposes",
        "dashed": true
      }
    ]
  },
  "cs.distributed.quorum-consistency": {
    "title": "Read/write quorums, conflicts, and partitions",
    "caption": "Set intersection is necessary for some protocols but does not alone establish linearizability or a multi-key transaction.",
    "nodes": [
      {
        "id": "write",
        "title": "Write set · A,B",
        "detail": "W=2 acknowledges under the chosen durability contract.",
        "column": 0,
        "row": 0
      },
      {
        "id": "intersection",
        "title": "Shared replica B",
        "detail": "Set overlap can expose a retained version.",
        "column": 1,
        "row": 0
      },
      {
        "id": "read",
        "title": "Read set · B,C",
        "detail": "R=2 must still reconcile versions correctly.",
        "column": 2,
        "row": 0
      },
      {
        "id": "protocol",
        "title": "Ordering + failure rules",
        "detail": "Concurrent/partial writes and partitions need explicit semantics.",
        "column": 1,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "write",
        "to": "intersection",
        "label": "stored version"
      },
      {
        "from": "intersection",
        "to": "read",
        "label": "possible observation"
      },
      {
        "from": "protocol",
        "to": "write",
        "label": "write contract"
      },
      {
        "from": "protocol",
        "to": "read",
        "label": "read contract"
      }
    ]
  }
};
