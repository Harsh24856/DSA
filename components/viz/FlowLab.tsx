"use client";
// Numbers the learner sets with sliders, and the picture recomputed from them (lib/other/flows-play.ts). A chart whose
// last step holds the whole story is shown whole, with the working beside it, so a slider changes the answer in front of
// you; anything that has to be followed step by step uses the player. Numbers with no clean answer keep the last picture.
import { useDeferredValue, useMemo, useRef, useState } from "react";
import { ArrowCounterClockwise } from "@phosphor-icons/react";
import { knobDefaults, PLAY_FLOWS, PlayError } from "@/lib/other/flows-play";
import type { BarFlow, Flow } from "@/lib/other/flows";
import { BarStage } from "./FlowStage";
import { FlowPlayer } from "./FlowView";

/** Bars that keep their labels and never shrink: the last step shows everything. */
const grows = (f: BarFlow) => f.steps.every((s, i) => !i || s.bars.every((b, j) => { const p = f.steps[i - 1].bars[j]; return p?.label === b.label && b.value >= p.value; }));

function Whole({ flow }: { flow: Exclude<Flow, { kind: "lanes" | "grid" | "scene" }> }) {
  return (
    <figure className="viz">
      <figcaption className="t-h3">{flow.title}</figcaption>
      {flow.kind === "bars" && <div className="viz-stage"><BarStage flow={flow} at={flow.steps.length - 1} w={640} /></div>}
      <ol className="viz-work">{flow.steps.map((s, i) => <li key={i}>{"node" in s && <b>{s.node}. </b>}{s.note}</li>)}</ol>
    </figure>
  );
}

export default function FlowLab({ id }: { id: string }) {
  const pf = PLAY_FLOWS[id];
  const [vals, setVals] = useState<Record<string, number>>(() => (pf ? knobDefaults(pf) : {}));
  const deferred = useDeferredValue(vals);          // dragging a slider stays smooth; the picture catches up
  const last = useRef<Flow | null>(null);
  const result = useMemo(() => {
    if (!pf) return { error: "" };
    try { return { flow: pf.make(deferred) }; }
    catch (e) { return { error: e instanceof PlayError ? e.message : "These numbers do not work together. Try others." }; }
  }, [pf, deferred]);
  if (result.flow) last.current = result.flow;
  const flow = last.current;
  if (!pf || !flow) return null;
  const changed = pf.knobs.some((k) => vals[k.key] !== k.value);

  return (
    <section className="viz-lab" aria-label={`Try your own numbers: ${pf.title}`}>
      <div className="viz-knobs">
        {pf.knobs.map((k) => {
          const v = vals[k.key], inputId = `${id}-${k.key}`, unit = k.unit ?? "";
          return (
            <div key={k.key} className="grid gap-1">
              <label htmlFor={inputId} className="flex items-baseline justify-between gap-2"><span>{k.label}</span><b className="num">{v}{unit}</b></label>
              <input id={inputId} type="range" className="viz-scrub w-full" min={k.min} max={k.max} step={k.step ?? 1} value={v} aria-valuetext={`${v}${unit}`}
                style={{ "--at": `${((v - k.min) / (k.max - k.min)) * 100}%` } as React.CSSProperties} onChange={(e) => setVals((o) => ({ ...o, [k.key]: +e.target.value }))} />
            </div>
          );
        })}
        <button type="button" className="btn btn-sm self-end justify-self-start" disabled={!changed} onClick={() => setVals(knobDefaults(pf))}><ArrowCounterClockwise size={14} aria-hidden />Reset</button>
      </div>
      {result.error && <p role="status" className="callout callout-warn text-sm">{result.error} Showing the last numbers that worked.</p>}
      {flow.kind === undefined || flow.kind === "chain" || (flow.kind === "bars" && grows(flow)) ? <Whole flow={flow} /> : <FlowPlayer flow={flow} keep />}
    </section>
  );
}
