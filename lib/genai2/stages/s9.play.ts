// Stage 9 (Production) slider walk-throughs, placed in modules by a `play` block. Every number is computed here or in s9.calc.ts.
import type { Flow } from "../../other/flows.ts";
import { PlayError, type PlayFlow } from "../../other/flows-play-types.ts";
import { ROLL, continuous, decodeCeiling, effBits, GPU, mean, n0, pct, quantGB, relErr, staticSpans, WEIGHTS } from "./s9.calc.ts";

// batching-engines: static against continuous batching on a mix of short and long requests
const MIX = { n: 16, short: 40 };
const mixLens = (every: number, long: number) => Array.from({ length: MIX.n }, (_, i) => (i % every === every - 1 ? long : MIX.short));
function batching(v: Record<string, number>): Flow {
  const { slots, long, every } = v, lens = mixLens(every, long);
  const st = staticSpans(lens, slots), co = continuous(lens, slots);
  const endS = Math.max(...st.map((s) => s[1])), endC = Math.max(...co.map((s) => s[1]));
  const mS = mean(st.map((s) => s[1])), mC = mean(co.map((s) => s[1]));
  const shortS = mean(st.filter((_, i) => lens[i] === MIX.short).map((s) => s[1])), shortC = mean(co.filter((_, i) => lens[i] === MIX.short).map((s) => s[1]));
  const work = lens.reduce((a, b) => a + b, 0), busy = (end: number) => work / (end * slots);
  const f = (x: number) => `${n0(x)} steps`;
  const bars = (a: number, b: number) => [{ label: "static", value: a, tone: "warn" as const }, { label: "continuous", value: b, tone: "ok" as const }];
  return { kind: "bars", title: `${MIX.n} requests on ${slots} slots: 1 in ${every} is ${long} tokens`, format: f, steps: [
    { note: `Static batching takes ${slots} requests at a time and starts the next batch only when the longest one ends: ${f(endS)} in all. Slots are busy ${pct(busy(endS))} of the time.`, tone: "warn", bars: bars(endS, endS) },
    { note: `Continuous batching puts a waiting request into a slot the step it frees: ${f(endC)}, slots busy ${pct(busy(endC))}. Same GPU, same requests.`, tone: "ok", bars: bars(endS, endC) },
    { note: `What users feel: a ${MIX.short} token request finishes after ${f(shortS)} on average with static batches, ${f(shortC)} with continuous. Overall average finish: ${f(mS)} against ${f(mC)}. Short requests stop waiting for long ones.`, tone: "hot", bars: bars(shortS, shortC) },
  ] };
}

// quantisation: bits and group size against memory, the decode speed limit and rounding error
function quantPlay(v: Record<string, number>): Flow {
  const { params, bits, group } = v, gb = quantGB(params, bits, group), base = quantGB(params, 16);
  if (gb > GPU.mem * 8) throw new PlayError(`${gb.toFixed(0)} GB of weights would need more than 8 GPUs of ${GPU.mem} GB. Pick fewer parameters or fewer bits.`);
  const err = relErr(WEIGHTS, bits, group), errT = relErr(WEIGHTS, bits, WEIGHTS.length), gpus = Math.ceil(gb / (GPU.mem * 0.9));
  const f = (x: number) => `${x.toFixed(x < 10 ? 1 : 0)} GB`;
  const bars = (b: number) => [{ label: "16-bit", value: base, tone: "warn" as const }, { label: `${bits}-bit`, value: b, tone: "ok" as const }];
  return { kind: "bars", title: `${params}B parameters, ${bits}-bit, groups of ${group}`, format: f, steps: [
    { note: `In 16-bit the weights take ${params} × 2 = ${f(base)}. Each decode step reads all of them.`, tone: "warn", bars: bars(base) },
    { note: `${bits} bits a weight plus one 16-bit scale per ${group} weights is ${effBits(bits, group).toFixed(3)} bits: ${f(gb)}, ${(base / gb).toFixed(1)} times smaller. That needs ${gpus} GPU${gpus > 1 ? "s" : ""} of ${GPU.mem} GB, and raises the decode limit from ${n0(decodeCeiling(base))} to ${n0(decodeCeiling(gb))} tokens a second.`, tone: "ok", bars: bars(gb) },
    { note: `The price is rounding error. On a sample layer with a few outliers, the error is ${pct(err, 1)} of the weights' size with groups of ${group}, and ${pct(errT, 1)} with one scale for the whole layer. ${bits <= 3 ? "Below 4 bits errors grow fast; such models need careful methods and evals." : "Smaller groups keep each outlier's damage local."}`, tone: bits <= 3 ? "bad" : "hot", bars: bars(gb) },
  ] };
}

// observability-rollouts: canary size against how fast a bad change shows, and how many users it hurts
export const BASE_BAD = 0.02;
// minutes until the extra bad answers reach 3 standard deviations of the normal count
export const detectMin = (perMin: number, share: number, extra: number, base = BASE_BAD) => (9 * base) / (extra * extra * perMin * share);
function rollout(v: Record<string, number>): Flow {
  const share = v.share / 100, extra = v.extra / 100, per = ROLL.perMin, win = v.win;
  const stat = detectMin(per, share, extra), statFull = detectMin(per, 1, extra);
  const m = Math.max(win, stat), mFull = Math.max(win, statFull);
  if (m > 24 * 60) throw new PlayError(`At ${v.share}%, it would take ${n0(m / 60)} hours to see a change this small. Raise the canary share.`);
  const hurt = per * share * m * extra, hurtFull = per * mFull * extra;
  const t = (x: number) => (x >= 60 ? `${(x / 60).toFixed(1)} h` : `${x.toFixed(x < 10 ? 1 : 0)} min`);
  const bars = (a: number, b: number) => [{ label: "everyone at once", value: a, tone: "bad" as const }, { label: `${v.share}% canary`, value: b, tone: "ok" as const }];
  return { kind: "bars", title: `${v.share}% canary, +${v.extra} points bad, ${win} min alert window`, format: (x) => n0(x), steps: [
    { note: `${n0(per)} requests a minute; normally ${BASE_BAD * 100}% of answers get flagged and the new version adds ${v.extra} points. Your alerts look at ${win} minute windows, and a gap must reach about 3 standard deviations to count.`, bars: bars(0, 0) },
    { note: `On ${v.share}% of traffic the gap becomes clear after ${t(stat)} of data, so you know after ${t(m)}. On all traffic: ${t(statFull)} of data, known after ${t(mFull)}.`, tone: "warn", bars: bars(0, 0) },
    { note: `Extra bad answers before rollback: about ${n0(hurtFull)} sent to everyone, ${n0(hurt)} with the canary. ${stat >= win ? "The canary is so small that waiting for enough data sets the pace; any canary this small hurts about the same number of users, just more slowly." : "The alert window sets the pace, so a smaller canary means fewer users hurt."}`, tone: "ok", bars: bars(hurtFull, hurt) },
  ] };
}

export const PLAY_9: Record<string, PlayFlow> = {
  "s9-rollout": {
    title: "How big should a canary be?",
    knobs: [
      { key: "share", label: "Canary share of traffic (%)", min: 1, max: 50, step: 1, value: 5 },
      { key: "extra", label: "Extra bad answers (points)", min: 0.5, max: 10, step: 0.5, value: 2 },
      { key: "win", label: "Alert window (minutes)", min: 5, max: 60, step: 5, value: 15 },
    ],
    make: rollout,
  },
  "s9-quant": {
    title: "Bits against size, speed and error",
    knobs: [
      { key: "params", label: "Parameters (billions)", min: 1, max: 120, step: 1, value: 70 },
      { key: "bits", label: "Bits per weight", min: 2, max: 8, step: 1, value: 4 },
      { key: "group", label: "Weights per scale (group)", min: 32, max: 512, step: 32, value: 128 },
    ],
    make: quantPlay,
  },
  "s9-batching": {
    title: "Static against continuous batching",
    knobs: [
      { key: "slots", label: "Batch slots", min: 1, max: 8, step: 1, value: 4 },
      { key: "long", label: "Long request (tokens)", min: 50, max: 1000, step: 50, value: 400 },
      { key: "every", label: "One long request in every", min: 2, max: 8, step: 1, value: 4 },
    ],
    make: batching,
  },
};
