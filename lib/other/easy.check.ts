// Run by npm run check:other. Every lesson (CS core and System Design chapters, Gen AI modules, patterns and their topic
// overviews) opens in plain words; the text stays short, and every sum written in an example is worked out again here.
import assert from "node:assert";
import type { Subject } from "./types.ts";
import { MODULES } from "../genai2/index.ts";
import { EXTRA } from "../genai2/extras/index.ts";
import { GENAI_EASY } from "../genai2/easy.ts";
import { PATTERN_CPP } from "../patterns/cpp.ts";
import { PLAIN } from "../patterns/plain.ts";
import { EASY } from "./easy.ts";
import { EASY_DESIGN } from "./easy-design.ts";

const words = (s: string) => s.split(/\s+/).length;
const NUM = String.raw`-?\d+(?:\.\d+)?`, SUM = new RegExp(String.raw`(?<![\w.%])(?<![+×/=-] )(\(?${NUM}(?:\)? [+×/-] \(?${NUM})+\)?) = (${NUM})(?![\d%])`, "g");
let sums = 0;
/** Works out every "6 × 4 = 24" in the text. */
export const checkSums = (key: string, s: string) => {
  for (const [whole, sum, answer] of s.matchAll(SUM)) {
    const open = sum.split("(").length - sum.split(")").length;
    const got = Function(`return ${sum.replaceAll("×", "*")}${")".repeat(Math.max(0, open))}`)() as number;
    assert.ok(Math.abs(got - +answer) < 1e-9, `${key}: "${whole}" is ${got}`);
    sums++;
  }
};
assert.throws(() => checkSums("x", "so 2 × 3 = 7"), /is 6/);
assert.doesNotThrow(() => checkSums("x", "speed (14 - 6) / 2 = 4 km/h"));

export function checkEasy(subjects: Subject[]) {
  const want = [...subjects.flatMap((s) => s.chapters.map((c) => `${s.id}:${c.id}`)), ...Object.keys(MODULES), ...Object.keys(EXTRA)];
  const all = { ...EASY, ...EASY_DESIGN, ...GENAI_EASY };
  assert.deepEqual(Object.keys(all).sort(), want.sort(), "every chapter and module has one easy opener, and no opener is left over");
  for (const [key, e] of Object.entries(all)) {
    assert.ok(words(e.plain) <= 60, `${key}: plain words are ${words(e.plain)} words, at most 60`);
    assert.ok(e.example.length >= 3 && e.example.length <= 4 && e.example.every((x) => words(x) <= 32), `${key}: 3 or 4 example steps of at most 32 words`);
    assert.ok(words(e.remember) <= 32, `${key}: the line to remember is too long`);
    for (const x of [e.plain, e.remember, ...e.example]) checkSums(key, x);
  }
  assert.deepEqual(Object.keys(PLAIN).sort(), Object.keys(PATTERN_CPP).map((k) => k.replace("__", ":")).sort(), "every pattern and topic overview has a plain-words opener");
  for (const [key, e] of Object.entries(PLAIN)) checkSums(key, e.plain);
  console.log(`easy openers: ${want.length} lessons and ${Object.keys(PLAIN).length} patterns, ${sums} sums worked out`);
}
