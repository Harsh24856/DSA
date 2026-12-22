// Interactive walk-throughs for OS, DBMS and CN chapters (see flows-play.ts). Each one simulates the real mechanism on the
// learner's numbers: fork counts, a race between two threads, recovery from a log, a precedence graph, longest prefix match.
// Chapters that already have a lab (scheduling, Banker's, paging, disk, normalization, B+ tree, subnetting, TCP) are left out.
import { type PlayFlow } from "./flows-play-types.ts";
import type { Flow, FlowTone, GridStep, GridTable } from "./flows.ts";
import type { Subject } from "./types.ts";

const n0 = (x: number) => Math.round(x).toLocaleString("en-US");
const n1 = (x: number) => (Math.round(x * 10) / 10).toLocaleString("en-US");
const big = (x: number) => (x >= 1e15 ? `${x.toExponential(1).replace("e+", " x 10^")}` : x >= 1e12 ? `${n1(x / 1e12)} trillion` : x >= 1e9 ? `${n1(x / 1e9)} billion` : x >= 1e6 ? `${n1(x / 1e6)} million` : n0(x));

/* ---------- a race on count++ ---------- */
type Op = "lock" | "load" | "add" | "store" | "unlock";
function race(v: Record<string, number>): Flow {
  const k = v.k, slice = v.slice, locked = v.lock === 1;
  const prog: Op[] = Array.from({ length: k }, () => (locked ? ["lock", "load", "add", "store", "unlock"] : ["load", "add", "store"]) as Op[]).flat();
  const th = [{ name: "A", pc: 0, reg: 0, done: 0 }, { name: "B", pc: 0, reg: 0, done: 0 }];
  let count = 0, owner = -1, turn = 0;
  const tabs = (hot: number): GridTable[] => [
    { label: "threads", head: ["", "A", "B"], rows: [["register", th[0].reg, th[1].reg], ["increments", th[0].done, th[1].done]], tones: { [`0:${hot + 1}`]: "hot" } },
    { label: "shared count", rows: [[count]] },
  ];
  const steps: GridStep[] = [{ note: `Threads A and B each run count++ ${k} time${k > 1 ? "s" : ""}. count++ is three instructions: load count into a register, add 1, store it back.${locked ? " Each increment holds a mutex." : " There is no lock."} The scheduler switches thread after every ${slice} instruction${slice > 1 ? "s" : ""}.`, tables: tabs(-1) }];
  let blockedNote = "";
  for (let guard = 0; (th[0].pc < prog.length || th[1].pc < prog.length) && guard < 400; guard++) {
    const me = th[turn];
    if (me.pc >= prog.length) { turn = 1 - turn; continue; }
    const did: string[] = [];
    for (let s = 0; s < slice && me.pc < prog.length; s++) {
      const op = prog[me.pc];
      if (op === "lock") { if (owner !== -1 && owner !== turn) { did.push("blocked"); break; } owner = turn; did.push("takes the lock"); }
      if (op === "load") { me.reg = count; did.push(`loads count (${count}) into its register`); }
      if (op === "add") { me.reg += 1; did.push(`adds 1, so its register holds ${me.reg}`); }
      if (op === "store") { count = me.reg; me.done++; did.push(`stores ${count} back into count`); }
      if (op === "unlock") { owner = -1; did.push("releases the lock"); }
      me.pc++;
    }
    if (did.length === 1 && did[0] === "blocked") { blockedNote = `${me.name} finds the lock taken and waits. `; turn = 1 - turn; continue; }
    const shown = did.filter((d) => d !== "blocked");
    const lost = th[0].done + th[1].done > count;
    steps.push({ note: `${blockedNote}${me.name} ${shown.join(", ")}${did.includes("blocked") ? ", then finds the lock taken and waits" : ""}.`, tone: lost && did.some((d) => d.startsWith("stores")) ? "bad" : "hot", tables: tabs(turn) });
    blockedNote = "";
    turn = 1 - turn;
  }
  const want = 2 * k, ok = count === want;
  steps.push({ note: ok ? `count is ${count}, as expected: ${locked ? "the mutex makes load, add and store one indivisible step" : `with ${slice}-instruction slices each increment happened to finish before a switch`}.` : `count is ${count}, not ${want}: ${want - count} update${want - count > 1 ? "s were" : " was"} lost. Both threads loaded the same value, so one store overwrote the other. A mutex or an atomic increment fixes it.`, tone: ok ? "ok" : "bad", tables: tabs(-1) });
  return { kind: "grid", title: `Two threads, ${k} increments each, ${locked ? "with" : "no"} mutex`, steps };
}

/* =============================== DBMS =============================== */

/* ---------- why a DBMS: one fact stored once ---------- */
function redundancy(v: Record<string, number>): Flow {
  const cust = v.customers * 1000, orders = v.orders, copies = cust * orders;
  const bars = (a: number, b: number, tone?: FlowTone) => [{ label: "flat file", value: a, tone }, { label: "database", value: b, tone: b ? "ok" as const : undefined }];
  return { kind: "bars", title: `${n0(cust)} customers with ${orders} orders each`, max: copies, format: big, steps: [
    { note: `A flat order file stores the customer's address on every order line. A database keeps one customers table and refers to it by key.`, bars: bars(0, 0) },
    { note: `Flat file: ${n0(cust)} customers x ${orders} orders = ${big(copies)} copies of addresses.`, tone: "warn", bars: bars(copies, 0, "warn") },
    { note: `Database: ${big(cust)} addresses, one per customer, ${orders} times fewer.`, tone: "ok", bars: bars(copies, cust, "warn") },
    { note: `When one customer moves, the flat file must rewrite ${orders} lines; miss one, or crash halfway, and the file disagrees with itself. The database updates one row inside a transaction.`, tone: "bad", bars: bars(copies, cust, "bad") },
  ] };
}

/* =============================== CN =============================== */

/* ---------- encapsulation overhead ---------- */
const TCP_H = 20, IP_H = 20, ETH_H = 18;

/* ---------- longest prefix match ---------- */
const ROUTES: [prefix: string, len: number, hop: string][] = [["0.0.0.0", 0, "ISP"], ["10.0.0.0", 8, "core"], ["10.1.0.0", 16, "campus"], ["10.1.2.0", 24, "lab"], ["10.1.2.128", 25, "servers"]];
const ip = (s: string) => s.split(".").reduce((a, o) => a * 256 + Number(o), 0);
const matches = (dst: number, prefix: string, len: number) => len === 0 || Math.floor(dst / 2 ** (32 - len)) === Math.floor(ip(prefix) / 2 ** (32 - len));
function lpm(v: Record<string, number>): Flow {
  const dstS = `10.${v.b}.${v.c}.${v.d}`, dst = ip(dstS), head = ["route", "next hop", "match?"];
  const res = ROUTES.map(([p, len]) => matches(dst, p, len)), best = res.lastIndexOf(true);
  const rows = (k: number) => ROUTES.map(([p, len, hop], i) => [`${p}/${len}`, hop, i < k ? (res[i] ? "yes" : "no") : ""]);
  const steps: GridStep[] = [{ note: `A router gets a packet for ${dstS}. It compares the destination with every route's first n bits, where n is the prefix length.`, tables: [{ label: `to ${dstS}`, head, rows: rows(0) }] }];
  ROUTES.forEach(([p, len], i) => steps.push({ note: len === 0 ? "/0 compares no bits, so the default route matches everything." : `${p}/${len}: the first ${len} bits of ${dstS} ${res[i] ? "equal" : "differ from"} those of ${p}${res[i] ? ", a match" : ""}.`, tone: res[i] ? "ok" : "warn", tables: [{ label: `to ${dstS}`, head, rows: rows(i + 1), tones: { [`${i}:2`]: res[i] ? "ok" : "warn" } }] }));
  steps.push({ note: `${res.filter(Boolean).length} routes match; the longest, /${ROUTES[best][1]}, is the most specific, so the packet goes to ${ROUTES[best][2]}.`, tone: "ok", tables: [{ label: `to ${dstS}`, head, rows: rows(ROUTES.length), tones: { [String(best)]: "ok" } }] });
  return { kind: "grid", title: `Routing ${dstS}: to ${ROUTES[best][2]}`, steps };
}

export const PLAY: Record<string, PlayFlow> = {
  "os-play-race": { title: "A race on count++", knobs: [{ key: "k", label: "increments per thread", min: 1, max: 3, value: 2 }, { key: "slice", label: "instructions per turn", min: 1, max: 4, value: 1 }, { key: "lock", label: "mutex (0 off, 1 on)", min: 0, max: 1, value: 0 }], make: race },
  "dbms-play-redundancy": { title: "One fact stored once", knobs: [{ key: "customers", label: "customers (thousands)", min: 1, max: 100, value: 10 }, { key: "orders", label: "orders per customer", min: 1, max: 50, value: 20 }], make: redundancy },
  "cn-play-lpm": { title: "Longest prefix match", knobs: [{ key: "b", label: "second octet", min: 0, max: 3, value: 1 }, { key: "c", label: "third octet", min: 0, max: 3, value: 2 }, { key: "d", label: "fourth octet", min: 0, max: 255, value: 200 }], make: lpm },
};

/** Chapter id to its interactive walk-through, per subject. */
export const CS_PLAY: Record<"os" | "dbms" | "cn", Record<string, string>> = {
  os: { sync: "os-play-race", },
  dbms: { basics: "dbms-play-redundancy", },
  cn: { routing: "cn-play-lpm", },
};
/** The subject with each mapped chapter's `play` set; a chapter's own `play` wins. */
export const withPlay = (s: Subject, map: Record<string, string>): Subject => ({ ...s, chapters: s.chapters.map((c) => (c.play || !map[c.id] ? c : { ...c, play: map[c.id] })) });
