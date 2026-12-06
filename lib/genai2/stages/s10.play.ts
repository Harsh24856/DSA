// Stage 10 (Frontier) slider walk-throughs, placed in modules by a `play` block. Every number is computed here or in s10.calc.ts.
import type { Flow } from "../../other/flows.ts";
import { PlayError, type PlayFlow } from "../../other/flows-play-types.ts";
import { anyRight, B, majority, MOE, moeCount, n0, pct, patchTokens, r2, tiledTokens } from "./s10.calc.ts";

// reasoning-models: majority vote against a perfect checker
function vote(v: Record<string, number>): Flow {
  const p = v.p / 100, { n } = v;
  if (n % 2 === 0) throw new PlayError("Pick an odd number of samples, so a vote cannot tie.");
  const one = p, maj = majority(p, n), best = anyRight(p, n);
  const bars = (a: number, b: number, c: number) => [{ label: "1 sample", value: a, tone: "warn" as const }, { label: "majority vote", value: b, tone: "hot" as const }, { label: "with checker", value: c, tone: "ok" as const }];
  return { kind: "bars", title: `${n} samples, each right ${v.p}% of the time`, format: (x) => pct(x), max: 1, steps: [
    { note: `One sample is right with chance ${r2(p)}. Assume the wrong answers all agree, the worst case for voting.`, bars: bars(one, 0, 0) },
    { note: `Majority of ${n}: right when more than ${Math.floor(n / 2)} samples are. That is ${pct(maj, 1)}. ${p > 0.5 ? "Above one half, voting amplifies the right answer." : p < 0.5 ? "Below one half, voting amplifies the wrong answer: worse than one sample." : "At exactly one half, voting changes nothing."}`, tone: p >= 0.5 ? "hot" : "bad", bars: bars(one, maj, 0) },
    { note: `With a checker that always spots a right answer (unit tests, a proof checker), you need just one right sample in ${n}: ${pct(best, 1)}. The cost in both cases is ${n} times the tokens.`, tone: "ok", bars: bars(one, maj, best) },
  ] };
}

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
  "s10-vote": { title: "Voting against a checker", knobs: [
    { key: "p", label: "One sample right (%)", min: 10, max: 95, step: 5, value: 60 },
    { key: "n", label: "Samples", min: 1, max: 31, step: 2, value: 5 }], make: vote },
  "s10-moe": { title: "Experts against parameters", knobs: [
    { key: "experts", label: "Experts per layer", min: 1, max: 64, step: 1, value: 8 },
    { key: "topK", label: "Experts per token (top-k)", min: 1, max: 8, step: 1, value: 2 }], make: moe },
  "s10-patches": { title: "Image size against visual tokens", knobs: [
    { key: "w", label: "Width (px)", min: 224, max: 2240, step: 112, value: 1344 },
    { key: "h", label: "Height (px)", min: 224, max: 2240, step: 112, value: 896 },
    { key: "patch", label: "Patch size (px)", min: 14, max: 28, step: 2, value: 14 }], make: patches },
};
