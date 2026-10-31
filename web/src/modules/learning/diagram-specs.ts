export interface DiagramNode {
  title: string;
  subtitle: string;
  tag: string;
}

export interface LessonDiagramSpec {
  title: string;
  caption: string;
  failureFlow: {
    summary: string;
    nodes: [string, string, string];
  };
  productionFlow: {
    summary: string;
    nodes: [DiagramNode, DiagramNode, DiagramNode, DiagramNode];
    edges: [string, string, string];
  };
}

export const LESSON_DIAGRAM_SPECS: Record<string, LessonDiagramSpec> = {
  "go.concurrency.cancel-work": {
    "title": "Cooperative Context Cancellation & Selectable Channel Send",
    "caption": "The handler owns cancel() via defer. The worker forwards both success and failure through a result channel, selecting cancellation if the caller leaves.",
    "failureFlow": {
      "summary": "Unconditional send blocks forever when caller exits early",
      "nodes": [
        "HTTP Client Disconnects",
        "Worker runs out <- batch",
        "Goroutine Leaks Forever"
      ]
    },
    "productionFlow": {
      "summary": "Context cancellation broadcasts stop signal across select and downstream I/O",
      "nodes": [
        {
          "title": "HTTP Handler",
          "subtitle": "ctx, cancel := WithTimeout",
          "tag": "defer cancel()"
        },
        {
          "title": "Owned Cursor Read",
          "subtitle": "Next(ctx); defer cursor.Close()",
          "tag": "Return batch + error"
        },
        {
          "title": "Selectable Result",
          "subtitle": "case results <- result / ctx.Done()",
          "tag": "Send or cancel"
        },
        {
          "title": "Handler Outcome",
          "subtitle": "Handle error, render, or cancel",
          "tag": "defer cancel()"
        }
      ],
      "edges": [
        "Pass ctx",
        "Batch or error",
        "Result or cancel"
      ]
    }
  },
  "go.testing.case-design": {
    "title": "Table-Driven Boundary Partitioning & Isolated Subtests",
    "caption": "Partition the input domain across all five boundary zones and run each row inside an isolated t.Run subtest with exact got vs. want diagnostics.",
    "failureFlow": {
      "summary": "Ad-hoc assertions miss off-by-one boundaries and hide failing inputs",
      "nodes": [
        "Happy-Path Only Test",
        "Off-by-One at lo / hi",
        "Silent CI Regression"
      ]
    },
    "productionFlow": {
      "summary": "Complete 5-zone boundary table executed via isolated t.Run subtests",
      "nodes": [
        {
          "title": "Boundary Table",
          "subtitle": "below · lower · inside · upper · above",
          "tag": "[]struct cases"
        },
        {
          "title": "Subtest Runner",
          "subtitle": "t.Run(tc.name, func(t *testing.T))",
          "tag": "Isolated scope"
        },
        {
          "title": "Contract Check",
          "subtitle": "got := fn(tc.in); got != tc.want",
          "tag": "Exact match"
        },
        {
          "title": "Diagnostic Output",
          "subtitle": "fn(%v) = %v, want %v",
          "tag": "Pinpoints row"
        }
      ],
      "edges": [
        "Iterate tc",
        "Execute",
        "Report diff"
      ]
    }
  },
  "go.interfaces.consumer-contract": {
    "title": "Consumer-Owned Narrow Interface vs. Monolithic Producer Interface",
    "caption": "Declare the minimal 1–2 method contract inside the consumer package; concrete producer types satisfy it implicitly without coupling.",
    "failureFlow": {
      "summary": "Giant 20-method producer interface forces brittle no-op test stubs everywhere",
      "nodes": [
        "20-Method Storage Interface",
        "Consumer Uses Only 1 Method",
        "Fragile Mock Implements All 20"
      ]
    },
    "productionFlow": {
      "summary": "Consumer declares narrow contract; concrete store and tiny test stub both satisfy it implicitly",
      "nodes": [
        {
          "title": "Producer Package",
          "subtitle": "*storage.Storage (15 methods)",
          "tag": "Returns concrete"
        },
        {
          "title": "Implicit Match",
          "subtitle": "FindCustomer(ctx, id)",
          "tag": "Go method set"
        },
        {
          "title": "Consumer Package",
          "subtitle": "type CustomerFinder interface",
          "tag": "1-method contract"
        },
        {
          "title": "Unit Test Stub",
          "subtitle": "stubFinder{customer, err}",
          "tag": "Small test stub"
        }
      ],
      "edges": [
        "Implements",
        "Injected into",
        "Swapped in test"
      ]
    }
  },
  "go.performance.comparable-benchmarks": {
    "title": "Controlled Benchmark Harness & Multi-Sample Distribution Analysis",
    "caption": "Hoist identical fixture setup before b.N, reset the timer, retain outputs in a package sink, and compare 10+ samples with -benchmem.",
    "failureFlow": {
      "summary": "Setup inside b.N loop and single-run CPU noise produce false speedup claims",
      "nodes": [
        "Fixture Built Inside b.N",
        "Single Run (-count=1)",
        "False 20% Speedup Claim"
      ]
    },
    "productionFlow": {
      "summary": "Equalized timed loop with allocation tracking and statistical comparison",
      "nodes": [
        {
          "title": "Identical Fixture",
          "subtitle": "p := buildPayload()",
          "tag": "Pre-loop setup"
        },
        {
          "title": "Timer Boundary",
          "subtitle": "b.ResetTimer() -> b.N loop",
          "tag": "Pure hot path"
        },
        {
          "title": "Observable Sink",
          "subtitle": "benchSink = Serialize(p)",
          "tag": "Prevents DCE"
        },
        {
          "title": "Benchstat Matrix",
          "subtitle": "-benchmem -count=10",
          "tag": "ns/op · B/op · allocs"
        }
      ],
      "edges": [
        "Exclude setup",
        "Retain output",
        "Compare 10 runs"
      ]
    }
  },
  "go.concurrency.leak-diagnosis": {
    "title": "Diagnosing & Eliminating Blocked Channel-Send Leaks",
    "caption": "Prevent goroutines from parking forever in [chan send] by selecting on <-ctx.Done() and verifying exit with bounded WaitGroup tests.",
    "failureFlow": {
      "summary": "Caller times out and abandons unbuffered channel while child blocks on send",
      "nodes": [
        "Caller Times Out Early",
        "Child Runs out <- result",
        "Stuck in [chan send] Forever"
      ]
    },
    "productionFlow": {
      "summary": "Selectable send + bounded WaitGroup & pprof goroutine verification",
      "nodes": [
        {
          "title": "Caller Context",
          "subtitle": "ctx, cancel := WithCancel",
          "tag": "defer cancel()"
        },
        {
          "title": "Worker Compute",
          "subtitle": "n := slow(ctx)",
          "tag": "Cancellable I/O"
        },
        {
          "title": "Select Guard",
          "subtitle": "case out <- n / <-ctx.Done()",
          "tag": "Selectable cancellation"
        },
        {
          "title": "Leak Verification",
          "subtitle": "wg.Wait() + pprof lookup",
          "tag": "Bounded exit test"
        }
      ],
      "edges": [
        "Spawn worker",
        "Finish work",
        "Observe owned exits"
      ]
    }
  },
  "go.concurrency.channel-close-owner": {
    "title": "Multi-Producer WaitGroup Coordinator & Channel Close Ownership",
    "caption": "Receivers never close a data channel; consumers signal stop via ctx, and a single coordinator closes the channel after wg.Wait().",
    "failureFlow": {
      "summary": "Consumer closes shared channel while producers are still sending -> runtime panic",
      "nodes": [
        "Consumer Calls close(ch)",
        "Producer Executes ch <- v",
        "PANIC: Send on Closed Channel"
      ]
    },
    "productionFlow": {
      "summary": "Context cancels producers upward; WaitGroup coordinator closes channel downward",
      "nodes": [
        {
          "title": "Consumer Stop",
          "subtitle": "Calls cancel() on ctx",
          "tag": "Stop signal"
        },
        {
          "title": "N Producers",
          "subtitle": "select ch <- v / <-ctx.Done()",
          "tag": "defer wg.Done()"
        },
        {
          "title": "Coordinator",
          "subtitle": "wg.Wait() blocks until N=0",
          "tag": "Single owner"
        },
        {
          "title": "Safe Closure",
          "subtitle": "close(stream)",
          "tag": "End-of-data signal"
        }
      ],
      "edges": [
        "Broadcast <-ctx.Done()",
        "All workers exit",
        "Close once"
      ]
    }
  },
  "go.errors.preserve-context": {
    "title": "Error Wrapping Chain (%w) & Sentinel Matching (errors.Is)",
    "caption": "Wrap underlying errors with fmt.Errorf(\"op: %w\", err) to attach call-site context while keeping sentinel identity intact for errors.Is.",
    "failureFlow": {
      "summary": "Formatting with %v strips the error chain; embedding raw input leaks secrets",
      "nodes": [
        "fmt.Errorf(\"...: %v\", err)",
        "Unwrap Chain Severed",
        "errors.Is(os.ErrNotExist) == false"
      ]
    },
    "productionFlow": {
      "summary": "Structured %w wrapping preserves sentinel identity without leaking sensitive payloads",
      "nodes": [
        {
          "title": "OS / DB Failure",
          "subtitle": "os.ReadFile -> os.ErrNotExist",
          "tag": "Root sentinel"
        },
        {
          "title": "Boundary Wrap",
          "subtitle": "fmt.Errorf(\"load cfg: %w\", err)",
          "tag": "Safe context"
        },
        {
          "title": "Caller Inspection",
          "subtitle": "errors.Is(err, os.ErrNotExist)",
          "tag": "Walks unwrap chain"
        },
        {
          "title": "Actionable Recovery",
          "subtitle": "Show init guide / safe log",
          "tag": "No leaked secrets"
        }
      ],
      "edges": [
        "Wrap with %w",
        "Propagate up",
        "Match sentinel"
      ]
    }
  },
  "go.network.deadline-boundaries": {
    "title": "Layered HTTP Request Deadlines & Upstream Cancellation Propagation",
    "caption": "Derive per-call budgets from r.Context(), bind via NewRequestWithContext, and close resp.Body after err == nil for socket reuse.",
    "failureFlow": {
      "summary": "context.Background() + http.DefaultClient hangs sockets indefinitely on slow upstreams",
      "nodes": [
        "Slow Downstream Hangs",
        "DefaultClient Has No Timeout",
        "Goroutines & Sockets Exhausted"
      ]
    },
    "productionFlow": {
      "summary": "Child deadline derived from r.Context() bounds dial, headers, and body read",
      "nodes": [
        {
          "title": "Inbound Request",
          "subtitle": "r.Context() (client lifecycle)",
          "tag": "Parent boundary"
        },
        {
          "title": "Budget Derivation",
          "subtitle": "WithTimeout(r.Context(), 800ms)",
          "tag": "defer cancel()"
        },
        {
          "title": "Outbound HTTP Call",
          "subtitle": "NewRequestWithContext(child)",
          "tag": "Transport + Body"
        },
        {
          "title": "Socket Reuse",
          "subtitle": "if err == nil { defer Body.Close() }",
          "tag": "Bounded read"
        }
      ],
      "edges": [
        "Derive 800ms",
        "client.Do(req)",
        "Drain & close"
      ]
    }
  },
  "java.io.resource-ownership": {
    "title": "Java try-with-resources Lifecycle & Suppressed Exception Preservation",
    "caption": "Whoever opens a Closeable stream owns closing it via try-with-resources; primary body exceptions are preserved while close failures attach via getSuppressed().",
    "failureFlow": {
      "summary": "Manual close() is skipped on exception, or naive finally masks the root failure",
      "nodes": [
        "readLine() Throws IOException",
        "Manual close() Never Reached",
        "File Descriptor Leaked"
      ]
    },
    "productionFlow": {
      "summary": "Deterministic reverse-order close with primary exception preservation",
      "nodes": [
        {
          "title": "Caller Passes Path",
          "subtitle": "Immutable Path value",
          "tag": "Clear ownership"
        },
        {
          "title": "try-with-resources",
          "subtitle": "Files.newBufferedReader(path)",
          "tag": "AutoCloseable"
        },
        {
          "title": "Stream Processing",
          "subtitle": "readLine() / write()",
          "tag": "Primary exception"
        },
        {
          "title": "Reverse Close",
          "subtitle": "close() -> addSuppressed()",
          "tag": "Close invoked on exit"
        }
      ],
      "edges": [
        "Opens stream",
        "Executes body",
        "Guaranteed close"
      ]
    }
  },
  "java.concurrency.task-lifecycle": {
    "title": "Structured Virtual-Thread Concurrency & Bounded Task Lifetimes",
    "caption": "Finite-batch ownership and a semaphore bound active calls. Executor close has no timeout; task cancellation still requires cooperation.",
    "failureFlow": {
      "summary": "Unbounded fire-and-forget virtual threads outlive the HTTP request and pile up on slow I/O",
      "nodes": [
        "Request Spawns Orphan Threads",
        "Caller Times Out Early",
        "Downstream DB Overwhelmed"
      ]
    },
    "productionFlow": {
      "summary": "Structured scope cancels unfinished subtasks and joins before returning",
      "nodes": [
        {
          "title": "Owned batch",
          "subtitle": "Retain Future handles",
          "tag": "Finite input"
        },
        {
          "title": "Downstream permits",
          "subtitle": "Acquire 10; release in finally",
          "tag": "Bounds active calls"
        },
        {
          "title": "Failure observed",
          "subtitle": "Cancel siblings on error/interruption",
          "tag": "Cooperative signal"
        },
        {
          "title": "Executor close",
          "subtitle": "Wait for owned tasks to terminate",
          "tag": "May wait indefinitely"
        }
      ],
      "edges": [
        "Submit tasks",
        "Observe results",
        "Own completion"
      ]
    }
  },
  "java.collections.key-contract": {
    "title": "Immutable HashMap Key Contract (equals & hashCode Invariant)",
    "caption": "Mutating a field that participates in hashCode() after insertion strands the entry in the wrong hash bucket forever.",
    "failureFlow": {
      "summary": "Mutable key modified after put() changes hashCode and strands entry in old bucket",
      "nodes": [
        "map.put(key, val) -> Bucket #4",
        "key.setRegion(\"APAC\") Mutates Hash",
        "map.get(key) Looks in Bucket #9 -> null"
      ]
    },
    "productionFlow": {
      "summary": "Java record / immutable value key preserves the key hash/equality contract",
      "nodes": [
        {
          "title": "Immutable Key Type",
          "subtitle": "record TenantKey(String id)",
          "tag": "final fields"
        },
        {
          "title": "Consistent Contract",
          "subtitle": "a.equals(b) => hash(a)==hash(b)",
          "tag": "Value semantics"
        },
        {
          "title": "Deterministic Bucket",
          "subtitle": "Hash never drifts post-insert",
          "tag": "Hash-based lookup"
        },
        {
          "title": "Safe Map Operations",
          "subtitle": "get / remove use stable key state",
          "tag": "No mutation-induced stranding"
        }
      ],
      "edges": [
        "Compute hash",
        "Store in bucket",
        "Stable lookup"
      ]
    }
  },
  "java.testing.case-design": {
    "title": "JUnit 5 Parameterized Boundary Testing (@ParameterizedTest)",
    "caption": "Use @MethodSource or @CsvSource to feed boundary partitions through one declarative test method with clear case descriptions.",
    "failureFlow": {
      "summary": "Copy-pasted test methods omit edge cases and stop at the first assertion failure",
      "nodes": [
        "Duplicated Test Methods",
        "Missing Null / Boundary Input",
        "First Failure Hides Remaining Cases"
      ]
    },
    "productionFlow": {
      "summary": "Declarative @ParameterizedTest runs each boundary row as an independent JUnit invocation",
      "nodes": [
        {
          "title": "Argument Provider",
          "subtitle": "@MethodSource / @CsvSource",
          "tag": "Boundary rows"
        },
        {
          "title": "Parameterized Runner",
          "subtitle": "@ParameterizedTest(name=...)",
          "tag": "Isolated per row"
        },
        {
          "title": "Subject Under Test",
          "subtitle": "validator.check(input)",
          "tag": "Pure invocation"
        },
        {
          "title": "Precise Assertion",
          "subtitle": "assertEquals(expected, actual)",
          "tag": "Full matrix report"
        }
      ],
      "edges": [
        "Stream<Arguments>",
        "Invoke test",
        "Report per case"
      ]
    }
  },
  "java.jvm.profile-interpretation": {
    "title": "JVM JFR / Async-Profiler Flame Graph & Allocation Analysis",
    "caption": "Distinguish CPU-time hot frames from wall-clock lock/I/O contention and allocation-rate pressure before changing code.",
    "failureFlow": {
      "summary": "Guessing optimizations without profiling wastes effort on cold paths",
      "nodes": [
        "High p99 Latency Incident",
        "Guess & Rewrite Cold Helper",
        "Zero Production Improvement"
      ]
    },
    "productionFlow": {
      "summary": "Evidence-driven JFR / Flame Graph diagnosis across CPU, Lock, and Allocation profiles",
      "nodes": [
        {
          "title": "Capture JFR / Profile",
          "subtitle": "CPU · Alloc · Lock events",
          "tag": "Low-overhead sample"
        },
        {
          "title": "Inspect Wide Towers",
          "subtitle": "Self-time vs Total-time width",
          "tag": "Locate bottleneck"
        },
        {
          "title": "Targeted Fix",
          "subtitle": "Eliminate hot regex / boxing",
          "tag": "Minimal diff"
        },
        {
          "title": "Verify Delta",
          "subtitle": "Compare before/after JFR + GC",
          "tag": "Compare observed outcome"
        }
      ],
      "edges": [
        "Sample prod/load",
        "Identify widest frame",
        "Re-profile"
      ]
    }
  },
  "java.language.value-boundaries": {
    "title": "Defensive Copies & Unmodifiable Views at Value Boundaries",
    "caption": "List.copyOf creates an unmodifiable shallow snapshot. Mutable nested elements still need their own ownership policy.",
    "failureFlow": {
      "summary": "Storing caller List reference directly allows external mutation to corrupt invariants",
      "nodes": [
        "Caller Passes ArrayList",
        "Order Stores Direct Reference",
        "callerList.clear() Corrupts Order!"
      ]
    },
    "productionFlow": {
      "summary": "Unmodifiable list structure with explicitly immutable String elements",
      "nodes": [
        {
          "title": "Caller list",
          "subtitle": "Mutable List<String>",
          "tag": "External ownership"
        },
        {
          "title": "Compact constructor",
          "subtitle": "Validate id; copy lines",
          "tag": "Rejects null elements"
        },
        {
          "title": "Stored snapshot",
          "subtitle": "Independent list structure",
          "tag": "Shallow copy"
        },
        {
          "title": "Accessor",
          "subtitle": "List cannot be modified",
          "tag": "Elements must be immutable"
        }
      ],
      "edges": [
        "Validate + copy",
        "Store snapshot",
        "Expose list"
      ]
    }
  },
  "java.concurrency.shutdown": {
    "title": "Two-Phase ExecutorService Graceful Shutdown Protocol",
    "caption": "Stop accepting new work with shutdown(), await in-flight completion up to a deadline, then force shutdownNow() and preserve interrupt status.",
    "failureFlow": {
      "summary": "Calling shutdownNow() immediately drops queued tasks; omitting awaitTermination hangs JVM exit",
      "nodes": [
        "SIGTERM Arrives",
        "Immediate Process Exit / Kill",
        "In-Flight DB Writes Corrupted"
      ]
    },
    "productionFlow": {
      "summary": "Ordered drain -> bounded wait -> forced interrupt -> InterruptStatus restoration",
      "nodes": [
        {
          "title": "1. Drain Admission",
          "subtitle": "pool.shutdown()",
          "tag": "Rejects new tasks"
        },
        {
          "title": "2. Bounded Wait",
          "subtitle": "awaitTermination(30, SECONDS)",
          "tag": "Finishes in-flight"
        },
        {
          "title": "3. Force Cancel",
          "subtitle": "if (!done) pool.shutdownNow()",
          "tag": "Interrupts stragglers"
        },
        {
          "title": "4. Interrupt Hygiene",
          "subtitle": "Thread.currentThread().interrupt()",
          "tag": "Preserves signal"
        }
      ],
      "edges": [
        "Stop new work",
        "Timeout elapsed?",
        "Clean exit"
      ]
    }
  },
  "java.spring.transaction-scope": {
    "title": "Narrow @Transactional Scope vs. Remote HTTP Call Inside DB Transaction",
    "caption": "The externally proxy-invoked Spring method commits order and outbox together. Delivery occurs after the transaction with its own duplicate policy.",
    "failureFlow": {
      "summary": "External HTTP call inside @Transactional holds HikariCP connections until pool exhaustion",
      "nodes": [
        "@Transactional Opens DB Conn",
        "Slow 3s External HTTP Call",
        "HikariCP Pool Exhausted (503s)"
      ]
    },
    "productionFlow": {
      "summary": "Split local state claim, external network call (no DB tx), and short finalization tx",
      "nodes": [
        {
          "title": "Proxy invocation",
          "subtitle": "Eligible method called through bean proxy",
          "tag": "No self-invocation"
        },
        {
          "title": "Local transaction",
          "subtitle": "Persist order + outbox intent",
          "tag": "One commit boundary"
        },
        {
          "title": "Outbox dispatcher",
          "subtitle": "Read committed delivery intent",
          "tag": "No remote call in DB tx"
        },
        {
          "title": "Provider request",
          "subtitle": "Stable event key + reconciliation",
          "tag": "Provider contract"
        }
      ],
      "edges": [
        "Start local work",
        "After commit",
        "Deliver separately"
      ]
    }
  },
  "design.api.deduplicate-writes": {
    "title": "Idempotent Payment State Machine & Atomic Composite Key Claim",
    "caption": "Scope idempotency keys to (account_id, idempotency_key), verify payload hashes, and separate local DB state from external gateway calls.",
    "failureFlow": {
      "summary": "Client retries after network drop; naive POST handler charges customer card twice",
      "nodes": [
        "HTTP 200 Lost on Wi-Fi",
        "Client Retries POST /payments",
        "Customer Charged Twice!"
      ]
    },
    "productionFlow": {
      "summary": "Atomic composite key claim + payload fingerprint check + cached response replay",
      "nodes": [
        {
          "title": "Atomic DB Claim",
          "subtitle": "INSERT (acct, key, hash, IN_PROGRESS)",
          "tag": "ON CONFLICT check"
        },
        {
          "title": "Fingerprint Guard",
          "subtitle": "Compare sha256(amount, currency)",
          "tag": "Mismatch -> 409"
        },
        {
          "title": "Gateway Execution",
          "subtitle": "Charge with deterministic key",
          "tag": "Provider idempotency contract"
        },
        {
          "title": "Deterministic Replay",
          "subtitle": "Store COMPLETED + response_json",
          "tag": "Retries replay 200"
        }
      ],
      "edges": [
        "Won claim",
        "Hash valid",
        "Commit & replay"
      ]
    }
  },
  "design.api.rate-limit-consistency": {
    "title": "Distributed Atomic Rate Limiting Across Stateless API Replicas",
    "caption": "Process-local counters drift across N replicas; use a single atomic Redis Lua script for token-bucket check-and-decrement with explicit fail-open/closed policy.",
    "failureFlow": {
      "summary": "In-memory per-replica counters allow N× quota bypass; Redis GET-then-SET races under concurrency",
      "nodes": [
        "10 Stateless API Replicas",
        "GET count -> SET count-1 Race",
        "Concurrent Burst Bypasses Quota"
      ]
    },
    "productionFlow": {
      "summary": "Single-round-trip atomic Redis Lua token bucket + bounded timeout fallback",
      "nodes": [
        {
          "title": "API Replica",
          "subtitle": "Extract tenant_id + route tier",
          "tag": "50ms Redis timeout"
        },
        {
          "title": "Atomic Lua Script",
          "subtitle": "Refill + check + decrement in 1 op",
          "tag": "Atomic on one Redis node"
        },
        {
          "title": "Quota Decision",
          "subtitle": "200 OK or 429 + Retry-After",
          "tag": "Standard headers"
        },
        {
          "title": "Resilience Fallback",
          "subtitle": "Local emergency cap if Redis down",
          "tag": "Chosen outage policy"
        }
      ],
      "edges": [
        "EVALSHA",
        "Atomic token check",
        "Enforce / fallback"
      ]
    }
  },
  "design.queues.delivery-guarantees": {
    "title": "At-Least-Once Broker Delivery + Idempotent Consumer Deduplication",
    "caption": "Commit order and outbox locally; relay with at-least-once publication. Provider deduplication/reconciliation handles the external send boundary.",
    "failureFlow": {
      "summary": "ACK before work loses messages on crash; ACK after work duplicates emails on crash before ACK",
      "nodes": [
        "Worker Sends Email",
        "Worker Crashes Before Broker ACK",
        "Broker Redelivers -> Duplicate Email"
      ]
    },
    "productionFlow": {
      "summary": "Idempotency ledger + provider deduplication key makes at-least-once delivery safe",
      "nodes": [
        {
          "title": "Order + outbox",
          "subtitle": "Commit state and stable intent together",
          "tag": "Local transaction"
        },
        {
          "title": "Relay + broker",
          "subtitle": "Mark published after broker confirmation",
          "tag": "Can publish twice"
        },
        {
          "title": "Provider send",
          "subtitle": "Use stable notification ID",
          "tag": "Dedupe if supported"
        },
        {
          "title": "Record + ACK",
          "subtitle": "Persist provider-accepted state then ACK",
          "tag": "Not inbox delivery"
        }
      ],
      "edges": [
        "Committed intent",
        "Redeliver safely",
        "Record before ACK"
      ]
    }
  },
  "design.reliability.retry-budget": {
    "title": "Bounded Retry Budget, Exponential Backoff with Jitter & Circuit Breaking",
    "caption": "Unbounded immediate retries turn a partial blip into a 3× retry storm; cap retries with a token ratio budget and retry only idempotent transient failures.",
    "failureFlow": {
      "summary": "3 immediate retries per failed call multiply load by 4× during downstream brownout",
      "nodes": [
        "Downstream DB Slows Down",
        "All Clients Retry 3× Immediately",
        "400% Load Causes Total Outage"
      ]
    },
    "productionFlow": {
      "summary": "Retry classification + per-client retry token ratio (max 10% extra load) + jitter",
      "nodes": [
        {
          "title": "Failure Classifier",
          "subtitle": "Retry 503/timeout; never 400/401",
          "tag": "Idempotent only"
        },
        {
          "title": "Retry Budget Bucket",
          "subtitle": "+1 token/req, -10 tokens/retry",
          "tag": "Caps overhead <=10%"
        },
        {
          "title": "Backoff + Jitter",
          "subtitle": "rand(0, min(cap, base * 2^attempt))",
          "tag": "Desynchronizes callers"
        },
        {
          "title": "Fast Failover",
          "subtitle": "Budget empty -> fail fast / degrade",
          "tag": "Lets origin recover"
        }
      ],
      "edges": [
        "Transient error?",
        "Budget > 0?",
        "Wait jittered delay"
      ]
    }
  },
  "design.cache.freshness": {
    "title": "Cache-Aside Late-Fill Race Prevention & Authoritative Checkout Boundary",
    "caption": "Deleting the value removes its cached version. A fenced-fill protocol retains an independent generation and checks it atomically; TTL alone cannot guarantee freshness.",
    "failureFlow": {
      "summary": "Paused Reader R writes old price=20 into Redis AFTER Writer W committed price=25 and ran DEL",
      "nodes": [
        "R Misses Cache & Reads v1 (20)",
        "W Commits v2 (25) & Runs DEL",
        "R Wakes Up & Sets Stale 20 for 60s!"
      ]
    },
    "productionFlow": {
      "summary": "Version-guarded cache fill + singleflight coalescing + authoritative DB read for mutations",
      "nodes": [
        {
          "title": "Reader loads v1",
          "subtitle": "Carries generation g1",
          "tag": "Can be delayed"
        },
        {
          "title": "Writer commits v2",
          "subtitle": "Publishes retained generation g2",
          "tag": "Value may be deleted"
        },
        {
          "title": "Atomic fill guard",
          "subtitle": "Reject g1 after g2 is established",
          "tag": "Retained watermark"
        },
        {
          "title": "Checkout",
          "subtitle": "Read/conditional-write authoritative DB",
          "tag": "Transactional boundary"
        }
      ],
      "edges": [
        "Concurrent writer",
        "Compare retained epoch",
        "Use authoritative state"
      ]
    }
  },
  "design.queues.bounded-load": {
    "title": "Bounded Work Queue, Honest Admission Control & Oldest-Item Age Alerting",
    "caption": "When arrivals exceed worker capacity (A > W×R), an unbounded queue grows to OOM; bound queue depth and reject overflow with 429/503.",
    "failureFlow": {
      "summary": "Unbounded queue accepts 202 forever during spike until memory exhausts and latency hits minutes",
      "nodes": [
        "Arrival A (500/s) > Cap C (200/s)",
        "Unbounded Queue Grows +300/s",
        "OOM Crash & Stale Completions"
      ]
    },
    "productionFlow": {
      "summary": "Fixed capacity Q + honest 202 vs 429/503 admission + time-in-queue SLO monitoring",
      "nodes": [
        {
          "title": "Admission Gate",
          "subtitle": "Check queue_depth < Q_max",
          "tag": "Bounded capacity"
        },
        {
          "title": "Durable Enqueue",
          "subtitle": "Full? Return 429 + Retry-After",
          "tag": "202 only when persisted"
        },
        {
          "title": "Worker Pool",
          "subtitle": "C = W × R jobs/sec",
          "tag": "Idempotent job_id"
        },
        {
          "title": "Age Telemetry",
          "subtitle": "Alert on oldest_item_age_ms",
          "tag": "Detects stalled workers"
        }
      ],
      "edges": [
        "Admit or shed",
        "Persist job",
        "Drain & monitor age"
      ]
    }
  },
  "design.storage.partition-key": {
    "title": "High-Cardinality Composite Partition Key & Hot-Tenant Salting",
    "caption": "Tenant/day/lane keys bound logical fan-out; placement and skew determine physical distribution. Sixteen lanes across two day buckets means up to 32 queries.",
    "failureFlow": {
      "summary": "Partitioning by event_date routes all live writes to today’s single shard while older shards sit idle",
      "nodes": [
        "Partition Key = event_date",
        "100% of Today’s Writes Hit Shard #4",
        "Shard #4 Throttles While #1-#3 Idle"
      ]
    },
    "productionFlow": {
      "summary": "Tenant-hashed partition key + clustering sort key + bounded scatter-gather for hot accounts",
      "nodes": [
        {
          "title": "Tenant event",
          "subtitle": "tenant + day + event ID",
          "tag": "Known access pattern"
        },
        {
          "title": "Normal tenant",
          "subtitle": "One lane per day",
          "tag": "Up to 2 logical keys"
        },
        {
          "title": "Hot tenant",
          "subtitle": "hash(event_id) % 16",
          "tag": "Measured distribution"
        },
        {
          "title": "Read merge",
          "subtitle": "At most 2 * 16 logical keys",
          "tag": "Bound parallel queries"
        }
      ],
      "edges": [
        "Choose day",
        "Split hot tenant",
        "Merge stable pages"
      ]
    }
  },
  "design.reliability.recovery-plan": {
    "title": "Regional Failover: Replication Lag vs. RPO, Primary Fencing & Gateway Reconciliation",
    "caption": "Promoting an async replica that is 8 minutes behind violates a 5-minute RPO; always fence the old primary first and reconcile external side effects.",
    "failureFlow": {
      "summary": "Unfenced failover promotes lagging replica -> loses 8m of writes (violates RPO) and causes split-brain",
      "nodes": [
        "Primary Region Outage (8m Lag)",
        "Promote Async Replica Unfenced",
        "8m Data Lost + Split-Brain Writes"
      ]
    },
    "productionFlow": {
      "summary": "STONITH / lease fencing -> WAL replay check -> external gateway reconciliation -> DNS/BGP cutover",
      "nodes": [
        {
          "title": "1. Fence Old Primary",
          "subtitle": "Revoke lease / block storage I/O",
          "tag": "Prevents split-brain"
        },
        {
          "title": "2. Assess RPO Gap",
          "subtitle": "Compare WAL lag vs 5m RPO target",
          "tag": "Quantify unshipped tx"
        },
        {
          "title": "3. Reconcile Gateways",
          "subtitle": "Query Stripe/provider by op_id",
          "tag": "No double charges"
        },
        {
          "title": "4. Controlled Cutover",
          "subtitle": "Promote replica & shift traffic",
          "tag": "Verified within RTO"
        }
      ],
      "edges": [
        "Fence first",
        "Audit WAL lag",
        "Reconcile & promote"
      ]
    }
  },
  "perf.database.query-count": {
    "title": "Eliminating N+1 Query Loops with Bounded Batch Loading",
    "caption": "The worked example fetches twenty orders and their distinct customers in two bounded statements, then maps customer IDs in memory.",
    "failureFlow": {
      "summary": "1 parent query + N child queries inside a loop scales DB round-trips linearly with page size",
      "nodes": [
        "SELECT 30 Articles (1 Query)",
        "Loop: 30× SELECT Tags WHERE id=?",
        "31 Round-Trips Saturate DB Pool"
      ]
    },
    "productionFlow": {
      "summary": "Constant 2-query batch load with in-memory Map grouping and SQL statement-count test",
      "nodes": [
        {
          "title": "Order page",
          "subtitle": "SELECT orders LIMIT 20",
          "tag": "One statement"
        },
        {
          "title": "Distinct customers",
          "subtitle": "Extract customer_id values",
          "tag": "Bound parameter count"
        },
        {
          "title": "Customer batch",
          "subtitle": "WHERE id IN (...)",
          "tag": "Second statement"
        },
        {
          "title": "Attach customer",
          "subtitle": "Map ID to customer",
          "tag": "Check missing-row policy"
        }
      ],
      "edges": [
        "Extract IDs",
        "Batch read",
        "Join in memory"
      ]
    }
  },
  "perf.cpu.hot-path": {
    "title": "CPU Flame Graph Diagnosis & Hot-Loop Hoisting",
    "caption": "Compare inclusive and self sample shares before choosing a leaf to optimize. A sampled hot frame does not prove a request-latency cause.",
    "failureFlow": {
      "summary": "Compiling regex or parsing static config on every item in a hot loop burns 70% of CPU samples",
      "nodes": [
        "10,000 Items / Request",
        "Regex.compile() Inside Loop",
        "CPU Pinned at 100% in Flame Graph"
      ]
    },
    "productionFlow": {
      "summary": "Profile CPU samples -> hoist invariant compilation -> verify flame graph reduction",
      "nodes": [
        {
          "title": "Representative profile",
          "subtitle": "Same warmed workload and CPU",
          "tag": "Statistical samples"
        },
        {
          "title": "Inclusive samples",
          "subtitle": "parseRecord = 45% incl children",
          "tag": "Caller cost"
        },
        {
          "title": "Self samples",
          "subtitle": "decodeJSON = 35% leaf work",
          "tag": "Candidate cost"
        },
        {
          "title": "Controlled comparison",
          "subtitle": "Latency + CPU before/after",
          "tag": "Measured outcome"
        }
      ],
      "edges": [
        "Separate costs",
        "Inspect leaf",
        "Compare evidence"
      ]
    }
  },
  "perf.memory.allocations": {
    "title": "Allocation Pressure, Escape Analysis & GC Pause Reduction",
    "caption": "Allocation rate and retained heap answer different questions. Correlate GC phase, CPU, and latency evidence before inferring a cause.",
    "failureFlow": {
      "summary": "Growing slices repeatedly and boxing primitives per row floods heap and spikes GC pauses",
      "nodes": [
        "Unpreallocated Slice + Boxing",
        "100 MB/s Young-Gen Churn",
        "GC Stop-The-World Spikes p99"
      ]
    },
    "productionFlow": {
      "summary": "Pre-sized capacity + streaming/pooled buffers keep allocation rate flat",
      "nodes": [
        {
          "title": "Allocation rate",
          "subtitle": "120 MB/s at 600 requests/s",
          "tag": "Churn"
        },
        {
          "title": "Per-request bytes",
          "subtitle": "120 MB/s / 600 = 200 KB",
          "tag": "Decimal units"
        },
        {
          "title": "Post-GC heap",
          "subtitle": "300 MB remains roughly flat",
          "tag": "No growing managed heap in window"
        },
        {
          "title": "Investigation",
          "subtitle": "Allocation stacks + GC + p99",
          "tag": "Causality still to establish"
        }
      ],
      "edges": [
        "Normalize units",
        "Compare retention",
        "Correlate signals"
      ]
    }
  },
  "perf.network.tail-latency": {
    "title": "End-to-End Request Deadline Budgeting Across Sequential & Parallel Hops",
    "caption": "Sequential hops add latencies while parallel fan-out takes the max; allocate explicit per-hop budgets and degrade optional enrichments early.",
    "failureFlow": {
      "summary": "3 sequential hops each given a 500ms timeout can take 1,500ms and breach a 600ms SLA",
      "nodes": [
        "Caller SLA = 600ms",
        "3 Sequential Hops × 500ms Timeout",
        "Total Wait 1,500ms -> SLA Breached!"
      ]
    },
    "productionFlow": {
      "summary": "Shared parent deadline + parallel fan-out + early cutoff for non-critical enrichment",
      "nodes": [
        {
          "title": "Entry Budget (600ms)",
          "subtitle": "Reserve 50ms serialization margin",
          "tag": "550ms remaining"
        },
        {
          "title": "Stage 1: Auth + Core",
          "subtitle": "150ms budget for required state",
          "tag": "Fail-fast if exceeded"
        },
        {
          "title": "Stage 2: Parallel RPCs",
          "subtitle": "Required (250ms) || Optional (180ms)",
          "tag": "Concurrent fan-out"
        },
        {
          "title": "Graceful Degradation",
          "subtitle": "Optional timeout -> return default",
          "tag": "Meets <600ms p99"
        }
      ],
      "edges": [
        "Allocate budget",
        "Run in parallel",
        "Drop optional on timeout"
      ]
    }
  },
  "perf.database.index-access": {
    "title": "Composite B-Tree Index Key Ordering (Equality -> Sort -> Covering)",
    "caption": "PostgreSQL composite B-tree (tenant_id, created_at DESC) can support this filtered ordered path. Visibility checks may inspect more than fifty entries.",
    "failureFlow": {
      "summary": "Index on (created_at) alone scans thousands of other tenants’ rows or forces an expensive sort",
      "nodes": [
        "WHERE tenant_id=? AND status=?",
        "Wrong Index Order (created_at, tenant_id)",
        "Full Scan + In-Memory Filesort"
      ]
    },
    "productionFlow": {
      "summary": "Equality prefix (tenant_id, status) + sort suffix (created_at DESC) reads top N in order",
      "nodes": [
        {
          "title": "Access pattern",
          "subtitle": "Tenant equality + time range",
          "tag": "LIMIT 50 results"
        },
        {
          "title": "Composite index",
          "subtitle": "tenant_id, created_at DESC",
          "tag": "Ordered search"
        },
        {
          "title": "Actual plan",
          "subtitle": "EXPLAIN (ANALYZE, BUFFERS)",
          "tag": "Representative fixtures"
        },
        {
          "title": "Total cost",
          "subtitle": "Read buffers + writes + storage",
          "tag": "No free index"
        }
      ],
      "edges": [
        "Choose key order",
        "Observe plan",
        "Assess maintenance"
      ]
    }
  },
  "perf.cache.hit-rate-tradeoff": {
    "title": "Effective Average Latency vs. Tail Latency on Cache Misses",
    "caption": "Hit ratio changes a simple weighted mean, not a percentile directly. At exactly 95% fast hits, nearest-rank p95 can be fast while p99 is a miss.",
    "failureFlow": {
      "summary": "Low-hit-rate cache on high-cardinality keys wastes RAM and adds network hops without helping p99",
      "nodes": [
        "20% Hit Rate on Random Keys",
        "80% Pay Cache Hop + DB Query",
        "Higher p99 & Wasted Memory"
      ]
    },
    "productionFlow": {
      "summary": "Expected latency math E[L] = h·L_hit + (1-h)·L_miss + p99 miss protection",
      "nodes": [
        {
          "title": "Arrival rate",
          "subtitle": "1,000 reads/s",
          "tag": "One lookup each"
        },
        {
          "title": "Origin load",
          "subtitle": "(1-h) * 1,000",
          "tag": "50/s at h=.95"
        },
        {
          "title": "Mean latency",
          "subtitle": ".95*2 + .05*102 = 7ms",
          "tag": "Two-point model"
        },
        {
          "title": "Tail distribution",
          "subtitle": "p95=2ms; p99=102ms in model",
          "tag": "Quantile definition matters"
        }
      ],
      "edges": [
        "Apply hit ratio",
        "Weight costs",
        "Measure actual distribution"
      ]
    }
  },
  "perf.testing.representative-load": {
    "title": "Open-Loop Arrival Load Testing & Realistic Data Distribution",
    "caption": "Closed-loop tests that wait for responses hide queueing collapse (coordinated omission), and testing a single cached ID hides DB I/O bottlenecks.",
    "failureFlow": {
      "summary": "Hitting 1 cached item in a closed loop reports 2ms latency while production collapses at 500 RPS",
      "nodes": [
        "1 Hot ID (100% Cache Hit)",
        "Closed-Loop Generator Waits on Slow Server",
        "Hides Queueing & DB Disk I/O"
      ]
    },
    "productionFlow": {
      "summary": "Open-loop arrival schedule + realistic Zipf key distribution + read/write mix",
      "nodes": [
        {
          "title": "Dataset Scale",
          "subtitle": "Production-sized table & index depth",
          "tag": "Realistic buffer pool"
        },
        {
          "title": "Key Distribution",
          "subtitle": "Hot/warm/cold Zipf key mix + writes",
          "tag": "True cache miss rate"
        },
        {
          "title": "Open-Loop Arrivals",
          "subtitle": "Send at target RPS regardless of wait",
          "tag": "No coordinated omission"
        },
        {
          "title": "SLO Gate",
          "subtitle": "Verify p50/p95/p99, error% & saturation",
          "tag": "Credible capacity"
        }
      ],
      "edges": [
        "Seed realistic DB",
        "Replay arrival curve",
        "Measure p99 & saturation"
      ]
    }
  },
  "perf.concurrency.queueing": {
    "title": "Pool Saturation, Little’s Law (L = λW) & Wait-Time Decomposition",
    "caption": "When worker or DB connection pools hit 100% utilization, request latency is dominated by pool wait time rather than actual service execution time.",
    "failureFlow": {
      "summary": "Adding more app threads when DB pool is saturated only increases lock/pool queue wait time",
      "nodes": [
        "20 DB Conns 100% Busy (50ms query)",
        "200 App Threads Wait in Pool Queue",
        "5ms Query Shows 450ms Total Latency"
      ]
    },
    "productionFlow": {
      "summary": "Separate pool_wait_ms from service_time_ms, shrink hold time, and bound concurrency",
      "nodes": [
        {
          "title": "Split Latency Metrics",
          "subtitle": "total = pool_wait_ms + exec_ms",
          "tag": "Pinpoint queueing"
        },
        {
          "title": "Shorten Hold Time (W)",
          "subtitle": "Move non-DB work outside checkout",
          "tag": "Increases throughput"
        },
        {
          "title": "Right-Size Pool (L)",
          "subtitle": "Match DB CPU/disk concurrency limit",
          "tag": "Avoids thrashing"
        },
        {
          "title": "Fast Acquisition Timeout",
          "subtitle": "Fail fast & shed load when saturated",
          "tag": "Prevents cascade"
        }
      ],
      "edges": [
        "Measure wait vs exec",
        "Cut hold duration",
        "Bound concurrency"
      ]
    }
  },
  "security.api.object-access": {
    "title": "Object-Level Authorization (BOLA Prevention) at the Query Boundary",
    "caption": "Authentication proves who the caller is; every read and write query must bind the server-verified session account_id alongside the target resource ID.",
    "failureFlow": {
      "summary": "Checking only login status + URL id lets Account 7 read or delete Account 9’s records (BOLA/IDOR)",
      "nodes": [
        "Account 7 Calls GET /notes/82",
        "SQL Checks WHERE id = 82 Only",
        "Account 9’s Private Note Leaked!"
      ]
    },
    "productionFlow": {
      "summary": "Bind server-verified principal ID into every SELECT, UPDATE, and DELETE predicate",
      "nodes": [
        {
          "title": "Verified Principal",
          "subtitle": "sessionAccountID from auth middleware",
          "tag": "Never trust body/header"
        },
        {
          "title": "Scoped SQL Predicate",
          "subtitle": "WHERE id = :id AND account_id = :acct",
          "tag": "Atomic ownership check"
        },
        {
          "title": "Collaborator Policy",
          "subtitle": "OR EXISTS (SELECT 1 FROM acl ...)",
          "tag": "Explicit grant check"
        },
        {
          "title": "Safe 404 Response",
          "subtitle": "0 rows matched -> 404 Not Found",
          "tag": "Prevents ID enumeration"
        }
      ],
      "edges": [
        "Extract principal",
        "Enforce in SQL",
        "Return 200 or 404"
      ]
    }
  },
  "security.auth.token-validation": {
    "title": "Defense-in-Depth Bearer Token (JWT) Verification Pipeline",
    "caption": "Verify algorithm allowlist, cryptographic signature, exp/nbf with bounded clock skew, issuer (iss), and service-specific audience (aud).",
    "failureFlow": {
      "summary": "Skipping alg allowlist or aud check allows cross-service token replay or alg:none forgery",
      "nodes": [
        "Token Minted for Service A",
        "Service B Checks Signature Only",
        "Cross-Service Privilege Escalation!"
      ]
    },
    "productionFlow": {
      "summary": "Strict 5-step verification gate before trusting any subject or scope claim",
      "nodes": [
        {
          "title": "1. Alg Allowlist",
          "subtitle": "Require ES256/RS256; reject none/HS256",
          "tag": "Prevents key confusion"
        },
        {
          "title": "2. Signature & KID",
          "subtitle": "Verify against pinned JWKS keys",
          "tag": "Cryptographic integrity"
        },
        {
          "title": "3. Time Window",
          "subtitle": "Check exp & nbf (±60s skew max)",
          "tag": "Rejects expired tokens"
        },
        {
          "title": "4. Issuer & Audience",
          "subtitle": "Match exact iss AND service aud",
          "tag": "Blocks cross-service replay"
        }
      ],
      "edges": [
        "Check header alg",
        "Verify signature",
        "Validate exp + iss + aud"
      ]
    }
  },
  "security.secrets.lifecycle": {
    "title": "Overlapping Secret Rotation & Revocation Lifecycle",
    "caption": "Never store secrets in git or logs; rotate credentials without downtime by supporting an overlapping active+previous verification window before revoking.",
    "failureFlow": {
      "summary": "Hardcoded secret in git leaks forever; single-key cutover breaks in-flight requests during deploy",
      "nodes": [
        "Secret Committed to Repo / Env Log",
        "Instant Single-Key Replacement",
        "Rolling Deploy Fails 50% of Calls"
      ]
    },
    "productionFlow": {
      "summary": "Vault/KMS runtime injection -> dual-key verification window -> sign with v2 -> retire v1",
      "nodes": [
        {
          "title": "1. Stage New Key (v2)",
          "subtitle": "Load v2 from KMS alongside v1",
          "tag": "Verifiers accept {v1, v2}"
        },
        {
          "title": "2. Flip Active Signer",
          "subtitle": "Issuers sign/authenticate with v2",
          "tag": "Observe rotation errors"
        },
        {
          "title": "3. Drain v1 Traffic",
          "subtitle": "Verify v1 usage metric drops to 0",
          "tag": "Audit telemetry"
        },
        {
          "title": "4. Revoke Old Key (v1)",
          "subtitle": "Remove v1 from verifier allowlist",
          "tag": "Rotation complete"
        }
      ],
      "edges": [
        "Deploy dual-verify",
        "Switch signer to v2",
        "Confirm 0 v1 hits & revoke"
      ]
    }
  },
  "security.design.trust-boundaries": {
    "title": "Threat Modeling & SSRF Prevention Across Trust Boundaries",
    "caption": "This lesson follows a queued workspace export and its download boundary. Membership may change while work waits, and bearer links remain transferable.",
    "failureFlow": {
      "summary": "Server fetches user-supplied URL directly -> attacker reads cloud metadata 169.254.169.254 (SSRF)",
      "nodes": [
        "User Submits Export Webhook URL",
        "Server Fetches http://169.254.169.254",
        "IAM Credentials Exfiltrated!"
      ]
    },
    "productionFlow": {
      "summary": "Scheme allowlist + custom DNS-pinning dialer blocking RFC1918/loopback/link-local + egress proxy",
      "nodes": [
        {
          "title": "Authenticated API",
          "subtitle": "Verify current workspace membership",
          "tag": "Principal + workspace"
        },
        {
          "title": "Queued export",
          "subtitle": "Delay before worker execution",
          "tag": "Permissions may change"
        },
        {
          "title": "Worker boundary",
          "subtitle": "Re-authorize; private object storage",
          "tag": "Narrow credentials"
        },
        {
          "title": "Download boundary",
          "subtitle": "Short-lived URL or authenticated proxy",
          "tag": "Live check for revocation"
        }
      ],
      "edges": [
        "Enqueue identity",
        "Check current access",
        "Constrain download"
      ]
    }
  },
  "security.input.boundary-validation": {
    "title": "Parameterized SQL Queries & Allowlist Sort/Filter Validation",
    "caption": "Bind values cannot parameterize SQL identifiers (ORDER BY column); combine parameterized placeholders for values with strict allowlists for columns and caps for LIMIT.",
    "failureFlow": {
      "summary": "String-interpolating sort column or filter values enables SQL injection and unbounded table dumps",
      "nodes": [
        "GET /users?sort=name;DROP...&limit=999999",
        "String Concatenation in SQL",
        "SQL Injection & Full DB Dump"
      ]
    },
    "productionFlow": {
      "summary": "Allowlist map for identifiers + bound parameters for values + clamped pagination limit",
      "nodes": [
        {
          "title": "Schema Boundary",
          "subtitle": "Clamp limit in [1, 100]; validate types",
          "tag": "Rejects oversized page"
        },
        {
          "title": "Identifier Allowlist",
          "subtitle": "Map sort param -> fixed SQL column",
          "tag": "Never interpolate raw string"
        },
        {
          "title": "Parameterized Values",
          "subtitle": "WHERE name LIKE $1 LIMIT $2",
          "tag": "Driver binds safely"
        },
        {
          "title": "Bounded Query",
          "subtitle": "Executes with query timeout & index",
          "tag": "Bound values + allowed identifiers"
        }
      ],
      "edges": [
        "Clamp limit",
        "Map sort key",
        "Bind $1, $2 parameters"
      ]
    }
  },
  "security.auth.session-lifecycle": {
    "title": "Stateful Session Lifecycle: Idle, Absolute Expiry & Revocation",
    "caption": "Store only a SHA-256 token hash in the DB, enforce both idle and absolute expirations, rotate on privilege change, and revoke all sessions on password reset.",
    "failureFlow": {
      "summary": "Plaintext session tokens in DB allow mass hijacking on leak; password reset leaves stolen sessions alive",
      "nodes": [
        "Stolen Session Cookie Active",
        "User Resets Password",
        "Attacker Session Stays Logged In!"
      ]
    },
    "productionFlow": {
      "summary": "Hashed session store + dual expiry checks + immediate revocation on credential change",
      "nodes": [
        {
          "title": "Opaque Cookie",
          "subtitle": "HttpOnly · Secure · SameSite=Lax",
          "tag": "High-entropy random"
        },
        {
          "title": "Hashed DB Lookup",
          "subtitle": "Lookup sha256(token) & revoked_at IS NULL",
          "tag": "Safe if DB read leaks"
        },
        {
          "title": "Dual Expiry Gate",
          "subtitle": "now < idle_expires_at AND abs_expires_at",
          "tag": "Bounded lifetime"
        },
        {
          "title": "Security Event Hook",
          "subtitle": "Logout / PW reset -> revoke user sessions",
          "tag": "Authoritative-store revocation"
        }
      ],
      "edges": [
        "Hash cookie",
        "Check expiry + revoked",
        "Revoke on PW change"
      ]
    }
  },
  "security.dependencies.risk-review": {
    "title": "Reachability-Based Dependency Vulnerability Triage & Lockfile Integrity",
    "caption": "CVSS severity alone is not exploitability; verify whether the vulnerable function is reachable on untrusted input paths and pin upgrades in the lockfile.",
    "failureFlow": {
      "summary": "Blindly ignoring advisories leaves RCE exposed, while blind major bumps in prod break runtime contracts",
      "nodes": [
        "Transitive CVE Advisory Arrives",
        "Ignored or Unverified Major Bump",
        "Exploited Path or Broken Prod Build"
      ]
    },
    "productionFlow": {
      "summary": "Dependency graph trace -> call-path reachability -> lockfile pin + regression test",
      "nodes": [
        {
          "title": "1. Graph Inspection",
          "subtitle": "npm ls / go mod why / gradle deps",
          "tag": "Direct vs transitive"
        },
        {
          "title": "2. Reachability Audit",
          "subtitle": "Is vulnerable symbol called on untrusted input?",
          "tag": "True exposure check"
        },
        {
          "title": "3. Mitigate / Upgrade",
          "subtitle": "Patch version + commit lockfile hash",
          "tag": "Reproducible build"
        },
        {
          "title": "4. Regression Gate",
          "subtitle": "Add test covering advisory vector",
          "tag": "Prevents re-introduction"
        }
      ],
      "edges": [
        "Locate package",
        "Trace call path",
        "Pin patched version"
      ]
    }
  },
  "security.observability.safe-audit": {
    "title": "Structured Security Audit Trail with Redaction Allowlisting",
    "caption": "Audit logs must record who did what to which resource and why it was allowed/denied—without ever logging raw passwords, tokens, or PII.",
    "failureFlow": {
      "summary": "Dumping full HTTP request headers/bodies into logs leaks Bearer tokens and passwords to log aggregators",
      "nodes": [
        "Auth Failure Occurs",
        "Logger Dumps Full Request + Headers",
        "Plaintext Passwords & JWTs in Logs!"
      ]
    },
    "productionFlow": {
      "summary": "Structured allowlist audit schema recording actor, action, resource, decision, and correlation ID",
      "nodes": [
        {
          "title": "Security Event",
          "subtitle": "Auth / ACL / Admin mutation decision",
          "tag": "Allow or Deny"
        },
        {
          "title": "Allowlist Serializer",
          "subtitle": "actor_id · resource_id · reason · req_id",
          "tag": "Drops tokens/PII"
        },
        {
          "title": "Structured JSON Log",
          "subtitle": "Consistent machine-parseable fields",
          "tag": "SIEM / alert ready"
        },
        {
          "title": "Tamper-Evident Sink",
          "subtitle": "Append-only audit stream with retention",
          "tag": "Forensic integrity"
        }
      ],
      "edges": [
        "Capture decision",
        "Strip secrets",
        "Emit structured event"
      ]
    }
  },
  "kotlin.coroutines.structured-concurrency": {
    "title": "Kotlin coroutineScope (All-or-Nothing) vs. supervisorScope (Isolated Failure)",
    "caption": "coroutineScope cancels all siblings when any child fails; wrap optional/independent tasks in supervisorScope and always rethrow CancellationException.",
    "failureFlow": {
      "summary": "Non-critical loyalty badge failure inside coroutineScope cancels the entire checkout order request",
      "nodes": [
        "loadLoyaltyBadge() Throws Error",
        "Outer coroutineScope Cancels Siblings",
        "Entire Order View Fails 500!"
      ]
    },
    "productionFlow": {
      "summary": "Required tasks in outer coroutineScope; optional task isolated in supervisorScope",
      "nodes": [
        {
          "title": "Outer coroutineScope",
          "subtitle": "Bounds request lifetime",
          "tag": "Waits for all children"
        },
        {
          "title": "Required async Tasks",
          "subtitle": "loadOrder() || loadPaymentStatus()",
          "tag": "Fail-fast together"
        },
        {
          "title": "Isolated Optional Task",
          "subtitle": "supervisorScope { try loadBadge() }",
          "tag": "Rethrows CancellationException"
        },
        {
          "title": "Assembled Result",
          "subtitle": "OrderView(order, payment, badge?)",
          "tag": "Graceful degradation"
        }
      ],
      "edges": [
        "Fork required",
        "Isolate optional",
        "Await & combine"
      ]
    }
  },
  "kotlin.coroutines.cancellation-boundaries": {
    "title": "Cooperative Coroutine Cancellation in CPU Loops & catch (Exception) Blocks",
    "caption": "Catching generic Exception swallows CancellationException and breaks structured concurrency; always rethrow CancellationException and call ensureActive() in loops.",
    "failureFlow": {
      "summary": "catch (e: Exception) swallows CancellationException and tight loop keeps burning CPU after timeout",
      "nodes": [
        "withTimeout Cancels Coroutine",
        "catch (e: Exception) Swallows Signal",
        "Zombie Loop Retries & Burns CPU"
      ]
    },
    "productionFlow": {
      "summary": "Explicit ensureActive() in compute loops + rethrowing CancellationException + NonCancellable cleanup",
      "nodes": [
        {
          "title": "Compute / Retry Loop",
          "subtitle": "Call ensureActive() / yield() per batch",
          "tag": "Checks Job state"
        },
        {
          "title": "Selective Catch",
          "subtitle": "catch (e: CancellationException) { throw e }",
          "tag": "Preserves cancellation"
        },
        {
          "title": "Domain Error Handler",
          "subtitle": "catch (e: IOException) { log/retry }",
          "tag": "Handles real failures"
        },
        {
          "title": "Suspend Cleanup",
          "subtitle": "finally { withContext(NonCancellable) }",
          "tag": "Safe resource close"
        }
      ],
      "edges": [
        "Check active",
        "Rethrow cancel",
        "Clean up in finally"
      ]
    }
  },
  "kotlin.modeling.sealed-hierarchies": {
    "title": "Exhaustive Domain Modeling with Sealed Interfaces & Value Types",
    "caption": "Replace nullable booleans and string error codes with a sealed interface hierarchy so the Kotlin compiler enforces exhaustive when handling.",
    "failureFlow": {
      "summary": "Nullable fields (data=null, error=null, isPending=false) allow impossible states and NPEs",
      "nodes": [
        "Result(data=null, err=null)",
        "New Failure Mode Added Later",
        "Caller Misses Case -> Runtime Bug"
      ]
    },
    "productionFlow": {
      "summary": "Sealed interface makes illegal states unrepresentable and enforces compile-time exhaustiveness",
      "nodes": [
        {
          "title": "Sealed Hierarchy",
          "subtitle": "sealed interface PaymentOutcome",
          "tag": "Closed type set"
        },
        {
          "title": "Explicit Variants",
          "subtitle": "Authorized · Declined · RateLimited",
          "tag": "Variant-specific data"
        },
        {
          "title": "Exhaustive when",
          "subtitle": "when (outcome) { is Authorized -> ... }",
          "tag": "No else branch needed"
        },
        {
          "title": "Compile-Time Safety",
          "subtitle": "Adding new subtype flags all callers",
          "tag": "Exhaustive when expressions"
        }
      ],
      "edges": [
        "Define variants",
        "Return typed state",
        "Compiler checks when"
      ]
    }
  },
  "kotlin.flows.backpressure-operators": {
    "title": "Kotlin Flow Backpressure: buffer vs. conflate vs. collectLatest",
    "caption": "Choose the right operator for fast producers and slow collectors: buffer() preserves all events, conflate() keeps the latest, and collectLatest() cancels stale work.",
    "failureFlow": {
      "summary": "Sequential collect on 60Hz updates processes every outdated intermediate state and lags seconds behind",
      "nodes": [
        "Producer Emits 50 Search Queries/s",
        "Slow 200ms DB Collector Runs Sequentially",
        "UI Lags 10 Seconds Behind User!"
      ]
    },
    "productionFlow": {
      "summary": "Match backpressure strategy to domain invariant (bounded event buffering vs latest state)",
      "nodes": [
        {
          "title": "Fast Producer Flow",
          "subtitle": "Emits events faster than consumer",
          "tag": "Backpressure point"
        },
        {
          "title": "buffer(capacity = 64)",
          "subtitle": "Bounded in-process queue",
          "tag": "No overflow drop; not durable"
        },
        {
          "title": "conflate() / StateFlow",
          "subtitle": "Drops intermediate ticks for metrics/UI",
          "tag": "Keeps latest value"
        },
        {
          "title": "collectLatest { ... }",
          "subtitle": "Cancels in-flight network call on new input",
          "tag": "Saves wasted I/O"
        }
      ],
      "edges": [
        "Audit stream",
        "Live telemetry",
        "Superseding query"
      ]
    }
  },
  "kotlin.performance.value-classes": {
    "title": "@JvmInline Value Classes: Representation and Boxing & Boxing Boundaries",
    "caption": "@JvmInline value classes compile to raw primitives on the JVM stack/fields, preventing primitive parameter swaps—unless boxed by nullable or generic boundaries.",
    "failureFlow": {
      "summary": "Raw Long parameters allow swapping (userId, merchantId); nullable ValueClass? boxes on the heap",
      "nodes": [
        "transfer(from: Long, to: Long, jpy: Long)",
        "Caller Swaps to & jpy by Mistake",
        "Compiles Cleanly -> Wrong Transfer!"
      ]
    },
    "productionFlow": {
      "summary": "Distinct @JvmInline value classes enforce compile-time types while erasing to raw primitives at runtime",
      "nodes": [
        {
          "title": "@JvmInline Declaration",
          "subtitle": "value class AccountId(val raw: Long)",
          "tag": "init validation"
        },
        {
          "title": "Type-Safe Signature",
          "subtitle": "transfer(from: AccountId, amount: Yen)",
          "tag": "Swap fails compile"
        },
        {
          "title": "JVM Bytecode Erasure",
          "subtitle": "Compiles to primitive long on hot path",
          "tag": "Unboxed direct representation"
        },
        {
          "title": "Boxing Awareness",
          "subtitle": "Avoid ValueClass? or List<ValueClass>",
          "tag": "Keep unboxed in loops"
        }
      ],
      "edges": [
        "Wrap primitive",
        "Check at compile time",
        "Erase at runtime"
      ]
    }
  },
  "kotlin.interop.platform-nullability": {
    "title": "Hardening Java Platform Types (T!) & JSON Deserialization Boundaries",
    "caption": "Java types without nullability annotations enter Kotlin as platform types (String!) and bypass null checks until they blow up downstream; convert at the boundary.",
    "failureFlow": {
      "summary": "Java getHeader() returns null into inferred Kotlin platform type -> NPE crashes deep in domain logic",
      "nodes": [
        "Java SDK Returns String! (null)",
        "Inferred val x = javaObj.getName()",
        "Delayed NullPointerException in Core!"
      ]
    },
    "productionFlow": {
      "summary": "Explicit nullable/non-null Kotlin types at the interop boundary + strict DTO validation",
      "nodes": [
        {
          "title": "Java / JSON Boundary",
          "subtitle": "Untrusted external return or payload",
          "tag": "Never infer T!"
        },
        {
          "title": "Explicit Type Cast",
          "subtitle": "val name: String = raw.orEmpty() / requireNotNull",
          "tag": "Fails fast at edge"
        },
        {
          "title": "Validated Domain DTO",
          "subtitle": "Non-null Kotlin properties + defaults",
          "tag": "Null-safe interior"
        },
        {
          "title": "Core Business Logic",
          "subtitle": "Validated Kotlin boundary types",
          "tag": "Reject invalid boundary values"
        }
      ],
      "edges": [
        "Intercept T!",
        "Validate / default",
        "Pass clean domain type"
      ]
    }
  },
  "kotlin.testing.virtual-time": {
    "title": "Deterministic Coroutine Testing with runTest & Virtual Time Scheduler",
    "caption": "Replace real Thread.sleep or Dispatchers.Default in tests with runTest and StandardTestDispatcher so retry backoff uses virtual time without a wall-clock sleep.",
    "failureFlow": {
      "summary": "Hardcoded Dispatchers.IO and real delays make retry tests take 30 seconds and flake on CI load",
      "nodes": [
        "Hardcoded Dispatchers.IO in Class",
        "Real delay(10_000) in Unit Test",
        "Slow 30s Test Flakes Under CI Load"
      ]
    },
    "productionFlow": {
      "summary": "Inject CoroutineDispatcher + advanceTimeBy() on virtual TestCoroutineScheduler",
      "nodes": [
        {
          "title": "Dispatcher Injection",
          "subtitle": "class Client(dispatcher: CoroutineDispatcher)",
          "tag": "Testable seam"
        },
        {
          "title": "runTest Harness",
          "subtitle": "StandardTestDispatchershares scheduler",
          "tag": "Virtual clock = 0ms"
        },
        {
          "title": "Virtual Time Control",
          "subtitle": "advanceTimeBy(5_000); runCurrent()",
          "tag": "Instant tick check"
        },
        {
          "title": "Deterministic Assert",
          "subtitle": "Verify exact retry count at T=4999 vs 5000",
          "tag": "No backoff wall-clock sleep"
        }
      ],
      "edges": [
        "Inject test dispatcher",
        "Advance virtual clock",
        "Assert exact state"
      ]
    }
  },
  "kotlin.backend.context-propagation": {
    "title": "CoroutineContext Propagation Across Thread Hops (ThreadContextElement & MDC)",
    "caption": "Explicit MDCContext follows the coroutine. Blocking JDBC runs synchronously inside one transaction on a shared blocking dispatcher; MDC never carries a connection.",
    "failureFlow": {
      "summary": "Raw ThreadLocal / MDC set before suspend point is lost or leaked when coroutine resumes on Thread B",
      "nodes": [
        "MDC.put(\"traceId\", id) on Thread-1",
        "delay() / IO Suspend Switches to Thread-2",
        "Thread-2 Logs Missing traceId + Thread-1 Leaked!"
      ]
    },
    "productionFlow": {
      "summary": "CoroutineContext element + ThreadContextElement restores and cleans ThreadLocal on every resume/suspend",
      "nodes": [
        {
          "title": "Request map",
          "subtitle": "MDCContext(mapOf(requestId))",
          "tag": "No raw put/remove"
        },
        {
          "title": "Suspend HTTP",
          "subtitle": "No JDBC transaction held",
          "tag": "Verdict can become stale"
        },
        {
          "title": "Shared DB dispatcher",
          "subtitle": "limitedParallelism view",
          "tag": "Other callers still need budgets"
        },
        {
          "title": "Synchronous transaction",
          "subtitle": "Order + outbox; no suspension",
          "tag": "Recheck invariants"
        }
      ],
      "edges": [
        "Scoped logging",
        "Offload blocking work",
        "Commit local writes"
      ]
    }
  },
  "arch.japan.rfc-ringi-alignment": {
    "title": "Japan Engineering RFC & Nemawashi / Ringi Alignment Workflow",
    "caption": "Align cross-functional stakeholders (Nemawashi) on non-goals, failure modes, and rollback gates before formal Ringi sign-off and staged rollout.",
    "failureFlow": {
      "summary": "Surprise RFC with no pre-alignment or rollback metrics stalls in review or breaks partner SLAs",
      "nodes": [
        "Unannounced Design Dropped in Review",
        "Accounting & SRE Raise Unplanned Blockers",
        "Weeks of Rework & Delayed Launch"
      ]
    },
    "productionFlow": {
      "summary": "Quantified Problem -> Options Trade-Offs -> Nemawashi Pre-Alignment -> Shadow & Feature-Flag Gate",
      "nodes": [
        {
          "title": "1. Quantified Problem",
          "subtitle": "JST peak TPS, latency & explicit Non-Goals",
          "tag": "Clear scope"
        },
        {
          "title": "2. Options Matrix",
          "subtitle": "Compare Option A vs B (pros/cons/cost)",
          "tag": "Explicit trade-offs"
        },
        {
          "title": "3. Nemawashi Alignment",
          "subtitle": "Pre-align Finance, Mobile & SRE SLAs",
          "tag": "Sign-off recorded"
        },
        {
          "title": "4. Rollout & Rollback",
          "subtitle": "7-day shadow parity -> 1%..100% flag",
          "tag": "Compatibility-aware rollback"
        }
      ],
      "edges": [
        "Frame impact",
        "Pre-align teams",
        "Gate with shadow parity"
      ]
    }
  },
  "arch.migration.strangler-rollout": {
    "title": "Strangler Fig Decomposition: Shadow Reads, Dual Writes & Cutover",
    "caption": "A monotonic source version and tombstones protect backfill. Rollback transfers fenced authority only after reverse-sync catch-up and compatibility checks.",
    "failureFlow": {
      "summary": "Big-bang flag flip without shadow parity verification causes immediate data divergence and rollback pain",
      "nodes": [
        "Big-Bang Cutover to New Service",
        "Unspotted Edge-Case Calculation Bug",
        "Corrupted Production Records!"
      ]
    },
    "productionFlow": {
      "summary": "4-phase Strangler Fig rollout with automated diff telemetry and instant rollback path",
      "nodes": [
        {
          "title": "Legacy authority",
          "subtitle": "Outbox/CDC + versioned backfill",
          "tag": "One writer authority"
        },
        {
          "title": "Bounded shadow read",
          "subtitle": "Read-only queue; drop if full",
          "tag": "Shared-resource budget"
        },
        {
          "title": "Read then write cutover",
          "subtitle": "Observe coverage; fence old authority",
          "tag": "No magic parity threshold"
        },
        {
          "title": "Rollback window",
          "subtitle": "Reverse sync to known watermark",
          "tag": "Flag alone is insufficient"
        }
      ],
      "edges": [
        "Compare shadow reads",
        "Controlled handover",
        "Check catch-up"
      ]
    }
  },
  "arch.database.expand-contract": {
    "title": "Compatible Database Schema Evolution (Expand -> Migrate -> Contract)",
    "caption": "Nullable expansion avoids a rewrite in the shown PostgreSQL case, but still takes a lock. Finish the dual-writer rollout before conditional backfill and read cutover.",
    "failureFlow": {
      "summary": "Renaming a column in place breaks running v1 app pods immediately during a rolling deployment",
      "nodes": [
        "ALTER TABLE RENAME COLUMN",
        "Running v1 Pods Query Old Column Name",
        "100% SQL Errors During Deploy!"
      ]
    },
    "productionFlow": {
      "summary": "Additive expand -> dual-write + chunked backfill -> switch reads -> contract old column",
      "nodes": [
        {
          "title": "Expand schema",
          "subtitle": "Add nullable display_name",
          "tag": "Short lock budget"
        },
        {
          "title": "All writers dual-write",
          "subtitle": "Copy whole name; bounded backfill",
          "tag": "No old-only writer"
        },
        {
          "title": "Validate + read switch",
          "subtitle": "CHECK validation; keep rollback compatibility",
          "tag": "Locks still matter"
        },
        {
          "title": "Contract later",
          "subtitle": "Retire old references before DROP",
          "tag": "Ends old-binary support"
        }
      ],
      "edges": [
        "Writer rollout",
        "Verify data",
        "Retire compatibility"
      ]
    }
  },
  "arch.reliability.slo-error-budgets": {
    "title": "SLO Error Budget Burn-Rate Alerting & Blameless Postmortem Loop",
    "caption": "A request-based SLO uses eligible request counts. The worked 15-minute incident consumes 6.94% of a 99.9% monthly budget at the assumed steady traffic.",
    "failureFlow": {
      "summary": "Noisy CPU alerts cause pager fatigue while slow error burn silently exhausts the monthly 99.9% SLO",
      "nodes": [
        "Static Threshold Pager Fatigue",
        "0.5% Error Burn Goes Unnoticed for 6 Days",
        "Monthly SLO Blown + Blame Culture"
      ]
    },
    "productionFlow": {
      "summary": "Fast/slow burn-rate windows + error budget policy + blameless structural remediation",
      "nodes": [
        {
          "title": "Eligible requests",
          "subtitle": "2,592,000,000 per 30 days",
          "tag": "1,000/s assumption"
        },
        {
          "title": "Error budget",
          "subtitle": ".001 * total = 2,592,000",
          "tag": "99.9% SLO"
        },
        {
          "title": "Incident errors",
          "subtitle": "900s * 1,000/s * .20 = 180,000",
          "tag": "200x instantaneous burn"
        },
        {
          "title": "Budget consumed",
          "subtitle": "180,000 / 2,592,000 = 6.94%",
          "tag": "Not a time-based budget"
        }
      ],
      "edges": [
        "Define bad fraction",
        "Count bad requests",
        "Compare budget"
      ]
    }
  },
  "arch.domain.monetary-timezones": {
    "title": "Exact Monetary Minor Units (JPY vs. USD) & Asia/Tokyo Cutoff Boundaries",
    "caption": "Never store money in IEEE-754 floats; represent amounts as integer minor units with currency scale metadata and convert UTC instants to Asia/Tokyo for daily settlement.",
    "failureFlow": {
      "summary": "Float rounding loses yen/cents, and slicing by UTC midnight puts 09:00–23:59 JST orders in the wrong day",
      "nodes": [
        "double amount = 0.1 + 0.2; // 0.30000000000000004",
        "Hardcoded *100 Breaks 0-Decimal JPY",
        "UTC Midnight Splits Tokyo Business Day!"
      ]
    },
    "productionFlow": {
      "summary": "Integer minor units + ISO-4217 exponent lookup + UTC Instant storage with ZoneId(\"Asia/Tokyo\") cutoffs",
      "nodes": [
        {
          "title": "Money Value Object",
          "subtitle": "amountMinor: Long + currency: CurrencyCode",
          "tag": "JPY scale=0 · USD scale=2"
        },
        {
          "title": "Explicit Rounding Rule",
          "subtitle": "HALF_UP / HALF_EVEN on tax & FX splits",
          "tag": "Remainder allocation"
        },
        {
          "title": "UTC Instant Storage",
          "subtitle": "TIMESTAMPTZ / Instant in DB & events",
          "tag": "Unambiguous timeline"
        },
        {
          "title": "JST Settlement Window",
          "subtitle": "ZonedDateTime(Asia/Tokyo) 00:00..24:00",
          "tag": "Exact merchant cutoff"
        }
      ],
      "edges": [
        "Validate currency scale",
        "Store UTC Instant",
        "Slice by Asia/Tokyo"
      ]
    }
  },
  "arch.observability.distributed-tracing": {
    "title": "W3C TraceContext Propagation Across Queues & Bounded Metric Cardinality",
    "caption": "Trace context crosses the outbox and broker. The finite label example has at most 4 * 3 * 3 = 36 combinations per service instance, before extra labels.",
    "failureFlow": {
      "summary": "Dropping trace headers at queue boundaries blinds root-cause analysis; user_id in metric labels crashes TSDB",
      "nodes": [
        "Trace Dropped on Pub/Sub Enqueue",
        "metric.labels(user_id=...) Creates 5M Series",
        "Prometheus OOMs During Incident!"
      ]
    },
    "productionFlow": {
      "summary": "W3C traceparent in queue metadata + low-cardinality metric labels + Exemplars linking metrics to traces",
      "nodes": [
        {
          "title": "Request context",
          "subtitle": "Traceparent + tracestate",
          "tag": "Validate incoming context"
        },
        {
          "title": "Outbox columns",
          "subtitle": "Persist context with event",
          "tag": "Local transaction"
        },
        {
          "title": "Broker + consumer",
          "subtitle": "Extract parent/link per processing model",
          "tag": "Sampling may omit spans"
        },
        {
          "title": "Telemetry dimensions",
          "subtitle": "Bound metric labels; IDs in safe logs/spans",
          "tag": "36 example combinations"
        }
      ],
      "edges": [
        "Serialize",
        "Forward + extract",
        "Correlate evidence"
      ]
    }
  },
  "arch.api.contract-evolution": {
    "title": "Backward-Compatible API Evolution & Sunset Lifecycle for Mobile/Partner Clients",
    "caption": "Compatibility depends on actual decoder and field semantics. Retirement follows a supported-client policy; zero observed traffic is not proof all old clients disappeared.",
    "failureFlow": {
      "summary": "Renaming a JSON field or adding a strict enum value crashes 6-month-old iOS/Android clients in the wild",
      "nodes": [
        "Server Renames status -> state",
        "Old Mobile App Expects status Field",
        "Crash on Launch for 15% of Users!"
      ]
    },
    "productionFlow": {
      "summary": "Additive schema changes + tolerant reader enum fallback + Sunset header telemetry gate",
      "nodes": [
        {
          "title": "Additive payload",
          "subtitle": "Keep documented old semantics",
          "tag": "Strict decoders may break"
        },
        {
          "title": "Enums + capability",
          "subtitle": "Do not send unknown values to old parsers",
          "tag": "Version if needed"
        },
        {
          "title": "Client evidence",
          "subtitle": "Version telemetry + contracts + notice",
          "tag": "Avoid unbounded labels"
        },
        {
          "title": "Supported retirement",
          "subtitle": "End compatibility deliberately; reserve tags",
          "tag": "Old binaries may break"
        }
      ],
      "edges": [
        "Check contracts",
        "Measure + communicate",
        "Apply support policy"
      ]
    }
  },
  "arch.interview.tradeoff-defense": {
    "title": "Reservation Capacity, Admission, and Correctness",
    "caption": "Workload estimates explain admission limits; authoritative state transitions protect inventory and recovery.",
    "failureFlow": {
      "summary": "Unbounded admission overloads the write path and leaves outcomes unclear",
      "nodes": [
        "Unbounded incoming requests",
        "Database and queue saturation",
        "Unknown or duplicate outcomes"
      ]
    },
    "productionFlow": {
      "summary": "Offered load -> bounded admission -> atomic reservation -> recoverable outcome",
      "nodes": [
        {
          "title": "1. Offered load",
          "subtitle": "200,000 buyers / 4s = 50,000 requests/s",
          "tag": "Illustrative workload"
        },
        {
          "title": "2. Bounded admission",
          "subtitle": "Durable intent and a finite waiting queue",
          "tag": "Pending is not reserved"
        },
        {
          "title": "3. Atomic reservation",
          "subtitle": "Claim identity, decrement stock, record HELD",
          "tag": "One database transaction"
        },
        {
          "title": "4. Recoverable outcome",
          "subtitle": "Replay result or expire held state once",
          "tag": "Stable identity and version"
        }
      ],
      "edges": [
        "Quantify load",
        "Isolate bottleneck",
        "Recover by identity"
      ]
    }
  }
};

export function getLessonDiagramSpec(
  objectiveKey: string | undefined,
  title: string,
  topicID: string | undefined,
  mechanisms: { title: string; body: string }[],
): LessonDiagramSpec {
  if (objectiveKey && LESSON_DIAGRAM_SPECS[objectiveKey]) {
    return LESSON_DIAGRAM_SPECS[objectiveKey];
  }

  // Fallback synthesizer if a new custom lesson is ever added
  const m0 = mechanisms[0] ?? { title: 'Input Boundary', body: 'Validate caller context and inputs' };
  const m1 = mechanisms[1] ?? { title: 'Core Mechanism', body: 'Enforce domain invariant atomically' };
  const m2 = mechanisms[2] ?? { title: 'Safety Guard', body: 'Bound resource usage and errors' };
  const m3 = mechanisms[3] ?? { title: 'Observable Outcome', body: 'Verify telemetry and clean exit' };

  return {
    title: `${title} — Architecture Flow`,
    caption: 'Illustrative study outline derived from lesson headings. This fallback is not an authored system topology; use the lesson text to establish actual relationships and failure behavior.',
    failureFlow: {
      summary: 'Failure behavior has not been mapped for this lesson',
      nodes: ['Input boundary', 'Stated assumptions', 'Possible outcome'],
    },
    productionFlow: {
      summary: 'Study headings in reading order; arrows do not imply runtime dependencies',
      nodes: [
        { title: m0.title, subtitle: m0.body.slice(0, 48), tag: topicID?.toUpperCase() ?? 'STAGE 1' },
        { title: m1.title, subtitle: m1.body.slice(0, 48), tag: 'STAGE 2' },
        { title: m2.title, subtitle: m2.body.slice(0, 48), tag: 'STAGE 3' },
        { title: m3.title, subtitle: m3.body.slice(0, 48), tag: 'OUTCOME' },
      ],
      edges: ['Validate', 'Execute', 'Verify'],
    },
  };
}
