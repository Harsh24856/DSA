"use client";
// Draws a written lesson (lib/lesson.ts): numbered parts, math, tables, code with its output, pictures and quick questions.
// `visual` draws the topic's own pictures; the HTML comes from our own lesson files, escaped by the parser.
import "katex/dist/katex.min.css";
import { useMemo, useState, type ReactNode } from "react";
import { Check, Copy } from "@phosphor-icons/react";
import type { Lesson as Nodes, LessonNode } from "@/lib/lesson";
import { mcqOptions, seededRng } from "@/lib/genai2/core";
import { Choices } from "./genai2/Questions";
import { inline } from "./other/Rich";
import { RunPanel } from "./RunPanel";

const LANG: Record<string, string> = { python: "Python", torch: "PyTorch", keras: "TensorFlow/Keras", cpp: "C++", java: "Java", tsx: "React", sh: "Shell", js: "JavaScript", ts: "TypeScript", sql: "SQL", http: "HTTP", json: "JSON", text: "Written out" };
const Html = ({ html, className }: { html: string; className?: string }) => <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;

function Code({ c }: { c: Extract<LessonNode, { t: "code" }> }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="lesson-code">
      <div className="lesson-code-head">
        <span>{LANG[c.lang] ?? c.lang}</span>
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => { void navigator.clipboard?.writeText(c.src).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }); }}>
          {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}{copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="code" tabIndex={0}><code>{c.src}</code></pre>
      {c.out && <div className="lesson-out"><span>It prints</span><pre tabIndex={0}>{c.out}</pre></div>}
      {c.run && <div className="p-4 pt-0"><RunPanel src={c.src} /></div>}
    </div>
  );
}

function Ask({ a, seed }: { a: Extract<LessonNode, { t: "ask" }>; seed: string }) {
  const opts = useMemo(() => mcqOptions(a, seededRng(seed)), [a, seed]);
  const [pick, setPick] = useState<string | null>(null);
  return (
    <div className="lesson-ask">
      <p className="font-semibold">{inline(a.q)}</p>
      <Choices className="grid gap-2" opts={opts} answer={a.answer} pick={pick} onPick={setPick} />
      <div role="status">{pick !== null && <p><strong className={pick === a.answer ? "text-easy" : "text-hard"}>{pick === a.answer ? "Right. " : `It is: ${a.answer}. `}</strong>{inline(a.why)}</p>}</div>
    </div>
  );
}

export function Lesson({ nodes, id, visual }: { nodes: Nodes; id: string; visual: (kind: string, id: string) => ReactNode }) {
  const parts = nodes.filter((n) => n.t === "h" && !n.n.includes(".")) as Extract<LessonNode, { t: "h" }>[];
  return (
    <div className="gx lesson">
      {nodes[0]?.t === "html" && <Html html={nodes[0].html} className="lesson-text" />}
      <nav aria-label="In this lesson" className="lesson-parts">
        <p className="font-semibold">In this lesson</p>
        <ol className="lesson-toc">{parts.map((p) => <li key={p.id}><a href={`#${p.id}`}><span className="num" aria-hidden>{p.n}</span>{inline(p.text)}</a></li>)}</ol>
      </nav>
      {nodes.map((n, i) => {
        if (!i && n.t === "html") return null;
        switch (n.t) {
          case "h": { const H = n.n.includes(".") ? "h3" : "h2"; return <H key={i} id={n.id}><span className="num">{n.n}</span> {inline(n.text)}</H>; }
          case "html": return <Html key={i} html={n.html} className="lesson-text" />;
          case "math": return <Html key={i} html={n.html} className="lesson-math" />;
          case "key": return <Html key={i} html={n.html} className="lesson-key" />;
          case "cols": return <div key={i} className="lesson-cols">{n.cols.map((c) => <div key={c.title}><Html html={c.title} className="font-semibold" /><Html html={c.html} className="lesson-text" /></div>)}</div>;
          case "code": return <Code key={i} c={n} />;
          case "ask": return <Ask key={i} a={n} seed={`${id}:${i}`} />;
          case "viz": return <div key={i} className="lesson-viz">{visual(n.kind, n.id)}</div>;
        }
      })}
    </div>
  );
}
