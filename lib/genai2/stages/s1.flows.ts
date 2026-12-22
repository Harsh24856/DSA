// Stage 1 (ML basics for LLMs): animated walk-throughs. Client-safe: imports only flow types and s1.calc.ts. Every number shown is computed there.
import type { Flow, SceneTone, Shape } from "../../other/flows.ts";
import { BEST, COUNTS, DF, DOCS, fmt, GD, gdLine, gradLine, IDF, leaves, LINE, pairCos, predict, TFIDF, VOCAB, type P2, type TNode } from "./s1.calc.ts";

// ---------- scene helpers (shared with s1.play.ts): data to canvas pixels on the 480-wide scene ----------
const q1 = (v: number) => Math.round(v * 10) / 10;
export type Plot = { sx: (v: number) => number; sy: (v: number) => number; X: number; Y: number; w: number; h: number };
/** A plot box at (X, Y), w by h pixels, showing x from x0 to x1 and y from y0 to y1. */
export const plotBox = (X: number, Y: number, w: number, h: number, [x0, x1, y0, y1]: number[]): Plot =>
  ({ sx: (v) => q1(X + ((v - x0) / (x1 - x0)) * w), sy: (v) => q1(Y + h - ((v - y0) / (y1 - y0)) * h), X, Y, w, h });
/** Frame, axis names and end ticks. */
export const axes = (id: string, P: Plot, xName: string, yName: string, ticks: [string, string, string, string] = ["0", "10", "0", "10"]): Shape[] => [
  { t: "rect", id: `${id}-frame`, x: P.X, y: P.Y, w: P.w, h: P.h, tone: "muted", fill: 0, edge: true },
  { t: "text", id: `${id}-xn`, x: P.X + P.w / 2, y: P.Y + P.h + 34, text: xName, tone: "muted", anchor: "middle", size: 17 },
  { t: "text", id: `${id}-yn`, x: P.X - 10, y: P.Y - 16, text: yName, tone: "muted", size: 17 },
  { t: "text", id: `${id}-x0`, x: P.X, y: P.Y + P.h + 14, text: ticks[0], tone: "muted", anchor: "middle", size: 15 },
  { t: "text", id: `${id}-x1`, x: P.X + P.w, y: P.Y + P.h + 14, text: ticks[1], tone: "muted", anchor: "middle", size: 15 },
  { t: "text", id: `${id}-y0`, x: P.X - 8, y: P.Y + P.h, text: ticks[2], tone: "muted", anchor: "end", size: 15 },
  { t: "text", id: `${id}-y1`, x: P.X - 8, y: P.Y, text: ticks[3], tone: "muted", anchor: "end", size: 15 },
];
/** Class 1 is a filled accent dot, class 0 an amber ring, so the two never differ by colour alone. */
const classDot = (id: string, x: number, y: number, c: number, r = 6): Shape => (c ? { t: "dot", id, x, y, r, tone: "hot" } : { t: "dot", id, x, y, r, tone: "warn", ring: true });
export const points = (id: string, P: Plot, pts: P2[], r = 6): Shape[] => pts.map((p, i) => classDot(`${id}${i}`, P.sx(p.x), P.sy(p.y), p.c, r));
const classTone = (c: number): SceneTone => (c ? "hot" : "warn");
/** A tree's leaves as shaded boxes in the plot, one shade per predicted class. */
export const regions = (id: string, P: Plot, t: TNode, fill = 30): Shape[] => leaves(t).map((l) => {
  const [x0, x1, y0, y1] = l.box;
  return { t: "rect", id: `${id}${l.id}`, x: P.sx(x0), y: P.sy(y1), w: q1(P.sx(x1) - P.sx(x0)), h: q1(P.sy(y0) - P.sy(y1)), tone: classTone(l.pred), fill };
});
/** A curve as a path: f sampled n + 1 times from a to b, clamped to the plot's y range. */
export const curve = (id: string, P: Plot, f: (x: number) => number, [a, b]: number[], [lo, hi]: number[], n = 80, tone: SceneTone = "ink", dash = false): Shape =>
  ({ t: "path", id, tone, dash, pts: Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n).flatMap((x) => [P.sx(x), P.sy(Math.min(hi, Math.max(lo, f(x))))]) });
export const pct = (x: number) => `${Math.round(100 * x)}%`;

// Learning as fitting: the loop every supervised model runs, from a tiny line to an LLM.
const loop: Flow = { title: "The learning loop", steps: [
  { node: "examples: input and right answer", note: "Training data is pairs: hours practised and the score that followed, or a text and its next word." },
  { node: "model: a function with knobs", note: "Pick a family of functions. A line has two knobs, w and b. An LLM has billions.", tone: "hot" },
  { node: "predict for every example", note: "Run each input through the model with the current knobs." },
  { node: "loss: one number for how wrong", note: "Compare predictions with the answers and boil it down to one score. Lower is better.", tone: "warn" },
  { node: "turn the knobs to lower the loss", note: "Change the parameters a little in the direction that helps, then predict again." },
  { node: "test on examples it never saw", note: "The goal is new inputs, not the training set. Held-out data tells you if it learned the pattern.", tone: "ok" },
] };

// Loss and gradient descent: the same line, found by stepping downhill instead of by formula.
function gd(): Flow {
  const { xs, ys } = LINE, { lr, show } = GD, hist = gdLine(lr, show[show.length - 1]);
  const e0 = xs.map((x, i) => predict(0, 0, x) - ys[i]), g0 = gradLine(0, 0), h1 = hist[1];
  return { kind: "grid", title: `Gradient descent, lr ${lr}`, steps: [
    { note: `Start anywhere: w = 0, b = 0. The line predicts 0 for everyone, so every error is minus the score. MSE ${fmt(hist[0].loss)}.`, tone: "bad",
      tables: [{ head: ["x", "y", "error e"], rows: xs.map((x, i) => [x, ys[i], fmt(e0[i])]) }] },
    { note: `The gradient says how the loss changes per unit of each knob: dL/dw = 2 × mean(e × x) = ${fmt(g0.dw)}, dL/db = 2 × mean(e) = ${fmt(g0.db)}. Both negative: raising w or b lowers the loss.`, tone: "hot",
      tables: [{ head: ["knob", "gradient"], rows: [["w", fmt(g0.dw)], ["b", fmt(g0.db)]], tones: { ":1": "hot" } }] },
    { note: `Step against the gradient: w = 0 - ${lr} × (${fmt(g0.dw)}) = ${fmt(h1.w)}, b = ${fmt(h1.b)}. The MSE falls from ${fmt(hist[0].loss)} to ${fmt(h1.loss)}.`, tone: "ok",
      tables: [{ head: ["step", "w", "b", "MSE"], rows: hist.slice(0, 2).map((h) => [h.t, fmt(h.w), fmt(h.b), fmt(h.loss)]), tones: { "1:3": "ok" } }] },
    { note: `Repeat: new errors, new gradient, new step. The loss drops fast at first, then slowly as the bowl flattens. After ${hist.length - 1} steps w = ${fmt(hist[hist.length - 1].w)}, b = ${fmt(hist[hist.length - 1].b)}; the formula gives ${fmt(BEST.w)} and ${fmt(BEST.b)}.`, tone: "ok",
      tables: [{ head: ["step", "w", "b", "MSE"], rows: show.map((t) => [t, fmt(hist[t].w), fmt(hist[t].b), fmt(hist[t].loss)]), tones: { [`${show.length - 1}:3`]: "ok" } }] },
  ] };
}

// Overfitting and evaluation: three splits, three jobs.
const split: Flow = { title: "Train, validation, test", steps: [
  { node: "shuffle, then split the data", note: "A common split is 80% train, 10% validation, 10% test. Split before you look at anything, and keep near-duplicates on the same side." },
  { node: "train: fit the parameters", note: "Gradient descent sees only this part. Its error says how well the model memorised, not how well it generalises.", tone: "hot" },
  { node: "validation: choose the settings", note: "Compare degrees, learning rates and checkpoints here. Every choice you make by looking at it leaks a little of it into the model.", tone: "warn" },
  { node: "test: score once, at the end", note: "Untouched until the very end, so it stays an honest estimate of performance on new data.", tone: "ok" },
  { node: "tune on test and it stops being a test", note: "Pick the best of many runs by their test score and the score is now optimistic. You need fresh data to know the truth.", tone: "bad" },
] };

// Text as numbers: bag of words, then TF-IDF, on three short documents.
function tfidfFlow(): Flow {
  const D = DOCS.map((_, i) => `d${i + 1}`), cc = pairCos(COUNTS), tc = pairCos(TFIDF);
  const theIdx = VOCAB.indexOf("the");
  return { kind: "grid", title: "From documents to TF-IDF", steps: [
    { note: `Three documents: ${DOCS.map((d, i) => `d${i + 1} "${d}"`).join(", ")}. Bag of words: one row per vocabulary word, one count per document. Word order is thrown away.`,
      tables: [{ head: ["word", ...D], rows: VOCAB.map((w, j) => [w, ...COUNTS.map((c) => c[j])]), tones: { [`${theIdx}`]: "warn" } }] },
    { note: `Document frequency (df): how many documents contain the word. idf = ln(N / df) with N = ${DOCS.length}. "the" is everywhere, so its idf is ln(1) = 0. A word in one document gets ln(${DOCS.length}) = ${fmt(Math.log(DOCS.length))}.`, tone: "hot",
      tables: [{ head: ["word", "df", "idf"], rows: VOCAB.map((w, j) => [w, DF[j], fmt(IDF[j])]), tones: { [`${theIdx}:2`]: "bad", ":2": "hot" } }] },
    { note: "TF-IDF = count × idf. Words that are frequent here but rare elsewhere get the weight. \"the\" now counts for nothing, and \"mat\", \"log\" and \"chased\" stand out.", tone: "ok",
      tables: [{ head: ["word", ...D], rows: VOCAB.map((w, j) => [w, ...TFIDF.map((t) => fmt(t[j]))]), tones: { [`${theIdx}`]: "bad" } }] },
    { note: `Cosine similarity between documents. On raw counts every pair looks alike, ${cc.map((p) => fmt(p.cos)).join(", ")}, because "the" dominates. With TF-IDF the scores drop to ${tc.map((p) => fmt(p.cos)).join(", ")}, and d1 and d2, which share "sat on", stay the closest pair.`, tone: "ok",
      tables: [{ head: ["pair", "counts", "TF-IDF"], rows: cc.map((p, k) => [`d${p.i + 1}, d${p.j + 1}`, fmt(p.cos), fmt(tc[k].cos)]), tones: { "0:2": "ok" } }] },
  ] };
}

// ---------- Decision trees: grow a depth 3 tree split by split ----------

export const FLOWS_1: Record<string, Flow> = {
  "s1-tfidf": tfidfFlow(),
  "s1-split": split,
  "s1-loop": loop,
  "s1-gd": gd(),
};
