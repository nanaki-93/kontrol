# Classic courses for Kontrol

A reading library of connected chapters, static illustrations and explained examples. Preserve existing catalog IDs, private notes and reading history. Each step receives its own local commit.

## Task 1 — Publish Software Architecture Foundations

- [x] Publish Software Architecture Foundations

**Target files**
- `web/resources/starter-catalog.json` — Publish Software Architecture Foundations
- `web/shared/workspace.ts` — Publish Software Architecture Foundations
- `web/src/modules/learning/focused-visuals.ts` — Publish Software Architecture Foundations
- `web/src/modules/learning/course-progress.tsx` — Publish Software Architecture Foundations
- `web/tests/domain.test.ts` — verify this step with isolated fixtures
- `web/tests/learning-client.test.ts` — verify this step with isolated fixtures
- `web/tests/workspace-domain.test.ts` — verify this step with isolated fixtures
- `docs/lesson-focus-review.md` — document the changes

**Inputs / dependencies**

The v13 catalog, focus contract and learning schema.

**Implementation rules**

Create catalog v14 with four chapters, twelve classic reservation lessons, worked Java examples, diagrams, references, reading times and a discoverable goal course. Validate upgrade, course coverage, prerequisite order and retained historical content.

**Verification command**

`cd web && node --import tsx --test tests/learning-client.test.ts tests/domain.test.ts tests/workspace-domain.test.ts && npm run typecheck`

## Task 2 — Repair the worked examples and figure order

- [x] Repair the worked examples and figure order

**Target files**
- `web/resources/starter-catalog.json` — Repair the worked examples and figure order
- `web/src/modules/learning/focused-visuals.ts` — Repair the worked examples and figure order
- `web/tests/learning-client.test.ts` — verify this step with isolated fixtures
- `web/tests/domain.test.ts` — verify this step with isolated fixtures

**Inputs / dependencies**

Task 1 and the existing reading and backup contracts.

**Implementation rules**

Correct replay when stock runs out, transaction rollback boundaries, serializable waits and the write skew sequence. Recompute content hashes and versions and check the SQL with a disposable fixture.

**Verification command**

`cd web && node --import tsx --test tests/learning-client.test.ts tests/domain.test.ts tests/workspace-domain.test.ts && npm run typecheck`

## Task 3 — Unify resume and skip decisions

- [x] Unify resume and skip decisions

**Target files**
- `web/shared/workspace.ts` — Unify resume and skip decisions
- `web/src/modules/learning/reading.ts` — Unify resume and skip decisions
- `web/src/modules/learning/index.tsx` — Unify resume and skip decisions
- `web/src/modules/learning/journey.tsx` — Unify resume and skip decisions
- `web/src/modules/learning/course-progress.tsx` — Unify resume and skip decisions
- `web/src/app/Dashboard.tsx` — Unify resume and skip decisions
- `web/tests/workspace-domain.test.ts` — verify this step with isolated fixtures
- `web/tests/learning-client.test.ts` — verify this step with isolated fixtures

**Inputs / dependencies**

Task 2 and the existing reading and backup contracts.

**Implementation rules**

Use the selected plan or course first. Resume within it, bypass skipped items without credit and leave history and direct links available. Keep unrelated work accessible and distinguish read from skipped.

**Verification command**

`cd web && node --import tsx --test tests/learning-client.test.ts tests/domain.test.ts tests/workspace-domain.test.ts && npm run typecheck`

## Task 4 — Make the lesson reader a classic chapter

- [x] Make the lesson reader a classic chapter

**Target files**
- `web/src/modules/learning/index.tsx` — Make the lesson reader a classic chapter
- `web/src/modules/learning/lesson-concept-visual.tsx` — Make the lesson reader a classic chapter
- `web/src/modules/learning/diagrams.tsx` — Make the lesson reader a classic chapter
- `web/src/modules/learning/reading.ts` — Make the lesson reader a classic chapter
- `web/src/styles/learning.css` — Make the lesson reader a classic chapter
- `web/tests/learning-client.test.ts` — verify this step with isolated fixtures

**Inputs / dependencies**

Task 3 and the existing reading and backup contracts.

**Implementation rules**

Use static figures and captions, one column, a collapsed outline, unobtrusive position, saved sections and previous/next navigation. Keep reading completion separate and explicit. Preserve readable historical material.

**Verification command**

`cd web && node --import tsx --test tests/learning-client.test.ts tests/domain.test.ts tests/workspace-domain.test.ts && npm run typecheck`

## Task 5 — Organize the catalog into subject courses

- [x] Organize the catalog into subject courses

**Target files**
- `web/shared/workspace.ts` — Organize the catalog into subject courses
- `web/src/modules/learning/journey.tsx` — Organize the catalog into subject courses
- `web/src/modules/learning/course-progress.tsx` — Organize the catalog into subject courses
- `web/src/styles/learning.css` — Organize the catalog into subject courses
- `web/tests/workspace-domain.test.ts` — verify this step with isolated fixtures
- `web/tests/learning-client.test.ts` — verify this step with isolated fixtures
- `web/resources/starter-catalog.json` — Organize the catalog into subject courses
- `web/src/modules/learning/focused-visuals.ts` — Organize the catalog into subject courses
- `web/tests/domain.test.ts` — verify this step with isolated fixtures
- `docs/lesson-focus-review.md` — document the changes

**Inputs / dependencies**

Task 4 and the existing reading and backup contracts.

**Implementation rules**

Reuse chapters across seven authored courses in domain design, distributed systems, Spring, databases, patterns, testing and cloud costs. Fill gaps with focused reading. Present the short system design course within the full course and preserve its existing ID and reading order. Explain shared progress.

**Verification command**

`cd web && node --import tsx --test tests/learning-client.test.ts tests/domain.test.ts tests/workspace-domain.test.ts && npm run typecheck`

## Task 6 — Print lessons and export a course as PDF

- [x] Print lessons and export a course as PDF

**Target files**
- `web/src/modules/learning/print.tsx` — Print lessons and export a course as PDF
- `web/src/modules/learning/index.tsx` — Print lessons and export a course as PDF
- `web/src/modules/learning/journey.tsx` — Print lessons and export a course as PDF
- `web/src/modules/learning/structured-lesson.tsx` — Print lessons and export a course as PDF
- `web/src/modules/learning/lesson-concept-visual.tsx` — Print lessons and export a course as PDF
- `web/src/styles/learning.css` — Print lessons and export a course as PDF
- `web/tests/learning-client.test.ts` — verify this step with isolated fixtures
- `web/src/modules/learning/reading.ts` — Print lessons and export a course as PDF

**Inputs / dependencies**

Task 5 and the existing reading and backup contracts.

**Implementation rules**

Provide a printable single lesson and entire course in reading order through browser Print / Save as PDF, with sources, diagrams and code. No progress mutations or legacy assessment output. Test the ordered document model without a GUI.

**Verification command**

`cd web && node --import tsx --test tests/learning-client.test.ts tests/domain.test.ts tests/workspace-domain.test.ts && npm run typecheck`

## Task 6b — Match the Courses tab to the visible catalog

- [ ] Count the System Design card once and include architecture in Backend foundations

**Target files**
- `web/src/modules/learning/course-progress.tsx` — share the list of visible course cards and filters
- `web/src/modules/learning/index.tsx` — count visible courses and custom plans
- `web/src/modules/learning/journey.tsx` — use the shared course list
- `web/tests/learning-client.test.ts` — cover the two reading lengths, filters and count

**Inputs / dependencies**

Task 6 and the existing System Design routes.

**Implementation rules**

Show Software Architecture Foundations under Backend foundations as well as By topic. Count the System Design card once, retain both lengths and respect direct and followed links. Keep custom plans separate from authored cards.

**Verification command**

`cd web && node --import tsx --test tests/learning-client.test.ts tests/domain.test.ts tests/workspace-domain.test.ts && npm run typecheck`

## Task 7 — Document and verify the release

- [ ] Document and verify the release

**Target files**
- `README.md` — Document and verify the release
- `docs/course-reading.md` — document the changes
- `docs/learning-curriculum.md` — document the changes
- `docs/validation.md` — document the changes
- `docs/web-app.md` — document the changes

**Inputs / dependencies**

Task 6b and the existing reading and backup contracts.

**Implementation rules**

Document the course ordering, reading controls, shared credit, persistence and print workflow. Record actual non-GUI tests and production build results.

**Verification command**

`cd web && node --import tsx --test tests/learning-client.test.ts tests/domain.test.ts tests/workspace-domain.test.ts tests/api.test.ts && npm run build`
