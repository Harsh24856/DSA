// Gen AI slider walk-throughs, placed in modules by a `play` block; stage 4's registry, spread by stages/play.ts into PLAY_FLOWS.
import type { Flow, GridTable } from "../../other/flows.ts";
import { type PlayFlow } from "../../other/flows-play-types.ts";
import { seededRng } from "../rng.ts";
import { dot, rope, sinusoid } from "./s4.flows.ts";

// One unit-variance number per call (Box-Muller), so a dot product of d of them has spread sqrt(d).
const gauss = (rng: () => number) => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());
// The first d numbers of a fixed stream: a token's vector at d = 64 starts with its vector at d = 32.
const vec = (seed: string, d: number) => { const r = seededRng(seed); return Array.from({ length: d }, () => gauss(r)); };
const r2 = (x: number) => x.toFixed(2);

/* ---------- positions: only distance matters with RoPE ---------- */
const STARTS = [0, 7, 50, 300];
function ropeShift(v: Record<string, number>): Flow {
  const { gap, d } = v, q = vec("rope:q", d), k = vec("rope:k", d);
  const plain = dot(q, k), abs = STARTS.map((n) => dot(q.map((x, i) => x + sinusoid(n + gap, d)[i]), k.map((x, i) => x + sinusoid(n, d)[i])));
  const rot = STARTS.map((n) => dot(rope(q, n + gap), rope(k, n)));
  const T = (s: number[], tone: "ok" | "warn" | "hot"): GridTable => ({ head: ["q at", "k at", "score"], rows: STARTS.map((n, i) => [n + gap, n, r2(s[i])]), tones: { ":2": tone } });
  const spread = Math.max(...abs) - Math.min(...abs);
  return { kind: "grid", title: `One query and one key, ${gap} apart, d = ${d}`, steps: [
    { note: `No position at all: the score is ${r2(plain)} wherever the pair sits, and at any distance too. Attention alone cannot see order.`, tone: "warn", tables: [T(STARTS.map(() => plain), "warn")] },
    { note: `Sinusoidal position vectors added to the vectors: the score now changes with where the pair sits, by up to ${r2(spread)}, though the gap is the same.`, tone: "hot", tables: [T(abs, "hot")] },
    { note: `RoPE: rotate q by its position and k by its own. The score is ${r2(rot[0])} at every start: it depends only on the gap, ${gap}. Move the gap slider and it changes.`, tone: "ok", tables: [T(rot, "ok")] },
  ] };
}

/* ---------- multi-head: grouped-query attention shrinks the KV cache ---------- */
export const KV_SHAPE = { layers: 32, headDim: 128, bytes: 2 };
export const kvGB = (heads: number, tokens: number) => (2 * KV_SHAPE.layers * heads * KV_SHAPE.headDim * tokens * KV_SHAPE.bytes) / 1e9;
function gqaCache(v: Record<string, number>): Flow {
  const { kv, g, ctx } = v, H = kv * g, tokens = ctx * 1024;
  const mha = kvGB(H, tokens), yours = kvGB(kv, tokens), mqa = kvGB(1, tokens);
  const bars = (show: number) => [{ label: `MHA, ${H}`, value: mha, tone: "warn" as const }, { label: `GQA, ${kv}`, value: show > 1 ? yours : 0, tone: "hot" as const }, { label: "MQA, 1", value: show > 2 ? mqa : 0, tone: "ok" as const }];
  return { kind: "bars", title: `KV cache, one ${tokens.toLocaleString("en-US")} token sequence`, format: (x) => (x ? `${x.toFixed(2)} GB` : ""), steps: [
    { note: `${H} query heads, each with its own K and V head: ${mha.toFixed(2)} GB. Example shape: ${KV_SHAPE.layers} layers, head size ${KV_SHAPE.headDim}, ${KV_SHAPE.bytes} bytes a number.`, tone: "warn", bars: bars(1) },
    { note: g === 1 ? "One query head per K, V head is plain multi-head attention: no saving." : `Share each K, V head among ${g} query heads: ${kv} K, V heads, ${g} times smaller at ${yours.toFixed(2)} GB. Every query head keeps its own Q.`, tone: "hot", bars: bars(2) },
    { note: `One K, V head for all (multi-query): ${mqa.toFixed(2)} GB, the smallest, but quality can drop. Grouped-query sits in between.`, tone: "ok", bars: bars(3) },
  ] };
}

/* ---------- the block: where the weights live ---------- */
function ffnShare(v: Record<string, number>): Flow {
  const { d, m } = v, attn = 4 * d * d, ffn = 2 * m * d * d, norm = 2 * d, tot = attn + ffn + norm;
  const fmt = (x: number) => (!x ? "" : x >= 1e6 ? `${(x / 1e6).toFixed(1)}M` : `${(x / 1e3).toFixed(1)}K`);
  const bars = (s: number) => [{ label: "attention", value: attn, tone: "hot" as const }, { label: "FFN", value: s > 1 ? ffn : 0, tone: "ok" as const }, { label: "2 norms", value: s > 2 ? norm : 0 }];
  return { kind: "bars", title: `Weights in one block, d = ${d}`, format: fmt, steps: [
    { note: `Attention has four ${d} by ${d} matrices (Q, K, V, O): 4d squared = ${attn.toLocaleString("en-US")} weights.`, bars: bars(1) },
    { note: `The FFN widens each token to ${m}d = ${(m * d).toLocaleString("en-US")} and comes back: 2 x ${m} x d squared = ${ffn.toLocaleString("en-US")}.`, tone: "ok", bars: bars(2) },
    { note: `The two RMSNorms add only ${norm.toLocaleString("en-US")} scales. The FFN holds ${Math.round((100 * ffn) / tot)}% of this block's weights.`, tone: ffn > attn ? "ok" : "warn", bars: bars(3) },
  ] };
}

export const PLAY_4: Record<string, PlayFlow> = {
  "s4-rope-shift": {
    title: "Absolute positions against RoPE",
    knobs: [{ key: "gap", label: "Distance between the tokens", min: 0, max: 16, value: 3 }, { key: "d", label: "Head size d", min: 2, max: 16, step: 2, value: 8 }],
    make: ropeShift,
  },
  "s4-gqa-cache": {
    title: "Sharing keys and values between heads",
    knobs: [{ key: "kv", label: "K, V heads", min: 1, max: 16, value: 8 }, { key: "g", label: "Query heads per K, V head", min: 1, max: 8, value: 4 }, { key: "ctx", label: "Context", min: 1, max: 128, value: 8, unit: "K tokens" }],
    make: gqaCache,
  },
  "s4-ffn-share": {
    title: "Where a block's weights live",
    knobs: [{ key: "d", label: "Model width d", min: 256, max: 8192, step: 256, value: 4096 }, { key: "m", label: "FFN width, times d", min: 1, max: 8, step: 0.5, value: 4 }],
    make: ffnShare,
  },
};
