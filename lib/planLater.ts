// "Later" on the study plan: replays the postpones stored in the patterns store over the generated plan.
// A postpone is the key `later:<ms>:<t|l>:<stream>:<day>:<item id>`: t moves that item and everything after it
// one study day on; l moves only that item to the end of its stream. Patterns are a line of their own; Gen AI and
// System Design are one line, one after the other, so a late Gen AI topic pushes System Design on instead of
// landing on the same day as it.
import { ymd } from "./logic.ts";

export type S = "P" | "G" | "D";
export type Item = { t: string; u: string; g: string; k: string; cont: boolean; fin: boolean; w?: number };   // w: points of a pattern done that day (easy 1, medium 2, hard 3), never shown
export type Day = { d: string; k: string; items: Partial<Record<S, { h?: number; list: Item[] }>>; rev?: [string, string] };
export type Op = { key: string; ms: number; type: "t" | "l"; s: S; d: string; id: string };

export const itemId = (it: Item) => it.k || it.u;
export const laterKey = (type: "t" | "l", s: S, d: string, id: string) => `later:${Date.now()}:${type}:${s}:${d}:${id}`;

/** Streams that got new dates, and when: their moves from before then belong to the old schedule and are ignored. */
const REPLANNED: Partial<Record<S, number>> = { P: Date.parse("2026-12-21T12:54:00+05:30"), G: Date.parse("2026-12-24T18:50:00+05:30"), D: Date.parse("2026-12-24T18:50:00+05:30") };

/** Points of patterns a day of `h` hours takes, one per 45 minutes. Same rule as cap in docs/plan/schedule.py. */
export const cap = (h = 3) => (h >= 5 ? 4 : Math.max(1, Math.min(3, Math.floor((h * 4) / 3))));

/** Packs pattern sessions into days, from the first one, within each day's limit: a pattern starts only on a day it fits in, or alone. */
export function pack(list: Item[], next: () => { h?: number; list: Item[] } | undefined) {
  const todo: (Item & { w: number })[] = [];
  for (const it of list) {
    const last = todo.at(-1);
    if (last && it.cont && itemId(last) === itemId(it)) last.w += it.w ?? 0; else todo.push({ ...it, w: it.w ?? 0 });
  }
  while (todo.length) {
    const day = next();
    if (!day) return todo;
    let room = cap(day.h);
    while (todo.length && room) {
      const it = todo[0], n = Math.min(it.w, room), fin = n === it.w;
      if (day.list.length && (!fin || n === 3)) break;
      day.list.push({ ...it, w: n, fin });
      room -= n;
      if (fin) todo.shift(); else { it.w -= n; it.cont = true; }
      if (n === 3) break;   // nothing beside a hard one
    }
  }
  return todo;
}

export function parseOps(keys: string[]): Op[] {
  return keys.filter((k) => k.startsWith("later:")).map((key) => {
    const [, ms, type, s, d, ...id] = key.split(":");
    return { key, ms: +ms, type: type as "t" | "l", s: s as S, d, id: id.join(":") };
  }).filter((o) => (o.type === "t" || o.type === "l") && "PGD".includes(o.s) && o.ms >= (REPLANNED[o.s] ?? 0)).sort((a, b) => a.ms - b.ms);
}

/** The plan with every postpone applied, in the order they were made. */
export function applyLater(days: Day[], ops: Op[]): Day[] {
  if (!ops.length) return days;
  // days that can take overflow: anything but catch-up and revision days
  const open = days.filter((r) => r.k !== "catch" && r.k !== "revise").map((r) => r.d);
  const after = (d: string) => open.find((x) => x > d) ?? open.at(-1)!;
  const out = days.map((r) => ({ ...r, items: { ...r.items } }));
  const at = new Map(out.map((r) => [r.d, r]));
  for (const line of [["P"], ["G", "D"]] as S[][]) {
    const mine = ops.filter((o) => line.includes(o.s));
    if (!mine.length) continue;
    const of = new Map<string, S>();   // which stream an item is from
    for (const r of days) for (const s of line) for (const it of r.items[s]?.list ?? []) of.set(itemId(it), s);
    // the line's sessions in order; a session keeps its day even when emptied, so a later shift can fill it
    const ses = days.filter((r) => line.some((s) => r.items[s])).map((r) => ({ d: r.d, h: line.map((s) => r.items[s]?.h).find((h) => h), list: line.flatMap((s) => r.items[s]?.list ?? []) }));
    const grow = () => { const d = after(ses.length ? ses.at(-1)!.d : days[0].d); if (ses.at(-1)?.d === d) return false; ses.push({ d, h: undefined, list: [] }); return true; };
    // puts these items on session m, and what was there on the next one, until nothing is pushed out
    const shift = (carry: Item[], m: number) => {
      for (; carry.length; m++) {
        if (m === ses.length && !grow()) { ses.at(-1)!.list.push(...carry); break; }
        const next = ses[m].list; ses[m].list = carry; carry = next;
      }
    };
    for (const o of mine) {
      const j = ses.findIndex((x) => x.d === o.d && x.list.some((it) => itemId(it) === o.id));
      if (j < 0) continue;   // the item has moved or the plan changed: nothing to do
      const p = ses[j].list.findIndex((it) => itemId(it) === o.id);
      if (o.type === "t" && o.s === "P") {
        const rest = [...ses[j].list.splice(p), ...ses.slice(j + 1).flatMap((x) => x.list.splice(0))];
        let m = j;
        const left = pack(rest, () => (++m < ses.length || grow() ? ses[m] : undefined));
        ses.at(-1)!.list.push(...left);
      } else if (o.type === "t") {
        shift(ses[j].list.splice(p), j + 1);
      } else {
        const it = ses[j].list[p], w = ses.flatMap((x) => x.list).reduce((a, y) => a + (itemId(y) === o.id ? y.w ?? 0 : 0), 0);
        for (const x of ses) x.list = x.list.filter((y) => itemId(y) !== o.id);
        const last = ses.findLastIndex((x) => x.list.some((y) => of.get(itemId(y)) === o.s));
        shift([{ ...it, cont: false, fin: true, ...(o.s === "P" && { w }) }], last + 1);
      }
    }
    for (const r of out) for (const s of line) delete r.items[s];
    for (const x of ses) for (const s of line) {
      const list = x.list.filter((it) => of.get(itemId(it)) === s);
      if (list.length) at.get(x.d)!.items[s] = { h: x.h, list };
    }
  }
  return out;
}

/** The last day each stream has work. */
export const finishes = (days: Day[]) => {
  const f: Partial<Record<S, string>> = {};
  for (const r of days) for (const s of Object.keys(r.items) as S[]) f[s] = r.d;
  return f as Record<S, string>;
};

/** Days from this one on move themselves: a past day with plan work and no click at all is pushed on a day. */
export const AUTO_FROM = "2026-12-17";

/**
 * Every past day from `from` to before `today` on which nothing was clicked (`active` holds the dates with any
 * tick, Later move or habit tick) gets a Tomorrow on each of its streams, from its first item, one day at a time,
 * so idle days in a row keep pushing the same work on. Later moves (`later`) are replayed in between, each after
 * the shifts of the days before it was made: it names the day the item was shown on then.
 */
export function autoShift(days: Day[], from: string, today: string, active: Set<string>, later: Op[] = []): { days: Day[]; moved: string[] } {
  const moved: string[] = [];
  const rest = [...later];
  const replay = (upTo?: string) => { const n = upTo ? rest.findIndex((o) => ymd(new Date(o.ms)) > upTo) : -1; days = applyLater(days, rest.splice(0, n < 0 ? rest.length : n)); };
  for (const d0 of days.map((r) => r.d)) {
    if (d0 < from || d0 >= today || active.has(d0)) continue;
    replay(d0);
    const r = days.find((x) => x.d === d0)!;
    const ops = (Object.keys(r.items) as S[]).map((s): Op => ({ key: `auto:${d0}:${s}`, ms: 0, type: "t", s, d: d0, id: itemId(r.items[s]!.list[0]) }));
    if (!ops.length) continue;
    days = applyLater(days, ops);
    moved.push(d0);
  }
  replay();
  return { days, moved };
}
