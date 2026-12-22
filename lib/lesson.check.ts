// npm run check:lessons: every written lesson parses, its math is valid, its pictures exist, its sums are right, and every
// program with an output block prints exactly that. Python needs numpy and torch, C++ needs g++.
import assert from "node:assert";
import { execFile } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { lessonIds, lessonSource, parseLesson, type LinkTo } from "./lesson.ts";
import { MODULES } from "./genai2/index.ts";
import { DESIGN } from "./other/design.ts";
import { PATTERN_CPP } from "./patterns/cpp.ts";
import { checkSums } from "./other/easy.check.ts";

const run = promisify(execFile), tmp = mkdtempSync(join(tmpdir(), "lessons-"));
const only = process.argv.slice(2);   // ids to check; none means all
const design = DESIGN.chapters;
const patterns = new Set(Object.keys(PATTERN_CPP).map((k) => k.replace(/:|__/, "-")));
const link: LinkTo = (id) => (MODULES[id] ? { href: "#", title: MODULES[id].title } : undefined);
const jobs: [string, () => Promise<void>][] = [];
const problems: string[] = [];
let n = 0, programs = 0;

for (const section of ["genai", "design", "patterns"]) for (const id of lessonIds(section)) {
  if (only.length && !only.includes(id)) continue;
  const where = `${section}/${id}`, src = lessonSource(section, id)!;
  try {
    const m = MODULES[id], ch = design.find((c) => c.id === id);
    assert.ok(section === "genai" ? m : section === "design" ? ch : patterns.has(id), "belongs to no topic");
    const nodes = parseLesson(src, section === "genai" ? link : section === "design" ? (x) => { const c = design.find((d) => d.id === x); return c && { href: "#", title: c.title }; } : undefined);
    assert.equal(nodes[0].t, "html", "opens with what you already know");
    assert.ok(nodes.filter((x) => x.t === "h" && !x.n.includes(".")).length >= 3, "at least 3 parts");
    assert.ok(!/[\u2014\u00b7]/.test(src), "no em dash or middle dot");
    const seen = new Set<string>();
    for (const x of nodes) if (x.t === "viz") {
      assert.ok(!seen.has(x.kind + x.id), `${x.kind} ${x.id} used twice`); seen.add(x.kind + x.id);
      if (section === "genai") assert.ok(x.kind === "mermaid" ? m.blocks.filter((b) => b.kind === "mermaid")[Number(x.id || 1) - 1] : m.blocks.some((b) => "id" in b && b.id === x.id && b.kind === (x.kind === "fig" ? "figure" : x.kind)), `no picture ${x.kind} ${x.id}`);
      else if (section === "design") assert.ok(ch![({ flow: "anim", play: "play", lab: "lab", diagram: "diagram" } as const)[x.kind as "flow"]], `no picture ${x.kind}`);
      else assert.equal(x.kind, "viz", `patterns have only !viz`);
    }
    for (const line of src.replace(/```[\s\S]*?```/g, "").replace(/\$[^$]+\$/g, "").split("\n")) checkSums(where, line.replace(/(\d),(?=\d{3})/g, "$1"));
    nodes.forEach((x, i) => {
      if (x.t !== "code") return;
      const py = x.lang === "python" || x.lang === "torch";
      if (py) assert.ok(x.out !== undefined, `Python without an out block: ${x.src.slice(0, 40)}`);
      if (x.out === undefined) return;
      jobs.push([where, async () => {
        const f = join(tmp, `${id}-${i}`); programs++;
        let got: string;
        if (py) { writeFileSync(f + ".py", x.src); got = (await run("python3", ["-I", f + ".py"])).stdout; }
        else if (x.lang === "cpp") { writeFileSync(f + ".cpp", `#include <bits/stdc++.h>\nusing namespace std;\n${x.src}`.replace("#include <bits/stdc++.h>", ["iostream", "vector", "string", "map", "unordered_map", "set", "unordered_set", "queue", "stack", "deque", "algorithm", "numeric", "climits", "functional", "list", "bitset", "cmath", "array"].map((h) => `#include <${h}>`).join("\n"))); await run("g++", ["-std=c++20", "-O0", f + ".cpp", "-o", f]); got = (await run(f, [])).stdout; }
        else if (x.lang === "js") { writeFileSync(f + ".mjs", x.src); got = (await run(process.execPath, [f + ".mjs"])).stdout; }
        else throw new Error(`cannot run ${x.lang}`);
        assert.equal(got.trimEnd(), x.out!.trimEnd(), `prints\n${got}`);
      }]);
    });
    n++;
  } catch (e) { problems.push(`${where}: ${(e as Error).message}`); }
}
await Promise.all(Array.from({ length: 3 }, async () => { for (let j; (j = jobs.pop());) { const [where, f] = j; await f().catch((e) => problems.push(`${where}: ${e.message.slice(0, 600)}`)); } }));
rmSync(tmp, { recursive: true, force: true });
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`lessons ok: ${n} lessons, ${programs} programs print what they say`);
