// Interactive walk-throughs for System Design chapters (see flows-play.ts): the learner sets the load or the design knob and
// every number in the walk-through is computed from it. Chapters that already have a lab (estimation, hashing, quorum,
// rate limiting, availability) are not repeated here.
import { type PlayFlow } from "./flows-play-types.ts";
import type { BarStep, Flow, GridStep } from "./flows.ts";
import { geohashCell, geohashFor, ndcg, RANK_BUDGET } from "./design-calc.ts";

const n0 = (x: number) => Math.round(x).toLocaleString("en-US");
const n1 = (x: number) => (Math.round(x * 10) / 10).toLocaleString("en-US");
const n2 = (x: number) => (Math.round(x * 100) / 100).toFixed(2);
const big = (x: number) => (x >= 1e12 ? `${n1(x / 1e12)} trillion` : x >= 1e9 ? `${n1(x / 1e9)} billion` : x >= 1e6 ? `${n1(x / 1e6)} million` : n0(x));
const km = (x: number) => (x >= 1 ? `${n1(x)} km` : `${n0(x * 1000)} m`);
const pct = (x: number) => `${n1(x * 100)}%`;

/* ---------- caching: how the hit rate decides database load ---------- */
function caching(v: Record<string, number>): Flow {
  const R = v.reads, h = v.hit / 100, cap = v.cap, hits = R * h, miss = R - hits, need = 1 - cap / R;
  const bars = (a: number, b: number, c: number, tone?: BarStep["tone"]) => [
    { label: "reads", value: R }, { label: "cache hits", value: a, tone: a ? "ok" as const : undefined }, { label: "to database", value: b, tone }, { label: "database limit", value: c },
  ];
  const lower = Math.max(0, v.hit - 5) / 100, missLower = R * (1 - lower);
  return { kind: "bars", title: `${n0(R)}k reads per second at a ${v.hit}% hit rate`, max: Math.max(R, cap), format: (x) => `${n1(x)}k`, steps: [
    { note: `${n0(R)} thousand reads arrive every second. The database alone can serve ${n0(cap)} thousand.`, bars: bars(0, 0, cap) },
    { note: `${v.hit}% of reads find their key in the cache: ${n1(hits)} thousand per second never touch the database.`, tone: "ok", bars: bars(hits, 0, cap) },
    { note: `The other ${n1(miss)} thousand per second miss and go to the database, which ${miss <= cap ? `copes, at ${pct(miss / cap)} of its limit` : `is overloaded by ${n1(miss - cap)} thousand per second`}.`, tone: miss <= cap ? "ok" : "bad", bars: bars(hits, miss, cap, miss <= cap ? "ok" : "bad") },
    { note: need <= 0 ? `The database could serve every read alone, so here the cache buys speed, not survival.` : `To stay under the limit the hit rate must be at least ${pct(need)}: 1 - ${n0(cap)} / ${n0(R)}.`, tone: "warn", bars: bars(hits, miss, cap, miss <= cap ? "ok" : "bad") },
    { note: `Drop the hit rate to ${n0(lower * 100)}% (a cold start, an evicted hot key) and the database load becomes ${n1(missLower)} thousand per second, ${n1(missLower / Math.max(miss, 0.001))} times as much. Near the top, every percent of hit rate matters.`, tone: missLower <= cap ? "warn" : "bad", bars: bars(R - missLower, missLower, cap, missLower <= cap ? "warn" : "bad") },
  ] };
}

/* ---------- feed: fan-out on write, and the celebrity exception ---------- */
function feed(v: Record<string, number>): Flow {
  const f = v.followers * 1000, perDay = f * v.posts, celeb = v.followers > v.limit, hybrid = celeb ? 0 : perDay;
  const bars = (a: number, b: number, c: number, tone?: BarStep["tone"]) => [{ label: "per post", value: a }, { label: "push / day", value: b, tone }, { label: "hybrid / day", value: c, tone: c === 0 && b ? "ok" as const : undefined }];
  return { kind: "bars", title: `${n0(f)} followers, ${v.posts} posts a day, pull above ${n0(v.limit)}k`, max: perDay, format: big, steps: [
    { note: `An account with ${n0(f)} followers posts ${v.posts} times a day. With fan-out on write, each post is copied into every follower's feed inbox.`, bars: bars(0, 0, 0) },
    { note: `One post means ${n0(f)} inbox writes, done by background workers.`, tone: "hot", bars: bars(f, 0, 0) },
    { note: `${v.posts} posts a day means ${big(perDay)} inbox writes a day for this one account.`, tone: perDay > 5e7 ? "bad" : "warn", bars: bars(f, perDay, 0, perDay > 5e7 ? "bad" : "warn") },
    { note: celeb ? `${n0(f)} is above the ${n0(v.limit * 1000)} follower limit, so the hybrid design skips fan-out: followers pull this account's recent posts when they open their feed and merge them in.` : `${n0(f)} is below the ${n0(v.limit * 1000)} follower limit, so the hybrid design still pushes: fan-out keeps feed reads cheap.`, tone: celeb ? "ok" : "hot", bars: bars(f, perDay, hybrid, perDay > 5e7 ? "bad" : "warn") },
    { note: celeb ? `Hybrid saves ${big(perDay)} writes a day for this account, at the cost of one extra read per feed load for its followers.` : "Most accounts are small, so push serves them well; only the few huge accounts switch to pull.", tone: "ok", bars: bars(f, perDay, hybrid, perDay > 5e7 ? "bad" : "warn") },
  ] };
}

/* ---------- proximity: geohash length for a search radius ---------- */
function geohash(v: Record<string, number>): Flow {
  const r = v.radius, chosen = geohashFor(r), lens = [4, 5, 6, 7], head = ["length", "cell width", "cell height", "big enough?"];
  const row = (len: number) => { const c = geohashCell(len); return [String(len), km(c.w), km(c.h), Math.min(c.w, c.h) >= r ? "yes" : "no"]; };
  const steps: GridStep[] = [{ note: `Find places within ${km(r)}. Each geohash character makes cells smaller; the search reads one cell and its 8 neighbours, so the cell must be at least as big as the radius.`, tables: [{ label: "cell size at the equator", head, rows: lens.map((l) => [String(l), "", "", ""]) }] }];
  const shown: string[][] = lens.map((l) => [String(l), "", "", ""]);
  [...lens].reverse().forEach((len) => {
    const i = lens.indexOf(len); shown[i] = row(len);
    const ok = shown[i][3] === "yes";
    steps.push({ note: `Length ${len}: cells of ${shown[i][1]} by ${shown[i][2]}. ${ok ? `Big enough for ${km(r)}.` : `Smaller than ${km(r)}, so a nearby place could sit two cells away. Try shorter.`}`, tone: ok ? "ok" : "warn",
      tables: [{ label: "cell size at the equator", head, rows: shown.map((x) => [...x]), tones: { [`${i}:3`]: ok ? "ok" : "warn" } }] });
  });
  const c = geohashCell(chosen);
  steps.push({ note: `Use length ${chosen}, the longest that is big enough. The 9 cells cover about ${km(3 * c.w)} by ${km(3 * c.h)}; filter the businesses in them by true distance.`, tone: "ok",
    tables: [{ label: "cell size at the equator", head, rows: lens.map(row), tones: lens.includes(chosen) ? { [String(lens.indexOf(chosen))]: "ok" } : {} }] });
  return { kind: "grid", title: `Searching within ${km(r)}: geohash length ${chosen}`, steps };
}

/* ---------- object storage: erasure coding against copies ---------- */
function erasure(v: Record<string, number>): Flow {
  const k = v.k, m = v.m, ec = (k + m) / k;
  const bars = (b: number) => [{ label: "3 full copies", value: 3 }, { label: `${k} + ${m} code`, value: b, tone: b ? (b < 3 ? "ok" as const : "warn" as const) : undefined }];
  return { kind: "bars", title: `Storing 1 GB: 3 copies or a ${k} + ${m} code`, max: Math.max(3, ec), format: (x) => `${n2(x)} GB`, steps: [
    { note: "Three full copies on three machines use 3 GB per GB stored and survive losing any 2 of them.", bars: bars(0) },
    { note: `Erasure coding splits the object into ${k} data pieces and computes ${m} parity pieces, ${k + m} pieces on ${k + m} different machines.`, tone: "hot", bars: bars(0) },
    { note: `Each piece is 1/${k} GB, so the code stores ${k + m}/${k} = ${n2(ec)} GB per GB.`, tone: ec < 3 ? "ok" : "warn", bars: bars(ec) },
    { note: `Any ${k} of the ${k + m} pieces rebuild the object, so it survives losing any ${m} machine${m > 1 ? "s" : ""}${m > 2 ? `, more than the 2 that copies survive` : m === 2 ? ", the same as 3 copies" : ", fewer than 3 copies"}.`, tone: m >= 2 ? "ok" : "bad", bars: bars(ec) },
    { note: `The price: reading needs ${k} machines instead of 1, and a lost piece is rebuilt by reading ${k} others. So hot data often keeps copies and cold data gets the code.`, tone: "warn", bars: bars(ec) },
  ] };
}

/* ---------- recommendations: does ranking fit the latency budget? ---------- */
function rankBudget(v: Record<string, number>): Flow {
  const rank = (v.candidates * v.us) / v.workers / 1000, budget = RANK_BUDGET.reduce((s, [, ms]) => s + ms, 0);
  const SHORT = ["user features", "candidates", "ranking", "re-ranking", "network"];
  const stages = RANK_BUDGET.map(([s, ms], i) => [SHORT[i], s.startsWith("Ranking") ? rank : ms] as [string, number]);
  const total = stages.reduce((s, [, ms]) => s + ms, 0), steps: BarStep[] = [
    { note: `The feed has a ${budget} ms budget. Ranking scores ${n0(v.candidates)} candidates at ${v.us} microseconds each, split across ${v.workers} parallel workers.`, bars: stages.map(([s]) => ({ label: s, value: 0 })) },
  ];
  stages.forEach(([s, ms], i) => steps.push({ note: s === "ranking" ? `Ranking takes ${n0(v.candidates)} x ${v.us} us / ${v.workers} = ${n1(ms)} ms.` : `${RANK_BUDGET[i][0]}: ${n0(ms)} ms.`, tone: s === "ranking" ? (ms <= 60 ? "ok" : "bad") : undefined,
    bars: stages.map(([nm, x], j) => ({ label: nm, value: j <= i ? x : 0, tone: j === i ? "hot" as const : undefined })) }));
  steps.push({ note: total <= budget ? `${n1(total)} ms in all, inside the ${budget} ms budget with ${n1(budget - total)} ms to spare.` : `${n1(total)} ms in all, ${n1(total - budget)} ms over budget. Score fewer candidates, use a lighter model, or add workers.`, tone: total <= budget ? "ok" : "bad",
    bars: stages.map(([nm, x]) => ({ label: nm, value: x, tone: nm === "ranking" ? (total <= budget ? "ok" as const : "bad" as const) : undefined })) });
  return { kind: "bars", title: `Ranking ${n0(v.candidates)} candidates: ${n1(total)} ms of ${budget}`, format: (x) => `${n1(x)} ms`, steps };
}

/* ---------- search: NDCG when the best result moves ---------- */
const OTHERS = [2, 2, 1, 0, 0];
function ndcgPlay(v: Record<string, number>): Flow {
  const k = v.k, rels = [...OTHERS]; rels.splice(v.pos - 1, 0, 3);
  const top = rels.slice(0, k), head = ["pos", "grade", "gain", "discount", "adds"];
  const row = (g: number, i: number) => [String(i + 1), String(g), String(2 ** g - 1), n2(Math.log2(i + 2)), n2((2 ** g - 1) / Math.log2(i + 2))];
  const score = ndcg(rels, k), steps: GridStep[] = [{ note: `The perfect result (grade 3) sits at position ${v.pos}; the others are graded ${OTHERS.join(", ")}. NDCG@${k} scores the first ${k} positions.`, tables: [{ label: "result page", head, rows: top.map((g, i) => [String(i + 1), String(g), "", "", ""]) }] }];
  top.forEach((g, i) => steps.push({ note: `Position ${i + 1}, grade ${g}: gain 2^${g} - 1 = ${2 ** g - 1}, divided by log2(${i + 2}) = ${n2(Math.log2(i + 2))}, adds ${n2((2 ** g - 1) / Math.log2(i + 2))}.`, tone: g === 3 ? "hot" : undefined,
    tables: [{ label: "result page", head, rows: top.map((x, j) => (j <= i ? row(x, j) : [String(j + 1), String(x), "", "", ""])), tones: { [String(i)]: "hot" } }] }));
  steps.push({ note: `Divide by the score of the best order to get NDCG@${k} = ${n2(score)}.${v.pos === 1 ? " The best result is already on top." : v.pos > k ? ` The best result is below position ${k}, so it counts for nothing.` : ` Moving the best result from 1 to ${v.pos} cost ${n2(1 - score)}.`}`, tone: score >= 0.9 ? "ok" : score >= 0.7 ? "warn" : "bad",
    tables: [{ label: "result page", head, rows: top.map(row) }] });
  return { kind: "grid", title: `NDCG@${k} with the best result at position ${v.pos}`, steps };
}

/* ---------- ads: the auction ---------- */
function auction(v: Record<string, number>): Flow {
  const ads = [{ ad: "Shoes", bid: 2, pctr: v.ctr / 1000 }, { ad: "Laptop", bid: v.bid, pctr: 0.01 }, { ad: "Course", bid: 1, pctr: 0.04 }];
  const e = (a: (typeof ads)[number]) => a.bid * a.pctr * 1000, order = [...ads].sort((a, b) => e(b) - e(a)), w = order[0], r = order[1];
  const price = (r.bid * r.pctr) / w.pctr, head = ["ad", "bid", "pCTR", "eCPM"];
  const fmtRow = (a: (typeof ads)[number], show: boolean) => [a.ad, n2(a.bid), a.pctr.toFixed(3), show ? n2(e(a)) : ""];
  const steps: GridStep[] = [{ note: "Three ads compete for one slot. Each has a bid per click and a predicted click-through rate from the model.", tables: [{ label: "bids", head, rows: ads.map((a) => fmtRow(a, false)) }] }];
  ads.forEach((a, i) => steps.push({ note: `${a.ad}: ${n2(a.bid)} x ${a.pctr.toFixed(3)} x 1,000 = ${n2(e(a))} expected per 1,000 views.`, tone: "hot", tables: [{ label: "bids", head, rows: ads.map((x, j) => fmtRow(x, j <= i)), tones: { [String(i)]: "hot" } }] }));
  steps.push({ note: `Rank by eCPM: ${order.map((a) => a.ad).join(", ")}. ${w.ad} wins${w.bid < Math.max(...ads.map((a) => a.bid)) ? " without the highest bid, because users click it more" : ""}.`, tone: "ok", tables: [{ label: "ranked", head, rows: order.map((a) => fmtRow(a, true)), tones: { "0": "ok" } }] });
  steps.push({ note: `Second price: ${w.ad} pays just enough to stay ahead of ${r.ad}: ${n2(r.bid * r.pctr * 1000)} / 1,000 / ${w.pctr.toFixed(3)} = ${n2(price)} per click, not its bid of ${n2(w.bid)}.`, tone: "ok", tables: [{ label: "ranked", head, rows: order.map((a) => fmtRow(a, true)), tones: { "0": "ok" } }] });
  return { kind: "grid", title: `Ad auction: Laptop bids ${n2(v.bid)}, Shoes pCTR ${(v.ctr / 1000).toFixed(3)}`, steps };
}

/* ---------- ML platform: population stability index ---------- */
const TRAIN = [0.25, 0.25, 0.25, 0.25];
function drift(v: Record<string, number>): Flow {
  const d = v.shift / 100, live = TRAIN.map((e, i) => e + (i - 1.5) * d), parts = TRAIN.map((e, i) => (live[i] - e) * Math.log(live[i] / e)), total = parts.reduce((a, b) => a + b, 0);
  const head = ["bucket", "training", "live", "adds"];
  const row = (i: number, done: boolean) => [`B${i + 1}`, pct(TRAIN[i]), pct(live[i]), done ? parts[i].toFixed(4) : ""];
  const steps: GridStep[] = [{ note: `A feature is cut into 4 buckets that each held 25% of training rows. Live traffic has shifted toward the high buckets by ${v.shift} points per step.`, tables: [{ label: "share of rows", head, rows: TRAIN.map((_, i) => row(i, false)) }] }];
  TRAIN.forEach((e, i) => steps.push({ note: `${`B${i + 1}`}: (${pct(live[i])} - ${pct(e)}) x ln(${pct(live[i])} / ${pct(e)}) = ${parts[i].toFixed(4)}.`, tone: "hot", tables: [{ label: "share of rows", head, rows: TRAIN.map((_, j) => row(j, j <= i)), tones: { [String(i)]: "hot" } }] }));
  const verdict = total < 0.1 ? ["stable", "ok"] : total <= 0.25 ? ["worth watching", "warn"] : ["a real shift: check the pipeline and consider retraining", "bad"];
  steps.push({ note: `PSI = ${total.toFixed(3)}. By the common rule of thumb (under 0.1 stable, over 0.25 shifted) this is ${verdict[0]}.`, tone: verdict[1] as BarStep["tone"], tables: [{ label: "share of rows", head, rows: TRAIN.map((_, i) => row(i, true)) }] });
  return { kind: "grid", title: `Drift check: PSI ${total.toFixed(3)}`, steps };
}

/* ---------- LLM app: what a RAG answer costs ---------- */
function ragCost(v: Record<string, number>): Flow {
  const SYS = 400, CH = 300, Q = 100, OUT = 300, PIN = 1, POUT = 4;          // tokens; assumed prices per million tokens
  const inTok = SYS + v.chunks * CH + Q, per = v.perDay * 1000, cin = (per * inTok * PIN) / 1e6, cout = (per * OUT * POUT) / 1e6, total = cin + cout, after = total * (1 - v.cache / 100);
  const bars = (a: number, b: number, c: number) => [{ label: "input tokens", value: a }, { label: "output tokens", value: b }, { label: "with cache", value: c, tone: c ? "ok" as const : undefined }];
  return { kind: "bars", title: `${n0(per)} questions a day, ${v.chunks} chunks, ${v.cache}% cached`, max: total, format: (x) => n0(x), steps: [
    { note: `Each answer sends a ${SYS}-token instruction, ${v.chunks} retrieved chunks of ${CH} tokens and a ${Q}-token question: ${n0(inTok)} input tokens, plus about ${OUT} output tokens.`, bars: bars(0, 0, 0) },
    { note: `At an assumed ${PIN} per million input tokens, ${n0(per)} questions cost ${n0(cin)} a day for input.`, tone: "hot", bars: bars(cin, 0, 0) },
    { note: `At an assumed ${POUT} per million output tokens, output costs ${n0(cout)} a day: ${n0(total)} in all.`, tone: "hot", bars: bars(cin, cout, 0) },
    { note: `A cache that answers ${v.cache}% of questions without the model brings it to ${n0(after)} a day.`, tone: "ok", bars: bars(cin, cout, after) },
    { note: `Input is ${pct(cin / total)} of the bill, so ${cin > cout ? "fewer, better chunks save the most" : "shorter answers save the most"}. Each chunk you drop saves ${n0((per * CH * PIN) / 1e6)} a day.`, tone: "warn", bars: bars(cin, cout, after) },
  ] };
}

export const PLAY: Record<string, PlayFlow> = {
  "sd-play-cache": { title: "Cache hit rate and database load", knobs: [{ key: "reads", label: "reads (thousand/s)", min: 10, max: 200, step: 10, value: 50 }, { key: "hit", label: "hit rate", min: 0, max: 99, value: 90, unit: "%" }, { key: "cap", label: "database limit (thousand/s)", min: 2, max: 30, value: 10 }], make: caching },
  "sd-play-feed": { title: "Fan-out and the celebrity limit", knobs: [{ key: "followers", label: "followers (thousands)", min: 1, max: 2000, value: 50 }, { key: "posts", label: "posts a day", min: 1, max: 20, value: 5 }, { key: "limit", label: "pull above (thousand followers)", min: 10, max: 1000, step: 10, value: 100 }], make: feed },
  "sd-play-geohash": { title: "Geohash length for a radius", knobs: [{ key: "radius", label: "search radius", min: 0.5, max: 20, step: 0.5, value: 2, unit: " km" }], make: geohash },
  "sd-play-erasure": { title: "Erasure coding against copies", knobs: [{ key: "k", label: "data pieces", min: 2, max: 12, value: 8 }, { key: "m", label: "parity pieces", min: 1, max: 6, value: 4 }], make: erasure },
  "sd-play-rank": { title: "Ranking inside the latency budget", knobs: [{ key: "candidates", label: "candidates scored", min: 200, max: 3000, step: 100, value: 1000 }, { key: "us", label: "microseconds per item", min: 10, max: 200, step: 10, value: 50 }, { key: "workers", label: "parallel workers", min: 1, max: 16, value: 1 }], make: rankBudget },
  "sd-play-ndcg": { title: "NDCG when the best result moves", knobs: [{ key: "pos", label: "best result at position", min: 1, max: 6, value: 3 }, { key: "k", label: "positions scored (k)", min: 3, max: 6, value: 5 }], make: ndcgPlay },
  "sd-play-auction": { title: "The ad auction", knobs: [{ key: "bid", label: "Laptop bid per click", min: 1, max: 10, step: 0.5, value: 5 }, { key: "ctr", label: "Shoes pCTR (per 1,000 views)", min: 5, max: 60, step: 5, value: 30 }], make: auction },
  "sd-play-drift": { title: "Measuring drift with PSI", knobs: [{ key: "shift", label: "live shift (points)", min: 0, max: 10, value: 6 }], make: drift },
  "sd-play-rag": { title: "What a RAG answer costs", knobs: [{ key: "chunks", label: "chunks per question", min: 1, max: 10, value: 5 }, { key: "cache", label: "cache hit rate", min: 0, max: 80, step: 10, value: 30, unit: "%" }, { key: "perDay", label: "questions a day (thousands)", min: 100, max: 5000, step: 100, value: 1000 }], make: ragCost },
};

/** System Design chapter id to its interactive walk-through, merged into the chapters by design.ts. */
export const DESIGN_PLAY: Record<string, string> = {
  caching: "sd-play-cache", feed: "sd-play-feed", proximity: "sd-play-geohash", objectstore: "sd-play-erasure",
  mlrecs: "sd-play-rank", mlsearch: "sd-play-ndcg", mlads: "sd-play-auction", mlplatform: "sd-play-drift", mlllm: "sd-play-rag",
};
