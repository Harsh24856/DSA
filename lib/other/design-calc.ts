// Small calculations shared by System Design chapters and their interactive walk-throughs (flows-play-design.ts).
// Kept apart from the chapter files so the walk-throughs, which load in the browser, do not pull in chapter text.

/** Geohash cell size at the equator, in km, for a code of `len` characters. */
export const geohashCell = (len: number) => {
  const bits = 5 * len, lonBits = Math.ceil(bits / 2), latBits = Math.floor(bits / 2);
  return { w: (360 / 2 ** lonBits) * 111.32, h: (180 / 2 ** latBits) * 110.57 };   // km per degree at the equator
};
/** The longest geohash whose cell is at least as big as the radius, so the cell and its 8 neighbours cover the circle. */
export const geohashFor = (radiusKm: number) => { for (let len = 9; len >= 1; len--) { const c = geohashCell(len); if (Math.min(c.w, c.h) >= radiusKm) return len; } return 1; };

/** Latency budget of a recommendation request, stage by stage. */
export const RANK_BUDGET: [stage: string, ms: number][] = [["Fetch user features", 10], ["Candidate generation (several sources)", 30], ["Ranking model", 60], ["Re-ranking and filters", 15], ["Network and serialization", 25]];

const dcg = (rels: number[]) => rels.reduce((s, r, i) => s + (2 ** r - 1) / Math.log2(i + 2), 0);
/** NDCG@k of graded relevances in ranked order. */
export const ndcg = (rels: number[], k = rels.length) => {
  const top = rels.slice(0, k), ideal = [...rels].sort((a, b) => b - a).slice(0, k);
  return dcg(ideal) === 0 ? 0 : dcg(top) / dcg(ideal);
};

/* ---------- step-by-step chapters (design-steps-*.ts) ---------- */
/** A whole number with thousands separators. */
export const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
/** Average per second for a daily total. */
export const perSec = (perDay: number) => perDay / 86_400;
/** The seven steps of every "Design X" chapter, the order a design round follows. */
export const DESIGN_FRAME = ["Requirements", "Estimates", "API", "Data model", "High-level design", "Deep dives", "Trade-offs and wrap-up"] as const;
/** The seven steps of an LLD (machine-coding) case chapter. */
export const LLD_FRAME = ["Requirements", "Entities", "Class design", "Patterns used", "Concurrency", "Extensions", "Say it in the interview"] as const;
/** LLD round numbers: minutes of the round, of the first clarifying pass, and of the final extension. */
export const LLD = { roundLo: 60, roundHi: 120, clarify: 15, extend: 10 };
/** Parking lot scenario: fee per hour by size, minutes the cars stay, and the fee the program prints (billed by the started hour). */
export const PARKING = { floors: 2, rateSmall: 10, rateMedium: 40, inMin: 540, stayMin: 130, vehicles: 3, left: 1 };
export const parkingFee = (rate: number, minutes: number) => Math.ceil(minutes / 60) * rate;
/** Vending machine scenario: coins in rupees (largest first), item prices, and the coins inserted for the second purchase. */
export const VENDING = { coins: [10, 5, 2, 1], chips: 15, juice: 13, juiceIn: [10, 10], chipsIn: [10, 5], box: [0, 2, 2, 2], hard: [4, 3, 1], hardAmount: 6 };
/** Fewest coins by taking the largest coin first. Correct for sets like 10, 5, 2, 1; wrong for sets like 4, 3, 1. */
export const greedyCoins = (amount: number, coins: number[]) => { const out: number[] = []; for (const c of [...coins].sort((a, b) => b - a)) while (amount >= c) { out.push(c); amount -= c; } return out; };
/** The true fewest coins, by dynamic programming (unlimited coins). */
export const bestCoinCount = (amount: number, coins: number[]) => { const d = [0]; for (let a = 1; a <= amount; a++) d[a] = Math.min(...coins.filter((c) => c <= a).map((c) => d[a - c] + 1)); return d[amount]; };
/** The seven steps of a building-block chapter. */
export const BLOCK_FRAME = ["The problem", "The core idea", "How it works", "The options", "Numbers to know", "What breaks", "Say it in the interview"] as const;
/** The seven steps of an ML design chapter. */
export const ML_FRAME = ["Frame the problem", "Data and labels", "Features", "Model", "Evaluation", "Serving", "Monitoring and iteration"] as const;
/** Pairs a frame's titles with one text each; throws if the counts differ. */
export const framed = (titles: readonly string[], texts: string[]) => {
  if (titles.length !== texts.length) throw new Error(`steps: ${texts.length} texts for ${titles.length} titles`);
  return titles.map((title, i) => ({ title, text: texts[i] }));
};

/** Smallest depth d with fanout^d >= rows: the hops a B-tree index needs to reach one row (0 when there is one row). */
export const btreeDepth = (rows: number, fanout: number) => { let d = 0, reach = 1; while (reach < rows) { reach *= fanout; d++; } return d; };
/** Rows the database reads to serve page number `page` (from 0) with OFFSET: it walks past every earlier row, then reads one page. */
export const offsetScan = (page: number, size: number) => page * size + size;
/** Inputs for the "Choosing a database" chapter, shared by its text and steps. */
export const DBPICK = { rows: 1e9, fanout: 500, indexes: 5, page: 1000, size: 20 };

/** Inputs for the "APIs and auth" chapter: token lifetimes in minutes, and a sample token's claims. */
export const APIB = { accessMin: 15, refreshDays: 7, sigBytes: 32, sessionBytes: 32, claims: { sub: "u_1234", role: "student", iat: 1_767_225_600, exp: 1_767_226_500 } };
/** How many access tokens fit in one refresh token's life. */
export const tokenRatio = (accessMin: number, refreshDays: number) => (refreshDays * 24 * 60) / accessMin;
/** Bytes of a signed JWT (HS256): base64url header, payload and signature joined by two dots. Uses Buffer, so call it on the server only. */
export const jwtSize = () => {
  const b64 = (x: object) => Buffer.from(JSON.stringify(x)).toString("base64url");
  return Buffer.byteLength(b64({ alg: "HS256", typ: "JWT" })) + Buffer.byteLength(b64(APIB.claims)) + 2 + Buffer.byteLength(Buffer.alloc(APIB.sigBytes).toString("base64url"));
};
/** Bytes of an opaque session id cookie value of `sessionBytes` random bytes, base64url. */
export const sessionIdSize = () => Buffer.byteLength(Buffer.alloc(APIB.sessionBytes).toString("base64url"));
/** Change taken largest coin first from a coin box (`box[i]` coins of `coins[i]`); null when the box cannot make it. */
export const boxChange = (amount: number, coins: number[], box: number[]) => { const out: number[] = []; coins.forEach((c, i) => { const n = Math.min(box[i], Math.floor(amount / c)); for (let k = 0; k < n; k++) out.push(c); amount -= n * c; }); return amount === 0 ? out : null; };
/** The vending scenario as the programs run it: the box starts with VENDING.box, takes every inserted coin, and change comes out of it. */
export const vendingChange = () => {
  const box = [...VENDING.box], put = (c: number) => { box[VENDING.coins.indexOf(c)]++; };
  VENDING.chipsIn.forEach(put); VENDING.juiceIn.forEach(put);
  const amount = VENDING.juiceIn.reduce((a, b) => a + b, 0) - VENDING.juice;
  return { amount, coins: boxChange(amount, VENDING.coins, box)! };
};

/** Movie booking scenario: a show with `seats`, holds that last `holdMin` logical minutes, and the times the scenario uses (logical clock, no real time). */
export const BOOKING = { seats: ["A1", "A2", "A3"], holdMin: 10, firstHoldAt: 0, lateGap: 1, confirmGap: 4, users: { first: "asha", second: "ravi", racers: ["u1", "u2"] } };
/** What the booking programs print, worked out from BOOKING: the first hold expires, so a late confirm fails and another user can hold and confirm the seat. */
export const bookingPlan = () => {
  const B = BOOKING, seat = B.seats[0], raceSeat = B.seats[1];
  const firstUntil = B.firstHoldAt + B.holdMin, lateAt = firstUntil + B.lateGap;
  const confirmAt = lateAt + B.confirmGap;
  if (B.lateGap <= 0 || B.confirmGap >= B.holdMin) throw new Error("booking: need lateGap > 0 and confirmGap < holdMin so the second hold is still live at its confirm");
  // the race seat is held at firstHoldAt and expires at firstUntil, so it is free again by confirmAt
  const raceHeld = confirmAt < firstUntil, freeAtEnd = B.seats.length - 1 - (raceHeld ? 1 : 0);
  if (raceHeld) throw new Error("booking: the race hold must have expired by the final count");
  return { seat, raceSeat, firstUntil, lateAt, confirmAt, freeAtEnd };
};

/** Expense sharing scenario in whole rupees (real systems store paise as integers, same code). `kind` picks the split strategy. */
export const SPLIT = {
  friends: ["Asha", "Ravi", "Meena"],
  expenses: [
    { payer: 0, total: 1000, kind: "equal" as const, data: [] as number[] },
    { payer: 1, total: 500, kind: "exact" as const, data: [100, 150, 250] },
    { payer: 2, total: 400, kind: "percent" as const, data: [50, 30, 20] },
  ],
  bad: [100, 150, 200],      // exact amounts that do not add to the 500 expense
  hard: [2, 2, 3, -3, -4],   // balances where greedy is not the fewest transfers
};
/** Shares of one expense in whole rupees. The leftover rupees after rounding down go one each to the first people, so shares always add up to the total. */
export const splitShares = (kind: "equal" | "exact" | "percent", total: number, n: number, data: number[]) => {
  let shares: number[];
  if (kind === "equal") shares = Array(n).fill(Math.floor(total / n));
  else if (kind === "percent") { if (data.reduce((a, b) => a + b, 0) !== 100) throw new Error("percents must add to 100"); shares = data.map((p) => Math.floor((total * p) / 100)); }
  else { if (data.reduce((a, b) => a + b, 0) !== total) throw new Error("exact amounts must add to the total"); return [...data]; }
  let left = total - shares.reduce((a, b) => a + b, 0);
  for (let i = 0; left > 0; i = (i + 1) % n, left--) shares[i]++;
  return shares;
};
/** Greedy settlement: repeatedly the largest creditor (ties: lowest index) receives from the largest debtor. At most n-1 transfers. */
export const settle = (net: number[]) => {
  const b = [...net], out: { from: number; to: number; amount: number }[] = [];
  for (;;) {
    let c = 0, d = 0;
    b.forEach((v, i) => { if (v > b[c]) c = i; if (v < b[d]) d = i; });
    if (b[c] === 0) return out;
    const amount = Math.min(b[c], -b[d]);
    b[c] -= amount; b[d] += amount; out.push({ from: d, to: c, amount });
  }
};
/** The true fewest transfers: people minus the most groups that each add up to zero (subset DP, fine for a handful of people). */
export const fewestTransfers = (net: number[]) => {
  const v = net.filter((x) => x !== 0), n = v.length, f = new Array(1 << n).fill(0), sum = (m: number) => v.reduce((a, x, i) => a + ((m >> i) & 1 ? x : 0), 0);
  for (let m = 1; m < 1 << n; m++) for (let s = m; s; s = (s - 1) & m) if (sum(s) === 0) f[m] = Math.max(f[m], 1 + f[m ^ s]);
  return n - f[(1 << n) - 1];
};
/** The expense scenario as the programs run it. */
export const splitPlan = () => {
  const n = SPLIT.friends.length, net = Array(n).fill(0);
  const shares = SPLIT.expenses.map((e) => splitShares(e.kind, e.total, n, e.data));
  SPLIT.expenses.forEach((e, k) => { net[e.payer] += e.total; shares[k].forEach((s, i) => { net[i] -= s; }); });
  return { shares, net, transfers: settle(net), hardGreedy: settle(SPLIT.hard).length, hardBest: fewestTransfers(SPLIT.hard) };
};

/** Elevator scenario: cars with a floor, requests that arrive one after another (cars have not moved yet), `up` is the direction the rider wants. */
export const ELEVATOR = {
  floors: 10,
  cars: [{ name: "A", floor: 0 }, { name: "B", floor: 8 }],
  requests: [{ floor: 3, up: true }, { floor: 2, up: false }, { floor: 2, up: true }, { floor: 9, up: false }],
};
/** The dispatch rule as the programs run it: nearest idle car, else the nearest car already moving in the rider's direction toward the floor (SCAN), else the nearest car, which queues the stop. Ties go to the lowest index. */
export const elevatorPlan = () => {
  type Car = { name: string; floor: number; dir: number; target: number; queued: number };
  const cars: Car[] = ELEVATOR.cars.map((c) => ({ name: c.name, floor: c.floor, dir: 0, target: c.floor, queued: 0 }));
  const nearest = (list: Car[], f: number) => list.reduce<Car | null>((b, c) => (b === null || Math.abs(c.floor - f) < Math.abs(b.floor - f) ? c : b), null);
  const lines = ELEVATOR.requests.map((r) => {
    const d = r.up ? 1 : -1;
    const idle = nearest(cars.filter((c) => c.dir === 0), r.floor);
    const scan = nearest(cars.filter((c) => c.dir === d && (d > 0 ? c.floor <= r.floor : c.floor >= r.floor)), r.floor);
    let car: Car, by: string;
    if (idle) { car = idle; by = "nearest idle"; car.dir = Math.sign(r.floor - car.floor); car.target = r.floor; }
    else if (scan) { car = scan; by = "scan"; car.target = d > 0 ? Math.max(car.target, r.floor) : Math.min(car.target, r.floor); }
    else { car = nearest(cars, r.floor)!; by = "nearest"; car.queued++; }
    return { car: car.name, by, line: `floor ${r.floor} ${r.up ? "up" : "down"} -> car ${car.name} (${by})` };
  });
  const dirName = (d: number) => (d > 0 ? "up" : d < 0 ? "down" : "idle");
  const state = (name: string) => { const c = cars.find((x) => x.name === name)!; return { floor: c.floor, dir: dirName(c.dir), target: c.target, queued: c.queued }; };
  return { lines, state, final: cars.map((c) => `car ${c.name}: floor ${c.floor}, ${dirName(c.dir)}, target ${c.target}, queued ${c.queued}`) };
};

/** LRU cache scenario: logical clock `t`, an entry lives `ttl` ticks from its last put. */
export const LRU = {
  capacity: 3, ttl: 5,
  ops: [
    { op: "put", k: "a", v: 1, t: 0 }, { op: "put", k: "b", v: 2, t: 1 }, { op: "put", k: "c", v: 3, t: 2 },
    { op: "get", k: "a", v: 0, t: 3 }, { op: "put", k: "d", v: 4, t: 4 }, { op: "get", k: "b", v: 0, t: 5 },
    { op: "get", k: "c", v: 0, t: 6 }, { op: "get", k: "a", v: 0, t: 7 }, { op: "put", k: "e", v: 5, t: 8 },
    { op: "put", k: "f", v: 6, t: 8 }, { op: "get", k: "c", v: 0, t: 9 },
  ] as { op: "put" | "get"; k: string; v: number; t: number }[],
};
/** What the LRU programs print, worked out with an array kept newest first (a different structure from the programs' list and map). Expiry is lazy: an entry that is past its time stays until it is read or becomes the eviction victim. */
export const lruPlan = () => {
  let order: { k: string; v: number; exp: number }[] = [];
  let stale: { staleHeld: string; putKey: string; victim: string } | null = null;
  const lines: string[] = []; let evicted = 0, expired = 0;
  for (const o of LRU.ops) {
    lines.push(o.op === "put" ? `put ${o.k}=${o.v} @${o.t}` : `get ${o.k} @${o.t}`);
    const i = order.findIndex((e) => e.k === o.k);
    if (o.op === "get") {
      if (i >= 0 && o.t >= order[i].exp) { order.splice(i, 1); expired++; lines.push(`  expired ${o.k}`); lines.push("  = miss"); }
      else if (i < 0) lines.push("  = miss");
      else { const [e] = order.splice(i, 1); order.unshift(e); lines.push(`  = ${e.v}`); }
    } else {
      if (i >= 0) order.splice(i, 1);
      else if (order.length === LRU.capacity) { const v = order.pop()!; const old = order.find((e) => o.t >= e.exp); if (old && !stale) stale = { staleHeld: old.k, putKey: o.k, victim: v.k }; evicted++; lines.push(`  evicted ${v.k}`); }
      order.unshift({ k: o.k, v: o.v, exp: o.t + LRU.ttl });
    }
  }
  lines.push(`evicted ${evicted}, expired ${expired}`, `newest first: ${order.map((e) => e.k).join(" ")}`);
  const evictions = lines.filter((l) => l.startsWith("  evicted ")).map((l) => l.slice(10));
  const expiries = lines.filter((l) => l.startsWith("  expired ")).map((l) => l.slice(10));
  if (!stale) throw new Error("lru: the scenario must evict a live entry while an expired one still holds a slot");
  return { lines, stale: stale as { staleHeld: string; putKey: string; victim: string }, evicted, expired, evictions, expiries, size: order.length, newest: order.map((e) => e.k) };
};
