"use client";
// Renders one block of a Gen AI module. Blocks are plain data (lib/genai2/types.ts); this is the only place that knows how they look.
import dynamic from "next/dynamic";
import { useMemo, useRef, useState } from "react";
import { Check, Copy, Graph, Lightbulb, Table, TerminalWindow, type Icon } from "@phosphor-icons/react";
import type { Block } from "@/lib/genai2/core";
import { mcqOptions, seededRng } from "@/lib/genai2/core";
import { RunPanel } from "../RunPanel";
import { useMermaid } from "../useMermaid";
import { Choices, ginline, GRich } from "./Questions";

const FlowBlock = dynamic(() => import("../other/FlowStill"), { ssr: false, loading: () => <div className="gx-diagram h-[420px]" aria-hidden /> });
const FlowLab = dynamic(() => Promise.all([import("../other/FlowLab"), import("../other/FlowStill")]).then(([lab, fb]) =>
  function StillFlowLab({ id }: { id: string }) { return <lab.default id={id} still={fb.stillFlow} />; }), { ssr: false, loading: () => <div className="gx-diagram h-[560px]" aria-hidden /> });
const GenaiLab = dynamic(() => import("../labs").then((m) => m.GenaiLab), { ssr: false, loading: () => <div className="gx-diagram h-[420px]" aria-hidden /> });

// Figures load per stage: a page fetches only figures/s<N>.tsx for its own stage (each sN.tsx type-checks its own keys; genai.check asserts FIGURE_IDS is their union).
type FigMap = Record<string, () => React.JSX.Element>;
const byId = (map: FigMap) => function StageFigure({ id }: { id: string }) { const F = map[id]; return F ? <F /> : null; };
const STAGE_FIGURES = [
  dynamic(() => import("./figures/s0").then((m) => byId(m.FIGURES_0))),
  dynamic(() => import("./figures/s1").then((m) => byId(m.FIGURES_1))),
  dynamic(() => import("./figures/s2").then((m) => byId(m.FIGURES_2))),
  dynamic(() => import("./figures/s3").then((m) => byId(m.FIGURES_3))),
  dynamic(() => import("./figures/s4").then((m) => byId(m.FIGURES_4))),
  dynamic(() => import("./figures/s5").then((m) => byId(m.FIGURES_5))),
  dynamic(() => import("./figures/s6").then((m) => byId(m.FIGURES_6))),
  dynamic(() => import("./figures/s7").then((m) => byId(m.FIGURES_7))),
  dynamic(() => import("./figures/s8").then((m) => byId(m.FIGURES_8))),
  dynamic(() => import("./figures/s9").then((m) => byId(m.FIGURES_9))),
  dynamic(() => import("./figures/s10").then((m) => byId(m.FIGURES_10))),
];

// A small label above a block so a reader knows what kind of thing it is before reading it.
const Label = ({ icon: I, children }: { icon: Icon; children: React.ReactNode }) => (
  <div className="flex items-center gap-2 text-xs font-semibold text-muted"><I size={14} aria-hidden />{children}</div>
);

function Mermaid({ src, caption }: { src: string; caption: string }) {
  const ref = useRef<HTMLElement>(null);
  useMermaid(ref, src);
  return (
    <figure ref={ref} className="gx-diagram">
      <Label icon={Graph}>Diagram</Label>
      <div className="mermaid" data-src={src} />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function CodeBlock({ src, run, torch }: { src: string; run?: boolean; torch?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = () => { void navigator.clipboard?.writeText(src).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }); };
  return (
    <div className="grid gap-3">
      <div className="overflow-hidden rounded-tile border border-line bg-bg">
        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2">
          <Label icon={TerminalWindow}>{torch ? "Python with PyTorch" : "Python"}</Label>
          <button type="button" className="btn btn-sm btn-ghost" onClick={copy} aria-label={copied ? "Copied" : "Copy code"}>
            {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}{copied ? "Copied" : "Copy"}
          </button>
        </div>
        <pre className="code rounded-none border-0"><code>{src}</code></pre>
      </div>
      {run && <RunPanel src={src} />}
      {torch && <p className="text-xs text-muted">PyTorch does not run in the browser: copy this into Python with torch installed.</p>}
    </div>
  );
}

function Predict({ b, seed }: { b: Extract<Block, { kind: "predict" }>; seed: string }) {
  const opts = useMemo(() => mcqOptions(b, seededRng(seed)), [b, seed]);
  const [choice, setChoice] = useState<string | null>(null);
  return (
    <div className="card grid gap-4 p-6">
      <Label icon={Lightbulb}>Predict first, then check</Label>
      <h3 className="t-h3 leading-snug">{b.q}</h3>
      <Choices className="grid gap-2 md:grid-cols-2" opts={opts} answer={b.answer} pick={choice} onPick={setChoice} />
      <div className="text-sm leading-relaxed" role="status">{choice !== null && <>
          <strong className={choice === b.answer ? "text-easy" : "text-hard"}>{choice === b.answer ? "Right. " : `Not quite, it is ${b.answer}. `}</strong>
          <GRich text={b.why} />
        </>}</div>
    </div>
  );
}

export function BlockView({ b, seed }: { b: Block; seed: string }) {
  switch (b.kind) {
    case "flow": return <FlowBlock id={b.id} />;
    case "play": return <FlowLab id={b.id} />;
    case "lab": return <GenaiLab kind={b.id} />;
    case "figure": {
      const F = STAGE_FIGURES[Number(/^s(\d+)-/.exec(b.id)?.[1])];
      return F ? <figure className="gx-diagram"><Label icon={Graph}>Diagram</Label><F id={b.id} /><figcaption>{b.caption}</figcaption></figure> : null;
    }
    case "mermaid": return <Mermaid src={b.src} caption={b.caption} />;
    // prose: the bold lead line is the idea, the rest explains it
    case "text": return <div className="gm-prose max-w-[68ch] px-1 text-base leading-7"><GRich text={b.md} className="gap-3" /></div>;
    case "points": return (
      <section className="card flex flex-col gap-3 p-6">
        <h2 className="t-h2">{b.title}</h2>
        <ol className="m-0 grid list-none gap-3 p-0 text-base leading-relaxed">{b.items.map((p, i) => (
          <li key={i} className="grid grid-cols-[28px_minmax(0,1fr)] gap-3">
            <span className="num grid size-7 place-items-center rounded-full bg-accent-soft text-xs font-semibold text-ink" aria-hidden>{i + 1}</span>
            <GRich text={p} className="gap-2" />
          </li>))}
        </ol>
      </section>
    );
    case "compare":
      return (
        <div className="grid gap-2">
          <Label icon={Table}>Compare</Label>
          <div className="overflow-x-auto rounded-tile border border-line" tabIndex={0} role="region" aria-label={`Table: ${b.head.join(", ")}`}>
            <table className="w-full text-sm">
              <thead className="bg-surface-2"><tr>{b.head.map((h, j) => <th key={j} scope="col" className="px-4 py-2 text-left font-semibold">{h}</th>)}</tr></thead>
              <tbody>{b.rows.map((r, i) => <tr key={i} className="border-t border-line">{r.map((c, j) => j === 0
                ? <th key={j} scope="row" className="px-4 py-2 text-left align-top font-semibold">{ginline(c)}</th>
                : <td key={j} className="px-4 py-2 align-top text-muted">{ginline(c)}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </div>
      );
    case "code": return <CodeBlock src={b.src} run={b.run} torch={b.torch} />;
    case "predict": return <Predict b={b} seed={seed} />;
  }
}
