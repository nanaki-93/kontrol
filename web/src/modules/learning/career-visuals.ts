import type { LessonVisual } from './lesson-visuals';

// Catalog v9 Japan career course. Maps show how rules, documents, and steps relate; they are not legal advice.
export const CAREER_VISUALS: Record<string, LessonVisual> = {
  "career.visa.it-qualification-route": {
    "title": "How the IT notice opens the engineer status",
    "caption": "Read left to right: an IT job offer can satisfy the education requirement either through the normal routes or through the IT-notice exam, while the pay condition applies on every path to a COE.",
    "nodes": [
      {
        "id": "offer",
        "title": "IT job offer in Japan",
        "detail": "A contract for information-processing work with an organization in Japan; the employer or its gyoseishoshi files the COE application.",
        "column": 0,
        "row": 1
      },
      {
        "id": "routes",
        "title": "Degree, school or 10 years",
        "detail": "The three normal routes; without a degree or Japanese diploma only ten years of related experience would work, and seven years falls short.",
        "column": 1,
        "row": 0
      },
      {
        "id": "notice",
        "title": "IT-notice exam passed",
        "detail": "MOJ Notice No. 437 of 2013 lists PhilNITS FE and AP; for IT work, passing one makes the three routes not apply.",
        "column": 1,
        "row": 1
      },
      {
        "id": "pay",
        "title": "Pay at Japanese level",
        "detail": "Required of every applicant: pay equal to or above a Japanese national doing the same work.",
        "column": 1,
        "row": 2
      },
      {
        "id": "coe",
        "title": "COE issued by ISA",
        "detail": "Standard processing one to three months; valid three months for landing; can be issued by email.",
        "column": 2,
        "row": 1
      },
      {
        "id": "landing",
        "title": "Visa and landing",
        "detail": "Visa from the Japanese consulate in Milan or Rome, then landing permission and a residence card on arrival.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "offer",
        "to": "routes",
        "label": "normally requires",
        "dashed": false
      },
      {
        "from": "offer",
        "to": "notice",
        "label": "IT work may use",
        "dashed": false
      },
      {
        "from": "routes",
        "to": "coe",
        "label": "satisfies requirement",
        "dashed": true
      },
      {
        "from": "notice",
        "to": "coe",
        "label": "replaces routes",
        "dashed": false
      },
      {
        "from": "pay",
        "to": "coe",
        "label": "also required",
        "dashed": false
      },
      {
        "from": "coe",
        "to": "landing",
        "label": "within 3 months",
        "dashed": false
      }
    ]
  },
  "career.visa.highly-skilled-points": {
    "title": "Building a Highly Skilled points total",
    "caption": "Read from the left column inward: base items, age-gated salary and bonuses add into one total, which is compared with 70 and 80 while the ¥3 million floor acts as a separate gate.",
    "nodes": [
      {
        "id": "base",
        "title": "Education, career, age",
        "detail": "Degree up to 30, relevant career 5 to 20, age 15, 10 or 5 depending on band.",
        "column": 0,
        "row": 0
      },
      {
        "id": "salary",
        "title": "Salary gated by age",
        "detail": "10 to 40 points from ¥4M to ¥10M; the lowest scoring band rises to ¥5M, ¥6M and ¥8M with age.",
        "column": 0,
        "row": 1
      },
      {
        "id": "bonus",
        "title": "Qualifications and bonuses",
        "detail": "IT-notice exams 5 or 10; JLPT N2 10 or N1 15; employer-specific items vary.",
        "column": 0,
        "row": 2
      },
      {
        "id": "total",
        "title": "Points total",
        "detail": "Sum of all items, supported by documentary evidence for each one claimed.",
        "column": 1,
        "row": 1
      },
      {
        "id": "status",
        "title": "HSP (i)(b) granted",
        "detail": "70 or more qualifies; 70 opens permanent residence after 3 years, 80 after 1 year.",
        "column": 2,
        "row": 1
      },
      {
        "id": "floor",
        "title": "¥3 million pay floor",
        "detail": "Annual pay below ¥3 million disqualifies regardless of points.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "base",
        "to": "total",
        "label": "adds",
        "dashed": false
      },
      {
        "from": "salary",
        "to": "total",
        "label": "adds",
        "dashed": false
      },
      {
        "from": "bonus",
        "to": "total",
        "label": "adds",
        "dashed": false
      },
      {
        "from": "total",
        "to": "status",
        "label": "compared with 70/80",
        "dashed": false
      },
      {
        "from": "floor",
        "to": "status",
        "label": "separate gate",
        "dashed": false
      },
      {
        "from": "status",
        "to": "total",
        "label": "rechecked at renewal",
        "dashed": true
      }
    ]
  },
  "career.market.employer-landscape": {
    "title": "Who directs the engineer",
    "caption": "Compare the top row, where the employer directs its own engineers, with the subcontracting chain below, where the employer and the place of work are different organizations.",
    "nodes": [
      {
        "id": "product",
        "title": "In-house product company",
        "detail": "Builds its own service; employs, pays and directs its engineers, often in English at large firms.",
        "column": 0,
        "row": 0
      },
      {
        "id": "dev",
        "title": "Product engineer",
        "detail": "Reports to the company whose code they change and shares its product decisions.",
        "column": 1,
        "row": 0
      },
      {
        "id": "client",
        "title": "Client organization",
        "detail": "Owns the system and the budget; orders the work from a prime contractor.",
        "column": 0,
        "row": 1
      },
      {
        "id": "prime",
        "title": "Prime contractor (SIer)",
        "detail": "Takes the whole project and splits parts down to subcontractors.",
        "column": 1,
        "row": 1
      },
      {
        "id": "tier",
        "title": "Lower-tier SES firm",
        "detail": "Second- or third-tier company that sells engineers' time under quasi-mandate contracts.",
        "column": 2,
        "row": 1
      },
      {
        "id": "ses",
        "title": "SES engineer on site",
        "detail": "Employed and paid by the SES firm while working at the client's premises.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "product",
        "to": "dev",
        "label": "employs and directs",
        "dashed": false
      },
      {
        "from": "client",
        "to": "prime",
        "label": "orders system",
        "dashed": false
      },
      {
        "from": "prime",
        "to": "tier",
        "label": "subcontracts parts",
        "dashed": false
      },
      {
        "from": "tier",
        "to": "ses",
        "label": "employs and places",
        "dashed": false
      },
      {
        "from": "client",
        "to": "ses",
        "label": "must not direct",
        "dashed": true
      }
    ]
  },
  "career.documents.cv-formats": {
    "title": "Three documents, one set of facts",
    "caption": "Read left to right: one set of documented facts feeds three documents, each read by a different audience, so every date and name must match.",
    "nodes": [
      {
        "id": "facts",
        "title": "Documented facts",
        "detail": "Dates, employers, titles, projects, results and the exact certificate name you can prove.",
        "column": 0,
        "row": 1
      },
      {
        "id": "cv",
        "title": "English CV",
        "detail": "One or two pages of context lines and achievement bullets, plus a visa-eligibility line.",
        "column": 1,
        "row": 0
      },
      {
        "id": "rireki",
        "title": "Rirekisho",
        "detail": "Fixed fields: identity, dated education and work lines, qualifications, motivation.",
        "column": 1,
        "row": 1
      },
      {
        "id": "shokumu",
        "title": "Shokumu keirekisho",
        "detail": "Project-by-project detail: period, business, team, role, technology, results.",
        "column": 1,
        "row": 2
      },
      {
        "id": "team",
        "title": "Hiring engineers",
        "detail": "Screen the CV or shokumu keirekisho for systems, scale and tools.",
        "column": 2,
        "row": 0
      },
      {
        "id": "hr",
        "title": "HR and visa filing",
        "detail": "Reuse dated facts and the certificate for contracts and the COE application.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "facts",
        "to": "cv",
        "label": "condensed into",
        "dashed": false
      },
      {
        "from": "facts",
        "to": "rireki",
        "label": "dated entries",
        "dashed": false
      },
      {
        "from": "facts",
        "to": "shokumu",
        "label": "detailed by project",
        "dashed": false
      },
      {
        "from": "cv",
        "to": "team",
        "label": "screened by",
        "dashed": false
      },
      {
        "from": "shokumu",
        "to": "team",
        "label": "read in depth",
        "dashed": true
      },
      {
        "from": "rireki",
        "to": "hr",
        "label": "reused by",
        "dashed": false
      }
    ]
  },
  "career.hiring.selection-process": {
    "title": "From first contact to start date",
    "caption": "Follow the top row through selection to the offer, then the two parallel tracks below it, which must both finish before the start date.",
    "nodes": [
      {
        "id": "casual",
        "title": "Casual meeting",
        "detail": "Optional, informational conversation before applying; confirms language, sponsorship and overseas hiring.",
        "column": 0,
        "row": 0
      },
      {
        "id": "select",
        "title": "Screening and interviews",
        "detail": "Documents, coding assessment, technical and design rounds, values, final round, references.",
        "column": 1,
        "row": 0
      },
      {
        "id": "offer",
        "title": "Offer and naitei",
        "detail": "Offer letter and labor-conditions notice; acceptance forms a contract with a deferred start.",
        "column": 2,
        "row": 0
      },
      {
        "id": "coe",
        "title": "COE from ISA",
        "detail": "Filed by the employer after acceptance; standard 1 to 3 months; valid 3 months once issued.",
        "column": 2,
        "row": 1
      },
      {
        "id": "ph",
        "title": "Notice at current job",
        "detail": "Serve your contractual notice while ISA reviews the COE; agree the start date around both.",
        "column": 1,
        "row": 1
      },
      {
        "id": "start",
        "title": "Visa, landing, start",
        "detail": "Visa at the consulate in Milan or Rome, landing permission and residence card, then day one.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "casual",
        "to": "select",
        "label": "leads to application",
        "dashed": false
      },
      {
        "from": "select",
        "to": "offer",
        "label": "final round passed",
        "dashed": false
      },
      {
        "from": "offer",
        "to": "coe",
        "label": "employer files",
        "dashed": false
      },
      {
        "from": "offer",
        "to": "ph",
        "label": "you resign",
        "dashed": true
      },
      {
        "from": "coe",
        "to": "start",
        "label": "within 3 months",
        "dashed": false
      },
      {
        "from": "ph",
        "to": "start",
        "label": "notice served",
        "dashed": true
      }
    ]
  },
  "career.compensation.reading-an-offer": {
    "title": "Where an annual salary goes",
    "caption": "Start at the annual salary on the left and follow each deduction to take-home pay; the dashed path is resident tax, charged the following June on the previous year's income.",
    "nodes": [
      {
        "id": "gross",
        "title": "Annual salary (年収)",
        "detail": "Monthly base plus any bonuses and allowances; may include fixed overtime pay.",
        "column": 0,
        "row": 1
      },
      {
        "id": "smr",
        "title": "Standard remuneration",
        "detail": "Graded monthly amount for premiums: health band ¥680,000 and pension cap ¥650,000 in the example.",
        "column": 1,
        "row": 0
      },
      {
        "id": "si",
        "title": "Social insurance",
        "detail": "Health, child-support levy and pension split equally, plus 0.5% employment insurance.",
        "column": 2,
        "row": 0
      },
      {
        "id": "it",
        "title": "Income tax",
        "detail": "Withheld monthly; progressive rates plus 2.1% surtax, settled at year-end adjustment.",
        "column": 1,
        "row": 1
      },
      {
        "id": "rt",
        "title": "Resident tax",
        "detail": "About 10% of the previous year's income, charged where you lived on 1 January.",
        "column": 1,
        "row": 2
      },
      {
        "id": "net",
        "title": "Take-home pay",
        "detail": "About ¥533,000 a month in year one and ¥495,000 later in the example.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "gross",
        "to": "smr",
        "label": "graded into",
        "dashed": false
      },
      {
        "from": "smr",
        "to": "si",
        "label": "rates applied",
        "dashed": false
      },
      {
        "from": "gross",
        "to": "it",
        "label": "after deductions",
        "dashed": false
      },
      {
        "from": "si",
        "to": "it",
        "label": "deductible",
        "dashed": false
      },
      {
        "from": "it",
        "to": "net",
        "label": "withheld monthly",
        "dashed": false
      },
      {
        "from": "gross",
        "to": "rt",
        "label": "next June",
        "dashed": true
      },
      {
        "from": "rt",
        "to": "net",
        "label": "reduces from year 2",
        "dashed": true
      }
    ]
  },
  "career.language.japanese-for-work": {
    "title": "From JLPT level to workplace use",
    "caption": "Read the top row as a study path; each level points down to the workplace use it starts to make practical.",
    "nodes": [
      {
        "id": "n4",
        "title": "N4: slow daily Japanese",
        "detail": "Familiar topics in basic vocabulary and kanji; slow daily conversation.",
        "column": 0,
        "row": 0
      },
      {
        "id": "n3",
        "title": "N3: everyday reading",
        "detail": "Everyday materials, headlines, near-natural conversation.",
        "column": 1,
        "row": 0
      },
      {
        "id": "n2",
        "title": "N2: business Japanese",
        "detail": "Articles and natural-speed discussion; the level many postings require.",
        "column": 2,
        "row": 0
      },
      {
        "id": "chat",
        "title": "Polite chat patterns",
        "detail": "Openers, acknowledgments, requests and closers around short status lines.",
        "column": 0,
        "row": 1
      },
      {
        "id": "vocab",
        "title": "Project vocabulary",
        "detail": "Phase names, environments and incident words in tickets and channels.",
        "column": 1,
        "row": 1
      },
      {
        "id": "hsp",
        "title": "HSP bonus points",
        "detail": "N2 or BJT 400+ adds 10 points; N1 or BJT 480+ adds 15.",
        "column": 2,
        "row": 1
      }
    ],
    "edges": [
      {
        "from": "n4",
        "to": "n3",
        "label": "next level",
        "dashed": false
      },
      {
        "from": "n3",
        "to": "n2",
        "label": "next level",
        "dashed": false
      },
      {
        "from": "n4",
        "to": "chat",
        "label": "enough for basics",
        "dashed": false
      },
      {
        "from": "n3",
        "to": "vocab",
        "label": "read short tickets",
        "dashed": false
      },
      {
        "from": "n2",
        "to": "hsp",
        "label": "adds 10 points",
        "dashed": false
      },
      {
        "from": "chat",
        "to": "vocab",
        "label": "used together",
        "dashed": true
      }
    ]
  },
  "career.relocation.first-weeks": {
    "title": "The first-weeks document chain",
    "caption": "Follow the arrows from the COE on the left: the registered address in the centre unlocks My Number, banking, phone and housing, while the employer handles insurance enrollment.",
    "nodes": [
      {
        "id": "coe",
        "title": "COE and visa",
        "detail": "COE valid three months; visa at the consulate in Milan or Rome; AIRE registration within 90 days of moving.",
        "column": 0,
        "row": 0
      },
      {
        "id": "card",
        "title": "Landing and residence card",
        "detail": "Landing permission sets status and stay; card issued at ten major airports.",
        "column": 0,
        "row": 1
      },
      {
        "id": "address",
        "title": "Address registered",
        "detail": "Municipal notification within 14 days of settling; creates the resident record.",
        "column": 1,
        "row": 1
      },
      {
        "id": "mynumber",
        "title": "My Number assigned",
        "detail": "Announced by registered mail; My Number Card and combined card are optional.",
        "column": 2,
        "row": 0
      },
      {
        "id": "insurance",
        "title": "Employer enrollment",
        "detail": "Health insurance and employees' pension from the first day of work.",
        "column": 1,
        "row": 0
      },
      {
        "id": "life",
        "title": "Bank, phone, lease",
        "detail": "Build on the registered address; guarantor company, deposit and key money for renting.",
        "column": 2,
        "row": 2
      }
    ],
    "edges": [
      {
        "from": "coe",
        "to": "card",
        "label": "within 3 months",
        "dashed": false
      },
      {
        "from": "card",
        "to": "address",
        "label": "within 14 days",
        "dashed": false
      },
      {
        "from": "address",
        "to": "mynumber",
        "label": "assigns",
        "dashed": false
      },
      {
        "from": "mynumber",
        "to": "insurance",
        "label": "given to HR",
        "dashed": true
      },
      {
        "from": "address",
        "to": "life",
        "label": "unlocks",
        "dashed": false
      }
    ]
  }
};
