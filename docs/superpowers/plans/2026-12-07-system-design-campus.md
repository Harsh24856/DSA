# System Design for Campus Placements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `/other/design` fit Indian campus SDE / new-grad rounds: a campus core path, low-level design (LLD) chapters, database and API basics, interviewer follow-ups, and a timed design mock.

**Architecture:** All content stays typed data in `lib/other/design*.ts`, checked by `lib/other/other.check.ts` (`npm run check:other`). The roadmap gains a `CORE` set beside `NEEDS`; the hub's "Next up" prefers core chapters through one pure helper. LLD chapters are ordinary System Design chapters with their own 7-step frame (`LLD_FRAME`) and runnable Java and C++ code. The mock is a new page `/mock/design` built on the helpers in `lib/practice.ts`.

**Tech Stack:** Next.js 16, TypeScript, Tailwind v4, motion/react, mermaid via `components/useMermaid.ts`, node assert checks.

**Spec:** the arena verdict of 2026-12-07 (shared notes `system-design-arena.md`): shortlist items 1 to 8. Rejected there, so out of scope: a System Design OA bank, folding `hotel` into `tickets`, trimming steps, deleting any chapter.

## Global Constraints

- Never rename or delete a chapter or card id: ticks are `other:design:<chapter>` and `otherq:design:<chapter>:<card>`.
- Every chapter id is in `ORDER` once and in `NEEDS`; a need must come earlier in `ORDER` (`design.ts` throws otherwise).
- Every chapter has exactly 7 `steps` with distinct titles, each text over 60 characters, and no `NaN|undefined|Infinity`.
- Every number in text is computed in code (`design-calc.ts` helpers, interpolated), never typed by hand.
- No em dash anywhere (`grep -rn "—" app components lib` is empty). No hex or rgb literals in components.
- Spacing only 0, 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96 px; shared classes (`.card`, `.pill`, `.btn`, `t-h3`) before new utilities.
- Mermaid phone-first: `flowchart TB` or `classDiagram`, at most two nodes side by side, short labels.
- Java and C++ code must compile and run under `check:other` (javac/java; `c++ -std=c++17 -Wall -Werror -pthread`).
- Card text is what you would say out loud: plain sentences, Rich markup only (`**bold**`, `` `code` ``, `- ` bullets).
- Content is original. Do not copy from study notes or name a company as the source of a question.
- Ship gate per phase: `npm run check:other`, `npm run typecheck`, `npm run build` pass; changed views checked in light and dark at 375px and 1280px.

## Review Focus

1. A returning user who already ticked HLD chapters: Continue must land on the first unfinished ready core chapter (now an LLD one), never on a chapter whose needs are undone. Pinned by `pickNext` asserts in Task 2.
2. A core chapter that needs a stretch chapter would make the core path unfinishable. Pinned by the "core needs are core" throw in Task 2.
3. A wide `classDiagram` at 375px: it must shrink or offer Expand, with no sideways scroll. Pinned by `npm run test:ui` in Task 13.
4. The design mock reloaded mid-round or left open past 45 minutes: it resumes from `dsa-dmock-v1`, and at 0:00 it reveals the answer instead of showing a negative clock. Pinned by `mockPhase` asserts in Task 12.
5. The revise sheet `/other/revise/design` builds from every chapter and throws if one is missing: new chapters and follow-ups must not break it. Pinned by visiting the page in Task 13.

---

## Phase 1: reorder and campus core (small, ship first)

### Task 1: Move `kvstore` and `mq` out of Building blocks, and pull `tricky` earlier

**Files:**
- Modify: `lib/other/design.ts:1297-1306` (`ORDER`)
- Modify: `lib/other/design-roadmap.ts` (`tricky` needs)
- Modify: the `tricky` chapter text in `lib/other/design.ts` (the geo row says "covered later in Proximity service")

**Interfaces:** Produces the new `ORDER` that later tasks insert into.

- [ ] **Step 1:** In `design-roadmap.ts` set `tricky: ["ids", "caching"]`.
- [ ] **Step 2:** Set `ORDER` to:
  `approach, estimation, growth` / `scaling, caching, data, consistency, ids, queues, ratelimit, reliability` / `url, crawler, notifications, feed, messaging, typeahead, video, storage, tricky` / `proximity, nearby, maps, kvstore, mq, metrics, adclick, hotel, email, objectstore, leaderboard, payments, wallet, exchange` / `ride, tickets, docs, live, delivery, production` / ML chapters unchanged. `parts` stay as they are (first ids unchanged).
- [ ] **Step 3:** Edit the `tricky` geo row or card so it says proximity search is taught later in "Proximity service".
- [ ] **Step 4:** Run `npm run check:other`. Expected: PASS (the `NEEDS` check in `design.ts` and the coverage check accept the new order).
- [ ] **Step 5:** Commit `Design: teach the KV store and queue internals after the classic designs`.

### Task 2: Campus core path

**Files:**
- Modify: `lib/other/design-roadmap.ts` (add `CORE`)
- Modify: `lib/other/types.ts` (`Chapter.core?: boolean`)
- Modify: `lib/other/index.ts:38-42` (`ChapterMeta.core`, `subjectMeta`, new `pickNext`)
- Modify: `lib/other/design.ts` (attach `core`, throw if a core chapter needs a stretch one)
- Modify: `components/other/OtherView.tsx:220-280` (`SubjectHub`)
- Test: `lib/other/other.check.ts`

**Interfaces:**
- Produces: `export const CORE: ReadonlySet<string>` in `design-roadmap.ts`.
- Produces: `ChapterMeta.core: boolean`.
- Produces: `export const pickNext = <C extends { needs: string[]; core?: boolean }>(chs: C[], isDone: (c: C) => boolean): C | undefined` in `lib/other/index.ts`. It returns the first undone core chapter whose needs are all done, else the first undone chapter whose needs are done, else the first undone chapter. A need counts as done when `isDone` is true for the chapter with that id.

- [ ] **Step 1: Write the failing asserts** in `other.check.ts`:

```ts
const mk = (id: string, needs: string[], core: boolean) => ({ id, needs, core });
const chs = [mk("a", [], true), mk("s", ["a"], false), mk("b", ["a"], true)];
const done = (ids: string[]) => (c: { id: string }) => ids.includes(c.id);
assert.equal(pickNext(chs, done([]))?.id, "a");
assert.equal(pickNext(chs, done(["a"]))?.id, "b");          // core before an earlier stretch chapter
assert.equal(pickNext(chs, done(["a", "b"]))?.id, "s");
assert.equal(pickNext(chs, done(["a", "b", "s"])), undefined);
assert.equal(pickNext([mk("x", [], false)], done([]))?.id, "x");   // subjects without core still work
for (const c of DESIGN.chapters) if (c.core) for (const n of c.needs!) assert.ok(CORE.has(n), `design/${c.id}: core chapter needs stretch ${n}`);
```

- [ ] **Step 2:** Run `npm run check:other`. Expected: FAIL, `pickNext` not exported.
- [ ] **Step 3:** Add `CORE` with these ids (the LLD, `dbpick` and `apibasics` ids join in Tasks 4, 5 and 7):
  `approach, estimation, growth, scaling, caching, data, consistency, ids, queues, ratelimit, reliability, url, notifications, feed, messaging, typeahead, tricky, hotel, tickets`.
  `hotel` and `reliability` are core because `tickets` and `notifications` need them.
- [ ] **Step 4:** In `design.ts` add `core: CORE.has(id)` to each chapter, and throw `design: core chapter <id> needs stretch <n>` when a core chapter needs a non-core one. Add `core` to `ChapterMeta` and `subjectMeta`; add `pickNext`.
- [ ] **Step 5:** In `SubjectHub`, use `next = pickNext(chs, isDone)` when `road` is true. When any chapter has `core`, add a third bar row "Campus core" (`n / total` of core chapters done) above Chapters, give non-core cards a `pill pill-muted` "Stretch", and add one sentence to the roadmap note: "Campus core is what new-grad rounds ask; Stretch chapters are SDE-2 depth, worth it only after the core." Chapters without `core` (other subjects) render as before.
- [ ] **Step 6:** Run `npm run check:other` and `npm run typecheck`. Expected: PASS.
- [ ] **Step 7:** Check `/other/design` in light and dark at 375px and 1280px: the Campus core bar, Stretch pills, and Continue going to the first ready core chapter. Check `/other/os` is unchanged.
- [ ] **Step 8:** Commit `Design: mark a campus core path and send Continue through it first`.

### Task 3: Make `approach` fit a campus round

**Files:**
- Modify: `lib/other/design.ts:22-50` (`approach` chapter)

- [ ] **Step 1:** Add one point after "Wrap up": `**Campus round (20 to 30 min):**` a working single-server design, the API, the schema with keys and indexes, one scaling step justified by a number, and one deep dive. Do not cover Raft or exactly-once.
- [ ] **Step 2:** Add three cards with traps:
  - `campus-bar`: "What does a new-grad design round expect from you?"
  - `own-project`: "Scale your own project to 100 times its users: where do you start?" Walk the resume-project CRUD app (auth, database, cache, file upload, deploy) through the `DESIGN_FRAME` steps. Compute the 100x request rate with `perSec`.
  - `unknown-tech`: "The interviewer names a tool you have never used. What do you say?" Say what the tool's category gives you, for example "I have not used Kafka, but a durable log gives us replay and ordered partitions."
- [ ] **Step 3:** Run `npm run check:other`. Expected: PASS. Commit `Design: campus framing in the interview method chapter`.

---

## Phase 2: the backend basics freshers get asked (medium)

### Task 4: Chapter `dbpick`, "Choosing a database: SQL, NoSQL and ACID"

**Files:**
- Modify: `lib/other/design-more.ts` (add the chapter to `MORE_A`)
- Modify: `lib/other/design-steps-a.ts` (steps, `BLOCK_FRAME`)
- Modify: `lib/other/design-calc.ts` (helpers below)
- Modify: `lib/other/design.ts` (`ORDER`: after `data`), `design-roadmap.ts` (`dbpick: ["data"]`, add to `CORE`)
- Test: `lib/other/other.check.ts`

**Interfaces:** Produces `btreeDepth(rows: number, fanout: number): number` (the smallest d with fanout^d >= rows) and `offsetScan(page: number, size: number): number` (rows read = page * size + size) in `design-calc.ts`.

- [ ] **Step 1:** Assert in `other.check.ts`: `btreeDepth(1e9, 500) === 4`, `btreeDepth(1, 500) === 0` (pinned as written; there is nothing to descend), and `offsetScan(1000, 20) === 20020`. Run it. Expected: FAIL.
- [ ] **Step 2:** Implement both helpers.
- [ ] **Step 3:** Write the chapter: summary, points and a table "store type / data shape / strong at / weak at / example" for relational, document, wide-column, key-value and graph. Cover:
  - ACID vs BASE
  - which isolation level stops which anomaly, in one table
  - an index makes reads `btreeDepth` hops but slows every write
  - normalize, then denormalize for a hot read
  - offset vs cursor pagination, using `offsetScan`
- [ ] **Step 4:** Add 6 cards with traps: `acid-base`, `isolation-pick`, `index-cost`, `denormalize`, `cursor-page`, `schema-sample` (schema for a college-events app). Point to the DBMS chapters by name ("Transactions and ACID", "Indexing and B+ trees") instead of repeating them. Do not duplicate the existing SQL or NoSQL card in `design-more.ts:74`; refer to it.
- [ ] **Step 5:** Write the 7 `BLOCK_FRAME` steps with computed numbers. Run `npm run check:other`. Expected: PASS. Commit `Design: choosing a database chapter`.

### Task 5: Chapter `apibasics`, "APIs and auth: REST, gRPC, sessions, JWT, OAuth"

**Files:** the same pattern as Task 4. `ORDER`: after `ratelimit`. `NEEDS`: `apibasics: ["ratelimit"]`. Add it to `CORE`.

- [ ] **Step 1:** Write the chapter:
  - a table comparing REST, gRPC and GraphQL (transport, payload, strengths, when to pick each)
  - sessions vs JWT (where state lives, revocation, size)
  - the OAuth authorization-code flow as a `flowchart TB` (client, auth server, API)
  - monolith vs microservices (start with a monolith; split on team or scaling pain)
  - versioning (`/v1` path vs header), idempotency keys on POST
  - a status-code table: 200, 201, 204, 400, 401, 403, 404, 409, 429, 500 and 503
- [ ] **Step 2:** Add 6 cards with traps: `rest-grpc`, `jwt-session`, `jwt-revoke`, `oauth-flow`, `monolith-first`, `status-codes`.
- [ ] **Step 3:** Write 7 `BLOCK_FRAME` steps. For "Numbers to know", compute the access-token lifetime vs refresh-token lifetime ratio and the JWT size from a sample header and payload with `Buffer.byteLength` of the base64url text.
- [ ] **Step 4:** Run `npm run check:other`. Expected: PASS. Commit `Design: APIs and auth chapter`.

### Task 6: OOP becomes a prerequisite for System Design

**Files:** `lib/other/roadmap.ts:55`

- [ ] **Step 1:** Set design `needs: ["os", "dbms", "cn", "oops"]`. `checkOrder` already runs at import time, and `oops` is in an earlier stage.
- [ ] **Step 2:** Run `npm run check:other`. Check that `/other` shows "Builds on" with OOP. Commit `CS core: System Design builds on OOP`.

---

## Phase 3: low-level design (large)

LLD part placement: after "Interview basics". `parts` gains `["Low-level design", "lldmethod"]` between "Interview basics" and "Building blocks". Every LLD chapter is core.

### Task 7: LLD frame, method chapter and patterns chapter

**Files:**
- Modify: `lib/other/design-calc.ts` (add `LLD_FRAME`)
- Create: `lib/other/design-lld.ts` (`export const MORE_LLD: Chapter[]`; Tasks 8 to 10 append to it)
- Create: `lib/other/design-steps-d.ts` (`export const STEPS_D: Record<string, Step[]>`)
- Modify: `lib/other/design.ts` (import both, add to `ALL` and `STEPS`, `ORDER`, `parts`)
- Modify: `lib/other/design-roadmap.ts`, `lib/other/other.check.ts:149`

**Interfaces:**
- Produces: `export const LLD_FRAME = ["Requirements", "Entities", "Class design", "Patterns used", "Concurrency", "Extensions", "Say it in the interview"] as const`.
- Produces: the convention that LLD case chapters have ids starting `lld` and titles starting `LLD: ` (so the `Design|Case study` rule at `other.check.ts:149` does not apply to them).

- [ ] **Step 1: Write the failing assert** after line 149: every chapter whose id starts with `lld`, except `lldmethod` and `lldpatterns`, has step titles equal to `[...LLD_FRAME]`, has a `classDiagram` diagram, and has `code.java` and `code.cpp`. Also assert that `lldmethod` and `lldpatterns` exist. Run it. Expected: FAIL.
- [ ] **Step 2:** Add `lldmethod`, "How to run an LLD and machine-coding round", with needs `["approach"]` and `BLOCK_FRAME` steps:
  - the round: 60 to 120 minutes, working code, then extensions
  - order: requirements, entities (nouns), relationships, interfaces, patterns, concurrency, test with a main
  - what is graded: runnable code, separation of concerns, extensibility, naming
  - cards with traps: `lld-vs-hld`, `first-15-min`, `over-pattern` (forcing patterns), `test-main`, `extend-ask`
- [ ] **Step 3:** Add `lldpatterns`, "Design patterns you will actually use", with needs `["lldmethod"]` and `BLOCK_FRAME` steps:
  - Strategy, Factory, thread-safe Singleton (double-checked locking in Java, a function-local static in C++), Observer, State, Builder, Decorator and Command, each with a one-line LLD use
  - one runnable Java and C++ program showing Strategy plus Factory (payment modes)
  - cards with traps for each pattern
  - in `oops.ts` card `patterns` (line 519), append one sentence pointing to this chapter; the text is unchanged otherwise
- [ ] **Step 4:** Insert `lldmethod, lldpatterns` after `growth` in `ORDER`, add both to `CORE` and `NEEDS`, and add the part. Run `npm run check:other`. Expected: the assert from Step 1 passes for these two (no case chapters exist yet). Commit `Design: LLD method and patterns chapters`.

### Task 8: `lldparking` and `lldvending`

**Files:** `design-lld.ts`, `design-steps-d.ts`, `design.ts` (`ORDER` after `lldpatterns`), `design-roadmap.ts`

Each LLD case chapter has:
- summary and points
- a `classDiagram`
- one Java and one C++ program with a `main` that runs a short scenario and prints its result lines
- 5 cards with traps, including at least 2 "extend it" cards (ids `extend-*`)
- 7 `LLD_FRAME` steps
- needs `["lldpatterns"]`

- [ ] **Step 1:** `lldparking`, "LLD: Parking lot". Floors and spots by size, ticket, fee strategy (Strategy pattern), nearest free spot, concurrent entry (one lock per floor). Scenario: park 3 vehicles, unpark 1, print the fee from the hourly rate. Extensions: `extend-ev` (EV charging spots), `extend-fee` (weekend pricing).
- [ ] **Step 2:** `lldvending`, "LLD: Vending machine". State pattern (Idle, HasMoney, Dispensing, SoldOut), inventory, change returned with the fewest coins. Scenario: buy with exact change and with change due; print the coins returned. Extensions: `extend-card` (card payment), `extend-refund`.
- [ ] **Step 3:** Run `npm run check:other`. Expected: PASS (Java and C++ compile and run). Commit `Design: parking lot and vending machine LLD`.

### Task 9: `lldbooking` and `lldsplit`

- [ ] **Step 1:** `lldbooking`, "LLD: Movie ticket booking (seat lock)". Show, Seat, Booking; a seat is held with an expiry, then confirmed. Two threads race for one seat and exactly one wins (Java `synchronized` or `ReentrantLock`, C++ `std::mutex`). Link to `tickets` in text for the HLD side; `NEEDS` stays inside LLD because `tickets` comes later. Extensions: `extend-hold-expiry`, `extend-coupons`.
- [ ] **Step 2:** `lldsplit`, "LLD: Expense sharing". Equal, exact and percent splits (Strategy), a balance sheet, and simplify debts with greedy max-creditor and max-debtor matching. Scenario: 3 friends, 3 expenses; print the minimal transfers. Extensions: `extend-groups`, `extend-currency`.
- [ ] **Step 3:** Run `npm run check:other`. Expected: PASS. Commit `Design: booking and expense-sharing LLD`.

### Task 10: `lldelevator` and `lldlru`

- [ ] **Step 1:** `lldelevator`, "LLD: Elevator system". Elevator, Request, a Dispatcher with a pluggable strategy (nearest idle car, then SCAN). The scenario prints which car serves each of 4 requests. Mention that the OS disk-scheduling "elevator" (SCAN) is the same idea. Extensions: `extend-vip`, `extend-maintenance`.
- [ ] **Step 2:** `lldlru`, "LLD: LRU cache with TTL". A hash map plus a doubly linked list, O(1) get and put, lazy expiry on read, and a thread-safe wrapper. The scenario prints evictions. Point to the LeetCode 146 solution in the solve sheet by name. Extensions: `extend-lfu`, `extend-ttl`.
- [ ] **Step 3:** Run `npm run check:other`. Expected: PASS. Commit `Design: elevator and LRU cache LLD`.

---

## Phase 4: practice (medium)

### Task 11: Interviewer follow-ups and traps on core cards

**Files:**
- Modify: `lib/other/types.ts` (`Card.follow?: { q: string; a: string }[]`)
- Modify: `components/other/OtherView.tsx:109-130` (`QA`)
- Modify: cards in `lib/other/design.ts` for `url`, `feed`, `messaging`, `ratelimit`, `tickets` and `typeahead`
- Test: `lib/other/other.check.ts`

- [ ] **Step 1: Write the failing asserts** for every design card with `follow`: length 1 to 2, each `q` ends with `?`, each `a` is over 40 characters. Every card in those 6 chapters has a `trap`. At least 2 cards per chapter have `follow`. Run them. Expected: FAIL.
- [ ] **Step 2:** In `QA`, after the trap callout, render the follow-ups when `card.follow` is set: a `gx-label` "They push back", then each follow-up's question in bold and its answer through `Rich`. Use no new colors; reuse the `.inset` panel.
- [ ] **Step 3:** Write the traps and follow-ups, for example: on `url`, "Now 10x reads: what breaks first?" and "Two users shorten the same URL at once?"; on `tickets`, "The payment times out after the seat is held?".
- [ ] **Step 4:** Run `npm run check:other` and `npm run typecheck`. Check a card in light and dark at 375px. Commit `Design: interviewer follow-ups on core cards`.

### Task 12: Timed design mock at `/mock/design`

**Files:**
- Modify: `lib/practice.ts` (add `DESIGN_PHASES`, `mockPhase`)
- Test: `lib/logic.check.ts`
- Create: `app/mock/design/page.tsx` (server: picks the prompts)
- Create: `components/DesignMock.tsx` (client)
- Modify: `components/PracticeTabs.tsx` (add a "Design round" tab), `components/other/OtherView.tsx` (hub link "Practise a 45-minute round" when `road`), and `e2e/navigation.spec.ts` (add the route)

**Interfaces:**
- Produces: `export const DESIGN_PHASES = [["Requirements", 5], ["Estimates", 5], ["API and data model", 5], ["High-level design", 10], ["Deep dive", 15], ["Wrap up", 5]] as const`. The minutes come from the `approach` points.
- Produces: `export const mockPhase = (elapsedMs: number): number`, the index of the current phase. It returns `DESIGN_PHASES.length` once 45 minutes have passed.
- Consumes: `mockLeft(start, now, 45)` and `clock` from `lib/practice.ts`.
- Page props: `prompts: { id: string; title: string; ask: string; steps: Step[] }[]`, built from core chapters whose steps follow `DESIGN_FRAME`. `ask` is the first paragraph of the summary.

- [ ] **Step 1: Write the failing asserts** in `logic.check.ts`: `mockPhase(0) === 0`, `mockPhase(5 * 60000) === 1`, `mockPhase(25 * 60000 + 1) === 4`, `mockPhase(45 * 60000) === 6`, `mockPhase(99 * 60000) === 6`. Run `npm run check`. Expected: FAIL.
- [ ] **Step 2:** Implement `DESIGN_PHASES` and `mockPhase`. Run `npm run check`. Expected: PASS.
- [ ] **Step 3:** Build the `DesignMock` flow:
  - Start: pick a random prompt and save `{ id, start }` to localStorage `dsa-dmock-v1`.
  - During the round: show the prompt, the clock, the 6 phases with the current one highlighted, and a notes textarea (not saved).
  - Finish, or the clock reaching 0:00: reveal that chapter's 7 steps and a 5-item self-check ("clarified scale", "gave numbers", "traced one request", "two options in the deep dive", "named failure modes").
  - Save: store `dmock:<start ms>` with `{ s, n: 5 }` in the patterns store, the same shape as `mock:`, then clear `dsa-dmock-v1`.
  - Mirror `app/mock` for layout, the reduced-motion rules and storage.
- [ ] **Step 4:** Run `npm run typecheck` and `npm run test:e2e`. Check `/mock/design` in light and dark at 375px. Commit `Practice: timed 45-minute design round`.

### Task 13: Final verification and PR

- [ ] **Step 1:** Run `npm run check:other`, `npm run check`, `npm run typecheck`, `npm run build` and `npm run test:ui`. All must PASS.
- [ ] **Step 2:** Visit `/other/design`, one LLD chapter, `dbpick`, `/other/revise/design` and `/mock/design` at 375px and 1280px in light and dark. Expected: no sideways scroll, and every class diagram fits or offers Expand.
- [ ] **Step 3:** Run `grep -rn "—" app components lib` and the hex-literal grep from CLAUDE.md. Both must be empty.
- [ ] **Step 4:** Update CLAUDE.md, the "Other section" System Design sentence: `CORE` and Stretch, the LLD part (`design-lld.ts`, `design-steps-d.ts`, `LLD_FRAME`), the `dbpick` and `apibasics` chapters, `Card.follow`, and `/mock/design`. Commit, push, and open a PR.
