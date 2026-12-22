// Stage 10 (Frontier) slider walk-throughs, placed in modules by a `play` block. Every number is computed here or in s10.calc.ts.
import type { Flow } from "../../other/flows.ts";
import { PlayError, type PlayFlow } from "../../other/flows-play-types.ts";
import { B, MOE, moeCount, n0, pct, patchTokens, tiledTokens } from "./s10.calc.ts";

// mixture-of-experts: experts and top-k against total and active parameters
function moe(v: Record<string, number>): Flow {
  const { experts, topK } = v;
  if (topK > experts) throw new PlayError(`Top-${topK} needs at least ${topK} experts.`);
  const m = moeCount({ ...MOE, experts, topK }), dense = moeCount({ ...MOE, experts: 1, topK: 1 });
  const bars = (a: number, b: number) => [{ label: "stored (total)", value: a / 1e9, tone: "warn" as const }, { label: "used per token", value: b / 1e9, tone: "ok" as const }];
  return { kind: "bars", title: `${experts} experts, top-${topK}`, format: (x) => `${x.toFixed(1)}B`, steps: [
    { note: `The dense version of this model has one FFN per layer: ${B(dense.total)} parameters, all used by every token.`, bars: bars(dense.total, dense.active) },
    { note: `With ${experts} expert FFNs per layer the model stores ${B(m.total)}, ${(m.total / dense.total).toFixed(1)} times as much. All of it must sit in GPU memory.`, tone: "warn", bars: bars(m.total, dense.active) },
    { note: `Each token runs only ${topK} expert${topK > 1 ? "s" : ""} plus the shared attention and embeddings: ${B(m.active)} active, ${pct(m.ratio)} of the total. Compute per token follows the active count, memory the total.`, tone: "ok", bars: bars(m.total, m.active) },
  ] };
}

// vision-language: image size and patch size against visual tokens
function patches(v: Record<string, number>): Flow {
  const { w, h, patch } = v, plain = patchTokens(w, h, patch), tiled = tiledTokens(w, h, 448, patch), small = patchTokens(Math.round(w / 2), Math.round(h / 2), patch);
  const bars = (a: number, b: number, c: number) => [{ label: "whole image", value: a, tone: "hot" as const }, { label: "tiles of 448", value: b, tone: "warn" as const }, { label: "half size", value: c, tone: "ok" as const }];
  return { kind: "bars", title: `${w} x ${h} image, ${patch} px patches`, format: n0, steps: [
    { note: `Patches of ${patch} × ${patch}: ${Math.floor(w / patch)} across and ${Math.floor(h / patch)} down, ${n0(plain)} visual tokens. Each one costs like a text token.`, tone: "hot", bars: bars(plain, 0, 0) },
    { note: `Many models cut a big image into 448 tiles plus one small overview tile, so each tile is seen at the encoder's size: ${n0(tiled)} tokens.`, tone: "warn", bars: bars(plain, tiled, 0) },
    { note: `Halve both sides first and the whole image costs ${n0(small)} tokens, about a quarter, because tokens grow with area. Resize to the smallest size that still answers the question.`, tone: "ok", bars: bars(plain, tiled, small) },
  ] };
}

export const PLAY_10: Record<string, PlayFlow> = {
  "s10-moe": { title: "Experts against parameters", knobs: [
    { key: "experts", label: "Experts per layer", min: 1, max: 64, step: 1, value: 8 },
    { key: "topK", label: "Experts per token (top-k)", min: 1, max: 8, step: 1, value: 2 }], make: moe },
  "s10-patches": { title: "Image size against visual tokens", knobs: [
    { key: "w", label: "Width (px)", min: 224, max: 2240, step: 112, value: 1344 },
    { key: "h", label: "Height (px)", min: 224, max: 2240, step: 112, value: 896 },
    { key: "patch", label: "Patch size (px)", min: 14, max: 28, step: 2, value: 14 }], make: patches },
};
