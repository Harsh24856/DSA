// One meaning per colour, everywhere: the thing being looked at, what is still in play, what is finished, the answer,
// and what is ruled out.
import type { Tone } from "@/lib/diagram";
import type { FlowTone } from "@/lib/other/flows";

const mix = (pct: number, c: string) => `color-mix(in oklab, ${c} ${pct}%, var(--card))`;
type Paint = { fill: string; text: string; edge: string; op?: number };
export const PAINT: Record<Tone | "none", Paint> = {
  none: { fill: "var(--card)", text: "var(--ink)", edge: "var(--line-strong)" },
  active: { fill: "var(--accent)", text: "var(--accent-ink)", edge: "var(--accent)" },
  window: { fill: mix(20, "var(--accent)"), text: "var(--ink)", edge: mix(55, "var(--accent)") },
  done: { fill: "var(--surface-2)", text: "var(--muted)", edge: "var(--surface-2)" },
  found: { fill: mix(24, "var(--easy)"), text: "var(--ink)", edge: "var(--easy)" },
  bad: { fill: mix(20, "var(--hard)"), text: "var(--ink)", edge: "var(--hard)" },
  muted: { fill: "var(--card)", text: "var(--muted)", edge: "var(--line)", op: 0.45 },
};
export const paint = (t?: Tone) => PAINT[t ?? "none"];
export const WIRE: Record<Tone | "none", string> = { none: "var(--line-strong)", active: "var(--accent)", window: "var(--accent)", done: "var(--line-strong)", found: "var(--easy)", bad: "var(--hard)", muted: "var(--line)" };
const MEANS: [Tone, string][] = [["active", "Looking at now"], ["window", "Still in play"], ["done", "Finished"], ["found", "Answer so far"], ["bad", "Ruled out"]];
/** The key for the tones a picture really uses. */
export const legendOf = (used: Set<string>, words: Partial<Record<Tone, string>> = {}): [string, string][] =>
  MEANS.filter(([t]) => used.has(t)).map(([t, m]) => [t === "done" ? "var(--line-strong)" : t === "window" || t === "found" || t === "bad" ? PAINT[t].edge : PAINT[t].fill, words[t] ?? m]);

export const FLOW: Record<FlowTone, string> = { ok: "var(--easy)", bad: "var(--hard)", warn: "var(--medium)", hot: "var(--accent)" };
export const flowPaint = (t?: FlowTone): Paint => (t ? { fill: mix(18, FLOW[t]), text: "var(--ink)", edge: FLOW[t] } : { fill: "var(--card)", text: "var(--ink)", edge: "var(--line)" });
