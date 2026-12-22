// A written lesson: one Markdown-like file per topic in lib/lessons/<section>/<id>.md, parsed on the server into plain data
// that components/Lesson.tsx draws. Math is turned into HTML here (KaTeX), so the browser gets no math library.
//   ## Part, ### smaller part      numbered 1, 1.1 on their own
//   blank line, "- ", "1. "        paragraphs, bullets, steps
//   | a | b |                      a table; the first row is the head
//   $$ ... $$ on its own, $x$      math
//   > text                         the rule to keep
//   !flow id                       a picture of this topic (flow, play, lab, fig, viz, diagram)
//   ::: #### A ... #### B ... :::  things side by side
//   ?? q, "* right", "- wrong", "= why"   a quick question
//   ```python run / torch / cpp / js / text ... ```   code; a following ```out block is what it prints
import katex from "katex";
import fs from "node:fs";
import path from "node:path";

export type LessonNode =
  | { t: "h"; n: string; id: string; text: string }
  | { t: "html"; html: string }
  | { t: "key"; html: string }
  | { t: "math"; html: string }
  | { t: "cols"; cols: { title: string; html: string }[] }
  | { t: "viz"; kind: string; id: string }
  | { t: "code"; lang: string; run: boolean; src: string; out?: string }
  | { t: "ask"; q: string; answer: string; wrong: string[]; why: string };
export type Lesson = LessonNode[];
export type LinkTo = (id: string) => { href: string; title: string } | undefined;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const tex = (s: string, displayMode: boolean) => katex.renderToString(s, { displayMode, throwOnError: true, strict: "error" });

export function lessonInline(s: string, link?: LinkTo): string {
  return s.split(/(`[^`]+`|\$[^$\n]+\$|\*\*[^*]+\*\*|\[\[[^\]]+\]\])/g).map((p) => {
    if (/^`.+`$/.test(p)) return `<code>${esc(p.slice(1, -1))}</code>`;
    if (/^\$.+\$$/.test(p)) return tex(p.slice(1, -1), false);
    if (/^\*\*.+\*\*$/.test(p)) return `<strong>${lessonInline(p.slice(2, -2), link)}</strong>`;
    if (/^\[\[.+\]\]$/.test(p)) {
      const [id, label] = p.slice(2, -2).split("|"), to = link?.(id);
      if (!to) throw new Error(`lesson link to unknown ${id}`);
      return `<a href="${to.href}">${esc(label ?? to.title)}</a>`;
    }
    return esc(p);
  }).join("");
}

/** Paragraphs, lists and tables. */
function prose(lines: string[], link?: LinkTo): string {
  const il = (s: string) => lessonInline(s, link);
  return lines.join("\n").trim().split(/\n\s*\n/).filter(Boolean).map((b) => {
    const ls = b.split("\n").map((l) => l.trim());
    if (ls.every((l) => l.startsWith("- "))) return `<ul>${ls.map((l) => `<li>${il(l.slice(2))}</li>`).join("")}</ul>`;
    if (ls.every((l) => /^\d+\. /.test(l))) return `<ol${parseInt(ls[0]) > 1 ? ` start="${parseInt(ls[0])}"` : ""}>${ls.map((l) => `<li>${il(l.replace(/^\d+\. /, ""))}</li>`).join("")}</ol>`;
    if (ls.every((l) => l.startsWith("|"))) {
      const rows = ls.map((l) => l.replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => il(c.trim().replace(/\\\|/g, "|"))));
      if (rows.some((r) => r.length !== rows[0].length)) throw new Error(`uneven table: ${ls[0]}`);
      return `<div class="gx-table-wrap" tabindex="0" role="region" aria-label="Table"><table><thead><tr>${rows[0].map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    }
    return `<p>${il(ls.join(" "))}</p>`;
  }).join("");
}

export function parseLesson(src: string, link?: LinkTo): Lesson {
  const out: Lesson = [], lines = src.replace(/\r/g, "").split("\n");
  let buf: string[] = [], a = 0, b = 0;
  const flush = () => { if (buf.some((l) => l.trim())) out.push({ t: "html", html: prose(buf, link) }); buf = []; };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i], h = /^(##|###) (.+)$/.exec(l), viz = /^!(\w+)(?: (\S+))?\s*$/.exec(l);
    if (h) { flush(); if (h[1] === "##") { a++; b = 0; } else b++; const n = b ? `${a}.${b}` : `${a}`; out.push({ t: "h", n, id: `part-${n.replace(".", "-")}`, text: h[2] }); }
    else if (viz) { flush(); out.push({ t: "viz", kind: viz[1], id: viz[2] ?? "" }); }
    else if (l.startsWith("```")) {
      flush();
      const [lang, flag] = l.slice(3).trim().split(" "), code: string[] = [];
      while (++i < lines.length && !lines[i].startsWith("```")) code.push(lines[i]);
      const last = out.at(-1);
      if (lang === "out") { if (last?.t !== "code") throw new Error("an out block follows code"); last.out = code.join("\n"); }
      else out.push({ t: "code", lang, run: flag === "run", src: code.join("\n") });
    }
    else if (l.trim() === "$$" || /^\$\$.+\$\$$/.test(l.trim())) {
      flush();
      let m = l.trim().slice(2, -2);
      if (l.trim() === "$$") { const ms: string[] = []; while (++i < lines.length && lines[i].trim() !== "$$") ms.push(lines[i]); m = ms.join("\n"); }
      out.push({ t: "math", html: m.split(/\\qquad\s*\\qquad/).map((x) => tex(x, true)).join("") });   // two formulas on a line wrap on phones
    }
    else if (l.startsWith("> ")) { flush(); const k = [l.slice(2)]; while (lines[i + 1]?.startsWith("> ")) k.push(lines[++i].slice(2)); out.push({ t: "key", html: prose(k, link) }); }
    else if (l.trim() === ":::") {
      flush();
      const cols: { title: string; body: string[] }[] = [];
      while (++i < lines.length && lines[i].trim() !== ":::") { if (lines[i].startsWith("#### ")) cols.push({ title: lines[i].slice(5), body: [] }); else cols.at(-1)?.body.push(lines[i]); }
      out.push({ t: "cols", cols: cols.map((c) => ({ title: lessonInline(c.title, link), html: prose(c.body, link) })) });
    }
    else if (l.startsWith("?? ")) {
      flush();
      const q = { t: "ask" as const, q: l.slice(3), answer: "", wrong: [] as string[], why: "" };
      while (lines[i + 1]?.trim()) { const x = lines[++i]; if (x.startsWith("* ")) q.answer = x.slice(2); else if (x.startsWith("- ")) q.wrong.push(x.slice(2)); else if (x.startsWith("= ")) q.why = x.slice(2); }
      if (!q.answer || !q.wrong.length || !q.why) throw new Error(`half a question: ${q.q}`);
      out.push(q);
    }
    else buf.push(l);
  }
  flush();
  return out;
}

const DIR = path.join(process.cwd(), "lib/lessons");
export const lessonIds = (section: string) => fs.readdirSync(path.join(DIR, section)).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3));
export const lessonSource = (section: string, id: string) => { const f = path.join(DIR, section, `${id}.md`); return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : undefined; };
export const loadLesson = (section: string, id: string, link?: LinkTo) => { const s = lessonSource(section, id); return s === undefined ? undefined : parseLesson(s, link); };
