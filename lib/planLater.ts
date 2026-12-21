// "Later" on the study plan: replays the postpones stored in the patterns store over the generated plan.
// A postpone is the key `later:<ms>:<t|l>:<stream>:<day>:<item id>`: t moves that item and everything after it
// in the same stream one study day on; l moves only that item to the end of its stream. Streams never mix.
import { ymd } from "./logic.ts";

export type S = "P" | "G" | "D";
export type Item = { t: string; u: string; g: string; k: string; cont: boolean; fin: boolean };
export type Day = { d: string; k: string; items: Partial<Record<S, { h?: number; list: Item[] }>>; rev?: [string, string] };
export type Op = { key: string; ms: number; type: "t" | "l"; s: S; d: string; id: string };

export const itemId = (it: Item) => it.k || it.u;
export const laterKey = (type: "t" | "l", s: S, d: string, id: string) => `later:${Date.now()}:${type}:${s}:${d}:${id}`;

export function parseOps(keys: string[]): Op[] {
  return keys.filter((k) => k.startsWith("later:")).map((key) => {
    const [, ms, type, s, d, ...id] = key.split(":");
    return { key, ms: +ms, type: type as "t" | "l", s: s as S, d, id: id.join(":") };
  }).filter((o) => (o.type === "t" || o.type === "l") && "PGD".includes(o.s)).sort((a, b) => a.ms - b.ms);
}

/** The plan with every postpone applied, in the order they were made. */
export function applyLater(days: Day[], ops: Op[]): Day[] {
  if (!ops.length) return days;
  // days that can take overflow: anything but catch-up and revision days
  const open = days.filter((r) => r.k !== "catch" && r.k !== "revise").map((r) => r.d);
  const after = (d: string) => open.find((x) => x > d) ?? open.at(-1)!;
  const out = days.map((r) => ({ ...r, items: { ...r.items } }));
  const at = new Map(out.map((r) => [r.d, r]));
  for (const s of ["P", "G", "D"] as S[]) {
    const mine = ops.filter((o) => o.s === s);
    if (!mine.length) continue;
    // the stream's sessions in order; a session keeps its day even when emptied, so a later shift can fill it
    const ses = days.filter((r) => r.items[s]).map((r) => ({ d: r.d, h: r.items[s]!.h as number | undefined, list: [...r.items[s]!.list] }));
    const grow = () => { const d = after(ses.length ? ses.at(-1)!.d : days[0].d); if (ses.at(-1)?.d === d) return false; ses.push({ d, h: undefined, list: [] }); return true; };
    for (const o of mine) {
      const j = ses.findIndex((x) => x.d === o.d && x.list.some((it) => itemId(it) === o.id));
      if (j < 0) continue;   // the item has moved or the plan changed: nothing to do
      const p = ses[j].list.findIndex((it) => itemId(it) === o.id);
      if (o.type === "t") {
        let carry = ses[j].list.slice(p); ses[j].list = ses[j].list.slice(0, p);
        for (let m = j + 1; carry.length; m++) {
          if (m === ses.length && !grow()) { ses.at(-1)!.list.push(...carry); break; }
          const next = ses[m].list; ses[m].list = carry; carry = next;
        }
      } else {
        const it = ses[j].list[p];
        for (const x of ses) x.list = x.list.filter((y) => itemId(y) !== o.id);
        let last = ses.findLastIndex((x) => x.list.length);
        if (last === ses.length - 1 && !grow()) last--;
        ses[last + 1].list.push({ ...it, cont: false, fin: true });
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
