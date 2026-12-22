// npm run check:lessons: every written lesson parses, its math is valid, its pictures exist, its sums are right, and every
// program with an output block prints exactly that. Python needs numpy and torch, C++ needs g++,
// Java needs a JDK.
import assert from "node:assert";
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { lessonIds, lessonSource, parseLesson } from "./lesson.ts";
import { MODULES } from "./genai2/index.ts";
import { EXTRA, genaiLink } from "./genai2/extras/index.ts";
import { DatabaseSync } from "node:sqlite";
import { APTITUDE } from "./other/aptitude.ts";
import { CN } from "./other/cn.ts";
import { DBMS } from "./other/dbms.ts";
import { DESIGN } from "./other/design.ts";
import { NODE } from "./other/node.ts";
import { OOPS } from "./other/oops.ts";
import { OS } from "./other/os.ts";
import { REACT } from "./other/react.ts";
import { SQL } from "./other/sql.ts";
import { SYNTAX } from "./other/syntax.ts";
import { PATTERN_CPP } from "./patterns/cpp.ts";
import { checkSums } from "./other/easy.check.ts";

const run = promisify(execFile), tmp = mkdtempSync(join(tmpdir(), "lessons-"));
const only = process.argv.slice(2);   // ids to check; none means all
const SUBJECTS = Object.fromEntries([OS, DBMS, CN, SQL, OOPS, APTITUDE, SYNTAX, REACT, NODE, DESIGN].map((s) => [s.id, s.chapters]));
const patterns = new Set(Object.keys(PATTERN_CPP).map((k) => k.replace(/:|__/, "-")));
const genai = Object.fromEntries([...Object.values(MODULES), ...Object.values(EXTRA).map((p) => ({ id: p.id, blocks: p.sections.flatMap((s) => s.blocks) }))].map((m) => [m.id, m.blocks]));   // reference pages have lessons too
const jobs: [string, () => Promise<void>][] = [];
const problems: string[] = [];
let n = 0, programs = 0;

for (const section of ["genai", "patterns", ...Object.keys(SUBJECTS)]) for (const id of lessonIds(section)) {
  if (only.length && !only.includes(id) && !only.includes(section)) continue;
  const where = `${section}/${id}`, src = lessonSource(section, id)!;
  try {
    const blocks = genai[id], chapters = SUBJECTS[section], ch = chapters?.find((c) => c.id === id);
    assert.ok(section === "genai" ? blocks : chapters ? ch : patterns.has(id), "belongs to no topic");
    const nodes = parseLesson(src, section === "genai" ? genaiLink : chapters ? (x) => { const c = chapters.find((d) => d.id === x); return c && { href: "#", title: c.title }; } : undefined);
    assert.equal(nodes[0].t, "html", "opens with what you already know");
    assert.ok(nodes.filter((x) => x.t === "h" && !x.n.includes(".")).length >= 3, "at least 3 parts");
    assert.ok(!/[\u2014\u00b7]/.test(src), "no em dash or middle dot");
    const seen = new Set<string>();
    for (const x of nodes) if (x.t === "viz") {
      assert.ok(!seen.has(x.kind + x.id), `${x.kind} ${x.id} used twice`); seen.add(x.kind + x.id);
      if (section === "genai") assert.ok(x.kind === "mermaid" ? blocks.filter((b) => b.kind === "mermaid")[Number(x.id || 1) - 1] : blocks.some((b) => "id" in b && b.id === x.id && b.kind === (x.kind === "fig" ? "figure" : x.kind)), `no picture ${x.kind} ${x.id}`);
      else if (chapters) assert.ok(ch![({ flow: "anim", play: "play", lab: "lab", diagram: "diagram" } as const)[x.kind as "flow"]], `no picture ${x.kind}`);
      else assert.equal(x.kind, "viz", `patterns have only !viz`);
    }
    for (const line of src.replace(/```[\s\S]*?```/g, "").replace(/\$[^$]+\$/g, "").split("\n")) checkSums(where, line.replace(/^- /, "").replace(/(\d),(?=\d{3})/g, "$1"));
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
        else if (x.lang === "ts") { writeFileSync(f + ".mts", x.src); got = (await run(process.execPath, ["--disable-warning=ExperimentalWarning", f + ".mts"])).stdout; }
        else if (x.lang === "java") { mkdirSync(f); writeFileSync(join(f, "Main.java"), x.src); got = (await run("java", ["-XX:TieredStopAtLevel=1", join(f, "Main.java")])).stdout; }
        else if (x.lang === "sql") {   // every statement runs in SQLite; what each SELECT returns is printed as "a | b" rows
          const db = new DatabaseSync(":memory:"), lines: string[] = [];
          for (const y of nodes.slice(0, i)) if (y.t === "code" && y.lang === "sql") db.exec(y.src);   // later blocks use the tables of earlier ones
          for (const q of x.src.replace(/--.*$/gm, "").split(";").map((q) => q.trim()).filter(Boolean)) {
            if (/^(select|with)/i.test(q)) { const st = db.prepare(q); st.setReturnArrays(true); lines.push(...(st.all() as unknown as unknown[][]).map((row) => row.map((v) => v ?? "NULL").join(" | "))); } else db.exec(q);
          }
          got = lines.join("\n");
        }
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
if (!only.length) assert.deepEqual(lessonIds("genai").sort(), Object.keys(genai).sort(), "every Gen AI module and reference page has a lesson");
if (!only.length) assert.deepEqual(lessonIds("patterns").sort(), [...patterns].sort(), "every pattern and Overview has a lesson");
if (!only.length) for (const [s, chapters] of Object.entries(SUBJECTS)) assert.deepEqual(lessonIds(s).sort(), chapters.map((c) => c.id).sort(), `${s}: every chapter has a lesson`);
