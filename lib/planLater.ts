// "Move" on the study plan: replays the moves stored in the patterns store over the generated plan.
// A move is the key `later:<ms>:<t|e|l>:<stream>:<day>:<item id>`: t moves that item and everything after it
// one study day on; e moves them one study day earlier, never before the day the move is made; l moves only that
// item to the end of its stream. Each stream moves alone, except that Gen AI waits for System Design's building
// blocks: moving one of those a day moves Gen AI with it.
import { ymd } from "./logic.ts";

export type S = "P" | "G" | "D";
export type Item = { t: string; u: string; g: string; k: string; cont: boolean; fin: boolean; w?: number };   // w: points of a pattern done that day (easy 1, medium 2, hard 3), never shown
export type Day = { d: string; k: string; items: Partial<Record<S, { h?: number; list: Item[] }>>; rev?: [string, string] };
export type Move = "t" | "e" | "l";
export type Op = { key: string; ms: number; type: Move; s: S; d: string; id: string };

export const itemId = (it: Item) => it.k || it.u;
export const laterKey = (type: Move, s: S, d: string, id: string) => `later:${Date.now()}:${type}:${s}:${d}:${id}`;

const REPLAN = Date.parse("2027-01-02T16:10:00+05:30");
/** Streams that got new dates, and when: their moves from before then belong to the old schedule and are ignored. */
const REPLANNED: Partial<Record<S, number>> = { P: REPLAN, G: REPLAN, D: REPLAN };

/** The System Design stage Gen AI waits for. */
export const BASICS = "Building blocks";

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
    return { key, ms: +ms, type: type as Move, s: s as S, d, id: id.join(":") };
  }).filter((o) => "tel".includes(o.type) && "PGD".includes(o.s) && o.ms >= (REPLANNED[o.s] ?? 0)).sort((a, b) => a.ms - b.ms);
}

/** The plan with every postpone applied, in the order they were made. */
export function applyLater(days: Day[], ops: Op[]): Day[] {
  if (!ops.length) return days;
  // days that can take overflow: anything but catch-up and revision days
  const open = days.filter((r) => r.k !== "catch" && r.k !== "revise").map((r) => r.d);
  const after = (d: string) => open.find((x) => x > d) ?? open.at(-1)!;
  const out = days.map((r) => ({ ...r, items: { ...r.items } }));
  const before = (d: string) => open.findLast((x) => x < d) ?? "";
  const at = new Map(out.map((r) => [r.d, r]));
  const basics = new Set(days.flatMap((r) => r.items.D?.list ?? []).filter((it) => it.g === BASICS).map(itemId));
  const hit = new Set<Op>();   // moves that found their item
  for (const s of ["P", "D", "G"] as S[]) {   // Gen AI after System Design, which it can follow
    const mine = ops.filter((o) => o.s === s || (s === "G" && o.type !== "l" && basics.has(o.id) && hit.has(o) && !days.some((r) => r.d === o.d && r.items.G)));   // Gen AI beside it already: it does not wait
    if (!mine.length) continue;
    // the stream's sessions in order; a session keeps its day even when emptied, so a later shift can fill it
    const ses = days.filter((r) => r.items[s]).map((r) => ({ d: r.d, h: r.items[s]!.h, list: [...r.items[s]!.list] }));
    const grow = () => { const d = after(ses.length ? ses.at(-1)!.d : days[0].d); if (ses.at(-1)?.d === d) return false; ses.push({ d, h: undefined, list: [] }); return true; };
    // puts these items on session m, and what was there on the next one, until nothing is pushed out
    const shift = (carry: Item[], m: number) => {
      for (; carry.length; m++) {
        if (m === ses.length && !grow()) { ses.at(-1)!.list.push(...carry); break; }
        const next = ses[m].list; ses[m].list = carry; carry = next;
      }
    };
    for (const o of mine) {
      const along = o.s !== s;   // Gen AI moving with a building block: everything after that day
      const j = ses.findIndex((x) => (along ? x.d > o.d && x.list.length : x.d === o.d && x.list.some((it) => itemId(it) === o.id)));
      if (j < 0) continue;   // the item has moved or the plan changed: nothing to do
      const p = along ? 0 : ses[j].list.findIndex((it) => itemId(it) === o.id);
      if (o.type === "e") {
        const made = ymd(new Date(o.ms)), prev = before(ses[j].d), to = prev > made ? prev : made;
        if (to >= ses[j].d || !at.has(to)) continue;   // already today
        hit.add(o);
        const from = ses[j], tail = from.list.splice(p);
        let n = ses.findIndex((x) => x.d >= to);
        if (ses[n].d !== to) ses.splice(n, 0, { d: to, h: undefined, list: [] });
        ses[n].list.push(...tail);
        n = ses.indexOf(from);
        if (s === "P") {   // the days after it fill up again within their limits
          const rest = ses.slice(n).flatMap((x) => x.list.splice(0));
          n--;
          ses.at(-1)!.list.push(...pack(rest, () => (++n < ses.length || grow() ? ses[n] : undefined)));
        } else for (; n + 1 < ses.length; n++) ses[n].list.push(...ses[n + 1].list.splice(0));
      } else if (o.type === "t" && s === "P") {
        const rest = [...ses[j].list.splice(p), ...ses.slice(j + 1).flatMap((x) => x.list.splice(0))];
        let m = j;
        const left = pack(rest, () => (++m < ses.length || grow() ? ses[m] : undefined));
        ses.at(-1)!.list.push(...left);
      } else if (o.type === "t") {
        hit.add(o);
        shift(ses[j].list.splice(p), j + 1);
      } else {
        const it = ses[j].list[p], w = ses.flatMap((x) => x.list).reduce((a, y) => a + (itemId(y) === o.id ? y.w ?? 0 : 0), 0);
        for (const x of ses) x.list = x.list.filter((y) => itemId(y) !== o.id);
        const last = ses.findLastIndex((x) => x.list.length);
        shift([{ ...it, cont: false, fin: true, ...(s === "P" && { w }) }], last + 1);
      }
    }
    for (const r of out) delete r.items[s];
    for (const x of ses) if (x.list.length) at.get(x.d)!.items[s] = { h: x.h, list: x.list };
  }
  return out;
}

/** The last day each stream has work. */
export const finishes = (days: Day[]) => {
  const f: Partial<Record<S, string>> = {};
  for (const r of days) for (const s of Object.keys(r.items) as S[]) f[s] = r.d;
  return f as Record<S, string>;
};

/** Days from this one on move themselves: what was not ticked on a past day is pushed on a day. */
export const AUTO_FROM = "2026-12-17";

/**
 * The items of a day's section still open when day `d` ended. Topic overviews, labs and the first half of a long
 * pattern have no tick to give, so they count as done when something else in the section was ticked by then, or,
 * on a day with nothing to tick, when any study tick was made that day (`worked`).
 */
function openItems(list: Item[], d: string, done: Record<string, { d: string }>, worked: boolean): Item[] {
  const ticked = (it: Item) => !!it.k && !!done[it.k] && done[it.k].d <= d;
  const can = list.filter((it) => it.k && it.fin);
  const rest = list.some(ticked) || (!can.length && worked);
  return list.filter((it) => !ticked(it) && (can.includes(it) || !rest));
}

/**
 * Every past day from `from` to before `today` gets a Tomorrow on each of its sections, from the first item not
 * ticked by the end of that day (`done` is the patterns store), one day at a time, so work left open keeps moving
 * on. An item ticked later stays on the day it had moved to. Later moves (`later`) are replayed in between, each
 * after the shifts of the days before it was made: it names the day the item was shown on then.
 */
export function autoShift(days: Day[], from: string, today: string, done: Record<string, { d: string }>, later: Op[] = []): { days: Day[]; moved: string[] } {
  const moved: string[] = [];
  const rest = [...later];
  const replay = (upTo?: string) => { const n = upTo ? rest.findIndex((o) => ymd(new Date(o.ms)) > upTo) : -1; days = applyLater(days, rest.splice(0, n < 0 ? rest.length : n)); };
  const worked = new Set(Object.entries(done).filter(([k]) => !/^(later|habit):/.test(k)).map(([, v]) => v.d));
  for (const d0 of days.map((r) => r.d)) {
    if (d0 < from || d0 >= today) continue;
    replay(d0);
    const r = days.find((x) => x.d === d0)!, items = { ...r.items }, ops: Op[] = [];
    for (const s of Object.keys(items) as S[]) {
      const { list } = items[s]!, open = openItems(list, d0, done, worked.has(d0));
      if (!open.length) continue;
      items[s] = { ...items[s], list: [...list.filter((it) => !open.includes(it)), ...open] };   // what is done stays on the day
      ops.push({ key: `auto:${d0}:${s}`, ms: 0, type: "t", s, d: d0, id: itemId(open[0]) });
    }
    if (!ops.length) continue;
    days = applyLater(days.map((x) => (x === r ? { ...r, items } : x)), ops);
    moved.push(d0);
  }
  replay();
  return { days, moved };
}
