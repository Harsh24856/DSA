// Hand-written solutions, keyed by LeetCode slug. Everything else falls back to its closest pattern.
import { ARRAY_SOLUTIONS } from "./arrays.ts";
import { STRUCT_SOLUTIONS } from "./structures.ts";
import { SQL_SOLUTIONS } from "./sql.ts";
import { BATCH1 } from "./batch1.ts";
import { BATCH2 } from "./batch2.ts";
import { BATCH3 } from "./batch3.ts";
import { BATCH4 } from "./batch4.ts";
import { SQL2 } from "./sql2.ts";
import { PATTERN1 } from "./pattern1.ts";
import { PATTERN2 } from "./pattern2.ts";
import { PATTERN3 } from "./pattern3.ts";
import { PATTERN4 } from "./pattern4.ts";
import { PATTERN5 } from "./pattern5.ts";
import { PATTERN6 } from "./pattern6.ts";
import { MUST } from "./must/index.ts";
import { CODEFORCES } from "./codeforces.ts";
import type { Solution } from "./types";

const ALL: Record<string, Solution> = { ...ARRAY_SOLUTIONS, ...STRUCT_SOLUTIONS, ...SQL_SOLUTIONS, ...BATCH1, ...BATCH2, ...BATCH3, ...BATCH4, ...SQL2, ...PATTERN1, ...PATTERN2, ...PATTERN3, ...PATTERN4, ...PATTERN5, ...PATTERN6, ...MUST, ...CODEFORCES };
/** Drawn as what they are: a heap as its tree (`last`: the root is the last item), heights and prices as columns. */
const HEAPS: Record<string, "first" | "last"> = {
  "top-k-frequent-elements": "last", "kth-largest-element-in-a-stream": "first", "last-stone-weight": "last", "minimum-number-of-refueling-stops": "last", "course-schedule-iii": "last",
  "furthest-building-you-can-reach": "last", "smallest-number-in-infinite-set": "first", "seat-reservation-manager": "first", "remove-stones-to-minimize-the-total": "last", "ipo": "last",
};
const BARS = new Set(["container-with-most-water", "largest-rectangle-in-histogram", "find-peak-element", "longest-mountain-in-array", "maximum-score-of-a-good-subarray", "number-of-smooth-descent-periods-of-a-stock",
  "best-time-to-buy-and-sell-stock", "best-time-to-buy-and-sell-stock-ii", "best-time-to-buy-and-sell-stock-iii", "best-time-to-buy-and-sell-stock-with-cooldown", "best-time-to-buy-and-sell-stock-with-transaction-fee"]);
const drawn = (slug: string, s: Solution): Solution => {
  const { viz } = s;
  if (!viz || !(HEAPS[slug] || BARS.has(slug) || slug === "trapping-rain-water")) return s;
  return { ...s, viz: () => { const d = viz(); return d.kind === "stack" ? { ...d, shape: "heap", top: HEAPS[slug] } : d.kind === "cells" ? { ...d, bars: slug === "trapping-rain-water" ? "water" : true } : d; } };
};
export const SOLUTIONS: Record<string, Solution> = Object.fromEntries(Object.entries(ALL).map(([slug, s]) => [slug, drawn(slug, s)]));
export type { Solution };
