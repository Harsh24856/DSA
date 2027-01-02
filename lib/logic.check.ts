// Run: npm run check. Asserts the rolling-window schedule.
import assert from "node:assert";
import { afterRevisit, diffDays, mockPick, normQuota, pace, parse, phases, revisitsDue, TAG_TOPIC, todayPlan, upcoming, weakTopics, windowInfo, ymd, type State } from "./logic.ts";
import { P } from "./problems.ts";
import { applyLater, autoShift, BASICS, cap, finishes, itemId, parseOps, type Day } from "./planLater.ts";
import { graphWalk } from "./graphWalk.ts";
import PLAN from "./plan.json" with { type: "json" };
import { clock, drillRound, hasPuzzle, mockLeft, nextStepOptions, oaRound, patternOptions, puzzleLines, puzzleRight, puzzleSolved, puzzleTiles } from "./practice.ts";

const FRI = new Date(2026, 9, 23), SAT = new Date(2026, 9, 24), SUN = new Date(2026, 9, 25), MON = new Date(2026, 9, 26), TUE = new Date(2026, 9, 27);
const fresh = (): State => ({ done: {}, quota: normQuota() });
const tick = (s: State, ids: number[], d: Date) => { for (const i of ids) s.done[i] = { d: ymd(d), h: "s", r: 0, t: i }; };
const sizes = (s: State, d: Date) => { const p = todayPlan(s, d).byTrack; return [p.L.length, p.S.length, p.C.length]; };

// quotas: weekday 3+1+0, weekend 3+2+2; old and half-migrated saves reset
assert.deepEqual(sizes(fresh(), FRI), [3, 1, 0]);
assert.deepEqual(sizes(fresh(), SAT), [3, 2, 2]);
assert.deepEqual(sizes(fresh(), SUN), [3, 2, 2]);
assert.equal(normQuota({ L: 2, S: 1, C: 2, wL: 3, wS: 2, wC: 2 }).C, 0);

// 1. Solve the whole window: tomorrow's window slides to the next problems.
let s = fresh();
const satL = todayPlan(s, SAT).byTrack.L;
tick(s, satL, SAT);
const sunL = todayPlan(s, SUN).byTrack.L;
assert.equal(sunL.length, 3);
assert.ok(Math.min(...sunL) > Math.max(...satL), "window moves past solved problems");
assert.equal(windowInfo(s, SUN, "L", sunL).carried, 0);

// 2. Miss a day: the same problems stay at the front, the load does not double.
s = fresh();
const missed = todayPlan(s, SAT).byTrack.L;
assert.deepEqual(todayPlan(s, SUN).byTrack.L, missed, "missed problems roll over");
assert.equal(todayPlan(s, SUN).byTrack.L.length, 3, "no pile-up");
assert.equal(windowInfo(s, SUN, "L", missed).carried, 3);
assert.equal(windowInfo(s, MON, "L", missed).behind, 6, "two missed days = 6 behind");

// 3. Partial day: unsolved ones carry, the window fills from the next problems.
s = fresh();
const [a, b, c] = todayPlan(s, SAT).byTrack.L;
tick(s, [a], SAT);
const next = todayPlan(s, SUN).byTrack.L;
assert.deepEqual(next.slice(0, 2), [b, c], "unsolved stay first");
assert.equal(windowInfo(s, SUN, "L", next).carried, 2);

// 4. Extras pull the window ahead, and today's planned slots never move.
s = fresh();
const plan = todayPlan(s, MON).byTrack.L;
const extra = upcoming(s, MON, todayPlan(s, MON).main)[0].items.find((i) => i > Math.max(...plan))!;
tick(s, [...plan, extra], MON);
assert.deepEqual(todayPlan(s, MON).byTrack.L, plan, "today's slots stay put");
assert.deepEqual(todayPlan(s, MON).extraDone, [extra]);
assert.ok(!todayPlan(s, TUE).byTrack.L.includes(extra), "tomorrow skips the extra");

// 5. Unticking an old problem puts it back at the front of the window.
s = fresh();
tick(s, todayPlan(s, SAT).byTrack.L, SAT);
const first = Math.min(...Object.keys(s.done).map(Number));
delete s.done[first];
assert.equal(todayPlan(s, SUN).byTrack.L[0], first);

// 6. Codeforces only on weekends, SQL 1 on weekdays.
s = fresh();
assert.equal(upcoming(s, FRI, todayPlan(s, FRI).main).find((d) => d.date.getDay() === 2)!.items.length, 4);

// 7. Personal dates: old v2 saves get the original plan; a later start counts "behind" from that day.
assert.deepEqual([normQuota({ L: 3, S: 1, C: 0, wL: 3, wS: 2, wC: 2, v: 2 } as never).start, normQuota().placement], ["2026-10-24", "2027-05-01"]);
assert.equal(normQuota({ ...normQuota(), start: "2027-06-01" }).start, "2026-10-24", "start after placement is rejected");
assert.equal(normQuota({ ...normQuota(), placement: "" }).placement, "2027-05-01", "cleared date is rejected");
assert.equal(normQuota({ ...normQuota(), start: "0002-10-24" }).start, "2026-10-24", "half-typed year is rejected");
s = { done: {}, quota: normQuota({ ...normQuota(), start: "2026-10-26" }) };
assert.equal(windowInfo(s, MON, "L", todayPlan(s, MON).byTrack.L).behind, 0, "nothing planned before a custom start");
assert.equal(windowInfo(s, TUE, "L", todayPlan(s, TUE).byTrack.L).behind, 3, "one missed weekday = 3 behind");
assert.equal(pace(s, MON)[0].date, "2026-10-26");

// 8. Phases: the default dates reproduce the original plan, custom dates scale.
assert.deepEqual(phases(normQuota()).map((p) => [ymd(p.from), ymd(p.to)]), [
  ["2026-10-24", "2026-12-27"], ["2026-12-28", "2027-02-28"], ["2027-03-01", "2027-04-15"], ["2027-04-16", "2027-05-01"],
]);
const half = phases(normQuota({ ...normQuota(), start: "2027-01-01", placement: "2027-04-10" })); // 99 days
assert.equal(ymd(half[0].from), "2027-01-01");
assert.equal(ymd(half[3].to), "2027-04-10");
assert.ok(half.every((p, k) => p.from <= p.to && (!k || diffDays(p.from, half[k - 1].to) === 1)), "phases are contiguous");

// 9. Revisits: hint gaps from the solve date, solo once at +21, needing help restarts the gaps from today.
s = fresh();
s.done[0] = { d: "2026-11-01", h: "h", r: 0 };
s.done[1] = { d: "2026-11-01", h: "s", r: 0 };
const on = (d: string) => revisitsDue(s, parse(d)).map((x) => x.i);
assert.deepEqual(on("2026-11-03"), [], "nothing due early");
assert.deepEqual(on("2026-11-04"), [0], "hint due at +3");
assert.deepEqual(on("2026-11-22"), [0, 1], "solo due at +21");
s.done[1] = afterRevisit(s.done[1], true, "2026-11-22");
assert.deepEqual(on("2027-03-01"), [0], "solo comes back only once");
s.done[0] = afterRevisit(s.done[0], true, "2026-11-04");
assert.deepEqual(on("2026-11-07"), [], "solved moves to +7 from the solve date");
assert.deepEqual(on("2026-11-08"), [0]);
s.done[0] = afterRevisit(s.done[0], false, "2026-11-08");
assert.deepEqual([s.done[0].r, s.done[0].b], [0, "2026-11-08"]);
assert.deepEqual(on("2026-11-10"), [], "needing help restarts the gap");
assert.deepEqual(on("2026-11-11"), [0]);
s.done[1] = { d: "2026-11-01", h: "s", r: 0 };
s.done[1] = afterRevisit(s.done[1], false, "2026-11-22");
assert.deepEqual([s.done[1].h, on("2026-11-25")], ["h", [0, 1]], "a failed solo becomes a hint, due at +3");
s.done[1] = { d: "2026-11-01", h: "e", r: 2 };
assert.equal(afterRevisit(s.done[1], false, "2026-11-22").h, "e", "Editorial stays Editorial");

// 10. Weak spots: lowest solo rate first, at least 3 solves, every plan tag links to a real topic.
s = fresh();
const rows = (tag: string, not: string) => P.flatMap((p, i) => { const t = p[5].split(", "); return p[0] === "L" && t.includes(tag) && !t.includes(not) ? [i] : []; });
rows("Tree", "Greedy").slice(0, 3).forEach((i) => { s.done[i] = { d: "2026-11-01", h: "h" }; });
rows("Greedy", "Tree").slice(0, 4).forEach((i, k) => { s.done[i] = { d: "2026-11-01", h: k ? "s" : "e" }; });
rows("Trie", "Tree").slice(0, 1).forEach((i) => { s.done[i] = { d: "2026-11-01", h: "h" }; });
const weak = weakTopics(s, 3, 50);
assert.deepEqual(weak.find((w) => w.tag === "Tree")?.rate, 0);
assert.deepEqual(weak.find((w) => w.tag === "Greedy")?.solo, 3);
assert.ok(weak.every((w, k) => !k || weak[k - 1].rate <= w.rate), "weakest first");
assert.ok(!weak.some((w) => w.tag === "Trie"), "under 3 solves is not judged");
const TOPIC_IDS = ["array", "string", "linkedlist", "stack", "heap", "intervals", "binary-tree", "trie", "graph", "recursion-backtracking", "dp", "greedy", "bit-and-math", "logic-to-code"];
for (const p of P) if (p[0] === "L") for (const tag of p[5].split(", ")) assert.ok(TOPIC_IDS.includes(TAG_TOPIC[tag]), `tag ${tag} has no topic`);

// 11. Practice helpers, on a fixed random stream.
const stream = (seed = 1) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const QP = (key: string, name: string, topic: string) => ({ key, name, topic, signals: [`signal of ${name}`] });
const ALL = [QP("a:1", "Sliding window", "a"), QP("a:2", "Prefix sum", "a"), QP("b:1", "Sliding window", "b"), QP("b:2", "KMP", "b"), QP("c:1", "BFS", "c"), QP("c:2", "DFS", "c"), QP("d:1", "Heap", "d"), QP("d:2", "Tries", "d"), QP("e:1", "Greedy", "e"), QP("e:2", "Knapsack", "e")];
const opts = patternOptions(ALL[0], ALL, ["BFS"], 4, stream());
assert.equal(opts.length, 4);
assert.equal(new Set(opts).size, 4, "no repeated names, even across topics");
assert.equal(opts.filter((o) => o === "Sliding window").length, 1, "the right name is there once");
assert.ok(!opts.includes("BFS"), "a name that would also be right is left out");
const POOL = ALL.flatMap((p) => [0, 1, 2].map((k) => ({ slug: `${p.key}-${k}`, title: `Problem ${p.key} ${k}`, key: p.key, also: [] })));
const round = drillRound(POOL, ALL, new Set(["e:2-1"]), 10, stream(7));
assert.equal(round.length, 10);
assert.ok(round.some((q) => q.kind === "signal") && round.some((q) => q.kind === "title"), "both kinds of question");
assert.ok(round.some((q) => q.slug === "e:2-1"), "a missed problem comes back");
assert.ok(round.every((q) => q.options.includes(q.answer.name) && q.options.length === 4));
const count = new Map<string, number>(); round.forEach((q) => count.set(q.answer.topic, (count.get(q.answer.topic) || 0) + 1));
assert.ok([...count.values()].every((c) => c <= 2), "topics are mixed");

const notes = ["a", "b", "c", "d", "e", "f"];
const nx = nextStepOptions(notes, 1, stream())!;
assert.equal(nx.answer, "c");
assert.equal(nx.options.length, 3);
assert.ok(nx.options.includes("c") && !nx.options.includes("b"), "never offers the step on screen");
assert.deepEqual([...new Set(nextStepOptions(notes, 4, stream())!.options)].length, 3, "the last step falls back to earlier notes");
assert.equal(nextStepOptions(notes, 5), null, "nothing after the last step");
assert.equal(nextStepOptions(["a", "b", "a", "b"], 0), null, "too few different notes");

const code = "def f(a):\n    # note\n    out = []\n\n    for x in a:\n        out.append(x)\n        out.append(x)\n    return out";
assert.deepEqual(puzzleLines(code), ["def f(a):", "    out = []", "    for x in a:", "        out.append(x)", "        out.append(x)", "    return out"]);
assert.ok(hasPuzzle(code) && !hasPuzzle("a\nb"), "only at a useful size");
assert.ok(!puzzleSolved(code, puzzleTiles(code, stream())), "tiles start out of order");
assert.ok(puzzleSolved(code, puzzleLines(code)));
assert.equal(puzzleRight(code, ["def f(a):", "    out = []", "    return out"]), 2);

s = fresh();
const mock = mockPick(s, todayPlan(s, MON).main, 3, 60, stream(3));
assert.equal(new Set(mock).size, 3);
assert.ok(mock.every((i) => P[i][0] === "L" && !s.done[i] && !todayPlan(s, MON).main.includes(i)));
assert.deepEqual([clock(mockLeft(0, 0)), clock(mockLeft(0, 90 * 60000 + 5)), clock(1)], ["90:00", "0:00", "0:01"]);

console.log("logic checks pass");

// OA rounds: misses come first, subjects stay even, no question twice
{
  const pool = ["a", "b", "c"].flatMap((subject) => Array.from({ length: 30 }, (_, i) => ({ subject, key: `${subject}:${i}` })));
  const miss = new Set(["a:3", "b:4", "c:5"]), round = oaRound(pool, miss, 9);
  assert.equal(round.length, 9);
  assert.equal(new Set(round.map((q) => q.key)).size, 9);
  for (const k of miss) assert.ok(round.some((q) => q.key === k), `miss ${k} comes back`);
  for (const s of ["a", "b", "c"]) assert.equal(round.filter((q) => q.subject === s).length, 3);
  assert.equal(oaRound(pool.filter((q) => q.subject === "a"), miss, 10).length, 10, "one subject fills the round");
}

// key points are each paragraph's first sentence, without splitting numbers or abbreviations
{
  const { firstSentence } = await import("./keypoints.ts");
  const eq = (a: string, b: string) => { if (a !== b) throw new Error(`firstSentence: got "${a}", want "${b}"`); };
  eq(firstSentence("Why it works: P[r + 1] and P[l] share terms. Nothing else matters."), "Why it works: P[r + 1] and P[l] share terms.");
  eq(firstSentence("Use e.g. a heap. Then pop."), "Use e.g. a heap.");
  eq(firstSentence("Growth is 1.5 times per resize. Amortised O(1)."), "Growth is 1.5 times per resize.");
  eq(firstSentence("Cost is O(n log n). `sort` is enough."), "Cost is O(n log n).");
  eq(firstSentence("One sentence only"), "One sentence only");
  eq(firstSentence("Ends here!"), "Ends here!");
  const { keyPoint } = await import("./keypoints.ts");
  eq(keyPoint("Variants. Count only the ones that end here. Then more."), "Variants. Count only the ones that end here.");
  eq(keyPoint("Two traversals do nearly everything. **BFS** uses a queue."), "Two traversals do nearly everything.");
  const long = keyPoint("Words: " + "alpha beta gamma ".repeat(20) + "end.");
  if (long.length > 190 || !long.endsWith(" ...")) throw new Error(`keyPoint long: ${long}`);
  if (keyPoint("Use `a b c d e f g h` " + "x ".repeat(100) + ".", 12).includes("`a b")) throw new Error("keyPoint cut inside code");
  console.log("key points ok");
}

{
  // study plan moves: each section moves alone, except that Gen AI waits for the building blocks; Last keeps every item once, no ops is the plan itself
  const days = PLAN.days as Day[];
  const flat = (ds: Day[], s: "P" | "G" | "D") => ds.flatMap((r) => (r.items[s]?.list ?? []).map((it) => `${r.d} ${itemId(it)}`));
  const ids = (ds: Day[], s: "P" | "G" | "D") => [...new Set(ds.flatMap((r) => (r.items[s]?.list ?? []).map(itemId)))].sort();
  assert.equal(applyLater(days, []), days);
  // Gen AI never meets a building block, whatever is moved later; a project never shares Gen AI's time
  const two = (ds: Day[], why: string) => { for (const r of ds) if (r.d >= "2026-12-25") {
    assert.ok(!(r.items.G && r.items.D?.list.some((x) => x.g === BASICS)), `${why}: ${r.d} has Gen AI beside a building block`);
    const g = r.items.G?.list ?? [];
    assert.ok(g.length <= 3 && (g.length < 2 || !g.some((x) => x.u.startsWith("/genai/lab/"))), `${why}: ${r.d} crowds Gen AI`);
  } };
  two(days, "plan");
  for (const r of days) if (r.d >= "2027-01-05" && r.items.D) assert.deepEqual([r.items.P!.list.length > 0, r.items.D.list.length, r.items.G!.list.length], [true, 1, 1], `${r.d}: patterns, one chapter, one Gen AI topic`);
  const at = (d: string) => Date.parse(`${d}T21:00:00+05:30`);
  const D1 = "2027-01-03", g = days.find((r) => r.d === D1)!.items.D!.list[0];
  const t = applyLater(days, parseOps([`later:${at(D1)}:t:D:${D1}:${itemId(g)}`]));
  assert.deepEqual(flat(t, "P"), flat(days, "P"));
  assert.ok(!t.find((r) => r.d === D1)!.items.D, "Tomorrow empties the day from that item on");
  assert.equal(t.find((r) => r.d === "2027-01-04")!.items.D!.list[0], g, "the item lands on the next System Design day");
  assert.deepEqual([ids(t, "G"), ids(t, "D")], [ids(days, "G"), ids(days, "D")]);
  assert.ok(finishes(t).G > finishes(days).G && finishes(t).D > finishes(days).D, "System Design ends a day later and, from a building block, pushes Gen AI on");
  two(t, "Tomorrow on System Design");
  const gl = applyLater(days, parseOps([`later:${at(D1)}:l:D:${D1}:${itemId(g)}`]));
  assert.ok(flat(gl, "D").at(-1)!.endsWith(itemId(g)) && flat(gl, "D").length === flat(days, "D").length, "Last in System Design is its last chapter");
  assert.deepEqual(ids(gl, "G"), ids(days, "G"));
  // once the building blocks are over, System Design and Gen AI move alone
  const D2 = "2027-01-12", dt = applyLater(days, parseOps([`later:${at(D1)}:t:D:${D2}:${itemId(days.find((r) => r.d === D2)!.items.D!.list[0])}`]));
  assert.deepEqual(flat(dt, "G"), flat(days, "G"));
  assert.ok(finishes(dt).D > finishes(days).D);
  // a day earlier: the item and everything after it, never before the day the move is made, and nothing lost
  const on = (ds: Day[], d: string, s: "P" | "G" | "D") => (ds.find((r) => r.d === d)!.items[s]?.list ?? []).map(itemId);
  const early = (d: string, s: "P" | "G" | "D", made: string, n = 0) => applyLater(days, parseOps([`later:${at(made)}:e:${s}:${d}:${on(days, d, s)[n]}`]));
  const e1 = early("2027-01-13", "D", D1);
  assert.deepEqual(on(e1, "2027-01-12", "D"), [...on(days, "2027-01-12", "D"), ...on(days, "2027-01-13", "D")]);
  assert.deepEqual(on(e1, "2027-01-13", "D"), on(days, "2027-01-14", "D"));
  assert.deepEqual([on(e1, "2027-01-15", "D"), on(e1, "2027-01-16", "D")], [on(days, "2027-01-16", "D"), on(days, "2027-01-18", "D")], "over a Sunday too");
  assert.deepEqual([ids(e1, "D"), flat(e1, "G"), flat(e1, "P")], [ids(days, "D"), flat(days, "G"), flat(days, "P")]);
  assert.ok(finishes(e1).D < finishes(days).D);
  assert.deepEqual(early(D1, "D", D1), days.map((r) => ({ ...r, items: { ...r.items } })), "today's work has no day before it");
  const sun = early("2027-01-11", "G", "2027-01-10");
  assert.deepEqual([on(sun, "2027-01-10", "G"), on(sun, "2027-01-11", "G")], [on(days, "2027-01-11", "G"), on(days, "2027-01-12", "G")], "on a Sunday, Monday's work comes to today");
  const eb = early("2027-01-04", "D", D1);
  assert.deepEqual([on(eb, D1, "D").length, on(eb, "2027-01-04", "D"), on(eb, "2027-01-04", "G")], [4, on(days, "2027-01-05", "D"), on(days, "2027-01-05", "G")], "the last building blocks bring Gen AI forward");
  const sum = (ds: Day[]) => ids(ds, "P").map((k) => ds.flatMap((r) => r.items.P?.list ?? []).reduce((a, x) => a + (itemId(x) === k ? x.w ?? 0 : 0), 0));
  for (const r of days) if (r.d > D1 && r.items.P) for (const n of r.items.P.list.keys()) {
    const e = early(r.d, "P", D1, n), to = days.findLast((x) => x.d < r.d && x.k !== "catch")!.d;
    assert.ok(on(e, to, "P").includes(on(days, r.d, "P")[n]), `${r.d}: the pattern comes a day earlier`);
    assert.deepEqual([ids(e, "P"), sum(e)], [ids(days, "P"), sum(days)], `${r.d}: no pattern lost or shortened`);
    for (const x of e) if (x.d > to && x.items.P) assert.ok(x.items.P.list.reduce((a, y) => a + y.w!, 0) <= cap(x.items.P.h), `${r.d} earlier: ${x.d} is over its limit`);
  }
  const pRow = days.find((r) => r.d > D1 && r.items.P && r.items.P.list.length)!, p = pRow.items.P!.list[0];
  const pd = days.find((r) => r.items.P?.list.includes(p))!.d;
  const l = applyLater(days, parseOps([`later:${at(D1)}:l:P:${pd}:${itemId(p)}`]));
  assert.deepEqual(ids(l, "P"), ids(days, "P"));
  const lp = flat(l, "P");
  assert.ok(lp.at(-1)!.endsWith(itemId(p)) && lp.filter((x) => x.endsWith(" " + itemId(p))).length === 1, "Last puts the item once, at the end");
  assert.deepEqual(flat(l, "G"), flat(days, "G"));
  assert.deepEqual(applyLater(days, parseOps(["later:3:t:G:2026-12-15:nope"])), days.map((r) => ({ ...r, items: { ...r.items } })));
  // a day with no click moves its work on; two idle days push it two study days; a clicked day stays
  const busy = days.filter((r) => r.d >= "2027-01-03" && r.items.P && r.items.D).slice(0, 3).map((r) => r.d);
  const a1 = autoShift(days, busy[0], busy[1], {});
  assert.deepEqual(a1.moved, [busy[0]]);
  assert.ok(!a1.days.find((r) => r.d === busy[0])!.items.P, "the idle day is emptied");
  assert.deepEqual(a1.days.find((r) => r.d === busy[1])!.items.P!.list, days.find((r) => r.d === busy[0])!.items.P!.list);
  assert.deepEqual(ids(a1.days, "P"), ids(days, "P"));
  const a2 = autoShift(days, busy[0], busy[2], {});
  assert.deepEqual(a2.days.find((r) => r.d === busy[2])!.items.D!.list, days.find((r) => r.d === busy[0])!.items.D!.list, "two idle days push it two on");
  const b0 = days.find((r) => r.d === busy[0])!, tick = (ks: string[], d: string) => Object.fromEntries(ks.map((k) => [k, { d }]));
  const all = [...b0.items.P!.list, ...b0.items.D!.list].map((x) => x.k).filter(Boolean);
  assert.equal(autoShift(days, busy[0], busy[1], tick(all, busy[0])).days, days, "a finished day stays");
  // only what was ticked stays: a habit, a Later move or the other section's tick does not hold the rest back
  assert.deepEqual(autoShift(days, busy[0], busy[1], tick([`habit:E:${busy[0]}`, `later:1:t:D:${busy[0]}:x`, "704"], busy[0])).days, a1.days, "other clicks do not count as work done");
  const [d1, d2] = b0.items.D!.list, half = autoShift(days, busy[0], busy[1], tick([d2.k], busy[0])).days;
  assert.deepEqual(half.find((r) => r.d === busy[0])!.items.D!.list, [d2], "the ticked chapter stays");
  assert.deepEqual(half.find((r) => r.d === busy[1])!.items.D!.list, [d1], "the other one moves on");
  assert.deepEqual(ids(half, "D"), ids(days, "D"));
  assert.deepEqual(autoShift(days, busy[0], busy[1], tick(all, busy[1])).days, a1.days, "ticking it the day after does not pull the plan back");
  // an overview has no tick: it stays when its section was worked on; a lab alone stays when anything was studied that day
  const ov = days.find((r) => r.d >= busy[0] && r.items.P && !r.items.P.list[0].k && r.items.P.list.length > 1)!, nx = days.find((r) => r.d > ov.d)!.d;
  assert.ok(autoShift(days, ov.d, nx, tick(ov.items.P!.list.map((x) => x.k).filter(Boolean), ov.d)).days.find((r) => r.d === ov.d)!.items.P!.list.length === ov.items.P!.list.length, "the overview stays");
  const lab = days.find((r) => r.items.G?.list[0].u.startsWith("/genai/lab/"))!, ln = days.find((r) => r.d > lab.d)!.d;
  assert.ok(autoShift(days, lab.d, ln, tick(["704"], lab.d)).days.find((r) => r.d === lab.d)!.items.G && !autoShift(days, lab.d, ln, {}).days.find((r) => r.d === lab.d)!.items.G, "a lab moves only from an idle day");
  // a Later move made after an idle day names the day the item was shown on, so it must land on the shifted plan
  const wd = a2.days.find((r) => r.d > busy[2] && r.items.D && days.find((x) => x.d === r.d)!.items.D?.list[0] !== r.items.D.list[0])!;
  const it = wd.items.D!.list[0], op = parseOps([`later:${new Date(`${busy[2]}T12:00:00`).getTime()}:t:D:${wd.d}:${itemId(it)}`]);
  const a3 = autoShift(days, busy[0], busy[2], {}, op).days;
  assert.ok(!a3.find((r) => r.d === wd.d)!.items.D?.list.some((x) => itemId(x) === itemId(it)), "Tomorrow works after an idle day");
  assert.deepEqual(a3.find((r) => r.d > wd.d && r.items.D)!.items.D!.list, wd.items.D!.list, "and lands on the next study day");
  assert.deepEqual(a3.map((r) => r.items.P), a2.days.map((r) => r.items.P), "without touching Patterns");
  // moves made on the schedule before 2 Jan are ignored, and idle days push the line on without a three-topic day
  const oldG = `later:${at("2026-12-24")}:t:G:2026-12-25:genai2:cnn`;
  assert.equal(parseOps([oldG]).length, 0, "Gen AI moves made on the old schedule are ignored");
  assert.equal(parseOps([oldG.replace(/later:\d+/, `later:${at(D1)}`)]).length, 1);
  // the store of someone who, up to `today`, ticks all the plan shows them, except on the days `keep` leaves out
  const study = (from: string, today: string, keep: (i: number) => unknown) => {
    const got: Record<string, { d: string }> = {};
    for (const [i, { d }] of days.entries()) if (d < today && keep(i))
      for (const v of Object.values(autoShift(days, from, d, got).days[i].items)) for (const x of v!.list) if (x.k && x.fin) got[x.k] ??= { d };
    return got;
  };
  two(autoShift(days, "2027-01-03", "2027-02-20", study("2027-01-03", "2027-02-20", (i) => i % 5)).days, "idle days");
  assert.equal(new Set(days.flatMap((r) => (r.items.G?.list ?? []).map(itemId))).size, PLAN.count.G, "no Gen AI topic lost");
  assert.equal(new Set(days.flatMap((r) => (r.items.D?.list ?? []).map(itemId))).size, PLAN.count.D, "no System Design chapter lost");
  // patterns stay within the day's limit, in the plan and after any mix of moves and idle days, and a hard one is never split up needlessly or shared
  const NEW = at(D1);
  const pts = (ds: Day[]) => ds.reduce((m, r) => { for (const x of r.items.P?.list ?? []) m.set(itemId(x), (m.get(itemId(x)) ?? 0) + x.w!); return m; }, new Map<string, number>());
  const lastDay = days.findLast((r) => r.k !== "catch" && r.k !== "revise")!.d;   // work that no longer fits before revision piles up here
  const within = (ds: Day[], why: string) => { for (const r of ds) if (r.d >= "2027-01-03" && r.items.P && (why === "plan" || r.d !== lastDay)) {
    const w = r.items.P.list.map((x) => x.w!), sum = w.reduce((a, b) => a + b, 0);
    assert.ok(sum > 0 && sum <= cap(r.items.P.h), `${why}: ${r.d} holds ${sum} points`);
    assert.ok(!w.includes(3) || w.length === 1, `${why}: ${r.d} shares a hard pattern's day`);
  } };
  within(days, "plan");
  let seed = 7;
  const rnd = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  for (let run = 0; run < 60; run++) {
    const today = days[23 + rnd(60)].d, keys: string[] = [];
    const active = study("2027-01-03", today, () => rnd(20));   // a few idle days
    let now = autoShift(days, "2027-01-03", today, active).days;
    for (let c = 0; c < 6; c++) {
      const open = now.filter((r) => r.d >= today && r.items.P), r = open[rnd(open.length - 8)], x = r.items.P!.list[rnd(r.items.P!.list.length)];
      keys.push(`later:${Date.parse(today + "T12:00:00") + c}:t:P:${r.d}:${itemId(x)}`);
      now = autoShift(days, "2027-01-03", today, active, parseOps(keys)).days;
      within(now, `run ${run}`);
      assert.deepEqual(pts(now), pts(days), "no pattern lost, added or shortened");
    }
  }
  const oldP = `later:${Date.parse("2026-12-20T12:00:00+05:30")}:t:P:2026-12-21:/patterns/linkedlist`;
  assert.equal(parseOps([oldP]).length, 0, "pattern moves made on the old schedule are ignored");
  assert.equal(parseOps([oldP.replace(/later:\d+/, `later:${NEW}`)]).length, 1);
  console.log("plan later ok");
}

// the landing page's graph: breadth first order reaches every node once, level by level, along real edges
{
  const g = graphWalk(), n = g.points.length, has = new Set(g.edges.flatMap(([a, b]) => [`${a}-${b}`, `${b}-${a}`]));
  assert.deepEqual([...g.order].sort((a, b) => a - b), g.points.map((_, i) => i), "every node is visited once");
  for (let i = 1; i < n; i++) { const v = g.order[i]; assert.ok(g.level[v] >= g.level[g.order[i - 1]], "levels never go down"); assert.equal(g.level[v], g.level[g.parent[v]] + 1); assert.ok(has.has(`${v}-${g.parent[v]}`), "the parent is a neighbour"); }
  console.log("graph walk ok");
}
