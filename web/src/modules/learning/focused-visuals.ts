import type { LessonVisual } from './lesson-visuals';

// Focused edition (catalog v12 and v13): one concept map per lesson, in the terms of its running example.
// These replace the earlier map for the same objective. Dashed edges are delayed, conditional,
// or feedback relationships named by their label.
export const FOCUSED_VISUALS: Record<string, LessonVisual> = {
    "architecture.practice.domain.contexts": {
      "title": "One reservation and two passes",
      "caption": "Booking keeps the sale. Admission replaces the serial that may open the gate.",
      "nodes": [
        {
          "id": "1",
          "title": "Booking",
          "detail": "R17 remains confirmed for B12.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Translation",
          "detail": "Use R17 to locate its current admission pass.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Admission",
          "detail": "Serial 41 replaces serial 40 before the scan.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "entitlement"
        },
        {
          "from": "2",
          "to": "3",
          "label": "replace"
        }
      ]
    },
    "architecture.practice.domain.aggregate": {
      "title": "R17 owns its assignments",
      "caption": "The root checks every request against the allocation before replacing an assignment.",
      "nodes": [
        {
          "id": "1",
          "title": "Move request",
          "detail": "Lina asks to move to B14.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Reservation R17",
          "detail": "Check the group and allocated seats together.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Guest assignments",
          "detail": "The number of assigned guests stays the same.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "identify guest"
        },
        {
          "from": "2",
          "to": "3",
          "label": "replace"
        }
      ]
    },
    "java.practice.settings.binding": {
      "title": "From a property to a deadline",
      "caption": "The service reads a checked duration and stores its effect on B12 when the customer selects a seat.",
      "nodes": [
        {
          "id": "1",
          "title": "External setting",
          "detail": "The venue supplies 6m for booking.lifetime.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Policy record",
          "detail": "The constructor accepts six minutes and a limit of two seats.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Issued hold",
          "detail": "The deadline is 18:06 for a hold starting at 18:00.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "bind"
        },
        {
          "from": "2",
          "to": "3",
          "label": "add"
        }
      ]
    },
    "architecture.practice.patterns.strategy": {
      "title": "One checkout with a selected fee",
      "caption": "The desk agreement supplies the capped calculation. The quote adds the returned fee to the seat total.",
      "nodes": [
        {
          "id": "1",
          "title": "Desk agreement",
          "detail": "Select the rule for an authorised desk purchase.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Capped fee",
          "detail": "Two seats cost 100 cents in fees.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Quote",
          "detail": "R17 totals 4,100 cents at the desk.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "select"
        },
        {
          "from": "2",
          "to": "3",
          "label": "add fee"
        }
      ]
    },
    "java.practice.contracts.contract": {
      "title": "Evidence of a refused transfer",
      "caption": "The observations after the move include both assignments, making an accidental release visible.",
      "nodes": [
        {
          "id": "1",
          "title": "Known fixture",
          "detail": "R17 has B12 and R18 has B14.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Move R17 to B14",
          "detail": "The repository must refuse the occupied seat.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Preserved state",
          "detail": "R17 still has B12 and R18 still has B14.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "request"
        },
        {
          "from": "2",
          "to": "3",
          "label": "read again"
        }
      ]
    },
    "devops.practice.cost.unit-cost": {
      "title": "One reporting day",
      "caption": "A smaller bill improves the unit cost only when enough confirmed reservations are delivered.",
      "nodes": [
        {
          "id": "1",
          "title": "Daily resources",
          "detail": "72 machine-hours plus two charges of 24.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "120 units",
          "detail": "Count 6,000 distinct confirmations for the same day.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "0.020 each",
          "detail": "Compare with 0.024 under the fixed deployment.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "total"
        },
        {
          "from": "2",
          "to": "3",
          "label": "divide"
        }
      ]
    },
    "arch.foundations.structure": {
      "title": "Who can promise B12",
      "caption": "Only an award from the shared register justifies a confirmation. The screen alone gives the customer no claim.",
      "nodes": [
        {
          "id": "1",
          "title": "Web or desk",
          "detail": "Displays the current seating plan.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Shared register",
          "detail": "Accepts one receipt per performance and seat.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Confirmation",
          "detail": "The channel issues a receipt after a successful claim.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "claim"
        },
        {
          "from": "2",
          "to": "3",
          "label": "award"
        }
      ]
    },
    "arch.foundations.qualities": {
      "title": "The clock belongs to the desk",
      "caption": "The terminal sees the whole interval, including waiting for a worker and returning the result.",
      "nodes": [
        {
          "id": "1",
          "title": "Press Confirm",
          "detail": "Start the timer for each valid request.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Register decides",
          "detail": "An award and a definite refusal are both useful answers.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Visible result",
          "detail": "A missing answer counts as a miss after 400 milliseconds.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "wait"
        },
        {
          "from": "2",
          "to": "3",
          "label": "reply"
        }
      ]
    },
    "arch.foundations.constraints": {
      "title": "B12 during a disconnection",
      "caption": "The decision to exclude B12 from web sales is made before the link disappears.",
      "nodes": [
        {
          "id": "1",
          "title": "Saturday plan",
          "detail": "The theatre assigns B12 to the box office.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Desk allocation",
          "detail": "The terminal accepts a complete plan for Saturday.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Local receipt",
          "detail": "The local record prevents another sale after a restart.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "exclude online"
        },
        {
          "from": "2",
          "to": "3",
          "label": "sell once"
        }
      ]
    },
    "arch.foundations.cohesion": {
      "title": "One decision at issue time",
      "caption": "A single deadline lets the payment handler apply the agreement without learning the duration policy.",
      "nodes": [
        {
          "id": "1",
          "title": "Duration policy",
          "detail": "Select six or ten minutes at issue time.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Stored deadline",
          "detail": "The chosen instant belongs to this hold.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Payment handler",
          "detail": "At the deadline a new payment is too late.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "add to start"
        },
        {
          "from": "2",
          "to": "3",
          "label": "compare"
        }
      ]
    },
    "arch.foundations.dependencies": {
      "title": "A call during replay",
      "caption": "The decision invokes an operation it owns. The report supplies a recorded observation without the terminal library.",
      "nodes": [
        {
          "id": "1",
          "title": "Payment decision",
          "detail": "Compares the observation with the hold deadline.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Observation",
          "detail": "Declares the time operation in booking terms.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Replay source",
          "detail": "Returns the instant recorded for this payment.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "calls"
        },
        {
          "from": "2",
          "to": "3",
          "label": "supplied by"
        }
      ]
    },
    "arch.foundations.modules": {
      "title": "Cancelling a particular booking",
      "caption": "The caller supplies R17. Only the booking module coordinates the reservation history and the assignment of B12.",
      "nodes": [
        {
          "id": "1",
          "title": "Box office",
          "detail": "The cashier identifies a reservation.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Public operation",
          "detail": "The module checks the current owner.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Private records",
          "detail": "A cancellation is remembered and the seat released.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "cancel R17"
        },
        {
          "from": "2",
          "to": "3",
          "label": "changes together"
        }
      ]
    },
    "arch.foundations.layers": {
      "title": "Where each decision lives",
      "caption": "R17 reaches the store only after the theatre has checked the price band. The result returns to the terminal.",
      "nodes": [
        {
          "id": "1",
          "title": "Presentation",
          "detail": "Translate the row and number to B14.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Domain",
          "detail": "Check the band of the proposed replacement.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Data",
          "detail": "Preserve the existing seat if the change fails.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "request"
        },
        {
          "from": "2",
          "to": "3",
          "label": "move if free"
        }
      ]
    },
    "arch.foundations.ports": {
      "title": "Translating one row",
      "caption": "The file reader supplies the same move a cashier can request. The register owns the conditional change.",
      "nodes": [
        {
          "id": "1",
          "title": "File adapter",
          "detail": "Convert the three columns into a move.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Transfer operation",
          "detail": "Compare the two price bands.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Register adapter",
          "detail": "Change the assignment only if the expected seat is current.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "request"
        },
        {
          "from": "2",
          "to": "3",
          "label": "exchange"
        }
      ]
    },
    "arch.foundations.clean": {
      "title": "Source references point inward",
      "caption": "The terminal knows about a transfer. The transfer knows about seats. A seat can compare bands without knowing either caller.",
      "nodes": [
        {
          "id": "1",
          "title": "Terminal",
          "detail": "Converts an outcome to a message.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Transfer use case",
          "detail": "Coordinates retrieval and the conditional move.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Seat policy",
          "detail": "Compares the recorded price bands.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "uses"
        },
        {
          "from": "2",
          "to": "3",
          "label": "uses"
        }
      ]
    },
    "arch.foundations.monolith": {
      "title": "One release with two owners",
      "caption": "The call stays inside the executable. Each module controls the records it changes.",
      "nodes": [
        {
          "id": "1",
          "title": "Booking module",
          "detail": "Moves R17 and assigns revision 4.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Replacement",
          "detail": "Carries the reference, revision and seat.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Notification module",
          "detail": "Records a pending delivery for that revision.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "creates"
        },
        {
          "from": "2",
          "to": "3",
          "label": "schedule"
        }
      ]
    },
    "arch.foundations.services": {
      "title": "A durable handover",
      "caption": "The booking side can repeat the same request after losing the reply. Delivery remembers the acceptance for that identifier.",
      "nodes": [
        {
          "id": "1",
          "title": "Booking store",
          "detail": "The move and the work to send are committed together.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Request R17/4",
          "detail": "The same identifier travels with each attempt.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Delivery store",
          "detail": "The response confirms acceptance of the recorded ticket.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "send"
        },
        {
          "from": "2",
          "to": "3",
          "label": "accept once"
        }
      ]
    },
    "arch.foundations.events": {
      "title": "Following the entrance subscription",
      "caption": "The broker distributes the published change. The entrance display uses the revision to keep its latest assignment.",
      "nodes": [
        {
          "id": "1",
          "title": "Booking",
          "detail": "Records the move to B14 and its revision.",
          "column": 0,
          "row": 0
        },
        {
          "id": "2",
          "title": "Message broker",
          "detail": "Each subscription receives a copy.",
          "column": 1,
          "row": 0
        },
        {
          "id": "3",
          "title": "Entrance display",
          "detail": "An earlier revision cannot replace a later assignment.",
          "column": 2,
          "row": 0
        }
      ],
      "edges": [
        {
          "from": "1",
          "to": "2",
          "label": "publish"
        },
        {
          "from": "2",
          "to": "3",
          "label": "deliver"
        }
      ]
    },
  "arch.api.contract-evolution": {
    "title": "Judging a change by the clients that exist",
    "caption": "The same request, showing split payments, can be met by taking a field away or by adding one. Only the second leaves deployed clients working.",
    "nodes": [
      {
        "id": "clients",
        "title": "Deployed clients",
        "detail": "App builds and partner systems written against today's response. The server team cannot update them.",
        "column": 0,
        "row": 0
      },
      {
        "id": "change",
        "title": "Show split payments",
        "detail": "The order response must say that points and a card were both used.",
        "column": 1,
        "row": 0
      },
      {
        "id": "replace",
        "title": "Replace payment_method",
        "detail": "Old clients look for a field that is gone, and they fail.",
        "column": 2,
        "row": 0
      },
      {
        "id": "tolerant",
        "title": "Tolerant reader",
        "detail": "A client that takes the fields it needs and skips the ones it does not know.",
        "column": 0,
        "row": 1
      },
      {
        "id": "add",
        "title": "Add payments next to it",
        "detail": "Old clients read what they always read. New clients read the list.",
        "column": 1,
        "row": 1
      },
      {
        "id": "remove",
        "title": "Remove the old field",
        "detail": "Only on evidence that no deployed client reads payment_method.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "clients",
        "to": "change",
        "label": "must keep working"
      },
      {
        "from": "change",
        "to": "replace",
        "label": "takes away: breaks"
      },
      {
        "from": "change",
        "to": "add",
        "label": "adds: safe"
      },
      {
        "from": "tolerant",
        "to": "add",
        "label": "skips the new field"
      },
      {
        "from": "add",
        "to": "remove",
        "label": "much later",
        "dashed": true
      }
    ]
  },
  "arch.database.expand-contract": {
    "title": "Renaming a column while two versions run",
    "caption": "Each arrow is a step that works with the code running before it and after it. The label is the condition for taking the step.",
    "nodes": [
      {
        "id": "expand",
        "title": "Expand: add display_name",
        "detail": "A nullable column next to full_name. The old code does not mention it.",
        "column": 0,
        "row": 0
      },
      {
        "id": "dual",
        "title": "v2 writes both columns",
        "detail": "Reads still use full_name, so v1 and v2 can run side by side.",
        "column": 1,
        "row": 0
      },
      {
        "id": "copy",
        "title": "Copy the old rows",
        "detail": "Sets display_name from full_name wherever the two differ, one range of ids at a time.",
        "column": 2,
        "row": 0
      },
      {
        "id": "contract",
        "title": "Contract: drop full_name",
        "detail": "The only step that cannot be undone. Afterwards only v4 works.",
        "column": 0,
        "row": 1
      },
      {
        "id": "stop",
        "title": "v4 stops writing full_name",
        "detail": "Possible once full_name allows null. v3 can still run next to it.",
        "column": 1,
        "row": 1
      },
      {
        "id": "read",
        "title": "v3 reads display_name",
        "detail": "Still writes both columns, so a rollback to v2 finds current values.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "expand",
        "to": "dual",
        "label": "v1 still works"
      },
      {
        "from": "dual",
        "to": "copy",
        "label": "every writer on v2"
      },
      {
        "from": "copy",
        "to": "read",
        "label": "no row differs"
      },
      {
        "from": "read",
        "to": "stop",
        "label": "full_name nullable"
      },
      {
        "from": "stop",
        "to": "contract",
        "label": "v3 will not return"
      }
    ]
  },
  "arch.domain.monetary-timezones": {
    "title": "From a number to an amount of money",
    "caption": "The fee on one payment: the count of minor units and the currency form one value, the rate keeps the product exact, and the rounding rule decides the result.",
    "nodes": [
      {
        "id": "minor",
        "title": "Minor units: 2625",
        "detail": "A long that counts the smallest unit of the currency.",
        "column": 0,
        "row": 0
      },
      {
        "id": "money",
        "title": "Money",
        "detail": "The number and the currency in one value: 2,625 yen or 26.25 euro.",
        "column": 1,
        "row": 0
      },
      {
        "id": "cur",
        "title": "Currency: JPY or EUR",
        "detail": "ISO 4217 gives the decimal places: 0 for the yen and 2 for the euro.",
        "column": 2,
        "row": 0
      },
      {
        "id": "rate",
        "title": "Rate: 360 basis points",
        "detail": "3.6% written as an integer, so that the product stays exact.",
        "column": 0,
        "row": 1
      },
      {
        "id": "exact",
        "title": "Exact product: 94.5",
        "detail": "2625 x 360 / 10,000. It is not a whole number of minor units.",
        "column": 1,
        "row": 1
      },
      {
        "id": "rule",
        "title": "Rounding rule",
        "detail": "Named by the caller. HALF_UP gives 95, DOWN and HALF_EVEN give 94.",
        "column": 2,
        "row": 1
      },
      {
        "id": "fee",
        "title": "Fee: 95",
        "detail": "A new Money in the same currency: JPY 95 or EUR 0.95.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "minor",
        "to": "money",
        "label": "count"
      },
      {
        "from": "cur",
        "to": "money",
        "label": "unit and decimals"
      },
      {
        "from": "money",
        "to": "exact",
        "label": "multiplied"
      },
      {
        "from": "rate",
        "to": "exact",
        "label": "by the rate"
      },
      {
        "from": "exact",
        "to": "fee",
        "label": "rounded to"
      },
      {
        "from": "rule",
        "to": "fee",
        "label": "decides 94 or 95"
      }
    ]
  },
  "arch.interview.tradeoff-defense": {
    "title": "From 200,000 buyers to one stock row",
    "caption": "The waiting room and the admission rate reduce the crowd to 100 buyers per second. Only the stock row decides whether a ticket exists.",
    "nodes": [
      {
        "id": "buyers",
        "title": "200,000 buyers",
        "detail": "They arrive within ten seconds of the opening. Each wants one or two of the 5,000 tickets.",
        "column": 0,
        "row": 0
      },
      {
        "id": "room",
        "title": "Waiting room",
        "detail": "Gives each buyer a queue number and shows the serving number from a cached response. It never counts tickets.",
        "column": 1,
        "row": 0
      },
      {
        "id": "admit",
        "title": "Admission: 100 per second",
        "detail": "A controller raises the serving number by 100 each second, and a buyer whose number is served receives a signed admission token. It stops while no ticket is available.",
        "column": 2,
        "row": 0
      },
      {
        "id": "sweep",
        "title": "Expiry job",
        "detail": "Releases holds that were not paid within ten minutes and adds their tickets back to the stock row.",
        "column": 0,
        "row": 1
      },
      {
        "id": "stock",
        "title": "Stock row in PostgreSQL",
        "detail": "The only place that counts. available plus the tickets in live holds always equals 5,000.",
        "column": 1,
        "row": 1
      },
      {
        "id": "hold",
        "title": "Hold",
        "detail": "One conditional update takes one or two tickets for an admitted buyer, or returns no row when they are gone.",
        "column": 2,
        "row": 1
      },
      {
        "id": "pay",
        "title": "Payment",
        "detail": "The hold moves to PAYING before the provider is called. An unknown outcome keeps the tickets until it is resolved.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "buyers",
        "to": "room",
        "label": "join the queue"
      },
      {
        "from": "room",
        "to": "admit",
        "label": "number is served"
      },
      {
        "from": "admit",
        "to": "hold",
        "label": "admission token"
      },
      {
        "from": "hold",
        "to": "stock",
        "label": "available >= qty"
      },
      {
        "from": "stock",
        "to": "admit",
        "label": "available, timing",
        "dashed": true
      },
      {
        "from": "sweep",
        "to": "stock",
        "label": "returns tickets",
        "dashed": true
      },
      {
        "from": "hold",
        "to": "pay",
        "label": "buyer pays"
      },
      {
        "from": "pay",
        "to": "stock",
        "label": "release if declined",
        "dashed": true
      }
    ]
  },
  "arch.japan.rfc-ringi-alignment": {
    "title": "What the page must hold before approval",
    "caption": "The four parts of the settlement proposal lead to a decision that reviewers can approve. Consultation before the review supplies the costs that only other teams know.",
    "nodes": [
      {
        "id": "problem",
        "title": "Problem in numbers",
        "detail": "17,280 failed checkouts in the peak hour, with the rate, the window and where it was measured.",
        "column": 0,
        "row": 0
      },
      {
        "id": "options",
        "title": "Options with costs",
        "detail": "Change nothing, a longer timeout, or an asynchronous flow. Each states its effect on the same number.",
        "column": 1,
        "row": 0
      },
      {
        "id": "decision",
        "title": "Decision",
        "detail": "The asynchronous flow, accepting that an entry may appear up to 60 seconds after its checkout.",
        "column": 2,
        "row": 0
      },
      {
        "id": "consult",
        "title": "Consulted one by one",
        "detail": "Nemawashi: Finance, Ledger and Security see the draft before the review, and their conditions go into it.",
        "column": 0,
        "row": 1
      },
      {
        "id": "approve",
        "title": "Written approval",
        "detail": "Ringi: each approver reads the page alone and records approval on it.",
        "column": 1,
        "row": 1
      },
      {
        "id": "wayback",
        "title": "Way back",
        "detail": "Stages by merchant, a stop condition fixed in advance, the return, and the date after which there is none.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "problem",
        "to": "options",
        "label": "sets the measure"
      },
      {
        "from": "options",
        "to": "decision",
        "label": "one is chosen"
      },
      {
        "from": "decision",
        "to": "wayback",
        "label": "if it is wrong"
      },
      {
        "from": "consult",
        "to": "options",
        "label": "adds hidden costs",
        "dashed": true
      },
      {
        "from": "consult",
        "to": "approve",
        "label": "no surprises"
      },
      {
        "from": "wayback",
        "to": "approve",
        "label": "page is complete"
      }
    ]
  },
  "arch.migration.strangler-rollout": {
    "title": "One writer for account 42",
    "caption": "The router sends each write to the writer of its account. A handover stops the old writer, lets the copy catch up, and only then starts the new one. After it, the copy for that account runs from the service to the legacy module.",
    "nodes": [
      {
        "id": "legacy",
        "title": "Legacy billing module",
        "detail": "Writer for every account at the start. Refuses writes for an account it has handed over.",
        "column": 1,
        "row": 0
      },
      {
        "id": "router",
        "title": "Router",
        "detail": "Sends each read by share and each write to the writer of its account.",
        "column": 0,
        "row": 1
      },
      {
        "id": "copy",
        "title": "Copy",
        "detail": "Carries the changes for an account from its writer to the other system, in one direction.",
        "column": 1,
        "row": 1
      },
      {
        "id": "handover",
        "title": "Handover of account 42",
        "detail": "Three steps in a fixed order. Between the first and the last, writes for this account are refused and retried.",
        "column": 2,
        "row": 1
      },
      {
        "id": "service",
        "title": "Billing service",
        "detail": "Holds a copy of each account until it becomes the writer for it.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "router",
        "to": "legacy",
        "label": "accounts not moved"
      },
      {
        "from": "router",
        "to": "service",
        "label": "moved accounts"
      },
      {
        "from": "legacy",
        "to": "copy",
        "label": "committed changes"
      },
      {
        "from": "copy",
        "to": "service",
        "label": "applied in order"
      },
      {
        "from": "handover",
        "to": "legacy",
        "label": "1. stops"
      },
      {
        "from": "handover",
        "to": "copy",
        "label": "2. catches up",
        "dashed": true
      },
      {
        "from": "handover",
        "to": "service",
        "label": "3. starts"
      }
    ]
  },
  "arch.observability.distributed-tracing": {
    "title": "One trace ID across three services",
    "caption": "The trace ID is created in checkout and travels in the traceparent header. Each service reports its own span, and the backend joins the spans by trace ID and parent ID.",
    "nodes": [
      {
        "id": "client",
        "title": "Checkout request",
        "detail": "Arrives from the customer's browser without a traceparent header.",
        "column": 0,
        "row": 0
      },
      {
        "id": "checkout",
        "title": "checkout: root span",
        "detail": "Creates the trace ID and its own span ID. The span has no parent.",
        "column": 1,
        "row": 0
      },
      {
        "id": "payment",
        "title": "payment: child span",
        "detail": "Keeps the trace ID, creates a new span ID and records the span of checkout as its parent.",
        "column": 2,
        "row": 0
      },
      {
        "id": "trace",
        "title": "One trace",
        "detail": "A tree of three spans. It shows that 1,801 ms of the 1,864 ms were spent in ledger.",
        "column": 0,
        "row": 1
      },
      {
        "id": "backend",
        "title": "Tracing backend",
        "detail": "Collects spans from all services, groups them by trace ID and links them by parent ID.",
        "column": 1,
        "row": 1
      },
      {
        "id": "ledger",
        "title": "ledger: child span",
        "detail": "Keeps the trace ID and records the span of payment as its parent. It calls nobody.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "client",
        "to": "checkout",
        "label": "no header"
      },
      {
        "from": "checkout",
        "to": "payment",
        "label": "traceparent"
      },
      {
        "from": "payment",
        "to": "ledger",
        "label": "traceparent"
      },
      {
        "from": "checkout",
        "to": "backend",
        "label": "span",
        "dashed": true
      },
      {
        "from": "payment",
        "to": "backend",
        "label": "span",
        "dashed": true
      },
      {
        "from": "ledger",
        "to": "backend",
        "label": "span",
        "dashed": true
      },
      {
        "from": "backend",
        "to": "trace",
        "label": "joined by trace ID"
      }
    ]
  },
  "arch.reliability.slo-error-budgets": {
    "title": "From requests to an error budget",
    "caption": "The payments API over 30 days: the SLI is measured, the SLO sets the target, and the difference between the target and 100% is the budget that incidents spend.",
    "nodes": [
      {
        "id": "req",
        "title": "Valid requests",
        "detail": "Every payment request counted at the load balancer: 2,592,000,000 in 30 days at 1,000 per second.",
        "column": 0,
        "row": 0
      },
      {
        "id": "sli",
        "title": "SLI: good / valid",
        "detail": "The share of valid requests answered without a server error. For this month it is 99.98%.",
        "column": 1,
        "row": 0
      },
      {
        "id": "slo",
        "title": "SLO: 99.9% over 30 days",
        "detail": "The target the SLI must stay above, measured over a rolling 30-day window.",
        "column": 2,
        "row": 0
      },
      {
        "id": "burn",
        "title": "Burn rate",
        "detail": "The error rate right now divided by 0.1%. At 16 the whole budget would be gone in 45 hours.",
        "column": 0,
        "row": 1
      },
      {
        "id": "spent",
        "title": "Budget spent: 20.3%",
        "detail": "The two incidents failed 525,600 requests out of the 2,592,000 allowed.",
        "column": 1,
        "row": 1
      },
      {
        "id": "budget",
        "title": "Error budget: 0.1%",
        "detail": "100% minus the target. 2,592,000 requests may fail in the window.",
        "column": 2,
        "row": 1
      },
      {
        "id": "policy",
        "title": "Error budget policy",
        "detail": "Budget left: releases continue. Budget used up: feature releases stop until the window recovers.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "req",
        "to": "sli",
        "label": "counted into"
      },
      {
        "from": "sli",
        "to": "slo",
        "label": "compared with"
      },
      {
        "from": "slo",
        "to": "budget",
        "label": "100% minus target"
      },
      {
        "from": "sli",
        "to": "spent",
        "label": "failed requests"
      },
      {
        "from": "budget",
        "to": "spent",
        "label": "allowance"
      },
      {
        "from": "sli",
        "to": "burn",
        "label": "error rate now"
      },
      {
        "from": "burn",
        "to": "spent",
        "label": "times duration"
      },
      {
        "from": "spent",
        "to": "policy",
        "label": "what is left decides"
      }
    ]
  },
  "cs.algorithms.bloom-filters": {
    "title": "A lookup with a Bloom filter in front of the file",
    "caption": "The filter answers from memory when a tested bit is 0. Only when all bits are 1 does the lookup go to the disk.",
    "nodes": [
      {
        "id": "key",
        "title": "Lookup for a key",
        "detail": "The engine hashes the key to 7 positions in the bit array.",
        "column": 0,
        "row": 0
      },
      {
        "id": "bits",
        "title": "Bit array of 10,000,000 bits",
        "detail": "1.25 MB in memory. Each key in the file set its 7 bits, and no bit is ever cleared.",
        "column": 1,
        "row": 0
      },
      {
        "id": "absent",
        "title": "Certainly absent",
        "detail": "At least one of the 7 bits is 0, so the key was never added. The engine answers without a disk read.",
        "column": 2,
        "row": 0
      },
      {
        "id": "file",
        "title": "File of a million keys",
        "detail": "Written once. Every key is added to the filter while the file is written.",
        "column": 0,
        "row": 1
      },
      {
        "id": "maybe",
        "title": "Possibly present",
        "detail": "All 7 bits are 1. Either the key was added, or other keys set the same bits.",
        "column": 1,
        "row": 1
      },
      {
        "id": "disk",
        "title": "Disk read",
        "detail": "Reads the block and gives the true answer. About 0.82% of the lookups for absent keys get this far and find nothing.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "key",
        "to": "bits",
        "label": "7 positions"
      },
      {
        "from": "file",
        "to": "bits",
        "label": "add sets 7 bits"
      },
      {
        "from": "bits",
        "to": "absent",
        "label": "some bit is 0"
      },
      {
        "from": "bits",
        "to": "maybe",
        "label": "all bits are 1"
      },
      {
        "from": "maybe",
        "to": "disk",
        "label": "must check"
      }
    ]
  },
  "cs.database.isolation-levels": {
    "title": "What happens to the second increment",
    "caption": "Both transactions read 10 and write 11. The level and the engine decide whether the second write is accepted, refused with an error, or never needed.",
    "nodes": [
      {
        "id": "read",
        "title": "A and B read value 10",
        "detail": "Each transaction reads the counter and computes 11 in application code.",
        "column": 0,
        "row": 0
      },
      {
        "id": "write",
        "title": "B writes 11 after A",
        "detail": "The UPDATE of B meets the lock of A on the counter row. The level and the engine decide what happens next.",
        "column": 1,
        "row": 0
      },
      {
        "id": "lost",
        "title": "Update lost: value 11",
        "detail": "PostgreSQL at READ COMMITTED. InnoDB at READ COMMITTED and at REPEATABLE READ.",
        "column": 2,
        "row": 0
      },
      {
        "id": "atomic",
        "title": "SET value = value + 1",
        "detail": "One statement reads and writes under the row lock, using the latest committed value.",
        "column": 0,
        "row": 1
      },
      {
        "id": "deadlock",
        "title": "Deadlock error 1213",
        "detail": "InnoDB at SERIALIZABLE: both reads took a shared lock, so neither UPDATE can proceed and one transaction is rolled back.",
        "column": 1,
        "row": 1
      },
      {
        "id": "failure",
        "title": "Serialization failure 40001",
        "detail": "PostgreSQL at REPEATABLE READ and SERIALIZABLE: the row changed after the snapshot of B was taken.",
        "column": 2,
        "row": 1
      },
      {
        "id": "ok",
        "title": "Value 12",
        "detail": "Both increments are counted.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "read",
        "to": "write",
        "label": "compute in the app"
      },
      {
        "from": "write",
        "to": "lost",
        "label": "level permits it"
      },
      {
        "from": "write",
        "to": "failure",
        "label": "PostgreSQL refuses"
      },
      {
        "from": "write",
        "to": "deadlock",
        "label": "InnoDB SERIALIZABLE"
      },
      {
        "from": "atomic",
        "to": "ok",
        "label": "one statement"
      },
      {
        "from": "deadlock",
        "to": "ok",
        "label": "after a retry",
        "dashed": true
      },
      {
        "from": "failure",
        "to": "ok",
        "label": "after a retry",
        "dashed": true
      }
    ]
  },
  "cs.database.mvcc-isolation": {
    "title": "How two correct transactions break one rule",
    "caption": "Both transactions read a state in which two doctors are on call. Each removes a different doctor, and the database accepts both commits.",
    "nodes": [
      {
        "id": "state",
        "title": "Shift 1234: two on call",
        "detail": "The committed state when both transactions start: Alice and Bob are on call.",
        "column": 1,
        "row": 0
      },
      {
        "id": "a_read",
        "title": "A counts: 2 on call",
        "detail": "Alice's transaction reads its snapshot and decides that she may go off call.",
        "column": 0,
        "row": 0
      },
      {
        "id": "b_read",
        "title": "B counts: 2 on call",
        "detail": "Bob's transaction reads its snapshot and decides that he may go off call.",
        "column": 2,
        "row": 0
      },
      {
        "id": "a_write",
        "title": "A updates the row of Alice",
        "detail": "Sets on_call to false for Alice. No other transaction has written this row.",
        "column": 0,
        "row": 1
      },
      {
        "id": "b_write",
        "title": "B updates the row of Bob",
        "detail": "Sets on_call to false for Bob. B still sees Alice as on call in its snapshot.",
        "column": 2,
        "row": 1
      },
      {
        "id": "commit",
        "title": "Both commits succeed",
        "detail": "The writes touch different rows, so the database finds no conflict between them.",
        "column": 1,
        "row": 1
      },
      {
        "id": "broken",
        "title": "Shift 1234: nobody on call",
        "detail": "The rule is broken, although each transaction kept it in the state that it saw.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "state",
        "to": "a_read",
        "label": "snapshot"
      },
      {
        "from": "state",
        "to": "b_read",
        "label": "snapshot"
      },
      {
        "from": "a_read",
        "to": "a_write",
        "label": "2, so leave"
      },
      {
        "from": "b_read",
        "to": "b_write",
        "label": "2, so leave"
      },
      {
        "from": "a_write",
        "to": "commit",
        "label": "commit"
      },
      {
        "from": "b_write",
        "to": "commit",
        "label": "commit"
      },
      {
        "from": "commit",
        "to": "broken",
        "label": "together"
      }
    ]
  },
  "cs.distributed.clocks-causality": {
    "title": "How two clocks reverse two writes",
    "caption": "Each server stamps its write with its own clock. The store sees only the two timestamps, and the earlier write carries the later one.",
    "nodes": [
      {
        "id": "w1",
        "title": "Write 1: Osaka",
        "detail": "The customer saves Osaka at 10:00:00. The load balancer sends the request to S1.",
        "column": 0,
        "row": 0
      },
      {
        "id": "s1",
        "title": "Server S1, clock 3 s fast",
        "detail": "Reads its wall clock, which says 10:00:03.",
        "column": 1,
        "row": 0
      },
      {
        "id": "t1",
        "title": "Timestamp 10:00:03",
        "detail": "The time of the write plus the 3 seconds by which the clock of S1 is wrong.",
        "column": 2,
        "row": 0
      },
      {
        "id": "version",
        "title": "Version in the row",
        "detail": "The fix: a write names the version it was based on, so the order does not depend on any clock.",
        "column": 0,
        "row": 1
      },
      {
        "id": "store",
        "title": "Store keeps the later timestamp",
        "detail": "Compares 10:00:02 with 10:00:03 and drops the Tokyo write.",
        "column": 1,
        "row": 1
      },
      {
        "id": "w2",
        "title": "Write 2: Tokyo",
        "detail": "The customer saves Tokyo at 10:00:02, two seconds after the first write. The request goes to S2.",
        "column": 0,
        "row": 2
      },
      {
        "id": "s2",
        "title": "Server S2, clock correct",
        "detail": "Reads its wall clock, which says 10:00:02.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "w1",
        "to": "s1",
        "label": "handled by"
      },
      {
        "from": "s1",
        "to": "t1",
        "label": "stamps"
      },
      {
        "from": "t1",
        "to": "store",
        "label": "later: kept"
      },
      {
        "from": "w2",
        "to": "s2",
        "label": "handled by"
      },
      {
        "from": "s2",
        "to": "store",
        "label": "10:00:02: dropped"
      },
      {
        "from": "version",
        "to": "store",
        "label": "replaces the rule",
        "dashed": true
      }
    ]
  },
  "cs.distributed.fencing-leases": {
    "title": "Two leases, two tokens, one row",
    "caption": "The lock service gives each lease a higher token. The row keeps the highest token it has seen, so the late write of worker A is rejected.",
    "nodes": [
      {
        "id": "a",
        "title": "Worker A, token 41",
        "detail": "Pauses from 2 s to 16 s. Its lease expires at 10 s, and it writes at 16 s without knowing.",
        "column": 0,
        "row": 0
      },
      {
        "id": "lock",
        "title": "Lock service",
        "detail": "Grants a lease of 10 s with a token one higher than the last: 41 to A, then 42 to B.",
        "column": 1,
        "row": 0
      },
      {
        "id": "b",
        "title": "Worker B, token 42",
        "detail": "Takes the lease at 11 s, stores its token in the row and settles the batch.",
        "column": 2,
        "row": 0
      },
      {
        "id": "rejected",
        "title": "Write with 41 rejected",
        "detail": "The row holds 42, so no row matches. PostgreSQL reports UPDATE 0 and A stops.",
        "column": 0,
        "row": 1
      },
      {
        "id": "row",
        "title": "Row 8841 keeps the highest token",
        "detail": "Each write runs as one UPDATE that requires a stored token of at most its own.",
        "column": 1,
        "row": 1
      },
      {
        "id": "accepted",
        "title": "Write with 42 accepted",
        "detail": "The stored token is 41 and then 42, never higher. The status becomes SETTLED.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "lock",
        "to": "a",
        "label": "lease, token 41"
      },
      {
        "from": "lock",
        "to": "b",
        "label": "lease, token 42"
      },
      {
        "from": "a",
        "to": "row",
        "label": "late write, 41",
        "dashed": true
      },
      {
        "from": "b",
        "to": "row",
        "label": "write, 42"
      },
      {
        "from": "row",
        "to": "rejected",
        "label": "42 is higher"
      },
      {
        "from": "row",
        "to": "accepted",
        "label": "not older"
      }
    ]
  },
  "cs.distributed.quorum-consistency": {
    "title": "A read quorum that overlaps the write quorum",
    "caption": "The write of 200 is confirmed on A and B. A read that asks B and C still receives it, because any two of the three replicas include A or B.",
    "nodes": [
      {
        "id": "write",
        "title": "Write: limit = 200, version 2",
        "detail": "W = 2. The coordinator confirms the write when two replicas have stored it.",
        "column": 1,
        "row": 0
      },
      {
        "id": "a",
        "title": "Replica A: version 2",
        "detail": "Stored the write. Part of the write quorum.",
        "column": 0,
        "row": 1
      },
      {
        "id": "b",
        "title": "Replica B: version 2",
        "detail": "Stored the write and is asked by the read. This is the replica the two quorums share.",
        "column": 1,
        "row": 1
      },
      {
        "id": "c",
        "title": "Replica C: version 1",
        "detail": "Did not receive the write and still holds 100.",
        "column": 2,
        "row": 1
      },
      {
        "id": "read",
        "title": "Read with R = 2",
        "detail": "Waits for two answers. Here they come from B and C.",
        "column": 1,
        "row": 2
      },
      {
        "id": "result",
        "title": "Returns 200",
        "detail": "The answer with the highest version wins, so the stale 100 from C is ignored.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "write",
        "to": "a",
        "label": "stored"
      },
      {
        "from": "write",
        "to": "b",
        "label": "stored"
      },
      {
        "from": "write",
        "to": "c",
        "label": "not received",
        "dashed": true
      },
      {
        "from": "b",
        "to": "read",
        "label": "200, version 2"
      },
      {
        "from": "c",
        "to": "read",
        "label": "100, version 1"
      },
      {
        "from": "read",
        "to": "result",
        "label": "highest version"
      }
    ]
  },
  "cs.distributed.raft-consensus": {
    "title": "How an entry becomes committed during the partition",
    "caption": "C wins term 3 and stores x=3 on three of the five nodes, so the entry is committed. The old leader A reaches only two nodes, so its entry never is.",
    "nodes": [
      {
        "id": "election",
        "title": "Election for term 3",
        "detail": "C collects the votes of C, D and E. D failed in term 2 because C refused a candidate whose log was behind.",
        "column": 0,
        "row": 0
      },
      {
        "id": "leader",
        "title": "Leader C",
        "detail": "Appends x=3 to its own log as entry 2 of term 3.",
        "column": 1,
        "row": 0
      },
      {
        "id": "followers",
        "title": "Followers D and E",
        "detail": "Check that they hold the preceding entry, write entry 2 to disk and answer.",
        "column": 2,
        "row": 0
      },
      {
        "id": "client",
        "title": "Client",
        "detail": "Sends the command x=3 to the leader and waits for the answer.",
        "column": 0,
        "row": 1
      },
      {
        "id": "majority",
        "title": "Stored on 3 of 5 nodes",
        "detail": "A majority. Any later election needs three votes, so one voter will hold this entry.",
        "column": 1,
        "row": 1
      },
      {
        "id": "old",
        "title": "Old leader A",
        "detail": "Still leads term 1 with B. Its entry x=2 is on two nodes and is deleted when the partition ends.",
        "column": 2,
        "row": 1
      },
      {
        "id": "committed",
        "title": "Entry 2 is committed",
        "detail": "C applies x=3 to its copy of the store. Every later leader will have this entry.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "election",
        "to": "leader",
        "label": "3 of 5 votes"
      },
      {
        "from": "client",
        "to": "leader",
        "label": "x=3"
      },
      {
        "from": "leader",
        "to": "followers",
        "label": "AppendEntries"
      },
      {
        "from": "followers",
        "to": "majority",
        "label": "stored"
      },
      {
        "from": "old",
        "to": "majority",
        "label": "only 2 of 5",
        "dashed": true
      },
      {
        "from": "majority",
        "to": "committed",
        "label": "commit"
      },
      {
        "from": "committed",
        "to": "client",
        "label": "answer"
      }
    ]
  },
  "cs.hardware.cache-locality": {
    "title": "Where a read finds its data",
    "caption": "Each read of the loop tries the caches in order. A miss brings a whole 64-byte line from main memory, and the prefetcher can load lines early only when the addresses rise steadily.",
    "nodes": [
      {
        "id": "loop",
        "title": "Loop reads 8 bytes",
        "detail": "sumArray reads values[i]. sumList reads n.value and n.next.",
        "column": 0,
        "row": 0
      },
      {
        "id": "l1",
        "title": "L1 cache, 48 KiB",
        "detail": "Private to the core. A hit costs about 1 ns.",
        "column": 1,
        "row": 0
      },
      {
        "id": "l23",
        "title": "L2 and L3 caches",
        "detail": "Larger and slower: a few nanoseconds for L2, tens for L3.",
        "column": 2,
        "row": 0
      },
      {
        "id": "prefetch",
        "title": "Prefetcher",
        "detail": "Sees addresses rising line by line and loads the next lines early. It cannot guess where a pointer leads.",
        "column": 0,
        "row": 1
      },
      {
        "id": "line",
        "title": "64-byte cache line",
        "detail": "Holds 8 array elements, or two to three 24-byte nodes if they are neighbours.",
        "column": 1,
        "row": 1
      },
      {
        "id": "ram",
        "title": "Main memory",
        "detail": "Around 100 ns per miss. Delivers the whole line that contains the requested bytes.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "loop",
        "to": "l1",
        "label": "read"
      },
      {
        "from": "l1",
        "to": "l23",
        "label": "miss"
      },
      {
        "from": "l23",
        "to": "ram",
        "label": "miss"
      },
      {
        "from": "ram",
        "to": "line",
        "label": "loads 64 bytes"
      },
      {
        "from": "line",
        "to": "l1",
        "label": "fills the cache"
      },
      {
        "from": "prefetch",
        "to": "line",
        "label": "loads ahead",
        "dashed": true
      }
    ]
  },
  "cs.memory.virtual-memory": {
    "title": "From a reserved address to a resident page",
    "caption": "Mapping the heap adds to the virtual size only. Each first write to a page causes a page fault that adds 4 KiB to the resident size, and the resident size is what a limit counts.",
    "nodes": [
      {
        "id": "map",
        "title": "JVM maps 4 GB for the heap",
        "detail": "At startup, because of -Xmx4g. The kernel records a range of addresses and assigns no memory.",
        "column": 0,
        "row": 0
      },
      {
        "id": "virt",
        "title": "Virtual size: 6.5 GiB",
        "detail": "All mapped ranges of the process. VIRT in top, VmSize in /proc.",
        "column": 1,
        "row": 0
      },
      {
        "id": "limit",
        "title": "Container memory limit",
        "detail": "The cgroup charges pages when they are assigned. Reaching the limit gets the process killed.",
        "column": 2,
        "row": 0
      },
      {
        "id": "touch",
        "title": "First write to a page",
        "detail": "new byte[100 MiB] writes zeros to 25,600 pages of the heap.",
        "column": 0,
        "row": 1
      },
      {
        "id": "fault",
        "title": "Page fault",
        "detail": "The kernel takes a free physical page, zeroes it, enters it in the page table and resumes the program.",
        "column": 1,
        "row": 1
      },
      {
        "id": "rss",
        "title": "Resident size: 657 MiB",
        "detail": "The pages that have physical memory now. RES in top, VmRSS in /proc.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "map",
        "to": "virt",
        "label": "adds addresses"
      },
      {
        "from": "map",
        "to": "touch",
        "label": "later"
      },
      {
        "from": "touch",
        "to": "fault",
        "label": "no memory yet"
      },
      {
        "from": "fault",
        "to": "rss",
        "label": "adds 4 KiB"
      },
      {
        "from": "rss",
        "to": "limit",
        "label": "counted"
      },
      {
        "from": "virt",
        "to": "limit",
        "label": "not counted",
        "dashed": true
      }
    ]
  },
  "cs.network.tcp-flow-control": {
    "title": "Where the message boundaries go",
    "caption": "The sender writes whole frames, TCP moves bytes, and the frame reader rebuilds the frames by counting.",
    "nodes": [
      {
        "id": "write",
        "title": "Sender writes a frame",
        "detail": "Each Write hands the kernel one frame: a 4-byte length and the payload of one settlement record.",
        "column": 0,
        "row": 0
      },
      {
        "id": "tcp",
        "title": "TCP sends segments",
        "detail": "TCP cuts the buffered bytes into segments of the size the path allows. The edges of each Write are not recorded.",
        "column": 1,
        "row": 0
      },
      {
        "id": "buffer",
        "title": "Receive buffer",
        "detail": "The receiver's kernel queues the bytes in order. Nothing marks where one frame ends and the next begins.",
        "column": 2,
        "row": 0
      },
      {
        "id": "read",
        "title": "Read returns what is there",
        "detail": "One Read may return part of a frame or several frames, depending on what has arrived.",
        "column": 2,
        "row": 1
      },
      {
        "id": "reader",
        "title": "Frame reader",
        "detail": "Reads exactly four bytes, checks the length against a maximum, then reads exactly that many bytes.",
        "column": 1,
        "row": 1
      },
      {
        "id": "record",
        "title": "One whole record",
        "detail": "The parser receives the payload of one frame, the same bytes the sender wrote for that record.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "write",
        "to": "tcp",
        "label": "bytes only"
      },
      {
        "from": "tcp",
        "to": "buffer",
        "label": "in order"
      },
      {
        "from": "buffer",
        "to": "read",
        "label": "any amount"
      },
      {
        "from": "read",
        "to": "reader",
        "label": "loop until full"
      },
      {
        "from": "reader",
        "to": "record",
        "label": "one payload"
      }
    ]
  },
  "cs.os.io-multiplexing": {
    "title": "How one thread learns which socket to read",
    "caption": "A socket is added to the interest list once. When bytes arrive, the kernel puts it on the ready list, and epoll_wait returns only the sockets on that list.",
    "nodes": [
      {
        "id": "conns",
        "title": "10,000 connections",
        "detail": "Non-blocking sockets of one process. Almost all of them are idle at any moment.",
        "column": 0,
        "row": 0
      },
      {
        "id": "interest",
        "title": "Interest list",
        "detail": "Kept in the kernel by the epoll instance. epoll_ctl adds a socket once, when its connection is accepted.",
        "column": 1,
        "row": 0
      },
      {
        "id": "handle",
        "title": "read, then write",
        "detail": "Neither call waits, because the socket is ready. Then the thread calls epoll_wait again.",
        "column": 2,
        "row": 0
      },
      {
        "id": "bytes",
        "title": "Bytes arrive for socket 8086",
        "detail": "The kernel stores them in the receive buffer of the socket.",
        "column": 0,
        "row": 1
      },
      {
        "id": "ready",
        "title": "Ready list",
        "detail": "The kernel puts the socket here because it is in the interest list, and wakes the sleeping thread.",
        "column": 1,
        "row": 1
      },
      {
        "id": "wait",
        "title": "epoll_wait returns 1 socket",
        "detail": "The single thread wakes up and is told which socket has data.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "conns",
        "to": "interest",
        "label": "epoll_ctl, once"
      },
      {
        "from": "interest",
        "to": "ready",
        "label": "watched sockets only"
      },
      {
        "from": "bytes",
        "to": "ready",
        "label": "marks it ready"
      },
      {
        "from": "ready",
        "to": "wait",
        "label": "handed to the thread"
      },
      {
        "from": "wait",
        "to": "handle",
        "label": "for each socket"
      }
    ]
  },
  "cs.os.scheduling-io": {
    "title": "Many waiting requests on a few threads",
    "caption": "A waiting request is kept as data in the heap, and its OS thread goes on with another request. When the reply arrives, the request continues on whichever thread is free.",
    "nodes": [
      {
        "id": "req",
        "title": "10,000 requests",
        "detail": "Each one sends a query and has nothing to do until the reply arrives.",
        "column": 0,
        "row": 0
      },
      {
        "id": "task",
        "title": "One virtual thread per request",
        "detail": "An object managed by the JVM. It borrows an OS thread only while it has work.",
        "column": 1,
        "row": 0
      },
      {
        "id": "os",
        "title": "A few OS threads",
        "detail": "22 in the measured run. The kernel schedules these and knows nothing of the requests.",
        "column": 2,
        "row": 0
      },
      {
        "id": "db",
        "title": "Database",
        "detail": "Answers the queries at its own speed. Its capacity does not change.",
        "column": 0,
        "row": 1
      },
      {
        "id": "wait",
        "title": "Waiting for the reply",
        "detail": "The stack of the request is saved in the heap, about 3 kB here. No CPU and no OS thread is used.",
        "column": 1,
        "row": 1
      },
      {
        "id": "ready",
        "title": "Reply arrives",
        "detail": "The runtime queues the request. It continues after the blocking call when an OS thread is free.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "req",
        "to": "task",
        "label": "one each"
      },
      {
        "from": "task",
        "to": "os",
        "label": "runs on"
      },
      {
        "from": "task",
        "to": "wait",
        "label": "blocking call"
      },
      {
        "from": "wait",
        "to": "db",
        "label": "waits for"
      },
      {
        "from": "wait",
        "to": "ready",
        "label": "event"
      },
      {
        "from": "ready",
        "to": "os",
        "label": "resumes on"
      }
    ]
  },
  "cs.runtime.garbage-collection": {
    "title": "The heap as the collector sees it",
    "caption": "Marking starts at the roots and visits only what they reach. Everything it did not mark becomes free memory.",
    "nodes": [
      {
        "id": "roots",
        "title": "Roots",
        "detail": "Global variables, static fields and the local variables on every stack. Marking starts here.",
        "column": 0,
        "row": 0
      },
      {
        "id": "cache",
        "title": "Cache, 2 GB live",
        "detail": "Reachable from a static field, so every record in it is live and is visited in each collection.",
        "column": 1,
        "row": 0
      },
      {
        "id": "mark",
        "title": "Mark phase",
        "detail": "Follows pointers from the roots and marks each object once. Its work is proportional to the live data.",
        "column": 2,
        "row": 0
      },
      {
        "id": "request",
        "title": "Requests in progress",
        "detail": "Their objects are reachable from a handler's local variables until the handler returns.",
        "column": 0,
        "row": 1
      },
      {
        "id": "garbage",
        "title": "Garbage, 500 MB per second",
        "detail": "Objects of finished requests. Nothing points to them, so marking never visits them.",
        "column": 1,
        "row": 1
      },
      {
        "id": "free",
        "title": "Free memory",
        "detail": "Everything that was not marked can be allocated again: about 2 GB of headroom after each collection.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "roots",
        "to": "cache",
        "label": "static field"
      },
      {
        "from": "roots",
        "to": "request",
        "label": "local variables"
      },
      {
        "from": "cache",
        "to": "mark",
        "label": "traced each time"
      },
      {
        "from": "request",
        "to": "garbage",
        "label": "handler returns",
        "dashed": true
      },
      {
        "from": "garbage",
        "to": "free",
        "label": "never visited"
      },
      {
        "from": "mark",
        "to": "free",
        "label": "unmarked is free"
      }
    ]
  },
  "cs.storage.index-structures": {
    "title": "Where an inserted key goes",
    "caption": "The same insert of order 700001 in both designs. The B-tree changes an existing page at once. The LSM tree writes new files and merges them later.",
    "nodes": [
      {
        "id": "insert",
        "title": "Insert order 700001",
        "detail": "A new key that belongs in the middle of the sorted keys already stored.",
        "column": 0,
        "row": 0
      },
      {
        "id": "leaf",
        "title": "B-tree: one leaf page",
        "detail": "The entry is put at its sorted position in the leaf page that covers its key. That page is changed in place.",
        "column": 1,
        "row": 0
      },
      {
        "id": "split",
        "title": "Page split",
        "detail": "A full leaf moves about half of its entries to a new page, and the parent page gets a link to it.",
        "column": 2,
        "row": 0
      },
      {
        "id": "mem",
        "title": "LSM tree: memtable",
        "detail": "The entry goes into a sorted structure in memory. No file is read or changed.",
        "column": 0,
        "row": 1
      },
      {
        "id": "files",
        "title": "Sorted files on disk",
        "detail": "A full memtable is written out as one sorted file that is never modified. Lookups check the files from newest to oldest.",
        "column": 1,
        "row": 1
      },
      {
        "id": "compact",
        "title": "Compaction",
        "detail": "A background job merges several files into a new one and discards outdated entries.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "insert",
        "to": "leaf",
        "label": "B-tree: in place"
      },
      {
        "from": "leaf",
        "to": "split",
        "label": "when the leaf is full",
        "dashed": true
      },
      {
        "from": "insert",
        "to": "mem",
        "label": "LSM tree: append"
      },
      {
        "from": "mem",
        "to": "files",
        "label": "flush when full"
      },
      {
        "from": "files",
        "to": "compact",
        "label": "merged later",
        "dashed": true
      }
    ]
  },
  "cs.storage.wal-recovery": {
    "title": "One update, the log and the data file",
    "caption": "The update reaches the disk twice: at commit as a short record in the log, and later as a whole page in the data file. After a crash the log brings the data file up to date.",
    "nodes": [
      {
        "id": "update",
        "title": "UPDATE on account 7",
        "detail": "The page is changed in memory, and a log record that describes the change is created.",
        "column": 0,
        "row": 0
      },
      {
        "id": "commit",
        "title": "COMMIT",
        "detail": "A commit record is appended and the log is flushed up to it. Only then does the client get its reply.",
        "column": 1,
        "row": 0
      },
      {
        "id": "log",
        "title": "Log on disk",
        "detail": "An append-only file. After the commit it holds the update record and the commit record.",
        "column": 2,
        "row": 0
      },
      {
        "id": "page",
        "title": "Changed page in memory",
        "detail": "Holds balance 400. It is not written when the transaction commits.",
        "column": 0,
        "row": 1
      },
      {
        "id": "ckpt",
        "title": "Checkpoint",
        "detail": "Writes the changed pages to the data files in the background and records the redo point.",
        "column": 1,
        "row": 1
      },
      {
        "id": "file",
        "title": "Data file on disk",
        "detail": "Holds balance 500 until a checkpoint writes the page or a recovery replays the log.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "update",
        "to": "commit",
        "label": "log record"
      },
      {
        "from": "commit",
        "to": "log",
        "label": "flush"
      },
      {
        "from": "update",
        "to": "page",
        "label": "change in memory"
      },
      {
        "from": "page",
        "to": "ckpt",
        "label": "later",
        "dashed": true
      },
      {
        "from": "ckpt",
        "to": "file",
        "label": "writes the page"
      },
      {
        "from": "log",
        "to": "file",
        "label": "replay after a crash",
        "dashed": true
      }
    ]
  },
  "design.api.deduplicate-writes": {
    "title": "One key, one charge",
    "caption": "Both attempts carry the same key. The insert of the key row decides whether the handler creates the charge or returns the response it stored the first time.",
    "nodes": [
      {
        "id": "key",
        "title": "Checkout creates one key",
        "detail": "A random UUID for this charge, written to the order before the first attempt is sent.",
        "column": 0,
        "row": 0
      },
      {
        "id": "insert",
        "title": "Insert the key row",
        "detail": "INSERT ... ON CONFLICT DO NOTHING on account and key. One row returned means the key is new. Zero rows means a repeat.",
        "column": 1,
        "row": 0
      },
      {
        "id": "charge",
        "title": "Create the charge",
        "detail": "Runs only when the key is new. The charge and the response are written in the same transaction as the key row.",
        "column": 2,
        "row": 0
      },
      {
        "id": "retry",
        "title": "Retry with the same key",
        "detail": "After the timeout the checkout service reads the key from the order and sends POST /charges again.",
        "column": 0,
        "row": 1
      },
      {
        "id": "replay",
        "title": "Return the stored response",
        "detail": "The handler reads the key row and sends the stored 201 and body. It does not create a second charge.",
        "column": 1,
        "row": 1
      },
      {
        "id": "commit",
        "title": "Commit, then the reply is lost",
        "detail": "Charge 1 and the stored response are committed together. The 201 never reaches the checkout service.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "key",
        "to": "insert",
        "label": "first attempt"
      },
      {
        "from": "insert",
        "to": "charge",
        "label": "1 row: key is new"
      },
      {
        "from": "charge",
        "to": "commit",
        "label": "one transaction"
      },
      {
        "from": "key",
        "to": "retry",
        "label": "timeout",
        "dashed": true
      },
      {
        "from": "retry",
        "to": "insert",
        "label": "same key"
      },
      {
        "from": "insert",
        "to": "replay",
        "label": "0 rows: a repeat"
      },
      {
        "from": "commit",
        "to": "replay",
        "label": "stored response",
        "dashed": true
      }
    ]
  },
  "design.api.rate-limit-consistency": {
    "title": "One count per API key for six replicas",
    "caption": "Every replica asks the same bucket in Redis before it handles a request, so the limit holds for the key wherever its requests arrive.",
    "nodes": [
      {
        "id": "client",
        "title": "Partner batch job",
        "detail": "Sends requests with the API key key_7f3a much faster than 100 a minute.",
        "column": 0,
        "row": 0
      },
      {
        "id": "lb",
        "title": "Load balancer",
        "detail": "Spreads the requests over the replicas. A key's requests do not arrive evenly.",
        "column": 1,
        "row": 0
      },
      {
        "id": "replicas",
        "title": "Six API replicas",
        "detail": "Each calls the script once per request. None keeps a count of its own.",
        "column": 2,
        "row": 0
      },
      {
        "id": "reply",
        "title": "429 Too Many Requests",
        "detail": "The answer when the bucket is empty, with Retry-After telling the client how long to wait.",
        "column": 0,
        "row": 1
      },
      {
        "id": "bucket",
        "title": "Bucket in Redis",
        "detail": "One hash per API key: tokens and the time of the last update. Burst 20, rate 100 a minute. A Lua script updates it atomically.",
        "column": 1,
        "row": 1
      },
      {
        "id": "local",
        "title": "A bucket in each replica",
        "detail": "The design that fails: six separate counts admit 600 requests a minute.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "client",
        "to": "lb",
        "label": "requests, one key"
      },
      {
        "from": "lb",
        "to": "replicas",
        "label": "spread over six"
      },
      {
        "from": "replicas",
        "to": "bucket",
        "label": "one script call each"
      },
      {
        "from": "bucket",
        "to": "reply",
        "label": "empty: reject"
      },
      {
        "from": "reply",
        "to": "client",
        "label": "wait, then retry",
        "dashed": true
      },
      {
        "from": "replicas",
        "to": "local",
        "label": "instead: 600 a minute",
        "dashed": true
      }
    ]
  },
  "design.cache.freshness": {
    "title": "A late fill and the lease that stops it",
    "caption": "The reader loads the old price before the write and tries to store it after the delete. The writer has removed the lease, so the fill is refused.",
    "nodes": [
      {
        "id": "miss",
        "title": "Reader misses price:{42}",
        "detail": "It stores a token under lease:{42} and reads 49.00 from PostgreSQL.",
        "column": 0,
        "row": 0
      },
      {
        "id": "stall",
        "title": "Reader stalls",
        "detail": "It holds 49.00 in memory and has not written to the cache yet.",
        "column": 1,
        "row": 0
      },
      {
        "id": "fill",
        "title": "Late fill with 49.00",
        "detail": "The script stores the price only if lease:{42} still holds the reader's token.",
        "column": 2,
        "row": 0
      },
      {
        "id": "write",
        "title": "Writer commits 39.00",
        "detail": "The new price is in PostgreSQL. Redis has not been told yet.",
        "column": 0,
        "row": 1
      },
      {
        "id": "del",
        "title": "Writer deletes entry and lease",
        "detail": "DEL price:{42} lease:{42} removes the reader's token.",
        "column": 1,
        "row": 1
      },
      {
        "id": "refused",
        "title": "Fill refused",
        "detail": "The cache stays empty, and the next reader loads 39.00.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "miss",
        "to": "stall",
        "label": "has read 49.00"
      },
      {
        "from": "stall",
        "to": "write",
        "label": "meanwhile",
        "dashed": true
      },
      {
        "from": "write",
        "to": "del",
        "label": "after the commit"
      },
      {
        "from": "stall",
        "to": "fill",
        "label": "resumes later",
        "dashed": true
      },
      {
        "from": "del",
        "to": "fill",
        "label": "token is gone"
      },
      {
        "from": "fill",
        "to": "refused",
        "label": "token does not match"
      }
    ]
  },
  "design.cases.job-scheduler": {
    "title": "One export run from insert to file",
    "caption": "A run is a row. A worker owns it while its lease is renewed. When the renewals stop, the same claim statement gives the run to another worker.",
    "nodes": [
      {
        "id": "insert",
        "title": "Scheduler inserts rows",
        "detail": "At 02:30, one queued row per tenant and business day. A second insert of the same key does nothing.",
        "column": 0,
        "row": 0
      },
      {
        "id": "row",
        "title": "Row for tenant 1187",
        "detail": "State queued, attempt 0. The row holds the business day the export covers.",
        "column": 1,
        "row": 0
      },
      {
        "id": "claim",
        "title": "Worker claims the row",
        "detail": "FOR UPDATE SKIP LOCKED picks a free row. State running, attempt plus one, lease_until 60 seconds ahead.",
        "column": 2,
        "row": 0
      },
      {
        "id": "expired",
        "title": "Lease expires",
        "detail": "The worker died or was paused, so lease_until lies in the past and the row is a candidate again.",
        "column": 1,
        "row": 1
      },
      {
        "id": "renew",
        "title": "Worker renews the lease",
        "detail": "Every 15 seconds, naming its attempt. UPDATE 0 means the run now belongs to someone else.",
        "column": 2,
        "row": 1
      },
      {
        "id": "done",
        "title": "Run is done",
        "detail": "The finish statement names the attempt, so only the current owner can set the state to done.",
        "column": 1,
        "row": 2
      },
      {
        "id": "publish",
        "title": "File is published once",
        "detail": "A conditional upload to the final key. A second upload gets 412 and counts as success.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "insert",
        "to": "row",
        "label": "once per night"
      },
      {
        "from": "row",
        "to": "claim",
        "label": "queued"
      },
      {
        "from": "claim",
        "to": "renew",
        "label": "while exporting"
      },
      {
        "from": "renew",
        "to": "expired",
        "label": "renewals stop",
        "dashed": true
      },
      {
        "from": "expired",
        "to": "claim",
        "label": "claimed again",
        "dashed": true
      },
      {
        "from": "renew",
        "to": "publish",
        "label": "export complete"
      },
      {
        "from": "publish",
        "to": "done",
        "label": "attempt matches"
      }
    ]
  },
  "design.cases.news-feed": {
    "title": "Two paths into one timeline",
    "caption": "Posts of ordinary accounts are pushed to each follower's stored list at write time. Posts of large accounts are merged in when the timeline is read.",
    "nodes": [
      {
        "id": "post",
        "title": "POST /posts",
        "detail": "Writes the post to the post store, puts an event on a queue and answers the author at once.",
        "column": 0,
        "row": 0
      },
      {
        "id": "fanout",
        "title": "Fan-out worker",
        "detail": "Reads the author's followers in chunks of 1,000 and pushes the post ID to the list of each one.",
        "column": 1,
        "row": 0
      },
      {
        "id": "list",
        "title": "Stored list tl:9001",
        "detail": "Up to 800 entries of post ID and author ID, in order of arrival. Kept only for active readers.",
        "column": 2,
        "row": 0
      },
      {
        "id": "large",
        "title": "List posts:77",
        "detail": "The recent posts of a large account. Never fanned out, and the same list for all 20 million followers.",
        "column": 1,
        "row": 1
      },
      {
        "id": "read",
        "title": "Read for reader 9001",
        "detail": "Merges both sources, sorts by post ID, drops duplicates and hidden authors, and keeps the newest 30.",
        "column": 2,
        "row": 1
      },
      {
        "id": "store",
        "title": "Post store",
        "detail": "Returns the 30 posts by ID in one batch. A post marked as deleted is dropped from the page.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "post",
        "to": "fanout",
        "label": "up to 1M followers"
      },
      {
        "from": "fanout",
        "to": "list",
        "label": "push post ID"
      },
      {
        "from": "post",
        "to": "large",
        "label": "over 1M followers",
        "dashed": true
      },
      {
        "from": "list",
        "to": "read",
        "label": "candidates"
      },
      {
        "from": "large",
        "to": "read",
        "label": "merged at read"
      },
      {
        "from": "read",
        "to": "store",
        "label": "fetch 30 by ID"
      }
    ]
  },
  "design.cases.payment-ledger": {
    "title": "From a reported fact to a balance",
    "caption": "Three reports of one capture lead to one entry. Its lines sum to zero, are never changed, and are the only source of every balance.",
    "nodes": [
      {
        "id": "fact",
        "title": "Capture of 100.00 EUR",
        "detail": "The provider reports it three times: in the API response, in a webhook and in the settlement file.",
        "column": 0,
        "row": 0
      },
      {
        "id": "entry",
        "title": "Entry pi_3Qx9:captured",
        "detail": "One row per external fact. The unique fact key turns the second and third report into no change.",
        "column": 1,
        "row": 0
      },
      {
        "id": "lines",
        "title": "Three lines that sum to zero",
        "detail": "psp_clearing +10,000, merchant:m_812 -9,700 and fee_revenue -300. The sum is checked at commit.",
        "column": 2,
        "row": 0
      },
      {
        "id": "fix",
        "title": "Correction entry",
        "detail": "A mistake is repaired by a new entry that points at the wrong one. Nothing is updated or deleted.",
        "column": 0,
        "row": 1
      },
      {
        "id": "recon",
        "title": "Reconciliation",
        "detail": "A nightly job compares the ledger with the settlement file and the bank statement. psp_clearing must return to zero.",
        "column": 1,
        "row": 1
      },
      {
        "id": "balance",
        "title": "Balances",
        "detail": "The sum of the lines of each account, for now or for any earlier moment.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "fact",
        "to": "entry",
        "label": "recorded once"
      },
      {
        "from": "entry",
        "to": "lines",
        "label": "has lines"
      },
      {
        "from": "lines",
        "to": "balance",
        "label": "sum per account"
      },
      {
        "from": "balance",
        "to": "recon",
        "label": "compared nightly"
      },
      {
        "from": "recon",
        "to": "fix",
        "label": "a difference",
        "dashed": true
      },
      {
        "from": "fix",
        "to": "entry",
        "label": "new entry",
        "dashed": true
      }
    ]
  },
  "design.consistency.models-tradeoffs": {
    "title": "Which copy may answer a read of the balance",
    "caption": "The deposit is confirmed in Frankfurt and reaches Tokyo later. The stronger the promise, the less often the Tokyo copy may answer on its own.",
    "nodes": [
      {
        "id": "deposit",
        "title": "Deposit of 50",
        "detail": "Paid into account A-17, which held 100.",
        "column": 0,
        "row": 0
      },
      {
        "id": "frankfurt",
        "title": "Frankfurt copy",
        "detail": "Applies every write first. It holds 150 as soon as the deposit is confirmed.",
        "column": 1,
        "row": 0
      },
      {
        "id": "tokyo",
        "title": "Tokyo copy",
        "detail": "Receives the deposit later. Until then it holds 100.",
        "column": 2,
        "row": 0
      },
      {
        "id": "linear",
        "title": "Linearizable read",
        "detail": "Frankfurt answers every time: 150 in 241 ms, or no answer while the link is cut.",
        "column": 0,
        "row": 1
      },
      {
        "id": "session",
        "title": "Session read",
        "detail": "Tokyo answers in 1 ms if it has the reader's own deposit. Otherwise the read goes to Frankfurt.",
        "column": 1,
        "row": 1
      },
      {
        "id": "eventual",
        "title": "Eventual read",
        "detail": "Tokyo answers in 1 ms with whatever it holds: 100 or 150.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "deposit",
        "to": "frankfurt",
        "label": "confirmed by"
      },
      {
        "from": "frankfurt",
        "to": "tokyo",
        "label": "replicates later",
        "dashed": true
      },
      {
        "from": "tokyo",
        "to": "eventual",
        "label": "always answers"
      },
      {
        "from": "tokyo",
        "to": "session",
        "label": "if it has the write"
      },
      {
        "from": "frankfurt",
        "to": "session",
        "label": "otherwise",
        "dashed": true
      },
      {
        "from": "frankfurt",
        "to": "linear",
        "label": "always asked"
      }
    ]
  },
  "design.content.object-storage-cdn": {
    "title": "One invoice upload across two stores",
    "caption": "The API writes the row and signs the URL. The bytes travel from the browser to the bucket without passing through the API.",
    "nodes": [
      {
        "id": "client",
        "title": "Supplier's browser",
        "detail": "Holds the PDF. It has no AWS credentials, only the URL the API gives it.",
        "column": 0,
        "row": 0
      },
      {
        "id": "api",
        "title": "Invoice API",
        "detail": "Authenticates the supplier, writes the row and signs URLs. It never handles the bytes of the file.",
        "column": 1,
        "row": 0
      },
      {
        "id": "db",
        "title": "Row in PostgreSQL",
        "detail": "Owner, status, key and size of the file. Readers see only rows with the status READY.",
        "column": 2,
        "row": 0
      },
      {
        "id": "url",
        "title": "Presigned URL",
        "detail": "Permits one PUT to one key for 10 minutes. Whoever holds it can use it.",
        "column": 0,
        "row": 1
      },
      {
        "id": "s3",
        "title": "S3 bucket",
        "detail": "Private. Stores the bytes under the key the server chose.",
        "column": 1,
        "row": 1
      },
      {
        "id": "sweep",
        "title": "Cleanup job",
        "detail": "Finds PENDING rows older than a day and deletes the object, then the row.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "client",
        "to": "api",
        "label": "1 asks to upload"
      },
      {
        "from": "api",
        "to": "db",
        "label": "2 PENDING, 5 READY"
      },
      {
        "from": "api",
        "to": "url",
        "label": "3 signs"
      },
      {
        "from": "url",
        "to": "s3",
        "label": "4 PUT the bytes"
      },
      {
        "from": "api",
        "to": "s3",
        "label": "HEAD before READY"
      },
      {
        "from": "sweep",
        "to": "db",
        "label": "old PENDING rows",
        "dashed": true
      },
      {
        "from": "sweep",
        "to": "s3",
        "label": "deletes leftovers",
        "dashed": true
      }
    ]
  },
  "design.data.cdc-read-models": {
    "title": "From a commit to the search index",
    "caption": "The service writes once, to the database. Every committed change reaches the index through the log, in commit order and a little later.",
    "nodes": [
      {
        "id": "app",
        "title": "Catalog service",
        "detail": "Writes the new price of mug 42 to PostgreSQL and to nothing else.",
        "column": 0,
        "row": 0
      },
      {
        "id": "table",
        "title": "products table",
        "detail": "The transaction commits. This is the only place where the order of two changes is decided.",
        "column": 1,
        "row": 0
      },
      {
        "id": "wal",
        "title": "Write-ahead log",
        "detail": "Holds every change of every committed transaction, in commit order.",
        "column": 2,
        "row": 0
      },
      {
        "id": "slot",
        "title": "Replication slot",
        "detail": "Hands out decoded row changes and records how far the reader has confirmed them. Keeps the log until then.",
        "column": 2,
        "row": 1
      },
      {
        "id": "conn",
        "title": "Connector",
        "detail": "Debezium reads the slot and publishes one event for each row change, keyed by the primary key.",
        "column": 1,
        "row": 1
      },
      {
        "id": "index",
        "title": "Search index",
        "detail": "A consumer writes document 42 under its key. The index shows the new price a little after the commit.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "app",
        "to": "table",
        "label": "one write"
      },
      {
        "from": "table",
        "to": "wal",
        "label": "commit"
      },
      {
        "from": "wal",
        "to": "slot",
        "label": "decoded in order"
      },
      {
        "from": "slot",
        "to": "conn",
        "label": "row changes"
      },
      {
        "from": "conn",
        "to": "index",
        "label": "by key, after commit",
        "dashed": true
      }
    ]
  },
  "design.foundations.data-model": {
    "title": "From two lists to a schema",
    "caption": "Rules become constraints and queries get indexes. The database checks the constraints and updates the indexes on every write.",
    "nodes": [
      {
        "id": "queries",
        "title": "List of queries",
        "detail": "Q1 one order with its lines. Q2 the latest 20 orders of a customer. Q3 paid orders waiting to be shipped.",
        "column": 0,
        "row": 0
      },
      {
        "id": "tables",
        "title": "Tables",
        "detail": "customers, orders and order_lines hold the data that the queries read and the rules describe.",
        "column": 1,
        "row": 0
      },
      {
        "id": "rules",
        "title": "List of rules",
        "detail": "R1 to R5: what must be true of the stored orders after every write.",
        "column": 2,
        "row": 0
      },
      {
        "id": "indexes",
        "title": "Indexes",
        "detail": "Primary keys serve Q1. orders_by_customer serves Q2, and the partial index orders_to_ship serves Q3.",
        "column": 0,
        "row": 1
      },
      {
        "id": "writes",
        "title": "Every write",
        "detail": "On each insert and update the database checks every constraint and updates every index.",
        "column": 1,
        "row": 1
      },
      {
        "id": "constraints",
        "title": "Constraints",
        "detail": "Foreign keys for R1, a unique constraint for R2, check constraints for R3 and R4.",
        "column": 2,
        "row": 1
      },
      {
        "id": "across",
        "title": "Rule across rows",
        "detail": "R5, the total equals the sum of the lines, cannot be a check. One transaction and a scheduled query keep it.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "queries",
        "to": "tables",
        "label": "read"
      },
      {
        "from": "rules",
        "to": "tables",
        "label": "describe"
      },
      {
        "from": "queries",
        "to": "indexes",
        "label": "served by"
      },
      {
        "from": "rules",
        "to": "constraints",
        "label": "enforced by"
      },
      {
        "from": "writes",
        "to": "indexes",
        "label": "updates"
      },
      {
        "from": "writes",
        "to": "constraints",
        "label": "checked against"
      },
      {
        "from": "constraints",
        "to": "across",
        "label": "cannot express",
        "dashed": true
      }
    ]
  },
  "design.foundations.replication-consistency": {
    "title": "From the save to a read on a follower",
    "caption": "The leader confirms the edit at once. A follower receives the log record and replays it later, and a read sees the edit only after replay has passed its position.",
    "nodes": [
      {
        "id": "browser",
        "title": "Browser",
        "detail": "Saves the new display name, then reloads the profile page.",
        "column": 0,
        "row": 0
      },
      {
        "id": "leader",
        "title": "Leader",
        "detail": "Commits the edit at log position 0/347D668 and confirms it without waiting for a follower.",
        "column": 1,
        "row": 0
      },
      {
        "id": "received",
        "title": "Follower: record received",
        "detail": "The record is on the follower's disk. Queries cannot see it yet.",
        "column": 2,
        "row": 0
      },
      {
        "id": "check",
        "title": "Decision for this read",
        "detail": "A read that must see the edit carries its position. A follower answers only if it has replayed that far.",
        "column": 0,
        "row": 1
      },
      {
        "id": "read",
        "title": "Read on the follower",
        "detail": "Returns \"A. Tanaka\" until replay reaches the position of the edit, then \"Aiko Tanaka\".",
        "column": 1,
        "row": 1
      },
      {
        "id": "replayed",
        "title": "Follower: replay position",
        "detail": "Replay has reached 0/347D5E8, 128 bytes short of the edit. Only replayed changes are visible.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "browser",
        "to": "leader",
        "label": "save"
      },
      {
        "from": "leader",
        "to": "received",
        "label": "streams the log"
      },
      {
        "from": "received",
        "to": "replayed",
        "label": "replays later",
        "dashed": true
      },
      {
        "from": "replayed",
        "to": "read",
        "label": "visible rows"
      },
      {
        "from": "browser",
        "to": "check",
        "label": "reload"
      },
      {
        "from": "check",
        "to": "read",
        "label": "caught up"
      },
      {
        "from": "check",
        "to": "leader",
        "label": "still behind",
        "dashed": true
      }
    ]
  },
  "design.foundations.request-flow": {
    "title": "The hops of one payment",
    "caption": "A first call passes every box. A later call on the same connection skips the lookup and the handshakes and pays only the round trip and the work in Frankfurt.",
    "nodes": [
      {
        "id": "phone",
        "title": "Phone in Lisbon",
        "detail": "Sends POST /payments. One round trip to Frankfurt takes 65 ms.",
        "column": 0,
        "row": 0
      },
      {
        "id": "dns",
        "title": "DNS lookup",
        "detail": "40 ms when the answer is not cached. Fails with an unknown name or an address that is out of date.",
        "column": 1,
        "row": 0
      },
      {
        "id": "conn",
        "title": "TCP and TLS handshakes",
        "detail": "One round trip each, 130 ms together. A reused connection skips them.",
        "column": 2,
        "row": 0
      },
      {
        "id": "db",
        "title": "Database commit",
        "detail": "8 ms. The payment exists once the commit returns.",
        "column": 0,
        "row": 1
      },
      {
        "id": "app",
        "title": "Application instance",
        "detail": "6 ms of its own work. Borrows a database connection from a pool and waits if none is free.",
        "column": 1,
        "row": 1
      },
      {
        "id": "lb",
        "title": "Load balancer in Frankfurt",
        "detail": "1 ms. Answers 502, 503 or 504 when it gets no usable response from an instance.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "phone",
        "to": "dns",
        "label": "find the address"
      },
      {
        "from": "dns",
        "to": "conn",
        "label": "open a connection"
      },
      {
        "from": "conn",
        "to": "lb",
        "label": "round trip, 65 ms"
      },
      {
        "from": "lb",
        "to": "app",
        "label": "picks an instance"
      },
      {
        "from": "app",
        "to": "db",
        "label": "statements, commit"
      },
      {
        "from": "db",
        "to": "phone",
        "label": "201 after commit",
        "dashed": true
      }
    ]
  },
  "design.foundations.requirements-capacity": {
    "title": "From the request to design decisions",
    "caption": "Operations get targets and daily counts. The counts become a peak rate and a storage size, and those two numbers decide the design.",
    "nodes": [
      {
        "id": "request",
        "title": "Product request",
        "detail": "Live card activity for 4 million customers: instant, and no transaction is ever lost.",
        "column": 0,
        "row": 0
      },
      {
        "id": "ops",
        "title": "Operations",
        "detail": "Authorizations arrive, a clearing file settles them at night, and customers read the feed.",
        "column": 1,
        "row": 0
      },
      {
        "id": "targets",
        "title": "Targets",
        "detail": "99% of feed reads within 300 ms, 99.9% succeed, two years in the app, ten years kept.",
        "column": 2,
        "row": 0
      },
      {
        "id": "peak",
        "title": "Peak rates",
        "detail": "1,111 reads and 222 inserts per second. The clearing file is 2,222 updates per second if unpaced.",
        "column": 0,
        "row": 1
      },
      {
        "id": "daily",
        "title": "Counts per day",
        "detail": "20 million reads, 4 million authorizations and 4 million settlement updates, each from a stated assumption.",
        "column": 1,
        "row": 1
      },
      {
        "id": "storage",
        "title": "Storage",
        "detail": "1.2 GB a day at 300 bytes per row: 36 GB for a month, 4,380 GB for ten years.",
        "column": 2,
        "row": 1
      },
      {
        "id": "decide",
        "title": "Design decisions",
        "detail": "One database server with a standby, no cache, monthly partitions, and a paced clearing job.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "request",
        "to": "ops",
        "label": "who calls what"
      },
      {
        "from": "ops",
        "to": "targets",
        "label": "how well"
      },
      {
        "from": "ops",
        "to": "daily",
        "label": "how often"
      },
      {
        "from": "daily",
        "to": "peak",
        "label": "busiest hour, x2"
      },
      {
        "from": "daily",
        "to": "storage",
        "label": "bytes per row"
      },
      {
        "from": "targets",
        "to": "storage",
        "label": "retention"
      },
      {
        "from": "peak",
        "to": "decide",
        "label": "decides"
      },
      {
        "from": "storage",
        "to": "decide",
        "label": "decides"
      }
    ]
  },
  "design.messaging.kafka-consumer-groups": {
    "title": "Partition 4 changes owner",
    "caption": "The new owner of a partition starts at the committed offset. Work that the previous owner did after its last commit is done again.",
    "nodes": [
      {
        "id": "partition",
        "title": "Partition 4 of order-events",
        "detail": "An ordered log. The records at offsets 120 to 129 have not been handled yet.",
        "column": 0,
        "row": 0
      },
      {
        "id": "s3",
        "title": "Member s3",
        "detail": "Owns partition 4. It ships the orders at 120 to 124 and is killed before it commits.",
        "column": 1,
        "row": 0
      },
      {
        "id": "coordinator",
        "title": "Group coordinator",
        "detail": "Receives no heartbeat from s3 for 45 seconds, removes it and assigns its partitions again.",
        "column": 2,
        "row": 0
      },
      {
        "id": "committed",
        "title": "Committed offset 120",
        "detail": "The one number that the group shipping has stored for partition 4. It still says 120.",
        "column": 0,
        "row": 1
      },
      {
        "id": "s2",
        "title": "Member s2",
        "detail": "The new owner. It starts at 120, ships the orders at 120 to 129 and commits 130.",
        "column": 1,
        "row": 1
      },
      {
        "id": "outcome",
        "title": "Five orders shipped twice",
        "detail": "The orders at offsets 120 to 124 were shipped by s3 and again by s2.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "partition",
        "to": "s3",
        "label": "poll: 120 to 129"
      },
      {
        "from": "s3",
        "to": "committed",
        "label": "commit never sent",
        "dashed": true
      },
      {
        "from": "s3",
        "to": "coordinator",
        "label": "heartbeats stop",
        "dashed": true
      },
      {
        "from": "coordinator",
        "to": "s2",
        "label": "assigns partition 4"
      },
      {
        "from": "committed",
        "to": "s2",
        "label": "resume at 120"
      },
      {
        "from": "s2",
        "to": "outcome",
        "label": "ships 120 to 129"
      }
    ]
  },
  "design.queues.bounded-load": {
    "title": "A bounded queue under 30% overload",
    "caption": "The check on arrival sends 300 requests a second away at once. The 1,000 that enter the queue wait at most 200 ms and are answered in time.",
    "nodes": [
      {
        "id": "callers",
        "title": "Callers: 1,300 a second",
        "detail": "For one minute, 300 requests a second more than the service can finish. Each caller waits at most 2 s.",
        "column": 0,
        "row": 0
      },
      {
        "id": "gate",
        "title": "Is the queue full?",
        "detail": "Checked when the request arrives, before any work is done for it.",
        "column": 1,
        "row": 0
      },
      {
        "id": "reject",
        "title": "Reject with 503",
        "detail": "300 requests a second are refused in well under a millisecond, with a Retry-After header.",
        "column": 2,
        "row": 0
      },
      {
        "id": "workers",
        "title": "50 workers: 1,000 a second",
        "detail": "Each request takes 50 ms of work. An accepted request is answered within 0.25 s.",
        "column": 0,
        "row": 1
      },
      {
        "id": "queue",
        "title": "Queue of at most 200",
        "detail": "200 requests are 200 ms of waiting at 1,000 a second.",
        "column": 1,
        "row": 1
      },
      {
        "id": "nobound",
        "title": "Without the bound",
        "detail": "The queue grows by 300 a second to 18,000. From 6.5 s on, every answer comes after the caller has given up.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "callers",
        "to": "gate",
        "label": "each request"
      },
      {
        "from": "gate",
        "to": "reject",
        "label": "full"
      },
      {
        "from": "gate",
        "to": "queue",
        "label": "has room"
      },
      {
        "from": "queue",
        "to": "workers",
        "label": "first in, first out"
      },
      {
        "from": "workers",
        "to": "callers",
        "label": "answer in time"
      },
      {
        "from": "queue",
        "to": "nobound",
        "label": "with no limit",
        "dashed": true
      }
    ]
  },
  "design.queues.delivery-guarantees": {
    "title": "The path of one OrderPlaced event",
    "caption": "The order and its event are written in one transaction. Every later step may repeat the event, and the consumer applies each event ID once.",
    "nodes": [
      {
        "id": "service",
        "title": "Order service",
        "detail": "Places ord_1042. It writes to its own database only and never calls the broker.",
        "column": 0,
        "row": 0
      },
      {
        "id": "rows",
        "title": "orders row and outbox row",
        "detail": "Both rows commit together or neither does. The outbox row carries the event ID.",
        "column": 1,
        "row": 0
      },
      {
        "id": "relay",
        "title": "Relay",
        "detail": "Reads unpublished outbox rows, publishes them, then marks them. A stop before the mark repeats the publish.",
        "column": 2,
        "row": 0
      },
      {
        "id": "broker",
        "title": "Broker",
        "detail": "Keeps the message and delivers it again until the consumer acknowledges it.",
        "column": 2,
        "row": 1
      },
      {
        "id": "consumer",
        "title": "Warehouse consumer",
        "detail": "Records the event ID and reserves stock in one transaction, then acknowledges.",
        "column": 1,
        "row": 1
      },
      {
        "id": "effect",
        "title": "Stock reserved once",
        "detail": "A second copy of the event finds its ID already recorded and changes nothing.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "service",
        "to": "rows",
        "label": "one transaction"
      },
      {
        "from": "rows",
        "to": "relay",
        "label": "unpublished rows"
      },
      {
        "from": "relay",
        "to": "broker",
        "label": "publish, then mark"
      },
      {
        "from": "broker",
        "to": "consumer",
        "label": "deliver until acked"
      },
      {
        "from": "consumer",
        "to": "effect",
        "label": "once per event ID"
      }
    ]
  },
  "design.realtime.push-delivery": {
    "title": "Three ways to deliver a new balance",
    "caption": "Each technique gives a different answer to two questions: who starts each exchange, and what stays open between two updates.",
    "nodes": [
      {
        "id": "screen",
        "title": "Balance screen",
        "detail": "A browser page that shows the balance of account acc-17.",
        "column": 0,
        "row": 1
      },
      {
        "id": "poll",
        "title": "Polling",
        "detail": "The client sends a new request every 5 seconds. Nothing stays open in between.",
        "column": 1,
        "row": 0
      },
      {
        "id": "sse",
        "title": "Server-Sent Events",
        "detail": "The client sends one GET. The response stays open and the server writes an event for every change.",
        "column": 1,
        "row": 1
      },
      {
        "id": "ws",
        "title": "WebSocket",
        "detail": "After an HTTP handshake the connection carries frames in both directions.",
        "column": 1,
        "row": 2
      },
      {
        "id": "server",
        "title": "Balance service",
        "detail": "Knows the current balance and learns of every change.",
        "column": 2,
        "row": 1
      },
      {
        "id": "change",
        "title": "A payment is booked",
        "detail": "The balance changes on the server. The browser does not know yet.",
        "column": 2,
        "row": 0
      }
    ],
    "edges": [
      {
        "from": "change",
        "to": "server",
        "label": "new balance"
      },
      {
        "from": "screen",
        "to": "poll",
        "label": "asks every 5 s"
      },
      {
        "from": "poll",
        "to": "server",
        "label": "request each time"
      },
      {
        "from": "screen",
        "to": "sse",
        "label": "one GET"
      },
      {
        "from": "server",
        "to": "sse",
        "label": "writes events"
      },
      {
        "from": "screen",
        "to": "ws",
        "label": "one upgrade"
      },
      {
        "from": "ws",
        "to": "server",
        "label": "frames both ways"
      }
    ]
  },
  "design.reliability.recovery-plan": {
    "title": "Two copies of the payments database",
    "caption": "The replica follows the primary and so repeats its mistakes. The base backup and the WAL archive keep the past, from which a separate copy is recovered to a chosen time.",
    "nodes": [
      {
        "id": "replica",
        "title": "Replica",
        "detail": "Applies the WAL of the primary continuously. It is current, so at 14:00 it has the wrong fees too.",
        "column": 0,
        "row": 0
      },
      {
        "id": "primary",
        "title": "Primary",
        "detail": "Serves payments. Every change, right or wrong, is written to its WAL.",
        "column": 1,
        "row": 0
      },
      {
        "id": "archive",
        "title": "WAL archive",
        "detail": "Every completed WAL segment, copied to storage at another site at least once a minute.",
        "column": 2,
        "row": 0
      },
      {
        "id": "base",
        "title": "Base backup at 02:00",
        "detail": "A copy of the data files made by pg_basebackup while the server runs.",
        "column": 1,
        "row": 1
      },
      {
        "id": "restored",
        "title": "Restored copy",
        "detail": "A separate server that starts from the base backup, replays archived WAL and pauses read-only at 13:59:30.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "primary",
        "to": "replica",
        "label": "every change"
      },
      {
        "from": "primary",
        "to": "archive",
        "label": "each WAL segment"
      },
      {
        "from": "primary",
        "to": "base",
        "label": "nightly copy"
      },
      {
        "from": "base",
        "to": "restored",
        "label": "starting state"
      },
      {
        "from": "archive",
        "to": "restored",
        "label": "replay to 13:59:30"
      },
      {
        "from": "restored",
        "to": "primary",
        "label": "correct rows",
        "dashed": true
      }
    ]
  },
  "design.reliability.retry-budget": {
    "title": "One call to the bank, bounded and limited",
    "caption": "Each attempt has a timeout and the whole charge has a deadline. A failed attempt is repeated only if the operation is idempotent and the budget has a token, and only after a random wait.",
    "nodes": [
      {
        "id": "checkout",
        "title": "Checkout service",
        "detail": "Waits up to 4 s for the payment service. It makes one attempt and does not retry a failed charge.",
        "column": 0,
        "row": 0
      },
      {
        "id": "payment",
        "title": "Payment service",
        "detail": "Has 3.5 s for the whole charge. It is the only layer that retries the bank.",
        "column": 1,
        "row": 0
      },
      {
        "id": "bank",
        "title": "Bank",
        "detail": "Each attempt waits at most 1 s. After a timeout the payment service does not know whether the charge was authorised.",
        "column": 2,
        "row": 0
      },
      {
        "id": "safe",
        "title": "Is a retry safe?",
        "detail": "Only if the call is idempotent, here through an idempotency key, and the failure may not repeat.",
        "column": 0,
        "row": 1
      },
      {
        "id": "budget",
        "title": "Retry budget",
        "detail": "One retry for every ten first attempts. With an empty bucket the failure is returned without a retry.",
        "column": 1,
        "row": 1
      },
      {
        "id": "wait",
        "title": "Backoff with full jitter",
        "detail": "A random wait between zero and a limit that doubles: 100 ms, then 200 ms.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "checkout",
        "to": "payment",
        "label": "waits up to 4 s"
      },
      {
        "from": "payment",
        "to": "bank",
        "label": "attempt, 1 s timeout"
      },
      {
        "from": "payment",
        "to": "safe",
        "label": "attempt failed",
        "dashed": true
      },
      {
        "from": "safe",
        "to": "budget",
        "label": "idempotent"
      },
      {
        "from": "budget",
        "to": "wait",
        "label": "token available"
      },
      {
        "from": "wait",
        "to": "bank",
        "label": "next attempt",
        "dashed": true
      }
    ]
  },
  "design.storage.consistent-hashing": {
    "title": "Where the ring looks for a key",
    "caption": "A key belongs to the first node point at or after its hash. When cache-10 adds its points, only the keys just before those points change owner.",
    "nodes": [
      {
        "id": "key",
        "title": "Key product:40",
        "detail": "hash64 gives the key a position on the circle of 64-bit values.",
        "column": 0,
        "row": 0
      },
      {
        "id": "ring",
        "title": "Ring of 2,000 points",
        "detail": "Ten nodes with 200 points each, kept in a sorted array.",
        "column": 1,
        "row": 0
      },
      {
        "id": "owner",
        "title": "Owner is cache-3",
        "detail": "A binary search finds the first point at or after the key. That point belongs to cache-3.",
        "column": 2,
        "row": 0
      },
      {
        "id": "join",
        "title": "cache-10 joins",
        "detail": "It adds 200 points of its own. No existing point moves.",
        "column": 0,
        "row": 1
      },
      {
        "id": "moved",
        "title": "91,885 keys move",
        "detail": "Keys that now meet a cache-10 point first, product:40 among them, move to cache-10.",
        "column": 1,
        "row": 1
      },
      {
        "id": "stay",
        "title": "908,115 keys stay",
        "detail": "Their first point is unchanged, so they keep their node. No key moves between old nodes.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "key",
        "to": "ring",
        "label": "hash to a position"
      },
      {
        "from": "ring",
        "to": "owner",
        "label": "first point after"
      },
      {
        "from": "join",
        "to": "ring",
        "label": "adds 200 points",
        "dashed": true
      },
      {
        "from": "join",
        "to": "moved",
        "label": "splits arcs"
      },
      {
        "from": "owner",
        "to": "stay",
        "label": "same first point"
      }
    ]
  },
  "design.storage.partition-key": {
    "title": "From an event to its partition",
    "caption": "The store hashes the partition key value. Equal values always reach the same partition, which is why a query that states the value reads one partition and a busy value overloads one.",
    "nodes": [
      {
        "id": "event",
        "title": "Event of tenant t-0002",
        "detail": "Carries a tenant, a time and a unique ID.",
        "column": 0,
        "row": 0
      },
      {
        "id": "key",
        "title": "Key value t-0002#2026-11-18",
        "detail": "The partition key is built from the tenant and the day.",
        "column": 1,
        "row": 0
      },
      {
        "id": "hash",
        "title": "Hash of the key value",
        "detail": "Selects the partition. Equal key values always give the same result.",
        "column": 2,
        "row": 0
      },
      {
        "id": "shard",
        "title": "Suffix for a hot tenant",
        "detail": "t-0001#2026-11-18#5: eight key values spread one tenant's day over several partitions.",
        "column": 0,
        "row": 1
      },
      {
        "id": "page",
        "title": "Activity page",
        "detail": "States the tenant and the day, so it reads the newest 50 events from one partition.",
        "column": 1,
        "row": 1
      },
      {
        "id": "partition",
        "title": "One partition",
        "detail": "Holds that tenant's day in time order, next to other key values. It accepts a limited number of writes per second.",
        "column": 2,
        "row": 1
      },
      {
        "id": "nokey",
        "title": "Query without the key value",
        "detail": "Cannot be routed, so it has to ask every partition.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "event",
        "to": "key",
        "label": "tenant and day"
      },
      {
        "from": "key",
        "to": "hash",
        "label": "hashed"
      },
      {
        "from": "hash",
        "to": "partition",
        "label": "selects"
      },
      {
        "from": "page",
        "to": "partition",
        "label": "one sorted read"
      },
      {
        "from": "shard",
        "to": "key",
        "label": "splits a hot value",
        "dashed": true
      },
      {
        "from": "nokey",
        "to": "partition",
        "label": "asks every one",
        "dashed": true
      }
    ]
  },
  "design.storage.unique-ids": {
    "title": "What each ID scheme gives up",
    "caption": "Starting from the sequence, each scheme removes one cost and accepts another. The order service needs IDs that three regions can issue alone.",
    "nodes": [
      {
        "id": "need",
        "title": "An order in any region",
        "detail": "Frankfurt, Tokyo and Virginia must each issue an order ID without asking another region.",
        "column": 0,
        "row": 0
      },
      {
        "id": "seq",
        "title": "Sequence",
        "detail": "8 bytes and ordered. One counter issues every ID, and IDs reveal the number of orders.",
        "column": 1,
        "row": 0
      },
      {
        "id": "v4",
        "title": "Random UUID",
        "detail": "16 bytes, no coordination, reveals nothing. No order, so inserts land all over the index.",
        "column": 2,
        "row": 0
      },
      {
        "id": "choice",
        "title": "The order service uses UUIDv7",
        "detail": "It gives up 8 bytes per ID and shows the creation time, which is on the invoice anyway.",
        "column": 0,
        "row": 1
      },
      {
        "id": "v7",
        "title": "UUIDv7",
        "detail": "16 bytes, no coordination. A millisecond timestamp comes first, so IDs sort by creation time.",
        "column": 1,
        "row": 1
      },
      {
        "id": "snow",
        "title": "Snowflake-style ID",
        "detail": "8 bytes, sorted by time. Unique only while every generator has its own worker number.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "need",
        "to": "seq",
        "label": "cannot share a counter",
        "dashed": true
      },
      {
        "from": "seq",
        "to": "v4",
        "label": "drop the counter"
      },
      {
        "from": "v4",
        "to": "v7",
        "label": "put the time first"
      },
      {
        "from": "v7",
        "to": "snow",
        "label": "halve the size"
      },
      {
        "from": "v7",
        "to": "choice",
        "label": "gives up the least"
      }
    ]
  },
  "design.traffic.load-balancing": {
    "title": "The three jobs of a load balancer",
    "caption": "Callers see one address. Behind it the balancer decides the unit of work, chooses a backend for each unit, and maintains the list it chooses from.",
    "nodes": [
      {
        "id": "callers",
        "title": "Callers",
        "detail": "Three services, each holding one long-lived HTTP/2 connection to the pricing service.",
        "column": 0,
        "row": 0
      },
      {
        "id": "balancer",
        "title": "Load balancer",
        "detail": "One stable address in front of many backends.",
        "column": 1,
        "row": 0
      },
      {
        "id": "backends",
        "title": "Backends",
        "detail": "Six pricing pods. Only pods on the eligible list can be chosen.",
        "column": 2,
        "row": 0
      },
      {
        "id": "unit",
        "title": "Job 1: unit of work",
        "detail": "Layer 4 hands out connections. Layer 7 hands out individual requests.",
        "column": 0,
        "row": 1
      },
      {
        "id": "choice",
        "title": "Job 2: choose a backend",
        "detail": "Round robin, least requests, or the lighter of two random backends.",
        "column": 1,
        "row": 1
      },
      {
        "id": "eligible",
        "title": "Job 3: eligible backends",
        "detail": "Active health checks and passive ejection keep failing backends off the list.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "callers",
        "to": "balancer",
        "label": "connect"
      },
      {
        "from": "balancer",
        "to": "backends",
        "label": "forwards work"
      },
      {
        "from": "balancer",
        "to": "unit",
        "label": "decides"
      },
      {
        "from": "balancer",
        "to": "choice",
        "label": "decides"
      },
      {
        "from": "balancer",
        "to": "eligible",
        "label": "maintains"
      },
      {
        "from": "eligible",
        "to": "backends",
        "label": "health checks",
        "dashed": true
      }
    ]
  },
  "design.transactions.sagas": {
    "title": "Trip t-812 forward and back",
    "caption": "Three local transactions run forward. When the card is declined, the two completed steps are compensated, newest first, and the saga ends as CANCELLED.",
    "nodes": [
      {
        "id": "orch",
        "title": "Saga row for trip t-812",
        "detail": "The orchestrator in Booking stores the current state before it sends each command, so a restarted instance can continue.",
        "column": 0,
        "row": 0
      },
      {
        "id": "flight",
        "title": "1. Reserve flight F-31",
        "detail": "Flights takes one seat and inserts a reservation row in one local transaction.",
        "column": 1,
        "row": 0
      },
      {
        "id": "hotel",
        "title": "2. Reserve hotel H-07",
        "detail": "Hotels commits its own reservation. Both reservations are now visible to everyone.",
        "column": 2,
        "row": 0
      },
      {
        "id": "pay",
        "title": "3. Charge card",
        "detail": "Payments answers that the card is declined. The saga stops going forward.",
        "column": 2,
        "row": 1
      },
      {
        "id": "unhotel",
        "title": "Cancel hotel H-07",
        "detail": "The compensation of the newest completed step runs first.",
        "column": 1,
        "row": 1
      },
      {
        "id": "unflight",
        "title": "Cancel flight F-31",
        "detail": "A new transaction marks the reservation as cancelled and gives the seat back.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "orch",
        "to": "flight",
        "label": "command"
      },
      {
        "from": "flight",
        "to": "hotel",
        "label": "committed"
      },
      {
        "from": "hotel",
        "to": "pay",
        "label": "committed"
      },
      {
        "from": "pay",
        "to": "unhotel",
        "label": "declined",
        "dashed": true
      },
      {
        "from": "unhotel",
        "to": "unflight",
        "label": "then",
        "dashed": true
      },
      {
        "from": "unflight",
        "to": "orch",
        "label": "CANCELLED",
        "dashed": true
      }
    ]
  },
  "devops.aws.network-identity": {
    "title": "Two gates between the service and the bucket",
    "caption": "The request passes the network gate first and the identity gate second. Each gate has its own configuration and its own way of refusing.",
    "nodes": [
      {
        "id": "vpc",
        "title": "Route table and security group",
        "detail": "VPC configuration. The subnet needs a route to S3, here through a gateway endpoint, and the security group must allow outbound HTTPS.",
        "column": 1,
        "row": 0
      },
      {
        "id": "pol",
        "title": "Policy on the role",
        "detail": "IAM configuration. One statement allows s3:GetObject on arn:aws:s3:::prod-receipts/*, the objects of the bucket.",
        "column": 2,
        "row": 0
      },
      {
        "id": "svc",
        "title": "Receipt service",
        "detail": "Runs in a private subnet under the role receipt-service and calls GetObject on prod-receipts.",
        "column": 0,
        "row": 1
      },
      {
        "id": "net",
        "title": "Gate 1: network path",
        "detail": "Works on addresses and ports. It does not know which role is calling or which bucket is wanted.",
        "column": 1,
        "row": 1
      },
      {
        "id": "iam",
        "title": "Gate 2: identity permission",
        "detail": "S3 identifies the role from the signed request and evaluates policies. It does not know the subnet.",
        "column": 2,
        "row": 1
      },
      {
        "id": "timeout",
        "title": "Timeout",
        "detail": "Gate 1 closed: packets are discarded and no reply comes back. No policy is evaluated.",
        "column": 1,
        "row": 2
      },
      {
        "id": "answer",
        "title": "403 or the object",
        "detail": "Gate 2 always answers. A 403 AccessDenied proves that gate 1 is open.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "svc",
        "to": "net",
        "label": "packets"
      },
      {
        "from": "net",
        "to": "iam",
        "label": "request arrives"
      },
      {
        "from": "vpc",
        "to": "net",
        "label": "configures"
      },
      {
        "from": "pol",
        "to": "iam",
        "label": "configures"
      },
      {
        "from": "net",
        "to": "timeout",
        "label": "no route",
        "dashed": true
      },
      {
        "from": "iam",
        "to": "answer",
        "label": "allow or deny"
      }
    ]
  },
  "devops.containers.image-lifecycle": {
    "title": "One image, two containers",
    "caption": "The image is built once and never changes. Each container adds its own writable layer, which is deleted when the container is removed.",
    "nodes": [
      {
        "id": "df",
        "title": "Dockerfile",
        "detail": "FROM, WORKDIR, COPY and RUN each add layers. USER and ENTRYPOINT fill in the configuration record.",
        "column": 0,
        "row": 0
      },
      {
        "id": "img",
        "title": "Image invoices:1.4.0",
        "detail": "Read-only layers and a start command. /app/uploads is in it as an empty directory.",
        "column": 1,
        "row": 0
      },
      {
        "id": "dig",
        "title": "Digest sha256:4f8c...",
        "detail": "The hash of the image manifest. It names exactly this content, while the tag 1.4.0 can be moved.",
        "column": 2,
        "row": 0
      },
      {
        "id": "c1",
        "title": "Container inv-1",
        "detail": "A Java process and its own writable layer. INV-2041.pdf is written into that layer.",
        "column": 0,
        "row": 1
      },
      {
        "id": "c2",
        "title": "Container inv-2",
        "detail": "A new process with a new, empty writable layer over the same image layers. /app/uploads is empty.",
        "column": 2,
        "row": 1
      },
      {
        "id": "gone",
        "title": "Writable layer deleted",
        "detail": "docker rm deletes the layer of inv-1 and the invoice in it. The image is unchanged.",
        "column": 0,
        "row": 2
      },
      {
        "id": "store",
        "title": "Storage outside the container",
        "detail": "Object storage, a database or a volume. Data here remains when a container is removed.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "df",
        "to": "img",
        "label": "docker build"
      },
      {
        "from": "img",
        "to": "dig",
        "label": "identified by"
      },
      {
        "from": "img",
        "to": "c1",
        "label": "docker run"
      },
      {
        "from": "img",
        "to": "c2",
        "label": "docker run"
      },
      {
        "from": "c1",
        "to": "gone",
        "label": "docker rm",
        "dashed": true
      },
      {
        "from": "c2",
        "to": "store",
        "label": "invoices go here"
      }
    ]
  },
  "devops.delivery.artifact-promotion": {
    "title": "One image, built once, deployed twice",
    "caption": "The build runs once and records a digest. Staging and production deploy that digest, and each environment adds only its own configuration.",
    "nodes": [
      {
        "id": "commit",
        "title": "Commit 7f3a91c",
        "detail": "The source of release 1.8.0. It is one input of the build, next to the base image and the packages fetched at build time.",
        "column": 0,
        "row": 0
      },
      {
        "id": "build",
        "title": "Build once",
        "detail": "One job builds the image and pushes it. No environment is named in the build.",
        "column": 1,
        "row": 0
      },
      {
        "id": "registry",
        "title": "Registry: sha256:4e9c...",
        "detail": "The push reports the digest. It names exactly this image, and the pipeline records it.",
        "column": 2,
        "row": 0
      },
      {
        "id": "prod",
        "title": "Production runs 4e9c",
        "detail": "The promotion deploys the digest that was tested. There is no second build.",
        "column": 0,
        "row": 1
      },
      {
        "id": "tests",
        "title": "Tests pass",
        "detail": "The evidence from staging is about the image with the digest 4e9c and about no other.",
        "column": 1,
        "row": 1
      },
      {
        "id": "staging",
        "title": "Staging runs 4e9c",
        "detail": "The staging job deploys the image by digest, not by the tag 1.8.0.",
        "column": 2,
        "row": 1
      },
      {
        "id": "config",
        "title": "Configuration per environment",
        "detail": "Database address, credentials and feature switches are supplied when the container starts, from outside the image.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "commit",
        "to": "build",
        "label": "source"
      },
      {
        "from": "build",
        "to": "registry",
        "label": "push, record digest"
      },
      {
        "from": "registry",
        "to": "staging",
        "label": "deploy by digest"
      },
      {
        "from": "staging",
        "to": "tests",
        "label": "tests run"
      },
      {
        "from": "tests",
        "to": "prod",
        "label": "promote same digest"
      },
      {
        "from": "config",
        "to": "staging",
        "label": "staging values",
        "dashed": true
      },
      {
        "from": "config",
        "to": "prod",
        "label": "production values",
        "dashed": true
      }
    ]
  },
  "devops.kubernetes.autoscaling": {
    "title": "One pass of the autoscaler loop",
    "caption": "Four orders Pods at 90% CPU with a 60% target. The loop runs every 15 seconds, and adding Pods lowers the average that the next pass measures.",
    "nodes": [
      {
        "id": "metric",
        "title": "Average CPU: 90%",
        "detail": "The CPU use of the ready Pods as a percentage of their 500m request, averaged over the Pods.",
        "column": 0,
        "row": 0
      },
      {
        "id": "ratio",
        "title": "Ratio: 90 / 60 = 1.5",
        "detail": "The metric divided by the target. A ratio between 0.9 and 1.1 would end the pass with no change.",
        "column": 1,
        "row": 0
      },
      {
        "id": "formula",
        "title": "ceil(4 x 1.5) = 6",
        "detail": "The recommendation: the number of Pods that brings the average to 60% if the total load stays the same.",
        "column": 2,
        "row": 0
      },
      {
        "id": "window",
        "title": "Stabilisation window",
        "detail": "A scale-up passes at once. A scale-down uses the highest recommendation of the last 300 seconds.",
        "column": 2,
        "row": 1
      },
      {
        "id": "deploy",
        "title": "Deployment: 6 replicas",
        "detail": "The autoscaler writes the replica count, within minReplicas 2 and maxReplicas 10. The Deployment creates two Pods.",
        "column": 1,
        "row": 1
      },
      {
        "id": "pods",
        "title": "Two Pods start",
        "detail": "Until they are ready they count as using 0%. Once ready they take their share and the average falls to 60%.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "metric",
        "to": "ratio",
        "label": "divide by target"
      },
      {
        "from": "ratio",
        "to": "formula",
        "label": "outside tolerance"
      },
      {
        "from": "formula",
        "to": "window",
        "label": "recommendation"
      },
      {
        "from": "window",
        "to": "deploy",
        "label": "write replicas"
      },
      {
        "from": "deploy",
        "to": "pods",
        "label": "creates Pods"
      },
      {
        "from": "pods",
        "to": "metric",
        "label": "average falls",
        "dashed": true
      }
    ]
  },
  "devops.kubernetes.graceful-rollouts": {
    "title": "What one Pod deletion sets in motion",
    "caption": "The kubelet and the routers react to the deletion separately. The preStop sleep keeps the Pod serving until the routers have dropped it.",
    "nodes": [
      {
        "id": "delete",
        "title": "Old Pod deleted",
        "detail": "The rollout deletes one old orders Pod. The API server marks it Terminating with a 45 second deadline.",
        "column": 0,
        "row": 0
      },
      {
        "id": "sleep",
        "title": "kubelet runs preStop",
        "detail": "The kubelet sleeps for 10 seconds. The application has received no signal and serves requests normally.",
        "column": 1,
        "row": 0
      },
      {
        "id": "drain",
        "title": "SIGTERM and drain",
        "detail": "The application stops accepting connections, completes the requests in flight and exits before the deadline.",
        "column": 2,
        "row": 0
      },
      {
        "id": "slice",
        "title": "EndpointSlice updated",
        "detail": "The entry for the Pod becomes ready=false and terminating=true at the moment of deletion.",
        "column": 0,
        "row": 1
      },
      {
        "id": "routers",
        "title": "Routers drop the Pod",
        "detail": "kube-proxy on every node and the ingress controller remove the Pod IP, each at its own time.",
        "column": 1,
        "row": 1
      },
      {
        "id": "late",
        "title": "Late request",
        "detail": "A router that has not updated yet still sends a new request to the old Pod.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "delete",
        "to": "sleep",
        "label": "on the node"
      },
      {
        "from": "sleep",
        "to": "drain",
        "label": "after 10 s"
      },
      {
        "from": "delete",
        "to": "slice",
        "label": "at the same time"
      },
      {
        "from": "slice",
        "to": "routers",
        "label": "each at its own pace"
      },
      {
        "from": "routers",
        "to": "late",
        "label": "until updated",
        "dashed": true
      },
      {
        "from": "late",
        "to": "sleep",
        "label": "served during sleep"
      }
    ]
  },
  "devops.kubernetes.networking": {
    "title": "From a Service name to one Pod",
    "caption": "DNS turns the name into the ClusterIP. Rules on the node of the caller turn the ClusterIP into the address of one ready Pod, and the Pod network delivers the packet.",
    "nodes": [
      {
        "id": "caller",
        "title": "checkout Pod, 10.244.1.8",
        "detail": "Calls the name orders on port 80. It knows no Pod address of orders.",
        "column": 0,
        "row": 0
      },
      {
        "id": "dns",
        "title": "Cluster DNS",
        "detail": "Answers orders.shop.svc.cluster.local with the ClusterIP 10.96.142.19. The answer does not depend on any Pod.",
        "column": 1,
        "row": 0
      },
      {
        "id": "rules",
        "title": "Rules on the node of checkout",
        "detail": "For each new connection to 10.96.142.19:80 the kernel picks one ready Pod and rewrites the destination.",
        "column": 0,
        "row": 1
      },
      {
        "id": "proxy",
        "title": "kube-proxy on that node",
        "detail": "Watches Services and their lists of Pods and keeps the kernel rules of its node up to date.",
        "column": 1,
        "row": 1
      },
      {
        "id": "eps",
        "title": "List of Pods behind orders",
        "detail": "The EndpointSlice: the address and port of each Pod of orders and whether it is ready.",
        "column": 2,
        "row": 1
      },
      {
        "id": "pod",
        "title": "orders Pod, 10.244.2.32",
        "detail": "Accepts the connection on port 8080. The other end is the IP address of the checkout Pod.",
        "column": 0,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "caller",
        "to": "dns",
        "label": "1. name to ClusterIP"
      },
      {
        "from": "caller",
        "to": "rules",
        "label": "2. open connection"
      },
      {
        "from": "rules",
        "to": "pod",
        "label": "3. rewrite, deliver"
      },
      {
        "from": "eps",
        "to": "proxy",
        "label": "ready Pods",
        "dashed": true
      },
      {
        "from": "proxy",
        "to": "rules",
        "label": "writes rules",
        "dashed": true
      }
    ]
  },
  "devops.kubernetes.probes-rollouts": {
    "title": "Three probes and their actions",
    "caption": "The startup probe runs first and alone. After its first success the readiness and liveness probes run for the rest of the life of the container, each with its own action on failure.",
    "nodes": [
      {
        "id": "start",
        "title": "Container of orders starts",
        "detail": "The process needs about 40 seconds before it answers on port 8080.",
        "column": 0,
        "row": 0
      },
      {
        "id": "startup",
        "title": "Startup probe",
        "detail": "Has the application started? Checks every 5 seconds and runs alone until its first success.",
        "column": 1,
        "row": 0
      },
      {
        "id": "restart",
        "title": "Container is restarted",
        "detail": "The kubelet kills the container and starts a new one in the same Pod. The start takes 40 seconds again.",
        "column": 2,
        "row": 0
      },
      {
        "id": "ready",
        "title": "Readiness probe",
        "detail": "Should requests be sent here now? Checks /readyz for the whole life of the container.",
        "column": 0,
        "row": 1
      },
      {
        "id": "live",
        "title": "Liveness probe",
        "detail": "Would a restart help? Checks /healthz for the whole life of the container.",
        "column": 1,
        "row": 1
      },
      {
        "id": "list",
        "title": "Pod gets no new requests",
        "detail": "The Pod is marked not ready on the list behind its Service. The container keeps running, and the Pod is ready again at the first success.",
        "column": 0,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "start",
        "to": "startup",
        "label": "checked first"
      },
      {
        "from": "startup",
        "to": "restart",
        "label": "24 failures"
      },
      {
        "from": "startup",
        "to": "ready",
        "label": "first success"
      },
      {
        "from": "startup",
        "to": "live",
        "label": "first success"
      },
      {
        "from": "ready",
        "to": "list",
        "label": "3 failures"
      },
      {
        "from": "live",
        "to": "restart",
        "label": "3 failures"
      }
    ]
  },
  "devops.kubernetes.resources-scaling": {
    "title": "Who reads which number",
    "caption": "The scheduler reads the requests once, to place the Pod. The kernel of the node enforces the limits while the container runs, by throttling for CPU and by killing for memory.",
    "nodes": [
      {
        "id": "spec",
        "title": "Container spec of orders",
        "detail": "Requests and limits of 500m CPU and 1Gi memory.",
        "column": 0,
        "row": 0
      },
      {
        "id": "sched",
        "title": "Scheduler",
        "detail": "Adds the requests of the new Pod to the requests already counted on each node. It ignores limits and usage.",
        "column": 1,
        "row": 0
      },
      {
        "id": "place",
        "title": "Placed or Pending",
        "detail": "The Pod goes to a node where the sum fits within the allocatable amount. If no node has room, it stays Pending.",
        "column": 2,
        "row": 0
      },
      {
        "id": "kernel",
        "title": "Kernel of the node",
        "detail": "Receives the limits when the container starts and enforces them for as long as it runs.",
        "column": 1,
        "row": 1
      },
      {
        "id": "throttle",
        "title": "CPU: throttled",
        "detail": "After 50 ms of CPU time in a 100 ms period, all threads wait for the next period. Requests get slower.",
        "column": 0,
        "row": 2
      },
      {
        "id": "kill",
        "title": "Memory: killed",
        "detail": "At 1Gi the processes of the container are killed. The container restarts with the reason OOMKilled.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "spec",
        "to": "sched",
        "label": "requests"
      },
      {
        "from": "sched",
        "to": "place",
        "label": "sum fits or not"
      },
      {
        "from": "spec",
        "to": "kernel",
        "label": "limits"
      },
      {
        "from": "kernel",
        "to": "throttle",
        "label": "portion used up"
      },
      {
        "from": "kernel",
        "to": "kill",
        "label": "limit reached"
      }
    ]
  },
  "devops.kubernetes.workloads-services": {
    "title": "Two chains that meet at the Pods",
    "caption": "The Deployment creates the Pods and the Service names them. The two objects are connected only by the label app=orders on the Pods.",
    "nodes": [
      {
        "id": "dep",
        "title": "Deployment orders",
        "detail": "States replicas: 3 and the template of one Pod, including the label app=orders.",
        "column": 0,
        "row": 0
      },
      {
        "id": "rs",
        "title": "ReplicaSet orders-6c9f7d5b8",
        "detail": "Created by the Deployment. Creates a Pod from the template whenever fewer than three exist.",
        "column": 1,
        "row": 0
      },
      {
        "id": "pods",
        "title": "3 Pods labelled app=orders",
        "detail": "Each Pod has its own IP address. A lost Pod is replaced by a new Pod with a new address.",
        "column": 2,
        "row": 0
      },
      {
        "id": "caller",
        "title": "checkout",
        "detail": "Calls http://orders. It knows the name of the Service and no Pod address.",
        "column": 0,
        "row": 1
      },
      {
        "id": "svc",
        "title": "Service orders",
        "detail": "One DNS name and one ClusterIP, 10.96.142.19. Selects Pods labelled app=orders.",
        "column": 1,
        "row": 1
      },
      {
        "id": "eps",
        "title": "EndpointSlice",
        "detail": "The current list of Pod addresses behind the Service, each marked ready or not. Updated when a Pod is replaced.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "dep",
        "to": "rs",
        "label": "creates"
      },
      {
        "from": "rs",
        "to": "pods",
        "label": "keeps 3 in existence"
      },
      {
        "from": "caller",
        "to": "svc",
        "label": "calls by name"
      },
      {
        "from": "svc",
        "to": "eps",
        "label": "selector fills list"
      },
      {
        "from": "eps",
        "to": "pods",
        "label": "lists Pod IPs"
      }
    ]
  },
  "devops.network.request-diagnosis": {
    "title": "Where the checkout call stopped",
    "caption": "curl passes through four stages in order. In the incident the TCP stage got no reply, so the two stages after it never ran.",
    "nodes": [
      {
        "id": "curl",
        "title": "curl in the checkout Pod",
        "detail": "Starts one clock at 0 and prints a timestamp for the end of each stage.",
        "column": 0,
        "row": 1
      },
      {
        "id": "dns",
        "title": "1. DNS lookup",
        "detail": "payments.internal becomes an IP address. Done at dns=0.003912, so the name resolves from this Pod.",
        "column": 0,
        "row": 0
      },
      {
        "id": "tcp",
        "title": "2. TCP connection",
        "detail": "A connection attempt to port 443 of that address. The other side has to reply.",
        "column": 1,
        "row": 0
      },
      {
        "id": "tls",
        "title": "3. TLS handshake",
        "detail": "The client verifies the certificate of payments.internal. Not reached in the incident.",
        "column": 2,
        "row": 0
      },
      {
        "id": "http",
        "title": "4. HTTP exchange",
        "detail": "Request sent, status code received. Any status proves that stages 1 to 3 worked.",
        "column": 2,
        "row": 1
      },
      {
        "id": "stop",
        "title": "First failed stage: TCP",
        "detail": "tcp=0.000000 and exit=28. Packets are discarded on the way, so the certificate and the payment application are not suspects.",
        "column": 1,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "curl",
        "to": "dns",
        "label": "clock starts"
      },
      {
        "from": "dns",
        "to": "tcp",
        "label": "IP address"
      },
      {
        "from": "tcp",
        "to": "tls",
        "label": "open connection"
      },
      {
        "from": "tls",
        "to": "http",
        "label": "encrypted channel"
      },
      {
        "from": "tcp",
        "to": "stop",
        "label": "no reply in 2 s",
        "dashed": true
      }
    ]
  },
  "devops.observability.prometheus-metrics": {
    "title": "From counters to a rate and a quantile",
    "caption": "Every Pod of orders exposes counters. Prometheus takes the rate of each series first and sums afterwards, for the request counter and for the histogram buckets alike.",
    "nodes": [
      {
        "id": "counter",
        "title": "http_requests_total",
        "detail": "A counter in each Pod. It only rises and starts again at zero when the Pod restarts.",
        "column": 0,
        "row": 0
      },
      {
        "id": "scrape",
        "title": "Scrape every 15 s",
        "detail": "Prometheus fetches /metrics from each Pod and stores every value with a timestamp as one sample.",
        "column": 1,
        "row": 0
      },
      {
        "id": "rate",
        "title": "rate() per series",
        "detail": "The increase between the first and last sample of the window, with resets corrected, divided by the time.",
        "column": 2,
        "row": 0
      },
      {
        "id": "buckets",
        "title": "Duration buckets",
        "detail": "A histogram: one counter for each upper bound le, counting the requests that took that long or less.",
        "column": 0,
        "row": 1
      },
      {
        "id": "quantile",
        "title": "histogram_quantile(0.99)",
        "detail": "Finds the bucket that contains the rank 49.5 of 50 and interpolates inside it: 0.75 seconds.",
        "column": 1,
        "row": 1
      },
      {
        "id": "sum",
        "title": "sum across Pods",
        "detail": "Adds the per-Pod rates: 50 requests per second for the service, or one rate for each bucket bound.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "counter",
        "to": "scrape",
        "label": "sampled"
      },
      {
        "from": "buckets",
        "to": "scrape",
        "label": "sampled"
      },
      {
        "from": "scrape",
        "to": "rate",
        "label": "samples in window"
      },
      {
        "from": "rate",
        "to": "sum",
        "label": "then aggregate"
      },
      {
        "from": "sum",
        "to": "quantile",
        "label": "bucket rates by le"
      }
    ]
  },
  "devops.operations.signals-runbooks": {
    "title": "Narrowing one alert to one place",
    "caption": "The same three readings, rate, errors and duration, are taken at every step. Each step either rules a part of the service out or moves the search into it.",
    "nodes": [
      {
        "id": "alert",
        "title": "Alert: p99 above 1 s",
        "detail": "A symptom. Some users of checkout are waiting, and the alert names no cause.",
        "column": 0,
        "row": 0
      },
      {
        "id": "service",
        "title": "Whole service",
        "detail": "Rate unchanged at 120 per second, errors at 2%, median unchanged, p99 at 3 seconds. A minority of requests is slow.",
        "column": 1,
        "row": 0
      },
      {
        "id": "route",
        "title": "Split by route",
        "detail": "Uneven. Only POST /pay is slow, with 20 of the 120 requests per second.",
        "column": 2,
        "row": 0
      },
      {
        "id": "pod",
        "title": "Split by Pod",
        "detail": "Even. All four Pods show the same readings, so no single Pod or node is the cause.",
        "column": 2,
        "row": 1
      },
      {
        "id": "calls",
        "title": "Calls made by POST /pay",
        "detail": "The database is normal. Calls to the payment provider take 2 seconds and 12% reach the 3 second timeout.",
        "column": 1,
        "row": 1
      },
      {
        "id": "diagnosis",
        "title": "Diagnosis",
        "detail": "Payments are slow on all Pods because checkout waits for the payment provider. Load, Pods, version and database are ruled out.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "alert",
        "to": "service",
        "label": "three readings"
      },
      {
        "from": "service",
        "to": "route",
        "label": "which minority"
      },
      {
        "from": "route",
        "to": "pod",
        "label": "next label"
      },
      {
        "from": "pod",
        "to": "calls",
        "label": "next hop"
      },
      {
        "from": "calls",
        "to": "diagnosis",
        "label": "confirm with a trace"
      }
    ]
  },
  "devops.terraform.plan-review": {
    "title": "From two changed lines to two different actions",
    "caption": "The plan compares the configuration with the state. For each changed argument the provider says whether the existing instance can be updated or has to be replaced.",
    "nodes": [
      {
        "id": "config",
        "title": "Configuration",
        "detail": "The .tf files say what should exist: retention of 14 days and storage_encrypted = true.",
        "column": 0,
        "row": 0
      },
      {
        "id": "plan",
        "title": "terraform plan",
        "detail": "Compares the two descriptions resource by resource and proposes one action for each resource that differs. It changes nothing.",
        "column": 1,
        "row": 0
      },
      {
        "id": "update",
        "title": "~ update in-place",
        "detail": "The retention change alone: orders-prod stays the same instance with the same data.",
        "column": 2,
        "row": 0
      },
      {
        "id": "state",
        "title": "State",
        "detail": "Terraform's record of orders-prod, refreshed from RDS: unencrypted, retention of 7 days.",
        "column": 0,
        "row": 1
      },
      {
        "id": "provider",
        "title": "AWS provider",
        "detail": "Knows for each argument whether RDS can change it on an existing instance.",
        "column": 1,
        "row": 1
      },
      {
        "id": "replace",
        "title": "-/+ must be replaced",
        "detail": "storage_encrypted forces a replacement: orders-prod is deleted and an empty instance is created.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "config",
        "to": "plan",
        "label": "what should exist"
      },
      {
        "from": "state",
        "to": "plan",
        "label": "what exists"
      },
      {
        "from": "plan",
        "to": "provider",
        "label": "each changed argument"
      },
      {
        "from": "provider",
        "to": "update",
        "label": "RDS can modify it"
      },
      {
        "from": "provider",
        "to": "replace",
        "label": "fixed at creation"
      }
    ]
  },
  "devops.terraform.state-drift": {
    "title": "Three descriptions of one security group",
    "caption": "The state links the address in the configuration to the real group. A change made in the console is found at the next refresh, and the plan compares the result with the configuration.",
    "nodes": [
      {
        "id": "config",
        "title": "Configuration: one rule",
        "detail": "aws_security_group.orders_db allows port 5432 from the subnet of the orders API. It says what should exist.",
        "column": 0,
        "row": 0
      },
      {
        "id": "state",
        "title": "State: address and ID",
        "detail": "Records that aws_security_group.orders_db is the group sg-0a1b..., with the attribute values Terraform last saw.",
        "column": 1,
        "row": 0
      },
      {
        "id": "real",
        "title": "Real group in AWS",
        "detail": "What the network enforces. After the incident it has two rules.",
        "column": 2,
        "row": 0
      },
      {
        "id": "plan",
        "title": "Plan: remove the second rule",
        "detail": "The configuration is treated as right, so the proposed action makes the real group match it.",
        "column": 0,
        "row": 1
      },
      {
        "id": "refresh",
        "title": "Refresh at the next run",
        "detail": "Terraform reads the group through the stored ID and finds two rules where the state has one.",
        "column": 1,
        "row": 1
      },
      {
        "id": "edit",
        "title": "Edit in the console",
        "detail": "A rule for the batch subnet, added by hand during the incident. Terraform is not involved.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "config",
        "to": "state",
        "label": "resource address"
      },
      {
        "from": "state",
        "to": "real",
        "label": "stored ID"
      },
      {
        "from": "edit",
        "to": "real",
        "label": "outside Terraform"
      },
      {
        "from": "real",
        "to": "refresh",
        "label": "read at next run",
        "dashed": true
      },
      {
        "from": "refresh",
        "to": "plan",
        "label": "two rules found"
      },
      {
        "from": "config",
        "to": "plan",
        "label": "one rule wanted"
      }
    ]
  },
  "engineering.algorithms.cost-model": {
    "title": "From a growth rate to an estimated time",
    "caption": "The growth rate becomes a step count once the real sizes are put in, and a time once each step has a price. A measurement checks the result and corrects the prices.",
    "nodes": [
      {
        "id": "growth",
        "title": "Growth rate",
        "detail": "How the step count depends on size: n x q for the scan, n + q for the hash set, q for the service.",
        "column": 0,
        "row": 0
      },
      {
        "id": "steps",
        "title": "Number of steps",
        "detail": "1,000,000,000 comparisons, 110,000 hash operations or 10,000 round trips.",
        "column": 1,
        "row": 0
      },
      {
        "id": "estimate",
        "title": "Estimated time",
        "detail": "Steps times price: 1 to 10 s, 11 ms and 5 s. Right to within a factor of ten.",
        "column": 2,
        "row": 0
      },
      {
        "id": "sizes",
        "title": "Real sizes",
        "detail": "n = 100,000 IDs on the block list and q = 10,000 payments in the file.",
        "column": 0,
        "row": 1
      },
      {
        "id": "price",
        "title": "Price of one step",
        "detail": "1 to 10 ns for a comparison, about 100 ns for a hash operation, about 0.5 ms for a network round trip.",
        "column": 1,
        "row": 1
      },
      {
        "id": "measured",
        "title": "Measurement",
        "detail": "One run: 4.8 s, 4.9 ms, and 56 ms with the service on the same machine.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "sizes",
        "to": "growth",
        "label": "put in"
      },
      {
        "from": "growth",
        "to": "steps",
        "label": "gives the count"
      },
      {
        "from": "price",
        "to": "estimate",
        "label": "times price per step"
      },
      {
        "from": "steps",
        "to": "estimate",
        "label": "count of steps"
      },
      {
        "from": "estimate",
        "to": "measured",
        "label": "checked by"
      },
      {
        "from": "measured",
        "to": "price",
        "label": "corrects",
        "dashed": true
      }
    ]
  },
  "engineering.capacity.queueing": {
    "title": "Little's law for a service with a pool of 20",
    "caption": "Rate and time fix the number in flight. Compared with the pool, that number shows whether the load fits, and the same multiplication works for a smaller box inside the service.",
    "nodes": [
      {
        "id": "rate",
        "title": "Arrival rate",
        "detail": "120 requests enter the service every second.",
        "column": 0,
        "row": 0
      },
      {
        "id": "inflight",
        "title": "In flight",
        "detail": "120 x 0.25 = 30 requests are inside the service on average.",
        "column": 1,
        "row": 0
      },
      {
        "id": "time",
        "title": "Time in the system",
        "detail": "A request stays 250 ms on average, which is 0.25 seconds.",
        "column": 2,
        "row": 0
      },
      {
        "id": "line",
        "title": "Waiting line",
        "detail": "Requests without a worker wait here. At 120 in and 80 out, the line grows by 40 a second.",
        "column": 0,
        "row": 1
      },
      {
        "id": "pool",
        "title": "Pool of 20 workers",
        "detail": "Holds at most 20 requests, so at 250 ms each it lets at most 80 a second through.",
        "column": 1,
        "row": 1
      },
      {
        "id": "conn",
        "title": "A smaller box",
        "detail": "40 ms of each request holds a database connection: 120 x 0.04 = 4.8 connections in use.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "rate",
        "to": "inflight",
        "label": "multiplied by time"
      },
      {
        "from": "time",
        "to": "inflight",
        "label": "multiplied by rate"
      },
      {
        "from": "inflight",
        "to": "pool",
        "label": "30 need a worker"
      },
      {
        "from": "pool",
        "to": "line",
        "label": "the excess waits",
        "dashed": true
      },
      {
        "from": "time",
        "to": "conn",
        "label": "40 ms of the 250"
      }
    ]
  },
  "engineering.concurrency.histories": {
    "title": "Deciding whether a history is linearizable",
    "caption": "Real time fixes the order of operations that do not overlap, and the register rule judges every candidate sequence. The history is linearizable if one sequence passes.",
    "nodes": [
      {
        "id": "history",
        "title": "History",
        "detail": "One bar per operation, from invocation to response: the write by A and the reads by B and C.",
        "column": 0,
        "row": 0
      },
      {
        "id": "realtime",
        "title": "Real-time order",
        "detail": "An operation that ends before another begins precedes it. Overlapping operations are concurrent.",
        "column": 1,
        "row": 0
      },
      {
        "id": "rule",
        "title": "Register rule",
        "detail": "A read returns the value of the latest write before it, or the initial 0.",
        "column": 2,
        "row": 0
      },
      {
        "id": "pending",
        "title": "Pending write",
        "detail": "A write with no response. It may be counted or left out, and it is concurrent with everything later.",
        "column": 0,
        "row": 1
      },
      {
        "id": "sequence",
        "title": "One sequence",
        "detail": "All operations in a single order, each taking effect at one instant inside its bar.",
        "column": 1,
        "row": 1
      },
      {
        "id": "yes",
        "title": "Linearizable",
        "detail": "A sequence passes. Example: read B returns 0, the write takes effect, read C returns 1.",
        "column": 0,
        "row": 2
      },
      {
        "id": "no",
        "title": "Not linearizable",
        "detail": "No sequence passes. Example: read B returns 1 and the later read C returns 0.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "history",
        "to": "realtime",
        "label": "gives"
      },
      {
        "from": "realtime",
        "to": "sequence",
        "label": "must be kept"
      },
      {
        "from": "rule",
        "to": "sequence",
        "label": "judges"
      },
      {
        "from": "history",
        "to": "pending",
        "label": "no response",
        "dashed": true
      },
      {
        "from": "pending",
        "to": "sequence",
        "label": "placed freely",
        "dashed": true
      },
      {
        "from": "sequence",
        "to": "yes",
        "label": "one passes"
      },
      {
        "from": "sequence",
        "to": "no",
        "label": "none passes"
      }
    ]
  },
  "engineering.decisions.experiments": {
    "title": "A decision record that can be checked",
    "caption": "Context and decision come from the common format. The prediction, the measurement fixed in advance and the appended result are this lesson's additions. A failed prediction starts the next record.",
    "nodes": [
      {
        "id": "context",
        "title": "Context",
        "detail": "POST /orders waits for the invoice service. With invoicing stopped, every order fails.",
        "column": 0,
        "row": 0
      },
      {
        "id": "decision",
        "title": "Decision",
        "detail": "We will put a queue between the order service and the invoice service.",
        "column": 1,
        "row": 0
      },
      {
        "id": "prediction",
        "title": "Prediction",
        "detail": "With invoicing stopped for 10 minutes at 50 orders a second, fewer than 0.1% of orders fail.",
        "column": 2,
        "row": 0
      },
      {
        "id": "next",
        "title": "Next record",
        "detail": "Record 13 adds a second instance of the invoice service and refers back to record 12.",
        "column": 0,
        "row": 1
      },
      {
        "id": "result",
        "title": "Result",
        "detail": "Appended to the record: two predictions held, and the backlog took 42 minutes where 20 were predicted.",
        "column": 1,
        "row": 1
      },
      {
        "id": "measurement",
        "title": "Measurement",
        "detail": "Agreed before building: 90 minutes at 50 orders a second on staging, invoicing stopped for 10 of them.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "context",
        "to": "decision",
        "label": "forces"
      },
      {
        "from": "decision",
        "to": "prediction",
        "label": "stated as"
      },
      {
        "from": "prediction",
        "to": "measurement",
        "label": "tested by"
      },
      {
        "from": "measurement",
        "to": "result",
        "label": "gives"
      },
      {
        "from": "result",
        "to": "next",
        "label": "if one failed",
        "dashed": true
      }
    ]
  },
  "engineering.reasoning.invariants": {
    "title": "From a state model to code that keeps the rule",
    "caption": "The invariant is checked one action at a time. An action that fails the check yields a counterexample, and the repair makes the check and the change one step.",
    "nodes": [
      {
        "id": "model",
        "title": "State model",
        "detail": "The seat's status, owner and receipts, plus the actions that are allowed to change them.",
        "column": 0,
        "row": 0
      },
      {
        "id": "invariant",
        "title": "Invariant",
        "detail": "Nobody has a receipt, or exactly one customer has one and owns the confirmed seat.",
        "column": 1,
        "row": 0
      },
      {
        "id": "check",
        "title": "Check each action",
        "detail": "The rule holds at the start. Does every single action keep it true?",
        "column": 2,
        "row": 0
      },
      {
        "id": "counter",
        "title": "Counterexample",
        "detail": "Read, read, write, write: an allowed sequence that ends with two receipts.",
        "column": 2,
        "row": 1
      },
      {
        "id": "atomic",
        "title": "One atomic step",
        "detail": "An UPDATE with the condition in its WHERE clause. The check and the change cannot be separated.",
        "column": 1,
        "row": 1
      },
      {
        "id": "progress",
        "title": "Progress property",
        "detail": "Every hold eventually ends. Needs an Expire action and a job that keeps running it.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "model",
        "to": "invariant",
        "label": "must always hold"
      },
      {
        "from": "invariant",
        "to": "check",
        "label": "verified by"
      },
      {
        "from": "check",
        "to": "counter",
        "label": "an action fails"
      },
      {
        "from": "counter",
        "to": "atomic",
        "label": "repaired by"
      },
      {
        "from": "model",
        "to": "progress",
        "label": "not covered",
        "dashed": true
      }
    ]
  },
  "engineering.reliability.partial-failure": {
    "title": "The three outcomes of the payment call",
    "caption": "What the caller observes puts the call in one of three classes. The unknown class is resolved by another attempt with the same operation ID, or recorded as pending.",
    "nodes": [
      {
        "id": "call",
        "title": "Payment request",
        "detail": "POST /payments for order 1042, carrying the operation ID that is stored with the order.",
        "column": 0,
        "row": 0
      },
      {
        "id": "observe",
        "title": "What the caller observes",
        "detail": "A reply, an error from its own HTTP client, or nothing until the two-second timer runs out.",
        "column": 1,
        "row": 0
      },
      {
        "id": "success",
        "title": "Success",
        "detail": "A 201 with a receipt. The payment was made.",
        "column": 2,
        "row": 0
      },
      {
        "id": "retry",
        "title": "Same operation ID again",
        "detail": "The payment service carries out an ID it has not seen and returns the stored result for one it has.",
        "column": 0,
        "row": 1
      },
      {
        "id": "unknown",
        "title": "Unknown",
        "detail": "A timeout, a connection closed before the reply, or a 504. The payment may exist.",
        "column": 1,
        "row": 1
      },
      {
        "id": "failure",
        "title": "Failure",
        "detail": "A 422, or a connection that was refused. Proof that no payment was made.",
        "column": 2,
        "row": 1
      },
      {
        "id": "pending",
        "title": "Payment pending",
        "detail": "The attempts ran out without a reply. The order waits, and a job asks again later with the same ID.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "call",
        "to": "observe",
        "label": "reply or silence"
      },
      {
        "from": "observe",
        "to": "success",
        "label": "201 with receipt"
      },
      {
        "from": "observe",
        "to": "failure",
        "label": "422 or not sent"
      },
      {
        "from": "observe",
        "to": "unknown",
        "label": "timeout or 504"
      },
      {
        "from": "unknown",
        "to": "retry",
        "label": "ask again"
      },
      {
        "from": "retry",
        "to": "call",
        "label": "next attempt",
        "dashed": true
      },
      {
        "from": "unknown",
        "to": "pending",
        "label": "attempts run out",
        "dashed": true
      }
    ]
  },
  "go.api.input-contract": {
    "title": "From the body of POST /orders to a CreateRequest",
    "caption": "The four checks of DecodeCreate in the order in which they run. The function returns at the first one that fails.",
    "nodes": [
      {
        "id": "body",
        "title": "Body of POST /orders",
        "detail": "Bytes chosen by the client. Their length, shape and values are unknown.",
        "column": 0,
        "row": 0
      },
      {
        "id": "size",
        "title": "1. Size: at most 4,096 bytes",
        "detail": "http.MaxBytesReader wraps the body. A read past the limit fails with *http.MaxBytesError.",
        "column": 1,
        "row": 0
      },
      {
        "id": "media",
        "title": "2. Media type: application/json",
        "detail": "mime.ParseMediaType reads the Content-Type header before any of the body is read.",
        "column": 2,
        "row": 0
      },
      {
        "id": "shape",
        "title": "3. Shape: one known object",
        "detail": "Unknown fields are rejected, and a second Decode must return io.EOF.",
        "column": 2,
        "row": 1
      },
      {
        "id": "values",
        "title": "4. Values: sku and quantity",
        "detail": "sku is not blank and quantity is from 1 to 100. The bodies null and {} fail here.",
        "column": 1,
        "row": 1
      },
      {
        "id": "result",
        "title": "CreateRequest",
        "detail": "A well-formed order. Authorization and stock are still to be checked by the service.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "body",
        "to": "size",
        "label": "wrap the stream"
      },
      {
        "from": "size",
        "to": "media",
        "label": "check the header"
      },
      {
        "from": "media",
        "to": "shape",
        "label": "decode"
      },
      {
        "from": "size",
        "to": "shape",
        "label": "limits every read",
        "dashed": true
      },
      {
        "from": "shape",
        "to": "values",
        "label": "typed fields"
      },
      {
        "from": "values",
        "to": "result",
        "label": "accepted"
      }
    ]
  },
  "go.concurrency.bounded-workers": {
    "title": "Eight workers on one channel",
    "caption": "The feed loop can hand out an ID only when one of the 8 workers is free. Run returns after all 8 have returned.",
    "nodes": [
      {
        "id": "ids",
        "title": "10,000 image IDs",
        "detail": "The slice passed to Run. An ID waits here, as a plain integer, until a worker is free.",
        "column": 0,
        "row": 0
      },
      {
        "id": "feed",
        "title": "Feed loop",
        "detail": "Sends one ID at a time on queue and blocks while all workers are busy. Leaves the loop when the context is cancelled.",
        "column": 1,
        "row": 0
      },
      {
        "id": "queue",
        "title": "queue channel",
        "detail": "Unbuffered. Run closes it after the feed loop, which ends every worker loop.",
        "column": 2,
        "row": 0
      },
      {
        "id": "cancel",
        "title": "cancel()",
        "detail": "Called by the first worker whose call fails. The error is stored in failures without blocking.",
        "column": 1,
        "row": 1
      },
      {
        "id": "workers",
        "title": "8 workers",
        "detail": "Each receives an ID, makes one thumbnail and receives again. At most 8 calls are in progress.",
        "column": 2,
        "row": 1
      },
      {
        "id": "wait",
        "title": "wg.Wait()",
        "detail": "Run blocks here until all 8 workers have returned, then returns the first error or nil.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "ids",
        "to": "feed",
        "label": "one at a time"
      },
      {
        "from": "feed",
        "to": "queue",
        "label": "send"
      },
      {
        "from": "queue",
        "to": "workers",
        "label": "receive"
      },
      {
        "from": "workers",
        "to": "cancel",
        "label": "first error",
        "dashed": true
      },
      {
        "from": "cancel",
        "to": "feed",
        "label": "stop feeding",
        "dashed": true
      },
      {
        "from": "workers",
        "to": "wait",
        "label": "Done, 8 times"
      }
    ]
  },
  "go.concurrency.cancel-work": {
    "title": "One stop signal and the places that see it",
    "caption": "The 2 second context ends when its timer fires, when cancel is called or when the request context ends. Only code that checks the context stops.",
    "nodes": [
      {
        "id": "req",
        "title": "Request context",
        "detail": "r.Context(). The server cancels it when the client disconnects or the handler returns.",
        "column": 0,
        "row": 0
      },
      {
        "id": "ctx",
        "title": "2 second context",
        "detail": "WithTimeout(r.Context(), 2s). Its Done channel closes at the timeout, on cancel() or when the request context ends.",
        "column": 1,
        "row": 0
      },
      {
        "id": "blind",
        "title": "Code without a checkpoint",
        "detail": "A plain send or a call that takes no context runs on. The first version of the worker was entirely here.",
        "column": 2,
        "row": 0
      },
      {
        "id": "handler",
        "title": "Handler select",
        "detail": "Waits for a result or for Done. On Done it writes 504 and returns.",
        "column": 0,
        "row": 1
      },
      {
        "id": "query",
        "title": "Index request",
        "detail": "Built with NewRequestWithContext. Do returns early with an error when the context ends.",
        "column": 1,
        "row": 1
      },
      {
        "id": "send",
        "title": "Worker send in a select",
        "detail": "Sends the result or sees Done. Either way the worker returns.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "req",
        "to": "ctx",
        "label": "parent ends child"
      },
      {
        "from": "ctx",
        "to": "handler",
        "label": "Done closes"
      },
      {
        "from": "ctx",
        "to": "query",
        "label": "Done closes"
      },
      {
        "from": "ctx",
        "to": "send",
        "label": "Done closes"
      },
      {
        "from": "ctx",
        "to": "blind",
        "label": "not seen",
        "dashed": true
      }
    ]
  },
  "go.concurrency.channel-close-owner": {
    "title": "One close, after every send",
    "caption": "Rows flow from the producers to the receiver. The closer closes results only after the WaitGroup has counted all three producers out.",
    "nodes": [
      {
        "id": "recv",
        "title": "Receiver loop",
        "detail": "for range results in the main goroutine. It ends when results is closed and every row has been received.",
        "column": 0,
        "row": 0
      },
      {
        "id": "results",
        "title": "results channel",
        "detail": "Unbuffered. Carries every row from the three producers to the one receiver.",
        "column": 1,
        "row": 0
      },
      {
        "id": "closer",
        "title": "Closer goroutine",
        "detail": "Runs wg.Wait() and then close(results). It is the only place that closes.",
        "column": 2,
        "row": 0
      },
      {
        "id": "ctx",
        "title": "Context",
        "detail": "A receiver that wants to stop early cancels it. It never closes results.",
        "column": 0,
        "row": 1
      },
      {
        "id": "prod",
        "title": "Three producers",
        "detail": "eu, us and jp send rows and never close. Each calls wg.Done() when it returns.",
        "column": 1,
        "row": 1
      },
      {
        "id": "wg",
        "title": "WaitGroup",
        "detail": "Counts the producers that are still running. Add(1) before each start, Done() on each return.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "prod",
        "to": "results",
        "label": "send rows"
      },
      {
        "from": "results",
        "to": "recv",
        "label": "rows, then closed"
      },
      {
        "from": "prod",
        "to": "wg",
        "label": "Done on return"
      },
      {
        "from": "wg",
        "to": "closer",
        "label": "Wait returns"
      },
      {
        "from": "closer",
        "to": "results",
        "label": "close, once"
      },
      {
        "from": "recv",
        "to": "ctx",
        "label": "cancel",
        "dashed": true
      },
      {
        "from": "ctx",
        "to": "prod",
        "label": "stop sending",
        "dashed": true
      }
    ]
  },
  "go.concurrency.leak-diagnosis": {
    "title": "From a rising count to the blocked line",
    "caption": "Each timed-out request leaves one worker blocked in a send. The count shows that goroutines leak, and the profile shows where.",
    "nodes": [
      {
        "id": "handler",
        "title": "Handler returns at 2 s",
        "detail": "The request timed out. The handler wrote 504 and stopped receiving from results.",
        "column": 0,
        "row": 0
      },
      {
        "id": "worker",
        "title": "Worker blocked in a send",
        "detail": "The send at search/main.go:39 has no receiver. The goroutine never returns and is never collected.",
        "column": 1,
        "row": 0
      },
      {
        "id": "count",
        "title": "Goroutine count",
        "detail": "runtime.NumGoroutine steps up with every timed-out request and does not come back: 6, then 58, then 91.",
        "column": 2,
        "row": 0
      },
      {
        "id": "code",
        "title": "The missing receiver",
        "detail": "Reading the handler shows that its only receive is left through ctx.Done(). Nothing can unblock the worker.",
        "column": 0,
        "row": 1
      },
      {
        "id": "single",
        "title": "One goroutine",
        "detail": "?debug=2 shows the state chan send, a wait of 3 minutes, and the go statement that created the worker.",
        "column": 1,
        "row": 1
      },
      {
        "id": "grouped",
        "title": "Grouped profile",
        "detail": "?debug=1 groups goroutines by stack. One group of 50, later 80, waits at search/main.go:39.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "handler",
        "to": "worker",
        "label": "no receiver left"
      },
      {
        "from": "worker",
        "to": "count",
        "label": "one per timeout"
      },
      {
        "from": "count",
        "to": "grouped",
        "label": "find where"
      },
      {
        "from": "grouped",
        "to": "single",
        "label": "largest group"
      },
      {
        "from": "single",
        "to": "code",
        "label": "find the receiver"
      },
      {
        "from": "code",
        "to": "handler",
        "label": "explains",
        "dashed": true
      }
    ]
  },
  "go.concurrency.memory-model": {
    "title": "Three ways to order the write before the read",
    "caption": "The reloader's write is guaranteed visible to a handler only when both goroutines pass through the same mutex, channel or atomic value.",
    "nodes": [
      {
        "id": "write",
        "title": "Reloader writes the map",
        "detail": "The reloader fills a new map and stores its reference in the registry.",
        "column": 0,
        "row": 1
      },
      {
        "id": "mutex",
        "title": "Mutex",
        "detail": "The reloader's Unlock is ordered before the handler's RLock returns. This is the design the registry uses.",
        "column": 1,
        "row": 0
      },
      {
        "id": "channel",
        "title": "Channel",
        "detail": "A send is ordered before the matching receive completes.",
        "column": 1,
        "row": 1
      },
      {
        "id": "atomic",
        "title": "Atomic value",
        "detail": "A Store is ordered before a Load that observes the stored value.",
        "column": 1,
        "row": 2
      },
      {
        "id": "read",
        "title": "Handler reads the map",
        "detail": "After the matching operation, the handler sees the new reference and the complete map behind it.",
        "column": 2,
        "row": 1
      },
      {
        "id": "race",
        "title": "No tool: data race",
        "detail": "With nothing between them the write and the handler's read are concurrent. Go does not guarantee which map the handler sees.",
        "column": 0,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "write",
        "to": "mutex",
        "label": "then Unlock"
      },
      {
        "from": "mutex",
        "to": "read",
        "label": "RLock, then read"
      },
      {
        "from": "write",
        "to": "channel",
        "label": "then send"
      },
      {
        "from": "channel",
        "to": "read",
        "label": "receive, then read"
      },
      {
        "from": "write",
        "to": "atomic",
        "label": "Store"
      },
      {
        "from": "atomic",
        "to": "read",
        "label": "Load"
      },
      {
        "from": "write",
        "to": "race",
        "label": "if no tool is used",
        "dashed": true
      }
    ]
  },
  "go.database.transaction-invariants": {
    "title": "Which connection runs each statement of Reserve",
    "caption": "BeginTx pins one connection. Statements sent through tx run on it and end together; a statement sent through db runs on another connection and is committed at once.",
    "nodes": [
      {
        "id": "pool",
        "title": "db: the connection pool",
        "detail": "A *sql.DB lends a connection to each call and takes it back afterwards.",
        "column": 0,
        "row": 0
      },
      {
        "id": "tx",
        "title": "tx: one pinned connection",
        "detail": "db.BeginTx takes one connection out of the pool and starts a transaction on it.",
        "column": 1,
        "row": 0
      },
      {
        "id": "update",
        "title": "UPDATE inventory",
        "detail": "Sent with tx.ExecContext. It subtracts the quantity if the row has enough stock.",
        "column": 2,
        "row": 0
      },
      {
        "id": "stray",
        "title": "A statement sent through db",
        "detail": "It runs on a second connection in autocommit mode. A rollback of tx does not undo it.",
        "column": 0,
        "row": 1
      },
      {
        "id": "end",
        "title": "Commit or Rollback",
        "detail": "Both writes take effect or neither does. The connection returns to the pool.",
        "column": 1,
        "row": 1
      },
      {
        "id": "insert",
        "title": "INSERT INTO outbox",
        "detail": "Sent with tx.ExecContext on the same connection, so it shares the fate of the UPDATE.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "pool",
        "to": "tx",
        "label": "BeginTx"
      },
      {
        "from": "tx",
        "to": "update",
        "label": "tx.ExecContext"
      },
      {
        "from": "update",
        "to": "insert",
        "label": "same connection"
      },
      {
        "from": "insert",
        "to": "end",
        "label": "tx.Commit"
      },
      {
        "from": "tx",
        "to": "end",
        "label": "deferred Rollback",
        "dashed": true
      },
      {
        "from": "pool",
        "to": "stray",
        "label": "db.ExecContext",
        "dashed": true
      }
    ]
  },
  "go.delivery.modules-supply-chain": {
    "title": "From go.mod to a verified build",
    "caption": "go.mod files determine the versions. go.sum supplies the hash each download must have. The checksum database is consulted only when go.sum has no line yet.",
    "nodes": [
      {
        "id": "gomod",
        "title": "go.mod files",
        "detail": "Each states minimum versions: payments needs x/text v0.14.0, and x/net v0.34.0 needs x/text v0.21.0.",
        "column": 0,
        "row": 0
      },
      {
        "id": "select",
        "title": "Version selection",
        "detail": "The highest required version of each module: x/net v0.34.0 and x/text v0.21.0. The same on every machine.",
        "column": 1,
        "row": 0
      },
      {
        "id": "download",
        "title": "Download",
        "detail": "The go command fetches those versions from the module proxy.",
        "column": 2,
        "row": 0
      },
      {
        "id": "sumdb",
        "title": "Checksum database",
        "detail": "sum.golang.org, a public log with one hash entry per module version. Used when go.sum has no line yet.",
        "column": 0,
        "row": 1
      },
      {
        "id": "gosum",
        "title": "go.sum",
        "detail": "Two hashes per module version: one of the files in the zip, one of its go.mod.",
        "column": 1,
        "row": 1
      },
      {
        "id": "check",
        "title": "Hash comparison",
        "detail": "The hash of each download must equal the line in go.sum. Otherwise the build stops with a security error.",
        "column": 2,
        "row": 1
      },
      {
        "id": "compile",
        "title": "Compile",
        "detail": "The compiled code is what everyone gets for these versions. Whether it is safe is a separate question.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "gomod",
        "to": "select",
        "label": "requirements"
      },
      {
        "from": "select",
        "to": "download",
        "label": "versions"
      },
      {
        "from": "download",
        "to": "check",
        "label": "bytes"
      },
      {
        "from": "gosum",
        "to": "check",
        "label": "expected hash"
      },
      {
        "from": "sumdb",
        "to": "gosum",
        "label": "first download only",
        "dashed": true
      },
      {
        "from": "check",
        "to": "compile",
        "label": "hashes match"
      }
    ]
  },
  "go.design.package-boundaries": {
    "title": "Imports in the order service",
    "caption": "The two adapters import the domain, and the domain imports neither. main imports all three and builds them. At run time the calls go from httpapi to orders to postgres, the last one through the Stock interface.",
    "nodes": [
      {
        "id": "http",
        "title": "internal/httpapi",
        "detail": "HTTP adapter. Decodes the request, calls orders.Service and maps domain errors to status codes.",
        "column": 0,
        "row": 0
      },
      {
        "id": "main",
        "title": "cmd/orderd (main)",
        "detail": "The composition root. Creates the database handle, the store, the service and the handler, and connects them.",
        "column": 1,
        "row": 0
      },
      {
        "id": "pg",
        "title": "internal/postgres",
        "detail": "Database adapter. StockStore runs the SQL and has the Reserve method that orders.Stock lists.",
        "column": 2,
        "row": 0
      },
      {
        "id": "orders",
        "title": "internal/orders",
        "detail": "The domain. Declares Service, the Stock interface and the error values. Imports only the standard library.",
        "column": 1,
        "row": 1
      },
      {
        "id": "test",
        "title": "Test of orders",
        "detail": "Builds orders.Service with a fake Stock. Needs neither adapter.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "http",
        "to": "orders",
        "label": "imports"
      },
      {
        "from": "pg",
        "to": "orders",
        "label": "imports"
      },
      {
        "from": "main",
        "to": "http",
        "label": "builds the handler"
      },
      {
        "from": "main",
        "to": "orders",
        "label": "builds the service"
      },
      {
        "from": "main",
        "to": "pg",
        "label": "builds the store"
      },
      {
        "from": "test",
        "to": "orders",
        "label": "uses a fake Stock"
      }
    ]
  },
  "go.errors.preserve-context": {
    "title": "One error on its way to the handler",
    "caption": "The repository wraps the sentinel. If the service wraps with %w, the handler can still find it. With %v only the text arrives.",
    "nodes": [
      {
        "id": "repo",
        "title": "Repo.Find",
        "detail": "No row for order 42. Returns the text \"find order 42\" wrapped around ErrNotFound.",
        "column": 0,
        "row": 0
      },
      {
        "id": "wrap",
        "title": "Service.Cancel with %w",
        "detail": "Returns a new error with the text \"cancel order\" and the repository error inside it.",
        "column": 1,
        "row": 0
      },
      {
        "id": "found",
        "title": "errors.Is finds ErrNotFound",
        "detail": "The handler unwraps link by link, reaches the sentinel and answers 404.",
        "column": 2,
        "row": 0
      },
      {
        "id": "sentinel",
        "title": "ErrNotFound",
        "detail": "A package-level error value. Its identity is what the handler tests.",
        "column": 0,
        "row": 1
      },
      {
        "id": "copy",
        "title": "Service.Cancel with %v",
        "detail": "Returns a new error with the same text and no link to the repository error.",
        "column": 1,
        "row": 1
      },
      {
        "id": "lost",
        "title": "errors.Is finds nothing",
        "detail": "There is nothing to unwrap. The handler answers 500 and logs the message.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "repo",
        "to": "sentinel",
        "label": "wraps"
      },
      {
        "from": "repo",
        "to": "wrap",
        "label": "returns error"
      },
      {
        "from": "wrap",
        "to": "found",
        "label": "chain intact"
      },
      {
        "from": "repo",
        "to": "copy",
        "label": "returns error"
      },
      {
        "from": "copy",
        "to": "lost",
        "label": "text only"
      }
    ]
  },
  "go.generics.type-constraints": {
    "title": "How a constraint decides what compiles",
    "caption": "The constraint of Max defines a set of types. The set limits what the body may do, and it decides which calls the compiler accepts.",
    "nodes": [
      {
        "id": "decl",
        "title": "Max[T cmp.Ordered]",
        "detail": "T is a type parameter. The constraint cmp.Ordered says which types T may be.",
        "column": 0,
        "row": 0
      },
      {
        "id": "set",
        "title": "Type set of cmp.Ordered",
        "detail": "All integer, floating-point and string types, and every type built on one of them, such as Cents.",
        "column": 1,
        "row": 0
      },
      {
        "id": "ops",
        "title": "What the body may do",
        "detail": "Only what every type in the set supports: a > b is allowed, a - b is not.",
        "column": 2,
        "row": 0
      },
      {
        "id": "call",
        "title": "Call: Max(fee, minFee)",
        "detail": "Both arguments are Cents, so the compiler infers that T is Cents.",
        "column": 0,
        "row": 1
      },
      {
        "id": "check",
        "title": "Is Cents in the set?",
        "detail": "Its underlying type is int64 and the set contains ~int64, so the call compiles. A Rate struct is rejected.",
        "column": 1,
        "row": 1
      },
      {
        "id": "result",
        "title": "The result is a Cents",
        "detail": "T is replaced by Cents in the whole signature. No conversion and no type assertion is needed.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "decl",
        "to": "set",
        "label": "defines"
      },
      {
        "from": "set",
        "to": "ops",
        "label": "limits the body"
      },
      {
        "from": "decl",
        "to": "call",
        "label": "is called"
      },
      {
        "from": "call",
        "to": "check",
        "label": "T inferred"
      },
      {
        "from": "set",
        "to": "check",
        "label": "membership"
      },
      {
        "from": "check",
        "to": "result",
        "label": "accepted"
      }
    ]
  },
  "go.interfaces.consumer-contract": {
    "title": "Who declares the interface",
    "caption": "The order service owns the one-method interface. The payment client satisfies it without importing it, and main is the only place that sees both.",
    "nodes": [
      {
        "id": "main",
        "title": "main",
        "detail": "Imports both packages, builds the client and passes it to orders.NewService.",
        "column": 0,
        "row": 0
      },
      {
        "id": "service",
        "title": "orders.Service",
        "detail": "Calls Charge through a field of type Charger. Imports nothing from payments.",
        "column": 1,
        "row": 0
      },
      {
        "id": "charger",
        "title": "orders.Charger",
        "detail": "Interface declared in package orders. It lists one method, Charge.",
        "column": 2,
        "row": 0
      },
      {
        "id": "client",
        "title": "*payments.Client",
        "detail": "Concrete type with five methods. It does not import orders or mention Charger.",
        "column": 1,
        "row": 1
      },
      {
        "id": "fake",
        "title": "fakeCharger",
        "detail": "Test type in package orders with the single method Charge.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "service",
        "to": "charger",
        "label": "calls Charge"
      },
      {
        "from": "client",
        "to": "charger",
        "label": "has the method"
      },
      {
        "from": "fake",
        "to": "charger",
        "label": "has the method"
      },
      {
        "from": "main",
        "to": "client",
        "label": "builds"
      },
      {
        "from": "main",
        "to": "service",
        "label": "passes the client"
      }
    ]
  },
  "go.memory.slice-ownership": {
    "title": "Two slice values and one array",
    "caption": "cache.ids and page are separate values that point into the same array. A write or an append through page lands in slots the cache reads. Only a copy creates a second array.",
    "nodes": [
      {
        "id": "cache",
        "title": "cache.ids",
        "detail": "A slice value: pointer to slot 0, length 3, capacity 4.",
        "column": 0,
        "row": 0
      },
      {
        "id": "array",
        "title": "The underlying array",
        "detail": "Four slots holding ORD-1, ORD-2, ORD-3 and one unused. The elements exist only here.",
        "column": 1,
        "row": 0
      },
      {
        "id": "append",
        "title": "append(page, \"ORD-9\")",
        "detail": "Length 2 is below capacity 4, so the new ID goes into slot 2 and replaces ORD-3.",
        "column": 2,
        "row": 0
      },
      {
        "id": "page",
        "title": "page := cache.OldestShared(2)",
        "detail": "The method returns c.ids[:2]: a second slice value with the same pointer, length 2, capacity 4. No element was copied.",
        "column": 0,
        "row": 1
      },
      {
        "id": "write",
        "title": "page[0] += \" (late)\"",
        "detail": "An index expression follows the pointer and writes slot 0 of the array.",
        "column": 1,
        "row": 1
      },
      {
        "id": "copy",
        "title": "Oldest(2): make and copy",
        "detail": "A new two-slot array. Writes and appends on this slice never reach the cache.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "cache",
        "to": "array",
        "label": "points to"
      },
      {
        "from": "page",
        "to": "array",
        "label": "same pointer"
      },
      {
        "from": "page",
        "to": "write",
        "label": "index through page"
      },
      {
        "from": "write",
        "to": "array",
        "label": "changes slot 0"
      },
      {
        "from": "append",
        "to": "array",
        "label": "overwrites slot 2"
      },
      {
        "from": "array",
        "to": "copy",
        "label": "elements copied once",
        "dashed": true
      }
    ]
  },
  "go.messaging.idempotent-consumer": {
    "title": "One payment-confirmed event, delivered once or twice",
    "caption": "The event ID and the order change are committed together. A redelivery inserts no row, skips the UPDATE and is acknowledged.",
    "nodes": [
      {
        "id": "deliver",
        "title": "Broker delivers event E1",
        "detail": "The event carries an ID from the producer. It may be delivered more than once.",
        "column": 0,
        "row": 0
      },
      {
        "id": "record",
        "title": "INSERT the event ID",
        "detail": "INSERT ... ON CONFLICT DO NOTHING into processed_events, inside a transaction.",
        "column": 1,
        "row": 0
      },
      {
        "id": "effect",
        "title": "UPDATE orders",
        "detail": "Runs only for a new event, through the same transaction: the order becomes paid.",
        "column": 2,
        "row": 0
      },
      {
        "id": "ack",
        "title": "Acknowledge E1",
        "detail": "Sent only after ApplyConfirmed has returned nil. If it is lost, the broker delivers E1 again.",
        "column": 0,
        "row": 1
      },
      {
        "id": "commit",
        "title": "COMMIT",
        "detail": "Stores the event ID and the order change together. On a failure both are rolled back.",
        "column": 1,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "deliver",
        "to": "record",
        "label": "begin transaction"
      },
      {
        "from": "record",
        "to": "effect",
        "label": "1 row: new event"
      },
      {
        "from": "effect",
        "to": "commit",
        "label": "same transaction"
      },
      {
        "from": "record",
        "to": "commit",
        "label": "0 rows: skip",
        "dashed": true
      },
      {
        "from": "commit",
        "to": "ack",
        "label": "then acknowledge"
      },
      {
        "from": "ack",
        "to": "deliver",
        "label": "ack lost: redelivery",
        "dashed": true
      }
    ]
  },
  "go.network.deadline-boundaries": {
    "title": "One deadline and one cap around the upstream call",
    "caption": "The child context covers every phase of the exchange, including the read of the body. The cap bounds what that read may keep.",
    "nodes": [
      {
        "id": "inbound",
        "title": "Inbound request context",
        "detail": "It ends when the caller disconnects or when a deadline set earlier passes.",
        "column": 0,
        "row": 0
      },
      {
        "id": "child",
        "title": "Child context, 800 ms",
        "detail": "context.WithTimeout derives it. It ends at the parent's end or 800 ms from now, whichever comes first.",
        "column": 1,
        "row": 0
      },
      {
        "id": "do",
        "title": "client.Do",
        "detail": "Obtains a connection, sends the request and waits for the headers. It returns before the body is read.",
        "column": 2,
        "row": 0
      },
      {
        "id": "timeout",
        "title": "504 Gateway Timeout",
        "detail": "The context ended during one of the phases. The gateway stopped waiting.",
        "column": 0,
        "row": 1
      },
      {
        "id": "relay",
        "title": "Relay the response",
        "detail": "The whole body arrived in time and fits the cap. Only now does the handler write a status.",
        "column": 1,
        "row": 1
      },
      {
        "id": "read",
        "title": "Read the body",
        "detail": "io.ReadAll through a LimitReader of 1 MiB plus one byte, still under the same deadline.",
        "column": 2,
        "row": 1
      },
      {
        "id": "bad",
        "title": "502 Bad Gateway",
        "detail": "The upstream failed, or it sent more than 1 MiB.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "inbound",
        "to": "child",
        "label": "parent of"
      },
      {
        "from": "child",
        "to": "do",
        "label": "covers"
      },
      {
        "from": "child",
        "to": "read",
        "label": "also covers"
      },
      {
        "from": "do",
        "to": "read",
        "label": "headers arrived"
      },
      {
        "from": "read",
        "to": "relay",
        "label": "complete, fits cap"
      },
      {
        "from": "child",
        "to": "timeout",
        "label": "context ended",
        "dashed": true
      },
      {
        "from": "read",
        "to": "bad",
        "label": "too large or failed",
        "dashed": true
      }
    ]
  },
  "go.network.server-shutdown": {
    "title": "The four steps after SIGTERM",
    "caption": "Each step removes the users of what a later step closes. One deadline covers both waits.",
    "nodes": [
      {
        "id": "sig",
        "title": "SIGTERM arrives",
        "detail": "The signal context is cancelled. run starts Drain with a new deadline of 20 seconds.",
        "column": 0,
        "row": 0
      },
      {
        "id": "stop",
        "title": "1. Stop accepting",
        "detail": "Shutdown closes the listener. New connections are refused.",
        "column": 1,
        "row": 0
      },
      {
        "id": "wait",
        "title": "2. Requests finish",
        "detail": "Shutdown waits until every connection is idle. Handlers run to their normal end.",
        "column": 2,
        "row": 0
      },
      {
        "id": "deadline",
        "title": "Deadline passes",
        "detail": "The wait in progress ends. If requests were still running, Close cuts their connections and the worker is still told to stop. Drain returns an error.",
        "column": 1,
        "row": 1
      },
      {
        "id": "worker",
        "title": "3. Worker stops",
        "detail": "Drain cancels the worker's context and waits until the worker has returned.",
        "column": 2,
        "row": 1
      },
      {
        "id": "exit",
        "title": "Process exits",
        "detail": "run returns to main. Only now may the process end.",
        "column": 0,
        "row": 2
      },
      {
        "id": "close",
        "title": "4. Pool closes",
        "detail": "No handler and no worker is left, so closing the database pool is safe.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "sig",
        "to": "stop",
        "label": "Drain starts"
      },
      {
        "from": "stop",
        "to": "wait",
        "label": "then"
      },
      {
        "from": "wait",
        "to": "worker",
        "label": "all idle"
      },
      {
        "from": "worker",
        "to": "close",
        "label": "worker returned"
      },
      {
        "from": "close",
        "to": "exit",
        "label": "run returns"
      },
      {
        "from": "wait",
        "to": "deadline",
        "label": "too slow",
        "dashed": true
      },
      {
        "from": "worker",
        "to": "deadline",
        "label": "too slow",
        "dashed": true
      },
      {
        "from": "deadline",
        "to": "close",
        "label": "close anyway",
        "dashed": true
      }
    ]
  },
  "go.performance.comparable-benchmarks": {
    "title": "What goes into a benchmark result",
    "caption": "Setup happens before the timer starts, the timed loop runs real work because its result is kept, and one ns/op figure becomes a conclusion only after repeated runs of both versions are compared.",
    "nodes": [
      {
        "id": "setup",
        "title": "Setup before the loop",
        "detail": "testAmounts builds 1,024 amounts. With b.Loop the timer has not started yet.",
        "column": 0,
        "row": 0
      },
      {
        "id": "loop",
        "title": "Timed loop",
        "detail": "Each iteration calls Encode with one amount. Only this region is timed.",
        "column": 1,
        "row": 0
      },
      {
        "id": "used",
        "title": "Result kept",
        "detail": "Inside b.Loop the compiler keeps the result of the call alive, so all twelve digits are computed.",
        "column": 2,
        "row": 0
      },
      {
        "id": "nsop",
        "title": "One run gives one ns/op",
        "detail": "Loop time divided by iterations. The same code gave 13.22 in one run and 18.67 in another.",
        "column": 2,
        "row": 1
      },
      {
        "id": "runs",
        "title": "Ten runs for each version",
        "detail": "-count=10 with the old Encode and with the new one, on the same machine.",
        "column": 1,
        "row": 1
      },
      {
        "id": "stat",
        "title": "benchstat compares the files",
        "detail": "Medians of 109 and 15.1 ns/op, and a p-value that says whether the difference is more than noise.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "setup",
        "to": "loop",
        "label": "not timed"
      },
      {
        "from": "loop",
        "to": "used",
        "label": "calls Encode"
      },
      {
        "from": "used",
        "to": "nsop",
        "label": "real work is timed"
      },
      {
        "from": "nsop",
        "to": "runs",
        "label": "repeat"
      },
      {
        "from": "runs",
        "to": "stat",
        "label": "old.txt and new.txt"
      }
    ]
  },
  "go.performance.heap-retention": {
    "title": "What keeps the 4 MB array reachable",
    "caption": "The cached header is a slice value that points into the upload's array, so the array stays live after the handler returns. A copied header points to its own 16 bytes.",
    "nodes": [
      {
        "id": "cache",
        "title": "The cache",
        "detail": "A long-lived map, reachable from a root. Everything it points to stays in memory.",
        "column": 0,
        "row": 0
      },
      {
        "id": "view",
        "title": "cache[i] = buf[:16]",
        "detail": "A slice value: a pointer to byte 0 of the upload's array, length 16. No bytes were copied.",
        "column": 1,
        "row": 0
      },
      {
        "id": "array",
        "title": "The 4 MB array",
        "detail": "One object of 4,194,304 bytes. A pointer to any byte of it keeps all of it live.",
        "column": 2,
        "row": 0
      },
      {
        "id": "small",
        "title": "A 16-byte array",
        "detail": "Holds a copy of the header. The only memory this cache entry keeps.",
        "column": 0,
        "row": 1
      },
      {
        "id": "copy",
        "title": "cache[i] = bytes.Clone(buf[:16])",
        "detail": "What PrefixCopy returns: a slice value that points to a new 16-byte array. Nothing in it refers to the upload.",
        "column": 1,
        "row": 1
      },
      {
        "id": "buf",
        "title": "buf in the handler",
        "detail": "The handler's local variable. It is gone when the handler returns, and with the copy it was the last reference.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "cache",
        "to": "view",
        "label": "holds"
      },
      {
        "from": "view",
        "to": "array",
        "label": "points into"
      },
      {
        "from": "buf",
        "to": "array",
        "label": "until the return",
        "dashed": true
      },
      {
        "from": "cache",
        "to": "copy",
        "label": "holds, after the fix"
      },
      {
        "from": "copy",
        "to": "small",
        "label": "points to"
      },
      {
        "from": "array",
        "to": "copy",
        "label": "16 bytes copied once",
        "dashed": true
      }
    ]
  },
  "go.runtime.scheduler": {
    "title": "Goroutines, threads and the 4 processors",
    "caption": "A thread runs goroutines only while it holds a processor. A goroutine that waits is parked. A thread that blocks in the kernel gives its processor away.",
    "nodes": [
      {
        "id": "procs",
        "title": "4 processors",
        "detail": "GOMAXPROCS is 4. A processor is the permission to execute Go code and has a queue of runnable goroutines.",
        "column": 1,
        "row": 0
      },
      {
        "id": "queues",
        "title": "Run queues",
        "detail": "Runnable goroutines wait here for a processor. Most of the 10,000 are here while they compute.",
        "column": 0,
        "row": 1
      },
      {
        "id": "running",
        "title": "Thread holding a processor",
        "detail": "Runs one goroutine at a time. With 4 processors, at most 4 goroutines run at any instant.",
        "column": 1,
        "row": 1
      },
      {
        "id": "parked",
        "title": "Parked goroutines",
        "detail": "Waiting on a channel, a timer or a socket. They use no thread until they are ready and return to a run queue.",
        "column": 2,
        "row": 1
      },
      {
        "id": "takeover",
        "title": "Another thread",
        "detail": "Takes over the released processor and continues with the queues. The runtime creates a thread if none is idle.",
        "column": 0,
        "row": 2
      },
      {
        "id": "syscall",
        "title": "Thread in a system call",
        "detail": "Blocked in the kernel together with its goroutine. It holds no processor and is not counted in the 4.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "procs",
        "to": "running",
        "label": "one per thread"
      },
      {
        "from": "queues",
        "to": "running",
        "label": "next goroutine"
      },
      {
        "from": "running",
        "to": "parked",
        "label": "goroutine waits"
      },
      {
        "from": "running",
        "to": "syscall",
        "label": "blocking call"
      },
      {
        "from": "syscall",
        "to": "takeover",
        "label": "releases processor",
        "dashed": true
      },
      {
        "from": "takeover",
        "to": "queues",
        "label": "runs from queues"
      }
    ]
  },
  "go.testing.case-design": {
    "title": "From the fee rule to named test results",
    "caption": "The rule defines ranges of batch size. The inputs on both sides of each boundary become rows of one table, and each row runs as a subtest that is reported by name.",
    "nodes": [
      {
        "id": "rule",
        "title": "The fee rule",
        "detail": "1 cent per payment, at least 50 and at most 1,000 cents, for batches of 1 to 10,000 payments.",
        "column": 0,
        "row": 0
      },
      {
        "id": "ranges",
        "title": "Five ranges of batch size",
        "detail": "Rejected, minimum, 1 cent per payment, maximum, rejected. Inputs inside one range are handled alike.",
        "column": 1,
        "row": 0
      },
      {
        "id": "edges",
        "title": "Two cases per boundary",
        "detail": "0 and 1, 49 and 50, 1,000 and 1,001, 10,000 and 10,001: the inputs where a wrong comparison shows.",
        "column": 2,
        "row": 0
      },
      {
        "id": "table",
        "title": "One table of rows",
        "detail": "A slice of structs. Each row has a name, the batch size, the expected fee and whether an error is expected.",
        "column": 2,
        "row": 1
      },
      {
        "id": "run",
        "title": "t.Run for each row",
        "detail": "One loop runs every row as a subtest named after the row, such as TestFee/empty_batch.",
        "column": 1,
        "row": 1
      },
      {
        "id": "report",
        "title": "Failures by name",
        "detail": "Each failing row is listed with its name and message. The other rows still run.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "rule",
        "to": "ranges",
        "label": "divides the inputs"
      },
      {
        "from": "ranges",
        "to": "edges",
        "label": "meet at boundaries"
      },
      {
        "from": "edges",
        "to": "table",
        "label": "become rows"
      },
      {
        "from": "table",
        "to": "run",
        "label": "one loop"
      },
      {
        "from": "run",
        "to": "report",
        "label": "one result per row"
      }
    ]
  },
  "go.testing.fuzz-properties": {
    "title": "How the fuzzer searches for a counterexample",
    "caption": "The fuzzer derives new texts from its corpus and runs the property on each. Texts that reach new code feed the search. A text that breaks the property is saved and becomes a test.",
    "nodes": [
      {
        "id": "seeds",
        "title": "Seed corpus",
        "detail": "The texts added with f.Add, such as 1, 42 and 100, and the files saved under testdata/fuzz.",
        "column": 0,
        "row": 0
      },
      {
        "id": "mutate",
        "title": "Fuzzer changes an input",
        "detail": "Bytes are inserted, removed or replaced. This is how texts such as 01 and +1 appear.",
        "column": 1,
        "row": 0
      },
      {
        "id": "target",
        "title": "Fuzz target checks the property",
        "detail": "If ParseQuantity accepts the text, the value must be 1 to 100 and must print as the same text.",
        "column": 2,
        "row": 0
      },
      {
        "id": "keep",
        "title": "Input kept in the corpus",
        "detail": "A text that made the parser take a new path is kept, and later inputs are derived from it.",
        "column": 1,
        "row": 1
      },
      {
        "id": "fail",
        "title": "Counterexample",
        "detail": "01 is accepted as 1, and 1 prints as 1. The property is false and the search stops.",
        "column": 2,
        "row": 1
      },
      {
        "id": "gotest",
        "title": "Plain go test",
        "detail": "Runs the target once for each seed and each saved file, on every build, without generating inputs.",
        "column": 0,
        "row": 2
      },
      {
        "id": "saved",
        "title": "Saved failing input",
        "detail": "Reduced to a shorter text that still fails and written to testdata/fuzz/FuzzParseQuantity.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "seeds",
        "to": "mutate",
        "label": "starting inputs"
      },
      {
        "from": "mutate",
        "to": "target",
        "label": "generated input"
      },
      {
        "from": "target",
        "to": "keep",
        "label": "reached new code",
        "dashed": true
      },
      {
        "from": "keep",
        "to": "mutate",
        "label": "changed further",
        "dashed": true
      },
      {
        "from": "target",
        "to": "fail",
        "label": "property is false"
      },
      {
        "from": "fail",
        "to": "saved",
        "label": "reduced and saved"
      },
      {
        "from": "saved",
        "to": "gotest",
        "label": "runs on every build"
      }
    ]
  },
  "go.types.nil-interfaces": {
    "title": "Two ways to return \"no error\"",
    "caption": "Returning a nil pointer variable records its type in the interface. Returning the literal nil records nothing, and only that result is equal to nil.",
    "nodes": [
      {
        "id": "ptr",
        "title": "problem is a nil pointer",
        "detail": "A variable of type *ValidationError. It has one part, and that part is nil.",
        "column": 0,
        "row": 0
      },
      {
        "id": "conv",
        "title": "return problem",
        "detail": "Converts the pointer to error. The pointer type is recorded and the nil pointer is stored as the value.",
        "column": 1,
        "row": 0
      },
      {
        "id": "typed",
        "title": "error holding a nil pointer",
        "detail": "Dynamic type *ValidationError, dynamic value nil. Not equal to nil.",
        "column": 2,
        "row": 0
      },
      {
        "id": "lit",
        "title": "return nil",
        "detail": "The literal nil has no type. Nothing is recorded in the interface.",
        "column": 0,
        "row": 1
      },
      {
        "id": "nilerr",
        "title": "nil error",
        "detail": "No dynamic type and no dynamic value. Equal to nil.",
        "column": 1,
        "row": 1
      },
      {
        "id": "caller",
        "title": "Handler tests err != nil",
        "detail": "True whenever a type is set. For the typed nil the handler then calls Error on a nil pointer and panics.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "ptr",
        "to": "conv",
        "label": "is returned"
      },
      {
        "from": "conv",
        "to": "typed",
        "label": "sets the type"
      },
      {
        "from": "lit",
        "to": "nilerr",
        "label": "sets nothing"
      },
      {
        "from": "typed",
        "to": "caller",
        "label": "taken as a failure"
      },
      {
        "from": "nilerr",
        "to": "caller",
        "label": "taken as success"
      }
    ]
  },
  "java.collections.key-contract": {
    "title": "Where HashMap looks for a key",
    "caption": "The entry stays in the bucket chosen at insertion. A key whose hash code has changed since then is looked up in a different bucket.",
    "nodes": [
      {
        "id": "put",
        "title": "put(key, value)",
        "detail": "Calls key.hashCode() and derives a bucket number from it.",
        "column": 0,
        "row": 0
      },
      {
        "id": "stored",
        "title": "Entry in bucket 14",
        "detail": "Holds the key, the value, and the hash code computed at insertion.",
        "column": 1,
        "row": 0
      },
      {
        "id": "mutate",
        "title": "Key field changes",
        "detail": "tags.add(\"edge\"): the same object now returns a different hash code.",
        "column": 2,
        "row": 0
      },
      {
        "id": "get",
        "title": "get(key)",
        "detail": "Calls key.hashCode() again and goes only to the bucket it selects.",
        "column": 2,
        "row": 1
      },
      {
        "id": "miss",
        "title": "Bucket 8 is empty",
        "detail": "The lookup returns null. The entry is still in bucket 14, visible only to iteration.",
        "column": 1,
        "row": 1
      },
      {
        "id": "fix",
        "title": "Immutable key",
        "detail": "A record whose components cannot change always selects the same bucket.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "put",
        "to": "stored",
        "label": "hash picks bucket"
      },
      {
        "from": "stored",
        "to": "mutate",
        "label": "later"
      },
      {
        "from": "mutate",
        "to": "get",
        "label": "new hash code"
      },
      {
        "from": "get",
        "to": "miss",
        "label": "wrong bucket"
      },
      {
        "from": "fix",
        "to": "stored",
        "label": "always found",
        "dashed": true
      }
    ]
  },
  "java.concurrency.memory-model": {
    "title": "The edges between main and the worker",
    "caption": "The main thread is on the left and the worker on the right. Start and join connect them at the ends. In between, the write of the flag reaches the read only through a volatile field or a shared lock.",
    "nodes": [
      {
        "id": "start",
        "title": "main: worker.start()",
        "detail": "Everything the main thread wrote before this call is visible to the worker.",
        "column": 0,
        "row": 0
      },
      {
        "id": "first",
        "title": "worker: first action",
        "detail": "The worker begins with a guaranteed view of what main did before start().",
        "column": 2,
        "row": 0
      },
      {
        "id": "write",
        "title": "main: stopRequested = true",
        "detail": "A write in the main thread. On a plain field no relation connects it to the worker.",
        "column": 0,
        "row": 1
      },
      {
        "id": "edge",
        "title": "volatile field or shared lock",
        "detail": "Makes the write happen-before every later read. Without it the two accesses are a data race.",
        "column": 1,
        "row": 1
      },
      {
        "id": "read",
        "title": "worker: while (!stopRequested)",
        "detail": "A read on every pass. In a data race it may return false forever, or true at some point.",
        "column": 2,
        "row": 1
      },
      {
        "id": "join",
        "title": "main: worker.join() returns",
        "detail": "Everything the worker wrote is now visible to the main thread.",
        "column": 0,
        "row": 2
      },
      {
        "id": "last",
        "title": "worker: last action",
        "detail": "The final write of the worker, such as the number of batches it completed.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "start",
        "to": "first",
        "label": "start edge"
      },
      {
        "from": "start",
        "to": "write",
        "label": "program order"
      },
      {
        "from": "first",
        "to": "read",
        "label": "program order"
      },
      {
        "from": "write",
        "to": "edge",
        "label": "only if declared",
        "dashed": true
      },
      {
        "from": "edge",
        "to": "read",
        "label": "write is visible",
        "dashed": true
      },
      {
        "from": "read",
        "to": "last",
        "label": "program order"
      },
      {
        "from": "last",
        "to": "join",
        "label": "join edge"
      },
      {
        "from": "write",
        "to": "join",
        "label": "program order"
      }
    ]
  },
  "java.concurrency.shutdown": {
    "title": "Stopping the email pool in two phases",
    "caption": "The shutdown hook closes the intake, waits a bounded time, then interrupts what is left and waits once more. The email task decides whether the interrupt ends it.",
    "nodes": [
      {
        "id": "sigterm",
        "title": "SIGTERM starts the hook",
        "detail": "The JVM runs its shutdown hooks and terminates when the last one returns.",
        "column": 0,
        "row": 0
      },
      {
        "id": "shutdown",
        "title": "shutdown()",
        "detail": "The intake closes: order-21 is rejected. Queued emails still start.",
        "column": 1,
        "row": 0
      },
      {
        "id": "grace",
        "title": "awaitTermination, 2 s",
        "detail": "Waits for running and queued emails. Returns true if all of them finished in time.",
        "column": 2,
        "row": 0
      },
      {
        "id": "exit",
        "title": "Hook returns, JVM exits",
        "detail": "Any thread that is still running is stopped where it is.",
        "column": 0,
        "row": 1
      },
      {
        "id": "wait",
        "title": "awaitTermination, 0.5 s",
        "detail": "Gives the interrupted tasks time to return before the JVM terminates.",
        "column": 1,
        "row": 1
      },
      {
        "id": "now",
        "title": "shutdownNow()",
        "detail": "Interrupts the four workers and returns order-17 to order-20, which never started.",
        "column": 2,
        "row": 1
      },
      {
        "id": "task",
        "title": "Email task",
        "detail": "Notices the interrupt in a blocking call or by checking the flag. It must return, not retry.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "sigterm",
        "to": "shutdown",
        "label": "hook calls stop()"
      },
      {
        "from": "shutdown",
        "to": "grace",
        "label": "then wait"
      },
      {
        "from": "grace",
        "to": "exit",
        "label": "true: all sent",
        "dashed": true
      },
      {
        "from": "grace",
        "to": "now",
        "label": "false: time is up"
      },
      {
        "from": "now",
        "to": "task",
        "label": "interrupt()"
      },
      {
        "from": "now",
        "to": "wait",
        "label": "then wait"
      },
      {
        "from": "wait",
        "to": "exit",
        "label": "true or false"
      }
    ]
  },
  "java.concurrency.task-lifecycle": {
    "title": "A blocked call gives its carrier away",
    "caption": "Each call of the product page runs on its own virtual thread. While it waits, its carrier runs other threads, and only the semaphore limits what reaches the stock service.",
    "nodes": [
      {
        "id": "request",
        "title": "Request thread (virtual)",
        "detail": "Runs loadPage, starts one virtual thread for each of the three calls and waits in get().",
        "column": 0,
        "row": 0
      },
      {
        "id": "call",
        "title": "Call thread blocks",
        "detail": "The thread reaches the blocking call. The JVM copies its stack to the heap.",
        "column": 1,
        "row": 0
      },
      {
        "id": "carrier",
        "title": "Carrier is free",
        "detail": "The platform thread that carried the call mounts another virtual thread that is ready to run.",
        "column": 2,
        "row": 0
      },
      {
        "id": "resume",
        "title": "Response arrives",
        "detail": "The call thread is queued again and continues on any free carrier.",
        "column": 0,
        "row": 1
      },
      {
        "id": "permits",
        "title": "Semaphore with 50 permits",
        "detail": "A call to the stock service takes a permit first. Waiting for one also releases the carrier.",
        "column": 1,
        "row": 1
      },
      {
        "id": "stock",
        "title": "Stock service",
        "detail": "Receives every call that is in flight: 1,000 at once without the semaphore, 50 with it.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "request",
        "to": "call",
        "label": "one thread per call"
      },
      {
        "from": "call",
        "to": "carrier",
        "label": "unmount"
      },
      {
        "from": "call",
        "to": "permits",
        "label": "stock call acquires"
      },
      {
        "from": "permits",
        "to": "stock",
        "label": "at most 50 at once"
      },
      {
        "from": "call",
        "to": "resume",
        "label": "later",
        "dashed": true
      },
      {
        "from": "resume",
        "to": "request",
        "label": "get() returns"
      }
    ]
  },
  "java.io.resource-ownership": {
    "title": "The copy from open to close",
    "caption": "The reader and the writer are opened from left to right and closed in reverse order on every way out of the block. The first exception reaches the caller with later ones attached.",
    "nodes": [
      {
        "id": "reader",
        "title": "Open the reader",
        "detail": "First initializer in the header. If it throws, nothing is open and nothing is closed.",
        "column": 0,
        "row": 0
      },
      {
        "id": "writer",
        "title": "Open the writer",
        "detail": "Second initializer. If it throws, the statement closes the reader before the exception leaves.",
        "column": 1,
        "row": 0
      },
      {
        "id": "block",
        "title": "Copy the lines",
        "detail": "The block ends normally, by return, or with an exception such as the one for line 3.",
        "column": 2,
        "row": 0
      },
      {
        "id": "closew",
        "title": "Close the writer",
        "detail": "Opened last, closed first. Its buffered lines are written to the file here, so this close can fail.",
        "column": 2,
        "row": 1
      },
      {
        "id": "closer",
        "title": "Close the reader",
        "detail": "Runs even if closing the writer threw.",
        "column": 1,
        "row": 1
      },
      {
        "id": "caller",
        "title": "What the caller receives",
        "detail": "The first exception thrown, with exceptions from close attached as suppressed. Nothing if all steps succeeded.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "reader",
        "to": "writer",
        "label": "left to right"
      },
      {
        "from": "writer",
        "to": "block",
        "label": "both open"
      },
      {
        "from": "block",
        "to": "closew",
        "label": "any way out"
      },
      {
        "from": "closew",
        "to": "closer",
        "label": "reverse order"
      },
      {
        "from": "closer",
        "to": "caller",
        "label": "first exception"
      },
      {
        "from": "writer",
        "to": "closer",
        "label": "if opening fails",
        "dashed": true
      }
    ]
  },
  "java.jvm.container-memory": {
    "title": "What the pod limit counts",
    "caption": "The heap setting caps one part of the process. The kernel compares the whole process with the pod limit, and here the whole is larger.",
    "nodes": [
      {
        "id": "max",
        "title": "Heap maximum: 1,536 MiB",
        "detail": "75% of the pod limit, set with MaxRAMPercentage. The JVM enforces it.",
        "column": 0,
        "row": 0
      },
      {
        "id": "heap",
        "title": "Heap pages written: 1,536 MiB",
        "detail": "Used is 914 MiB, but a burst filled the heap earlier and the pages stayed with the process.",
        "column": 1,
        "row": 0
      },
      {
        "id": "nonheap",
        "title": "Non-heap: 565 MiB",
        "detail": "Direct buffers 320, class metadata 88, collector 71, thread stacks 32, other 54.",
        "column": 2,
        "row": 0
      },
      {
        "id": "oome",
        "title": "OutOfMemoryError",
        "detail": "What a full heap produces: an exception with a stack trace, and a heap dump if enabled.",
        "column": 0,
        "row": 1
      },
      {
        "id": "total",
        "title": "Process: 2,139 MiB resident",
        "detail": "Heap plus non-heap plus 38 MiB that the JVM does not track.",
        "column": 1,
        "row": 1
      },
      {
        "id": "limit",
        "title": "Pod limit: 2,048 MiB",
        "detail": "Applies to all memory of the container. The kernel enforces it.",
        "column": 2,
        "row": 1
      },
      {
        "id": "kill",
        "title": "OOMKilled, exit code 137",
        "detail": "The kernel ends the process with SIGKILL. The JVM cannot log or dump.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "max",
        "to": "heap",
        "label": "caps"
      },
      {
        "from": "max",
        "to": "oome",
        "label": "if the heap fills",
        "dashed": true
      },
      {
        "from": "heap",
        "to": "total",
        "label": "counts in full"
      },
      {
        "from": "nonheap",
        "to": "total",
        "label": "adds"
      },
      {
        "from": "limit",
        "to": "total",
        "label": "kernel compares"
      },
      {
        "from": "total",
        "to": "kill",
        "label": "over the limit"
      }
    ]
  },
  "java.jvm.profile-interpretation": {
    "title": "From the symptom to the right profile",
    "caption": "The quote endpoint is slow while it uses little processor time, so the question is where threads wait. The CPU profile answers a different question, and the allocation profile a third.",
    "nodes": [
      {
        "id": "symptom",
        "title": "p99 401 ms, CPU 8%",
        "detail": "One request in a hundred is slow while the process uses 8% of its processors.",
        "column": 0,
        "row": 0
      },
      {
        "id": "cpu",
        "title": "CPU profile",
        "detail": "Samples threads that are running. It shows the regular expressions in render.",
        "column": 1,
        "row": 0
      },
      {
        "id": "same",
        "title": "CPU falls, p99 stays",
        "detail": "Without the regular expressions the process uses 3.1% in place of 8.3%. The p99 is still 401 ms.",
        "column": 2,
        "row": 0
      },
      {
        "id": "alloc",
        "title": "Allocation profile",
        "detail": "Shows which code allocates. It would matter if collections were long: here they pause 0.24 s in 60 s.",
        "column": 0,
        "row": 1
      },
      {
        "id": "wall",
        "title": "Wall-clock evidence",
        "detail": "Park and socket read events with their duration and stack.",
        "column": 1,
        "row": 1
      },
      {
        "id": "found",
        "title": "The waiting is found",
        "detail": "In 60 s: 51 s in slow database reads and 14 s waiting for a pooled connection.",
        "column": 2,
        "row": 1
      },
      {
        "id": "warm",
        "title": "Warmed-up process, real load",
        "detail": "Record after the JIT compiler has settled, at the request rate that shows the symptom.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "symptom",
        "to": "cpu",
        "label": "wrong question",
        "dashed": true
      },
      {
        "from": "cpu",
        "to": "same",
        "label": "optimise render"
      },
      {
        "from": "symptom",
        "to": "wall",
        "label": "low CPU: waiting"
      },
      {
        "from": "warm",
        "to": "wall",
        "label": "record then"
      },
      {
        "from": "wall",
        "to": "found",
        "label": "stacks in handler"
      },
      {
        "from": "symptom",
        "to": "alloc",
        "label": "if GC were busy",
        "dashed": true
      }
    ]
  },
  "java.language.value-boundaries": {
    "title": "One list, with and without a copy",
    "caption": "Without a copy, the cart and the order refer to the same list. With List.copyOf in the constructor, the order holds a list that nobody else can change.",
    "nodes": [
      {
        "id": "cart",
        "title": "cart, the caller's ArrayList",
        "detail": "The cart code built this list and keeps a reference to it. It can add and remove lines at any time.",
        "column": 0,
        "row": 0
      },
      {
        "id": "alias",
        "title": "Order.lines without a copy",
        "detail": "The final field refers to the caller's list. The field cannot change, but the list can.",
        "column": 1,
        "row": 0
      },
      {
        "id": "reader",
        "title": "Code that reads the order",
        "detail": "Calls order.lines() and receives whatever list the field refers to.",
        "column": 2,
        "row": 0
      },
      {
        "id": "ctor",
        "title": "Compact constructor",
        "detail": "Runs lines = List.copyOf(lines) and validates the result before the field is assigned.",
        "column": 0,
        "row": 1
      },
      {
        "id": "copy",
        "title": "Order.lines with a copy",
        "detail": "An unmodifiable list that only the order refers to. Changes to the cart do not reach it.",
        "column": 1,
        "row": 1
      },
      {
        "id": "lines",
        "title": "OrderLine records",
        "detail": "The same line objects are in the cart and in the copy. This is safe because a line cannot change.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "cart",
        "to": "alias",
        "label": "same list object"
      },
      {
        "from": "alias",
        "to": "reader",
        "label": "reader can clear it"
      },
      {
        "from": "cart",
        "to": "ctor",
        "label": "passed in"
      },
      {
        "from": "ctor",
        "to": "copy",
        "label": "List.copyOf"
      },
      {
        "from": "copy",
        "to": "lines",
        "label": "refers to"
      },
      {
        "from": "copy",
        "to": "reader",
        "label": "read only",
        "dashed": true
      }
    ]
  },
  "java.spring.proxies-bean-lifecycle": {
    "title": "Two paths to saveInvoice",
    "caption": "A call from another bean enters the proxy and receives the transaction advice. A call from importBatch stays inside the target and receives none.",
    "nodes": [
      {
        "id": "caller",
        "title": "Scheduler bean",
        "detail": "Holds the injected InvoiceService reference, which is the proxy.",
        "column": 0,
        "row": 0
      },
      {
        "id": "proxy",
        "title": "Proxy of InvoiceService",
        "detail": "A generated subclass registered in place of the bean. It overrides every method that a subclass can override.",
        "column": 1,
        "row": 0
      },
      {
        "id": "batch",
        "title": "importBatch on the target",
        "detail": "Runs in the object you wrote. Inside it, this is the target and not the proxy.",
        "column": 2,
        "row": 0
      },
      {
        "id": "advice",
        "title": "Transaction advice",
        "detail": "Begins a transaction, calls the target, then commits or rolls back.",
        "column": 1,
        "row": 1
      },
      {
        "id": "save",
        "title": "saveInvoice on the target",
        "detail": "Inserts the invoice and the ledger entry. It is transactional only when reached through the advice.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "caller",
        "to": "proxy",
        "label": "calls importBatch"
      },
      {
        "from": "proxy",
        "to": "batch",
        "label": "delegates, no advice"
      },
      {
        "from": "batch",
        "to": "save",
        "label": "this.saveInvoice"
      },
      {
        "from": "proxy",
        "to": "advice",
        "label": "outside call",
        "dashed": true
      },
      {
        "from": "advice",
        "to": "save",
        "label": "begin, call, commit",
        "dashed": true
      }
    ]
  },
  "java.spring.transaction-scope": {
    "title": "What one call to placeOrder covers",
    "caption": "The proxy opens one transaction on a connection bound to the calling thread. SQL from placeOrder uses that connection. The payment call does not, so rollback cannot reach it.",
    "nodes": [
      {
        "id": "caller",
        "title": "Controller",
        "detail": "Calls placeOrder on the injected OrderService, which is the proxy.",
        "column": 0,
        "row": 0
      },
      {
        "id": "proxy",
        "title": "Transaction proxy",
        "detail": "Begins a transaction before the method. Commits or rolls back after it has returned.",
        "column": 1,
        "row": 0
      },
      {
        "id": "method",
        "title": "placeOrder on the real bean",
        "detail": "Runs on the calling thread between begin and commit.",
        "column": 2,
        "row": 0
      },
      {
        "id": "rows",
        "title": "Order and stock rows",
        "detail": "Changed inside the transaction. Rollback discards these changes and nothing else.",
        "column": 0,
        "row": 1
      },
      {
        "id": "conn",
        "title": "Connection bound to the thread",
        "detail": "Auto-commit is off. Every repository call on this thread uses this connection.",
        "column": 1,
        "row": 1
      },
      {
        "id": "pay",
        "title": "Payment provider",
        "detail": "Receives an HTTP request and charges the card. It is not part of the database transaction.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "caller",
        "to": "proxy",
        "label": "calls placeOrder"
      },
      {
        "from": "proxy",
        "to": "method",
        "label": "invokes"
      },
      {
        "from": "proxy",
        "to": "conn",
        "label": "begin, later commit"
      },
      {
        "from": "method",
        "to": "conn",
        "label": "SQL uses it"
      },
      {
        "from": "conn",
        "to": "rows",
        "label": "one transaction"
      },
      {
        "from": "method",
        "to": "pay",
        "label": "HTTP, not covered",
        "dashed": true
      }
    ]
  },
  "java.testing.case-design": {
    "title": "From the fee rule to the rows of the test",
    "caption": "The rule gives the ranges, the ranges give the boundaries, and the two values at each boundary become the rows that JUnit runs one by one.",
    "nodes": [
      {
        "id": "rule",
        "title": "The fee rule",
        "detail": "500 yen up to 1,000 g, 800 yen up to 5,000 g, 1,500 yen up to 20,000 g. Other weights are rejected.",
        "column": 0,
        "row": 0
      },
      {
        "id": "ranges",
        "title": "Five ranges of weight",
        "detail": "Inside a range the rule treats every weight alike, so the code is right for all of them or for none.",
        "column": 1,
        "row": 0
      },
      {
        "id": "bounds",
        "title": "Four boundaries",
        "detail": "Between 0 and 1, 1,000 and 1,001, 5,000 and 5,001, 20,000 and 20,001. Each is one comparison in the code.",
        "column": 2,
        "row": 0
      },
      {
        "id": "rows",
        "title": "Eight rows",
        "detail": "The last value of one range and the first of the next, each with the result the rule gives it.",
        "column": 2,
        "row": 1
      },
      {
        "id": "test",
        "title": "Parameterized test",
        "detail": "One method with one assertion. JUnit calls it once for every row.",
        "column": 1,
        "row": 1
      },
      {
        "id": "report",
        "title": "One result per row",
        "detail": "With the mistake in the code, only the row 1000 g costs 500 yen fails. It was 800.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "rule",
        "to": "ranges",
        "label": "sorts weights into"
      },
      {
        "from": "ranges",
        "to": "bounds",
        "label": "meet at"
      },
      {
        "from": "bounds",
        "to": "rows",
        "label": "value on each side"
      },
      {
        "from": "rows",
        "to": "test",
        "label": "arguments"
      },
      {
        "from": "test",
        "to": "report",
        "label": "one call per row"
      },
      {
        "from": "report",
        "to": "rule",
        "label": "compare with rule",
        "dashed": true
      }
    ]
  },
  "kotlin.backend.context-propagation": {
    "title": "A trace ID that follows the coroutine",
    "caption": "The trace ID is stored in the coroutine context. The element copies it into the MDC of each thread the coroutine runs on and takes it away when the coroutine leaves.",
    "nodes": [
      {
        "id": "ctx",
        "title": "Coroutine context",
        "detail": "Holds the element with traceId=abc. It is stored with the coroutine, not with a thread.",
        "column": 0,
        "row": 0
      },
      {
        "id": "w1",
        "title": "Runs on worker-1",
        "detail": "updateThreadContext puts abc into the MDC of worker-1. The first log line carries it.",
        "column": 1,
        "row": 0
      },
      {
        "id": "susp",
        "title": "Suspends in fraud.check",
        "detail": "restoreThreadContext puts back what worker-1 had before. Other requests on that thread do not see abc.",
        "column": 2,
        "row": 0
      },
      {
        "id": "w2",
        "title": "Resumes on worker-2",
        "detail": "updateThreadContext puts abc into the MDC of worker-2 before the coroutine continues.",
        "column": 2,
        "row": 1
      },
      {
        "id": "log",
        "title": "Logger reads the MDC",
        "detail": "The logger reads the ThreadLocal of the current thread and finds abc for both log lines.",
        "column": 1,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "ctx",
        "to": "w1",
        "label": "update"
      },
      {
        "from": "w1",
        "to": "susp",
        "label": "restore"
      },
      {
        "from": "susp",
        "to": "w2",
        "label": "reply arrives",
        "dashed": true
      },
      {
        "from": "w1",
        "to": "log",
        "label": "first line"
      },
      {
        "from": "w2",
        "to": "log",
        "label": "second line"
      }
    ]
  },
  "kotlin.coroutines.cancellation-boundaries": {
    "title": "From the Cancel button to the end of the export",
    "caption": "cancel() only sets a mark. The coroutine ends when the exception thrown at a suspension point is allowed to leave its code.",
    "nodes": [
      {
        "id": "cancel",
        "title": "Cancel button",
        "detail": "Calls cancel() on the Job of the export. The call returns at once.",
        "column": 0,
        "row": 0
      },
      {
        "id": "mark",
        "title": "Job marked as cancelled",
        "detail": "The coroutine keeps running its current code. Nothing is interrupted.",
        "column": 1,
        "row": 0
      },
      {
        "id": "point",
        "title": "Next suspension point",
        "detail": "orderRepo.page or sink.append checks the mark and throws CancellationException.",
        "column": 2,
        "row": 0
      },
      {
        "id": "swallow",
        "title": "catch (e: Exception)",
        "detail": "Swallows the exception. The loop goes on, and the next page throws again.",
        "column": 2,
        "row": 1
      },
      {
        "id": "propagate",
        "title": "Exception propagates",
        "detail": "Rethrown, it leaves export and runs each finally block on its way up.",
        "column": 1,
        "row": 1
      },
      {
        "id": "ended",
        "title": "Coroutine ends as cancelled",
        "detail": "The Job completes. Nothing is reported as an error and the parent is not cancelled.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "cancel",
        "to": "mark",
        "label": "cancel()"
      },
      {
        "from": "mark",
        "to": "point",
        "label": "checked at"
      },
      {
        "from": "point",
        "to": "propagate",
        "label": "rethrown"
      },
      {
        "from": "point",
        "to": "swallow",
        "label": "swallowed",
        "dashed": true
      },
      {
        "from": "propagate",
        "to": "ended",
        "label": "after finally blocks"
      }
    ]
  },
  "kotlin.coroutines.structured-concurrency": {
    "title": "One scope and its three children",
    "caption": "Failure travels up from the orders call to the scope. Cancellation travels down from the scope to the other two calls, and the scope throws only after they have ended.",
    "nodes": [
      {
        "id": "caller",
        "title": "Request coroutine",
        "detail": "Calls loadDashboard and is the parent of its scope. Cancelling it cancels everything below.",
        "column": 0,
        "row": 0
      },
      {
        "id": "scope",
        "title": "coroutineScope",
        "detail": "Parent of the three calls. It completes only when all three have completed.",
        "column": 1,
        "row": 0
      },
      {
        "id": "thrown",
        "title": "Exception to the caller",
        "detail": "After the children have ended, coroutineScope throws the exception from the orders call.",
        "column": 2,
        "row": 0
      },
      {
        "id": "profile",
        "title": "Profile call",
        "detail": "Suspended in its HTTP call when the scope is cancelled. It stops there.",
        "column": 0,
        "row": 1
      },
      {
        "id": "orders",
        "title": "Orders call",
        "detail": "Fails after 40 ms. A child that fails cancels its parent.",
        "column": 1,
        "row": 1
      },
      {
        "id": "offers",
        "title": "Offers call",
        "detail": "Cancelled in the same way as the profile call, long before its 500 ms are over.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "caller",
        "to": "scope",
        "label": "parent of"
      },
      {
        "from": "orders",
        "to": "scope",
        "label": "failure cancels"
      },
      {
        "from": "scope",
        "to": "profile",
        "label": "cancels"
      },
      {
        "from": "scope",
        "to": "offers",
        "label": "cancels"
      },
      {
        "from": "scope",
        "to": "thrown",
        "label": "then throws",
        "dashed": true
      }
    ]
  },
  "kotlin.coroutines.suspend-internals": {
    "title": "One wait in loadProfile",
    "caption": "The function returns a marker when it has to wait. Only the state object remains, and resumeWith enters the code again at the piece the label selects.",
    "nodes": [
      {
        "id": "call",
        "title": "loadProfile is called",
        "detail": "A state object is created with label 0, and piece 0 of the body runs.",
        "column": 0,
        "row": 0
      },
      {
        "id": "fetch",
        "title": "userClient.fetch(userId, state)",
        "detail": "Sends the request, keeps the state object as the continuation and returns COROUTINE_SUSPENDED.",
        "column": 1,
        "row": 0
      },
      {
        "id": "free",
        "title": "The thread is free",
        "detail": "loadProfile returns the marker, its callers do the same, and the thread takes other work.",
        "column": 2,
        "row": 0
      },
      {
        "id": "next",
        "title": "Piece 1 runs",
        "detail": "The label selects the code after the first call. The user goes into a field and the second call starts.",
        "column": 0,
        "row": 1
      },
      {
        "id": "resume",
        "title": "resumeWith(user)",
        "detail": "The response has arrived. The dispatcher makes the call on one of its threads.",
        "column": 1,
        "row": 1
      },
      {
        "id": "heap",
        "title": "State object on the heap",
        "detail": "Holds label = 1 and the caller's continuation. It is all that is left of the call while it waits.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "call",
        "to": "fetch",
        "label": "sets label = 1"
      },
      {
        "from": "fetch",
        "to": "free",
        "label": "returns the marker"
      },
      {
        "from": "fetch",
        "to": "heap",
        "label": "keeps continuation"
      },
      {
        "from": "heap",
        "to": "resume",
        "label": "about 50 ms later",
        "dashed": true
      },
      {
        "from": "resume",
        "to": "next",
        "label": "enters at label 1"
      }
    ]
  },
  "kotlin.flows.backpressure-operators": {
    "title": "A tick arrives while the writer is busy",
    "caption": "The emitter has a tick every 100 ms and a write takes 250 ms. Each pipeline does something different with the tick that arrives in the middle of a write.",
    "nodes": [
      {
        "id": "feed",
        "title": "Emitter",
        "detail": "Has a new price tick every 100 ms and calls emit.",
        "column": 0,
        "row": 0
      },
      {
        "id": "busy",
        "title": "Writer is busy",
        "detail": "A database write takes 250 ms, so new ticks arrive while it is in progress.",
        "column": 1,
        "row": 0
      },
      {
        "id": "latest",
        "title": "collectLatest: write cancelled",
        "detail": "The running write is cancelled and a write for the new tick starts. Of five ticks only tick 5 is written.",
        "column": 2,
        "row": 0
      },
      {
        "id": "wait",
        "title": "collect: emitter waits",
        "detail": "emit returns when the write has finished. All five ticks are written in 1750 ms.",
        "column": 0,
        "row": 1
      },
      {
        "id": "buffer",
        "title": "buffer: tick is queued",
        "detail": "The tick waits in a channel of 64 elements by default. All five ticks are written in 1350 ms.",
        "column": 1,
        "row": 1
      },
      {
        "id": "conflate",
        "title": "conflate: tick replaces another",
        "detail": "One slot holds the newest waiting tick. Ticks 1, 3 and 5 are written in 850 ms.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "feed",
        "to": "busy",
        "label": "tick arrives"
      },
      {
        "from": "busy",
        "to": "wait",
        "label": "no operator"
      },
      {
        "from": "busy",
        "to": "buffer",
        "label": "buffer()"
      },
      {
        "from": "busy",
        "to": "conflate",
        "label": "conflate()"
      },
      {
        "from": "busy",
        "to": "latest",
        "label": "collectLatest"
      },
      {
        "from": "buffer",
        "to": "wait",
        "label": "when full",
        "dashed": true
      }
    ]
  },
  "kotlin.interop.platform-nullability": {
    "title": "Where a null from Java is caught",
    "caption": "A value from Java has a platform type. Left to inference, a null travels on and fails somewhere inside. Given a declared type in the wrapper, it is handled or fails at the boundary.",
    "nodes": [
      {
        "id": "java",
        "title": "Java: String getEmail()",
        "detail": "The SDK returns a reference that may be null. The Java declaration does not say.",
        "column": 0,
        "row": 0
      },
      {
        "id": "platform",
        "title": "Platform type String!",
        "detail": "Kotlin treats the value as String or String?, not known, and relaxes its null checks.",
        "column": 1,
        "row": 0
      },
      {
        "id": "inferred",
        "title": "Inferred types",
        "detail": "A function or val without a declared type is String! too. No check is generated.",
        "column": 2,
        "row": 0
      },
      {
        "id": "nonnull",
        "title": "Declared String",
        "detail": "Kotlin checks the value on this line. A null throws in the wrapper, next to the SDK call.",
        "column": 0,
        "row": 1
      },
      {
        "id": "nullable",
        "title": "Declared String?",
        "detail": "The assignment always succeeds, and the compiler makes every caller handle the missing value.",
        "column": 1,
        "row": 1
      },
      {
        "id": "far",
        "title": "Failure far inside",
        "detail": "The first non-null parameter or method call throws NullPointerException, in code that never saw the SDK.",
        "column": 2,
        "row": 1
      },
      {
        "id": "inside",
        "title": "Kotlin code inside",
        "detail": "Receives only String or String?. Ordinary null safety applies.",
        "column": 1,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "java",
        "to": "platform",
        "label": "returns"
      },
      {
        "from": "platform",
        "to": "inferred",
        "label": "no type declared"
      },
      {
        "from": "inferred",
        "to": "far",
        "label": "null travels on"
      },
      {
        "from": "platform",
        "to": "nonnull",
        "label": "declare non-null"
      },
      {
        "from": "platform",
        "to": "nullable",
        "label": "declare nullable"
      },
      {
        "from": "nonnull",
        "to": "inside",
        "label": "checked here"
      },
      {
        "from": "nullable",
        "to": "inside",
        "label": "null handled"
      }
    ]
  },
  "kotlin.modeling.sealed-hierarchies": {
    "title": "A closed list of states and the when that covers it",
    "caption": "PaymentState has a fixed list of variants, and a when over it needs one branch for each. A variant added later has no branch, so the code stops compiling.",
    "nodes": [
      {
        "id": "sealed",
        "title": "sealed interface PaymentState",
        "detail": "Direct subtypes must be in the same package and module, so the compiler knows the full list.",
        "column": 1,
        "row": 0
      },
      {
        "id": "pending",
        "title": "Pending",
        "detail": "A data object. This state has no fields.",
        "column": 0,
        "row": 1
      },
      {
        "id": "authorized",
        "title": "Authorized",
        "detail": "A data class with authCode and authorizedAt. Neither can be null.",
        "column": 1,
        "row": 1
      },
      {
        "id": "failed",
        "title": "Failed",
        "detail": "A data class with the reason for the failure.",
        "column": 2,
        "row": 1
      },
      {
        "id": "when",
        "title": "when (state)",
        "detail": "One branch per variant and no else. Inside an is branch the value is smart cast to that variant.",
        "column": 1,
        "row": 2
      },
      {
        "id": "refunded",
        "title": "Refunded, added later",
        "detail": "A fourth variant. Every when without a branch for it fails to compile.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "sealed",
        "to": "pending",
        "label": "variant"
      },
      {
        "from": "sealed",
        "to": "authorized",
        "label": "variant"
      },
      {
        "from": "sealed",
        "to": "failed",
        "label": "variant"
      },
      {
        "from": "pending",
        "to": "when",
        "label": "Pending ->"
      },
      {
        "from": "authorized",
        "to": "when",
        "label": "is Authorized ->"
      },
      {
        "from": "failed",
        "to": "when",
        "label": "is Failed ->"
      },
      {
        "from": "refunded",
        "to": "when",
        "label": "no branch: error",
        "dashed": true
      }
    ]
  },
  "kotlin.performance.value-classes": {
    "title": "One type in the source, two forms at run time",
    "caption": "The compiler checks UserId as a type of its own. In the compiled code it is a long where it is used as UserId and a wrapper object where it is used as any other type.",
    "nodes": [
      {
        "id": "source",
        "title": "UserId in the source",
        "detail": "A type of its own. The compiler rejects an OrderId or a bare Long in its place.",
        "column": 0,
        "row": 0
      },
      {
        "id": "self",
        "title": "Used as UserId",
        "detail": "A parameter, local variable or return value declared as UserId.",
        "column": 1,
        "row": 0
      },
      {
        "id": "long",
        "title": "A long at run time",
        "detail": "The compiled code holds only the underlying value. No object is created.",
        "column": 2,
        "row": 0
      },
      {
        "id": "mangled",
        "title": "cancelOrder-<hashcode>",
        "detail": "A function that takes a UserId gets a hash code in its JVM name, so overloads on value classes do not clash.",
        "column": 0,
        "row": 1
      },
      {
        "id": "other",
        "title": "Used as another type",
        "detail": "A generic type argument, a supertype such as Any, or the nullable UserId?.",
        "column": 1,
        "row": 1
      },
      {
        "id": "boxed",
        "title": "A boxed UserId object",
        "detail": "The long is wrapped in an instance of the UserId class, as a long is wrapped in java.lang.Long.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "source",
        "to": "self",
        "label": "same type"
      },
      {
        "from": "self",
        "to": "long",
        "label": "compiles to"
      },
      {
        "from": "source",
        "to": "mangled",
        "label": "in a signature"
      },
      {
        "from": "source",
        "to": "other",
        "label": "different type"
      },
      {
        "from": "other",
        "to": "boxed",
        "label": "boxes"
      },
      {
        "from": "boxed",
        "to": "long",
        "label": "unboxed when needed",
        "dashed": true
      }
    ]
  },
  "kotlin.testing.virtual-time": {
    "title": "How a delay passes in virtual time",
    "caption": "The retry never waits in real time. Its delay becomes a task with a due time, and the test moves the clock to that time.",
    "nodes": [
      {
        "id": "test",
        "title": "Test body",
        "detail": "Calls runCurrent, advanceTimeBy or advanceUntilIdle, then asserts on the attempts and on currentTime.",
        "column": 0,
        "row": 0
      },
      {
        "id": "sched",
        "title": "Test scheduler",
        "detail": "Holds the virtual time in milliseconds, starting at 0, and the tasks with their due times.",
        "column": 1,
        "row": 0
      },
      {
        "id": "retry",
        "title": "retry: attempt 1 fails",
        "detail": "The coroutine runs on the test dispatcher. After the failed attempt it calls delay(1 s).",
        "column": 2,
        "row": 0
      },
      {
        "id": "task",
        "title": "Task due at 1000 ms",
        "detail": "delay registers a task with the scheduler and suspends the coroutine. No thread sleeps.",
        "column": 2,
        "row": 1
      },
      {
        "id": "clock",
        "title": "Clock set to 1000 ms",
        "detail": "When the test advances time, the scheduler sets the clock to the due time and runs the task.",
        "column": 1,
        "row": 1
      },
      {
        "id": "second",
        "title": "Attempt 2 at 1000 ms",
        "detail": "The coroutine resumes and makes the second attempt. The counter is 2 and currentTime is 1000.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "test",
        "to": "sched",
        "label": "runCurrent()"
      },
      {
        "from": "sched",
        "to": "retry",
        "label": "runs due tasks"
      },
      {
        "from": "retry",
        "to": "task",
        "label": "delay(1 s)"
      },
      {
        "from": "task",
        "to": "clock",
        "label": "time is advanced",
        "dashed": true
      },
      {
        "from": "clock",
        "to": "second",
        "label": "resume"
      },
      {
        "from": "second",
        "to": "test",
        "label": "assert",
        "dashed": true
      }
    ]
  },
  "perf.cache.hit-rate-tradeoff": {
    "title": "Where the requests of the product API go",
    "caption": "At a 99% hit rate, 990 of 1,000 requests a second end at the cache and 10 reach the origin. The origin only ever sees the miss path, so its load is the request rate times the miss rate.",
    "nodes": [
      {
        "id": "req",
        "title": "1,000 requests a second",
        "detail": "Every request for a product arrives at the API.",
        "column": 0,
        "row": 0
      },
      {
        "id": "cache",
        "title": "Cache lookup",
        "detail": "The API looks for the product's entry in the cache first.",
        "column": 1,
        "row": 0
      },
      {
        "id": "hit",
        "title": "Hit: 20 ms",
        "detail": "99 of 100 requests are answered from the cache. The origin is not involved.",
        "column": 2,
        "row": 0
      },
      {
        "id": "hot",
        "title": "A popular entry expires",
        "detail": "A product with 300 requests a second: 60 more requests arrive during one 200 ms reload.",
        "column": 0,
        "row": 1
      },
      {
        "id": "miss",
        "title": "Miss: 200 ms",
        "detail": "10 requests a second at a 99% hit rate, 20 at 98%. Each one calls the origin.",
        "column": 1,
        "row": 1
      },
      {
        "id": "origin",
        "title": "Origin",
        "detail": "The product service and its database. It can serve 100 requests a second.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "req",
        "to": "cache",
        "label": "every request"
      },
      {
        "from": "cache",
        "to": "hit",
        "label": "hit rate"
      },
      {
        "from": "cache",
        "to": "miss",
        "label": "miss rate"
      },
      {
        "from": "miss",
        "to": "origin",
        "label": "origin load"
      },
      {
        "from": "origin",
        "to": "cache",
        "label": "stores the entry",
        "dashed": true
      },
      {
        "from": "hot",
        "to": "miss",
        "label": "all miss at once",
        "dashed": true
      }
    ]
  },
  "perf.concurrency.queueing": {
    "title": "What limits the throughput of the pool",
    "caption": "Tasks pass from the queue to one of 20 workers, and each worker sends one query to the shared database. The limit is workers divided by service time, and the database is part of the service time.",
    "nodes": [
      {
        "id": "arrive",
        "title": "300 tasks a second arrive",
        "detail": "The forecast is 500. Arrivals are not evenly spaced.",
        "column": 0,
        "row": 0
      },
      {
        "id": "queue",
        "title": "Queue",
        "detail": "A task waits here when all workers are busy.",
        "column": 1,
        "row": 0
      },
      {
        "id": "pool",
        "title": "20 workers",
        "detail": "Each worker handles one task at a time and holds it for the service time.",
        "column": 2,
        "row": 0
      },
      {
        "id": "limit",
        "title": "Limit: workers / service time",
        "detail": "20 / 0.05 s = 400 tasks a second. Above it the queue grows.",
        "column": 0,
        "row": 1
      },
      {
        "id": "time",
        "title": "Service time: 50 ms",
        "detail": "10 ms of own work and a 40 ms query. It grows when the worker has to wait for the database.",
        "column": 1,
        "row": 1
      },
      {
        "id": "db",
        "title": "Database: 24 queries at a time",
        "detail": "At 40 ms each it serves 600 queries a second, enough to keep 30 workers busy.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "arrive",
        "to": "queue",
        "label": "all workers busy"
      },
      {
        "from": "queue",
        "to": "pool",
        "label": "next free worker"
      },
      {
        "from": "pool",
        "to": "db",
        "label": "one query per task"
      },
      {
        "from": "db",
        "to": "time",
        "label": "full: tasks wait",
        "dashed": true
      },
      {
        "from": "time",
        "to": "limit",
        "label": "sets the limit"
      },
      {
        "from": "limit",
        "to": "queue",
        "label": "above it: backlog",
        "dashed": true
      }
    ]
  },
  "perf.cpu.hot-path": {
    "title": "Two counts from one stack sample",
    "caption": "Each sample adds to the self time of one function and to the inclusive time of every function on the stack. The two listings answer different questions about the slow endpoint.",
    "nodes": [
      {
        "id": "sample",
        "title": "One stack sample",
        "detail": "About 100 times per second of CPU time the profiler records the whole call stack, from handleOrders down to the function that is executing.",
        "column": 0,
        "row": 0
      },
      {
        "id": "self",
        "title": "Self time (flat)",
        "detail": "Credited only to the function that was executing when the sample was taken.",
        "column": 1,
        "row": 0
      },
      {
        "id": "kind",
        "title": "What kind of work",
        "detail": "Sorted by self time, the listing is led by the Go allocator. The endpoint spends its CPU creating objects.",
        "column": 2,
        "row": 0
      },
      {
        "id": "incl",
        "title": "Inclusive time (cum)",
        "detail": "Credited to every function on the stack, so a caller includes all the work done beneath it.",
        "column": 1,
        "row": 1
      },
      {
        "id": "path",
        "title": "The path to the work",
        "detail": "handleOrders, validSKU, regexp.Compile: about 65% of the samples pass through compiling the pattern.",
        "column": 2,
        "row": 1
      },
      {
        "id": "fix",
        "title": "Change the frame you own",
        "detail": "validSKU compiles the pattern once. The request goes from 5.3 ms to 0.26 ms.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "sample",
        "to": "self",
        "label": "executing function"
      },
      {
        "from": "sample",
        "to": "incl",
        "label": "every frame"
      },
      {
        "from": "self",
        "to": "kind",
        "label": "sort by flat"
      },
      {
        "from": "incl",
        "to": "path",
        "label": "sort by cum"
      },
      {
        "from": "kind",
        "to": "path",
        "label": "who asked for it"
      },
      {
        "from": "path",
        "to": "fix",
        "label": "last frame you own"
      }
    ]
  },
  "perf.database.index-access": {
    "title": "How the column order serves the query",
    "caption": "The query for the 20 newest open orders of customer 42, answered by an index on (customer_id, status, created_at). Each column role does one job, in this order.",
    "nodes": [
      {
        "id": "query",
        "title": "The query",
        "detail": "customer_id = 42, status = open, newest first, 20 rows.",
        "column": 0,
        "row": 0
      },
      {
        "id": "eq",
        "title": "Equality columns first",
        "detail": "customer_id and status lead the index, so all matching entries sit together.",
        "column": 1,
        "row": 0
      },
      {
        "id": "run",
        "title": "One run of 1,983 entries",
        "detail": "The entries of (42, open), out of 2,000,000. The rest of the index is not read.",
        "column": 2,
        "row": 0
      },
      {
        "id": "sort",
        "title": "Sort column next",
        "detail": "Inside the run the entries are in created_at order, so no sort step is needed.",
        "column": 2,
        "row": 1
      },
      {
        "id": "stop",
        "title": "Stop after 20 entries",
        "detail": "The scan reads backward from the newest entry and stops at the limit: 22 buffers.",
        "column": 1,
        "row": 1
      },
      {
        "id": "range",
        "title": "Range column last",
        "detail": "total_cents >= 100000 is tested on each entry inside the index. The date order is kept.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "query",
        "to": "eq",
        "label": "customer_id, status"
      },
      {
        "from": "eq",
        "to": "run",
        "label": "narrows the index"
      },
      {
        "from": "run",
        "to": "sort",
        "label": "ordered by created_at"
      },
      {
        "from": "sort",
        "to": "stop",
        "label": "LIMIT 20"
      },
      {
        "from": "range",
        "to": "stop",
        "label": "filters each entry",
        "dashed": true
      }
    ]
  },
  "perf.database.query-count": {
    "title": "Two ways to load 50 orders and their lines",
    "caption": "Both paths start with the query for the 50 orders. The loop then sends one statement per order; the batch sends one statement for all of them. The database reads the same pages on both paths.",
    "nodes": [
      {
        "id": "page",
        "title": "Query 1: the 50 orders",
        "detail": "One statement returns the customer's 50 newest orders. Both versions start here.",
        "column": 0,
        "row": 0
      },
      {
        "id": "loop",
        "title": "Loop: one query per order",
        "detail": "WHERE order_id = $1, sent 50 times. Each lookup takes 0.012 ms in the database.",
        "column": 1,
        "row": 0
      },
      {
        "id": "slow",
        "title": "51 round trips",
        "detail": "The application waits for each result in turn. At 0.5 ms per round trip the network costs 25.5 ms.",
        "column": 2,
        "row": 0
      },
      {
        "id": "ids",
        "title": "Collect the 50 order ids",
        "detail": "The application puts the ids from query 1 into one array.",
        "column": 0,
        "row": 1
      },
      {
        "id": "batch",
        "title": "Query 2: lines for all ids",
        "detail": "WHERE order_id = ANY($1), sent once. It returns all 243 lines in 0.171 ms.",
        "column": 1,
        "row": 1
      },
      {
        "id": "fast",
        "title": "2 round trips",
        "detail": "At 0.5 ms per round trip the network costs 1 ms. The rows are grouped by order_id in the application.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "page",
        "to": "loop",
        "label": "for each order"
      },
      {
        "from": "loop",
        "to": "slow",
        "label": "50 more statements"
      },
      {
        "from": "page",
        "to": "ids",
        "label": "instead"
      },
      {
        "from": "ids",
        "to": "batch",
        "label": "one array parameter"
      },
      {
        "from": "batch",
        "to": "fast",
        "label": "1 more statement"
      },
      {
        "from": "slow",
        "to": "fast",
        "label": "same pages read",
        "dashed": true
      }
    ]
  },
  "perf.memory.allocations": {
    "title": "Two quantities from one export request",
    "caption": "The bytes a request creates set how often the collector runs. The bytes it leaves reachable set the level the heap returns to after each collection.",
    "nodes": [
      {
        "id": "req",
        "title": "One export request",
        "detail": "Creates about 200 KB of objects to build a 6 KB file.",
        "column": 0,
        "row": 0
      },
      {
        "id": "rate",
        "title": "Allocation rate",
        "detail": "Bytes created per second: 202 KB times 500 requests per second is about 101 MB per second.",
        "column": 1,
        "row": 0
      },
      {
        "id": "freq",
        "title": "Time between collections",
        "detail": "The 128 MB young generation fills in about 1.3 seconds, and each fill triggers a collection.",
        "column": 2,
        "row": 0
      },
      {
        "id": "kept",
        "title": "Retained memory",
        "detail": "Bytes still reachable. Version 2 leaves the 6 KB file of every request in a map.",
        "column": 0,
        "row": 1
      },
      {
        "id": "floor",
        "title": "Heap after each collection",
        "detail": "Flat at 1 MB in version 1. In version 2 it rises by about 3 MB per second.",
        "column": 1,
        "row": 1
      },
      {
        "id": "oom",
        "title": "OutOfMemoryError",
        "detail": "When the retained memory reaches the heap limit, a collection can free nothing.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "req",
        "to": "rate",
        "label": "200 KB created"
      },
      {
        "from": "rate",
        "to": "freq",
        "label": "fills young space"
      },
      {
        "from": "req",
        "to": "kept",
        "label": "6 KB kept"
      },
      {
        "from": "kept",
        "to": "floor",
        "label": "sets the floor"
      },
      {
        "from": "freq",
        "to": "floor",
        "label": "each run shows it"
      },
      {
        "from": "floor",
        "to": "oom",
        "label": "reaches the limit",
        "dashed": true
      }
    ]
  },
  "perf.network.tail-latency": {
    "title": "From a 1% service tail to a 10% page tail",
    "caption": "The page waits for all 10 calls, so the chance that every call is fast is 0.99 multiplied 10 times. What is rare for one service is common for the page.",
    "nodes": [
      {
        "id": "page",
        "title": "One page load",
        "detail": "The page calls 10 services in parallel and responds when the last one has answered.",
        "column": 0,
        "row": 0
      },
      {
        "id": "call",
        "title": "One service call",
        "detail": "99% of calls finish within 100 ms, the p99 of the service. 1% take longer.",
        "column": 1,
        "row": 0
      },
      {
        "id": "allfast",
        "title": "All ten calls fast",
        "detail": "0.99 multiplied by itself 10 times: 90.4% of page loads.",
        "column": 2,
        "row": 0
      },
      {
        "id": "oneslow",
        "title": "At least one slow call",
        "detail": "The other 9.6% of page loads wait for a call that took longer than 100 ms.",
        "column": 2,
        "row": 1
      },
      {
        "id": "p99",
        "title": "Page p99 = service p99.9",
        "detail": "For 99% of page loads to be fast, each call must be fast 99.9% of the time: 170 ms.",
        "column": 1,
        "row": 1
      },
      {
        "id": "measure",
        "title": "Measure the page itself",
        "detail": "Service dashboards that stop at p99 do not show this. The latency distribution of the page does.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "page",
        "to": "call",
        "label": "makes 10 calls"
      },
      {
        "from": "call",
        "to": "allfast",
        "label": "0.99 ten times"
      },
      {
        "from": "allfast",
        "to": "oneslow",
        "label": "the rest: 9.6%"
      },
      {
        "from": "oneslow",
        "to": "p99",
        "label": "sets the page tail"
      },
      {
        "from": "p99",
        "to": "measure",
        "label": "not on service graphs"
      }
    ]
  },
  "perf.testing.representative-load": {
    "title": "One slowdown seen by two test designs",
    "caption": "With a fixed number of users the load falls when the service slows, and no queue forms. With a fixed arrival rate the requests keep coming, and the queue is measured.",
    "nodes": [
      {
        "id": "closed",
        "title": "Fixed number of users",
        "detail": "10 users. Each one waits for its response before it sends the next request.",
        "column": 0,
        "row": 0
      },
      {
        "id": "follow",
        "title": "Load falls to 250 per second",
        "detail": "The rate is users divided by response time: 10 / 0.040. Never more than 10 requests are in the service.",
        "column": 1,
        "row": 0
      },
      {
        "id": "rep1",
        "title": "Report: p99 of 40 ms",
        "detail": "No request waited, and the 1,250 requests that were not sent were not measured.",
        "column": 2,
        "row": 0
      },
      {
        "id": "slow",
        "title": "The service slows down",
        "detail": "For 5 seconds a request takes 40 ms instead of 20 ms. The service completes 300 per second instead of 600.",
        "column": 0,
        "row": 1
      },
      {
        "id": "open",
        "title": "Fixed arrival rate",
        "detail": "A request starts every 2 ms, whether or not the earlier ones have been answered.",
        "column": 0,
        "row": 2
      },
      {
        "id": "queue",
        "title": "Queue grows by 200 per second",
        "detail": "500 arrive and 300 complete. After 5 seconds 1,000 requests are waiting, and they need 10 more seconds to clear.",
        "column": 1,
        "row": 2
      },
      {
        "id": "rep2",
        "title": "Report: p99 of 1,944 ms",
        "detail": "The waiting time is part of each latency. 24.1% of the requests take longer than 100 ms.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "closed",
        "to": "follow",
        "label": "users wait"
      },
      {
        "from": "follow",
        "to": "rep1",
        "label": "no queue forms"
      },
      {
        "from": "slow",
        "to": "follow",
        "label": "40 ms responses"
      },
      {
        "from": "slow",
        "to": "queue",
        "label": "300 completed/s"
      },
      {
        "from": "open",
        "to": "queue",
        "label": "500 still arrive"
      },
      {
        "from": "queue",
        "to": "rep2",
        "label": "waiting is measured"
      }
    ]
  },
  "security.api.object-access": {
    "title": "Three questions before an invoice is returned",
    "caption": "The login and the role check never look at the invoice. Only the query that combines the ID from the URL with the account of the principal decides whether this caller gets this object.",
    "nodes": [
      {
        "id": "request",
        "title": "GET /invoices/1042",
        "detail": "The client chose the ID. It names a candidate object and proves nothing.",
        "column": 0,
        "row": 0
      },
      {
        "id": "authn",
        "title": "Who is the caller",
        "detail": "Authentication verifies the session or token and builds the principal: user 418 of account 7.",
        "column": 1,
        "row": 0
      },
      {
        "id": "role",
        "title": "May the caller use this operation",
        "detail": "Function-level authorization: the role allows reading invoices. The answer is the same for every invoice.",
        "column": 2,
        "row": 0
      },
      {
        "id": "query",
        "title": "May the caller read this invoice",
        "detail": "Object-level authorization: WHERE id = 1042 AND account_id = 7.",
        "column": 2,
        "row": 1
      },
      {
        "id": "found",
        "title": "One row: 200",
        "detail": "The invoice exists and account 7 owns it.",
        "column": 1,
        "row": 1
      },
      {
        "id": "none",
        "title": "No row: 404",
        "detail": "The invoice does not exist or belongs to another account. The response is the same for both.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "request",
        "to": "authn",
        "label": "login"
      },
      {
        "from": "authn",
        "to": "role",
        "label": "principal"
      },
      {
        "from": "role",
        "to": "query",
        "label": "role allows it"
      },
      {
        "from": "authn",
        "to": "query",
        "label": "account 7"
      },
      {
        "from": "query",
        "to": "found",
        "label": "owned by caller"
      },
      {
        "from": "query",
        "to": "none",
        "label": "otherwise"
      }
    ]
  },
  "security.auth.session-lifecycle": {
    "title": "One login as an ID and a record",
    "caption": "The browser holds only the ID. The record on the server decides on every request whether the login is still valid, and deleting the record ends it.",
    "nodes": [
      {
        "id": "login",
        "title": "Login succeeds at 09:00",
        "detail": "The password is checked once. The server creates a new random ID of 128 bits.",
        "column": 0,
        "row": 0
      },
      {
        "id": "record",
        "title": "Session record",
        "detail": "Stored under the ID: user 418, idle expiry 09:30, absolute expiry 17:00.",
        "column": 1,
        "row": 0
      },
      {
        "id": "gone",
        "title": "Record deleted",
        "detail": "Logout deletes the record, and a password change deletes all records of the user.",
        "column": 2,
        "row": 0
      },
      {
        "id": "cookie",
        "title": "Cookie holds the ID",
        "detail": "The browser stores the ID and nothing else, and sends it with every request.",
        "column": 0,
        "row": 1
      },
      {
        "id": "check",
        "title": "Request looks up the ID",
        "detail": "Accepted if a record exists and neither expiry has passed. The idle expiry then moves 30 minutes ahead.",
        "column": 1,
        "row": 1
      },
      {
        "id": "refused",
        "title": "No valid record",
        "detail": "Unknown ID, idle expiry passed or absolute expiry passed. The user has to log in again.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "login",
        "to": "record",
        "label": "insert"
      },
      {
        "from": "login",
        "to": "cookie",
        "label": "Set-Cookie"
      },
      {
        "from": "cookie",
        "to": "check",
        "label": "every request"
      },
      {
        "from": "check",
        "to": "record",
        "label": "extend idle expiry"
      },
      {
        "from": "record",
        "to": "gone",
        "label": "logout"
      },
      {
        "from": "check",
        "to": "refused",
        "label": "no row"
      },
      {
        "from": "gone",
        "to": "refused",
        "label": "later requests",
        "dashed": true
      }
    ]
  },
  "security.auth.token-validation": {
    "title": "From a bearer token to a trusted caller",
    "caption": "Each step uses something the API holds itself: its allowed algorithm, its key set, its issuer, its own name and its clock. A failure at any step rejects the token with 401.",
    "nodes": [
      {
        "id": "token",
        "title": "Bearer token arrives",
        "detail": "Three Base64URL parts from the Authorization header. The sender wrote all of them.",
        "column": 0,
        "row": 0
      },
      {
        "id": "alg",
        "title": "1. Algorithm is RS256",
        "detail": "The alg header is compared with the API's configuration. A token that says none or HS256 stops here.",
        "column": 1,
        "row": 0
      },
      {
        "id": "sig",
        "title": "2. Signature fits",
        "detail": "Checked over header.payload with a public key from the API's own key set, selected by kid.",
        "column": 2,
        "row": 0
      },
      {
        "id": "issaud",
        "title": "3 and 4. Issuer and audience",
        "detail": "iss equals https://id.example.com and aud contains invoices-api.",
        "column": 2,
        "row": 1
      },
      {
        "id": "exp",
        "title": "5. Not expired",
        "detail": "exp is present and later than the current time, with 60 seconds of leeway.",
        "column": 1,
        "row": 1
      },
      {
        "id": "caller",
        "title": "Caller is user-418",
        "detail": "Only now does the API use the sub claim as the identity of the caller.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "token",
        "to": "alg",
        "label": "read header"
      },
      {
        "from": "alg",
        "to": "sig",
        "label": "allowed"
      },
      {
        "from": "sig",
        "to": "issaud",
        "label": "issuer wrote it"
      },
      {
        "from": "issaud",
        "to": "exp",
        "label": "meant for this API"
      },
      {
        "from": "exp",
        "to": "caller",
        "label": "still valid"
      }
    ]
  },
  "security.dependencies.risk-review": {
    "title": "Answering the gjson advisory for webhook-relay",
    "caption": "Three questions in order: which version is in the binary, can outside input reach the vulnerable function, and does the rebuilt binary contain the fix.",
    "nodes": [
      {
        "id": "adv",
        "title": "Advisory GO-2021-0265",
        "detail": "gjson before v1.9.3: a crafted path makes Get and related functions burn CPU.",
        "column": 0,
        "row": 0
      },
      {
        "id": "ver",
        "title": "Version in the binary",
        "detail": "go version -m on the deployed webhook-relay shows gjson v1.9.1, which is affected.",
        "column": 1,
        "row": 0
      },
      {
        "id": "reach",
        "title": "Is the path reachable?",
        "detail": "PATCH /documents passes a path from the request through sjson to gjson.Get.",
        "column": 2,
        "row": 0
      },
      {
        "id": "up",
        "title": "Upgrade gjson",
        "detail": "go get github.com/tidwall/gjson@v1.9.3 raises the indirect requirement. Run the tests and rebuild.",
        "column": 2,
        "row": 1
      },
      {
        "id": "verify",
        "title": "Verify the new binary",
        "detail": "go version -m on the rebuilt binary reports gjson v1.9.3.",
        "column": 1,
        "row": 1
      },
      {
        "id": "done",
        "title": "Ticket closed",
        "detail": "Closed when the binary in the deployed image reports a gjson version outside the affected range.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "adv",
        "to": "ver",
        "label": "which version runs"
      },
      {
        "from": "ver",
        "to": "reach",
        "label": "v1.9.1 is affected"
      },
      {
        "from": "reach",
        "to": "up",
        "label": "sets the urgency"
      },
      {
        "from": "up",
        "to": "verify",
        "label": "rebuild"
      },
      {
        "from": "verify",
        "to": "done",
        "label": "roll out"
      },
      {
        "from": "ver",
        "to": "done",
        "label": "if not affected",
        "dashed": true
      }
    ]
  },
  "security.design.trust-boundaries": {
    "title": "Two boundaries on the way to an export",
    "caption": "The API checks the membership when the request arrives. The worker has more privileges and runs later, so it asks the membership table again before it reads any file.",
    "nodes": [
      {
        "id": "browser",
        "title": "Browser of user 418",
        "detail": "Has no privileges. Whatever it sends may be invented.",
        "column": 0,
        "row": 0
      },
      {
        "id": "api",
        "title": "Export API",
        "detail": "Acts for one signed-in user. Checks the membership at 09:58 and accepts the request.",
        "column": 1,
        "row": 0
      },
      {
        "id": "queue",
        "title": "Queue",
        "detail": "Holds the job with three identifiers. It delivers the message unchanged, 21 minutes later.",
        "column": 2,
        "row": 0
      },
      {
        "id": "admin",
        "title": "Administrator",
        "detail": "Removes user 418 from workspace 9 at 10:02, while the job is waiting.",
        "column": 0,
        "row": 1
      },
      {
        "id": "members",
        "title": "Membership table",
        "detail": "The authoritative record of who may export which workspace at this moment.",
        "column": 1,
        "row": 1
      },
      {
        "id": "worker",
        "title": "Export worker",
        "detail": "Can read every workspace. Treats the job as a claim and tests it when the job runs.",
        "column": 2,
        "row": 1
      },
      {
        "id": "files",
        "title": "Files of workspace 9",
        "detail": "Read only after the membership table has confirmed the claim at 10:19.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "browser",
        "to": "api",
        "label": "request at 09:58"
      },
      {
        "from": "api",
        "to": "members",
        "label": "first check"
      },
      {
        "from": "api",
        "to": "queue",
        "label": "job with identifiers"
      },
      {
        "from": "admin",
        "to": "members",
        "label": "removes 418"
      },
      {
        "from": "queue",
        "to": "worker",
        "label": "delivered at 10:19"
      },
      {
        "from": "worker",
        "to": "members",
        "label": "second check"
      },
      {
        "from": "worker",
        "to": "files",
        "label": "only if allowed",
        "dashed": true
      }
    ]
  },
  "security.input.boundary-validation": {
    "title": "Two routes for a search term",
    "caption": "Bound as a parameter, the term reaches the database after the statement has been parsed and can only be a value. Pasted into the text, it is parsed together with the statement.",
    "nodes": [
      {
        "id": "text",
        "title": "Statement text",
        "detail": "SELECT id, name, city FROM customers WHERE name = $1. Written by the developer and the same for every request.",
        "column": 0,
        "row": 0
      },
      {
        "id": "parse",
        "title": "Parsed first",
        "detail": "The database fixes the structure from the text alone: one table, one comparison with a slot.",
        "column": 1,
        "row": 0
      },
      {
        "id": "run",
        "title": "Executed: 0 rows",
        "detail": "name is compared with the 12-character string. No customer has that name.",
        "column": 2,
        "row": 0
      },
      {
        "id": "term",
        "title": "Search term",
        "detail": "x' OR '1'='1, written by the caller.",
        "column": 0,
        "row": 1
      },
      {
        "id": "bind",
        "title": "Bound as a value",
        "detail": "Sent in its own message and placed in the slot of $1. It is never parsed.",
        "column": 1,
        "row": 1
      },
      {
        "id": "paste",
        "title": "Pasted into the text",
        "detail": "With concatenation the term is part of the text, and its quote ends the string.",
        "column": 1,
        "row": 2
      },
      {
        "id": "leak",
        "title": "Parsed as SQL: all rows",
        "detail": "OR '1'='1' is read as a condition that is true for every customer.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "text",
        "to": "parse",
        "label": "Parse message"
      },
      {
        "from": "parse",
        "to": "run",
        "label": "structure fixed"
      },
      {
        "from": "term",
        "to": "bind",
        "label": "setString"
      },
      {
        "from": "bind",
        "to": "run",
        "label": "Bind message"
      },
      {
        "from": "term",
        "to": "paste",
        "label": "string concatenation",
        "dashed": true
      },
      {
        "from": "paste",
        "to": "leak",
        "label": "one text"
      }
    ]
  },
  "security.observability.safe-audit": {
    "title": "How the refund approval becomes an audit event",
    "caption": "The event is filled from what the server knows. The request body contributes only the ID of the refund. Every decision, allowed or denied, leaves one event in the audit store.",
    "nodes": [
      {
        "id": "session",
        "title": "Session of user u_512",
        "detail": "The authenticated user and the approval limit. This is where the actor comes from.",
        "column": 0,
        "row": 0
      },
      {
        "id": "decide",
        "title": "approveRefund decides",
        "detail": "Compares the amount with the limit and returns an event on both paths, allowed and denied.",
        "column": 1,
        "row": 0
      },
      {
        "id": "refund",
        "title": "Stored refund rf_8841",
        "detail": "Loaded by ID from the database. Supplies the target, the amount and the currency.",
        "column": 2,
        "row": 0
      },
      {
        "id": "body",
        "title": "Request body",
        "detail": "Holds a note, an email address and a card number. Only the refund ID is used.",
        "column": 0,
        "row": 1
      },
      {
        "id": "event",
        "title": "Audit event",
        "detail": "Ten declared fields: time, actor, action, target, outcome, reason, amount, currency, request ID.",
        "column": 1,
        "row": 1
      },
      {
        "id": "store",
        "title": "Audit store",
        "detail": "Holds every event, complete and apart from the application log, with fewer readers.",
        "column": 2,
        "row": 1
      },
      {
        "id": "review",
        "title": "Review three months later",
        "detail": "Asks who approved rf_8841 and gets the answer from a query on target_id.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "session",
        "to": "decide",
        "label": "who"
      },
      {
        "from": "refund",
        "to": "decide",
        "label": "which object"
      },
      {
        "from": "body",
        "to": "decide",
        "label": "refund ID only"
      },
      {
        "from": "decide",
        "to": "event",
        "label": "allowed or denied"
      },
      {
        "from": "event",
        "to": "store",
        "label": "every decision"
      },
      {
        "from": "store",
        "to": "review",
        "label": "query by target",
        "dashed": true
      }
    ]
  },
  "security.secrets.lifecycle": {
    "title": "Rotating the payments database password",
    "caption": "Both roles are valid from step 1 until step 4. Clients move during that overlap, and the old role is revoked only after it is seen to be unused.",
    "nodes": [
      {
        "id": "old",
        "title": "Only pay_app_a can log in",
        "detail": "All 40 pods hold the old user name and password. The spare role pay_app_b is disabled.",
        "column": 0,
        "row": 0
      },
      {
        "id": "both",
        "title": "Both roles can log in",
        "detail": "Step 1 enables pay_app_b with a new password. The overlap begins and no client is affected.",
        "column": 1,
        "row": 0
      },
      {
        "id": "move",
        "title": "Pods restart as pay_app_b",
        "detail": "Step 2 writes the new pair to the secret store. Each pod picks it up when it restarts.",
        "column": 2,
        "row": 0
      },
      {
        "id": "verify",
        "title": "Is pay_app_a still used?",
        "detail": "Step 3 checks pg_stat_activity and the connection log over a period that includes every scheduled job.",
        "column": 2,
        "row": 1
      },
      {
        "id": "new",
        "title": "Only pay_app_b can log in",
        "detail": "Step 4 sets pay_app_a to NOLOGIN with no password and terminates its open sessions.",
        "column": 1,
        "row": 1
      },
      {
        "id": "leak",
        "title": "Password has leaked",
        "detail": "No overlap: enable pay_app_b, revoke pay_app_a at once, and accept errors until the pods restart.",
        "column": 0,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "old",
        "to": "both",
        "label": "1 add"
      },
      {
        "from": "both",
        "to": "move",
        "label": "2 move clients"
      },
      {
        "from": "move",
        "to": "verify",
        "label": "3 verify"
      },
      {
        "from": "verify",
        "to": "new",
        "label": "4 revoke"
      },
      {
        "from": "verify",
        "to": "both",
        "label": "still used: wait",
        "dashed": true
      },
      {
        "from": "leak",
        "to": "new",
        "label": "revoke at once",
        "dashed": true
      }
    ]
  }
};
