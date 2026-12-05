// Depth audit for the Gen AI course. Run: node --experimental-strip-types tools/genai_audit.ts
// Prints one row per module in roadmap order, then the same rows ranked thinnest first
// (by words in text blocks) as a markdown table.
import { STAGES, MODULES } from "../lib/genai2/index.ts";
import type { Block, GModule } from "../lib/genai2/types.ts";

type Row = {
  id: string; stage: number; words: number; texts: number; explain: number;
  works: number; breaks: boolean; angle: boolean;
  example: boolean; built: boolean; below: boolean;
};

// A worked example with numbers: a predict check, a runnable or torch code block,
// or a text block that states at least two numbers.
const hasExample = (blocks: Block[]): boolean =>
  blocks.some(b => {
    if (b.kind === "predict") return true;
    if (b.kind === "code") return b.run === true || b.torch === true;
    if (b.kind === "text") return (b.md.match(/\d+(?:\.\d+)?/g) ?? []).length >= 2;
    return false;
  });

const audit = (id: string, stage: number, m: GModule | undefined): Row => {
  const blocks = m?.blocks ?? [];
  const texts = blocks.filter((b): b is Extract<Block, { kind: "text" }> => b.kind === "text");
  const words = texts.reduce((n, b) => n + b.md.trim().split(/\s+/).filter(Boolean).length, 0);
  const explain = (m?.questions ?? []).filter(q => q.kind === "explain").length;
  const example = hasExample(blocks);
  const pts = (t: string) => blocks.find((b): b is Extract<Block, { kind: "points" }> => b.kind === "points" && b.title === t);
  const works = pts("How it works")?.items.length ?? 0, breaks = !!pts("Where it breaks"), angle = !!pts("Interview angle");
  return {
    id, stage, words, texts: texts.length, explain, works, breaks, angle, example,
    built: m !== undefined,
    below: works < 3 || !breaks || !angle || !example,
  };
};

const rows: Row[] = [];
for (const s of STAGES) for (const mod of s.modules) rows.push(audit(mod.id, s.n, MODULES[mod.id]));

const yn = (b: boolean) => (b ? "yes" : "no");

console.log("id | stage | text words | text blocks | explain q | how-it-works items | breaks | angle | example | below bar");
for (const r of rows) {
  console.log(`${r.id} | ${r.stage} | ${r.words} | ${r.texts} | ${r.explain} | ${r.works} | ${yn(r.breaks)} | ${yn(r.angle)} | ${yn(r.example)} | ${yn(r.below)}`);
}

const ranked = [...rows].sort((a, b) => a.words - b.words || a.id.localeCompare(b.id));
const table = [
  "| Rank | Module | Stage | Text words | Text blocks | Explain q | How it works items | Where it breaks | Interview angle | Example with numbers | Below bar |",
  "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ...ranked.map((r, i) => `| ${i + 1} | ${r.id} | ${r.stage} | ${r.words} | ${r.texts} | ${r.explain} | ${r.works} | ${yn(r.breaks)} | ${yn(r.angle)} | ${yn(r.example)} | ${yn(r.below)} |`),
].join("\n");
const below = rows.filter(r => r.below).length;
console.log("\n" + table);
console.log(`\n${below} of ${rows.length} modules below the bar`);
