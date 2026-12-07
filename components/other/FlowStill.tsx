"use client";
// Walk-throughs drawn still, every step and note visible at once (Gen AI modules, CS core and System Design chapters).
// A chain reads best as a flowchart, lanes (messages between parties) as a sequence diagram, grids as numbered snapshots
// of their tables, and bars as bar charts: one chart with every note under it when the bars only grow from step to step
// (the last step already shows the whole story), else one numbered chart per step. Only scenes, whose shapes move between
// steps, keep the Remotion player: there the motion is the lesson.
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import FlowPlayer from "./FlowPlayer";
import { FLOWS, type BarFlow, type Flow, type ChainFlow, type FlowTone, type GridFlow, type GridTable, type LaneFlow } from "@/lib/other/flows";

const TONE: Record<FlowTone, string> = { ok: "var(--easy)", bad: "var(--hard)", warn: "var(--medium)", hot: "var(--accent)" };

function Flowchart({ flow }: { flow: ChainFlow }) {
  return (
    <figure className="gx-diagram gap-4">
      <figcaption className="t-h3 text-ink">{flow.title}</figcaption>
      <ol className="m-0 grid list-none gap-0 p-0">
        {flow.steps.map((s, i) => {
          const c = s.tone ? TONE[s.tone] : "var(--line-strong)";
          return (
            <li key={i} className="grid grid-cols-[32px_minmax(0,1fr)] gap-x-3">
              {/* the rail: a numbered node, then a line down to the next step */}
              <div className="flex flex-col items-center">
                <span className="num grid size-8 shrink-0 place-items-center rounded-full border-2 text-sm font-semibold"
                  style={{ borderColor: c, background: `color-mix(in oklab, ${c} 16%, var(--surface))` }}>{i + 1}</span>
                {i < flow.steps.length - 1 && <span className="my-1 w-0.5 flex-1 rounded-full bg-line-strong" aria-hidden />}
              </div>
              <div className={`min-w-0 ${i < flow.steps.length - 1 ? "pb-4" : ""}`}>
                <div className="rounded-tile border px-4 py-2 text-sm font-semibold leading-snug"
                  style={{ borderColor: c, background: `color-mix(in oklab, ${c} 8%, var(--surface))` }}>{s.node}</div>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.note}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

// Lanes as a sequence diagram: one column per party with a lifeline, one row per message (an arrow from sender to
// receiver, or a pill on one lane for an action), numbered; the notes follow as a numbered list.
function Sequence({ flow }: { flow: LaneFlow }) {
  const n = flow.lanes.length, mid = (i: number) => `${((i + 0.5) / n) * 100}%`;
  return (
    <figure className="gx-diagram gap-4">
      <figcaption className="t-h3 text-ink">{flow.title}</figcaption>
      <div className="relative grid gap-4">
        {/* lifelines, behind everything */}
        {flow.lanes.map((_, i) => <span key={i} className="absolute bottom-0 top-8 w-px -translate-x-1/2 bg-line-strong" style={{ left: mid(i) }} aria-hidden />)}
        <div className="relative grid gap-2" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {flow.lanes.map((l) => <div key={l} className="rounded-tile border border-line-strong bg-surface px-2 py-2 text-center text-sm font-semibold leading-snug">{l}</div>)}
        </div>
        <ol className="relative m-0 grid list-none gap-4 p-0 pb-2" aria-hidden>
          {flow.steps.map((s, i) => {
            const c = s.tone ? TONE[s.tone] : "var(--ink)", lo = Math.min(s.from, s.to), hi = Math.max(s.from, s.to), back = s.to < s.from;
            const label = <><span className="num mr-1 text-muted">{i + 1}</span>{s.label}</>;
            return (
              <li key={i}>
                {s.from === s.to ? (
                  <div className="flex justify-center" style={{ marginLeft: `${(lo / n) * 100}%`, width: `${100 / n}%` }}>
                    <span className="rounded-full border px-3 py-1 text-center text-xs font-semibold leading-snug"
                      style={{ borderColor: c, background: `color-mix(in oklab, ${c} 12%, var(--surface))` }}>{label}</span>
                  </div>
                ) : (
                  <div className="grid gap-1" style={{ marginLeft: mid(lo), width: `${((hi - lo) / n) * 100}%` }}>
                    <span className="mx-auto max-w-full bg-bg px-2 text-center text-xs font-semibold leading-snug">{label}</span>
                    <span className="flex items-center" style={{ color: c }}>
                      {back && <ArrowLeft size={14} weight="bold" className="-mr-1 shrink-0" />}
                      <span className="h-0.5 flex-1 rounded-full" style={{ background: c }} />
                      {!back && <ArrowRight size={14} weight="bold" className="-ml-1 shrink-0" />}
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      {/* what each numbered message means; screen readers get sender, receiver and label here */}
      <ol className="m-0 grid list-none gap-2 border-t border-line p-0 pt-4">
        {flow.steps.map((s, i) => (
          <li key={i} className="grid grid-cols-[24px_minmax(0,1fr)] gap-2 text-sm leading-relaxed">
            <span className="num font-semibold" style={{ color: s.tone ? TONE[s.tone] : undefined }}>{i + 1}</span>
            <span><span className="font-semibold">{s.label}.</span><span className="sr-only"> {flow.lanes[s.from]}{s.from === s.to ? "" : ` to ${flow.lanes[s.to]}`}.</span> <span className="text-muted">{s.note}</span></span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

// One numbered step of a grid or bar flow: its caption, then its picture.
function Snap({ i, note, tone, children }: { i: number; note: string; tone?: FlowTone; children: React.ReactNode }) {
  return (
    <li className="grid gap-3 border-t border-line pt-4 first:border-t-0 first:pt-0">
      <p className="m-0 grid grid-cols-[24px_minmax(0,1fr)] gap-2 text-sm leading-relaxed">
        <span className="num font-semibold" style={{ color: tone ? TONE[tone] : undefined }}>{i + 1}</span><span>{note}</span>
      </p>
      <div className="grid gap-3 sm:pl-8">{children}</div>
    </li>
  );
}

function Table({ t }: { t: GridTable }) {
  const tone = (r: number, c: number) => t.tones?.[`${r}:${c}`] ?? t.tones?.[`${r}`] ?? t.tones?.[`:${c}`];
  return (
    <div className="grid gap-1">
      {t.label && <p className="m-0 text-xs font-semibold text-muted">{t.label}</p>}
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={t.label ?? "Table"}>
        <table className="num border-separate border-spacing-1 text-sm">
          {t.head && <thead><tr>{t.rowHead && <th aria-hidden />}{t.head.map((h, c) => <th key={c} scope="col" className="px-2 text-center text-xs font-semibold text-muted">{h}</th>)}</tr></thead>}
          <tbody>{t.rows.map((row, r) => (
            <tr key={r}>
              {t.rowHead && <th scope="row" className="pr-2 text-left text-xs font-semibold text-muted">{t.rowHead[r]}</th>}
              {row.map((v, c) => {
                const k = tone(r, c), col = k ? TONE[k] : undefined;
                return <td key={c} className={`rounded-control border px-2 py-1 text-center ${k ? "font-semibold" : "border-line bg-surface"}`}
                  style={col ? { borderColor: col, background: `color-mix(in oklab, ${col} 18%, var(--surface))` } : undefined}>{v}</td>;
              })}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}

function Grids({ flow }: { flow: GridFlow }) {
  return (
    <figure className="gx-diagram gap-4">
      <figcaption className="t-h3 text-ink">{flow.title}</figcaption>
      <ol className="m-0 grid list-none gap-4 p-0">
        {flow.steps.map((s, i) => <Snap key={i} i={i} note={s.note} tone={s.tone}>{s.tables.map((t, j) => <Table key={j} t={t} />)}</Snap>)}
      </ol>
    </figure>
  );
}

// Bars that never shrink and keep their labels from step to step: the last step is the whole picture.
const grows = (f: BarFlow) => f.steps.every((s, i) => i === 0 || (s.bars.length === f.steps[i - 1].bars.length
  && s.bars.every((b, j) => b.label === f.steps[i - 1].bars[j].label && b.value >= f.steps[i - 1].bars[j].value)));

function BarChart({ flow, bars }: { flow: BarFlow; bars: BarFlow["steps"][number]["bars"] }) {
  const max = flow.max ?? Math.max(...flow.steps.flatMap((s) => s.bars.map((b) => b.value)), 1e-9);
  const fmt = flow.format ?? ((x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(2)));
  return (
    <dl className="m-0 grid gap-2">
      {bars.map((b) => (
        <div key={b.label} className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)] items-center gap-3 text-sm">
          <dt className="truncate font-semibold" title={b.label}>{b.label}</dt>
          <dd className="m-0 flex items-center gap-3">
            <span className="min-w-0 flex-1"><span className="block h-3 rounded-full" style={{ width: `${Math.max(1, (b.value / max) * 100)}%`, background: b.tone ? TONE[b.tone] : "var(--line-strong)" }} aria-hidden /></span>
            <span className="num shrink-0 text-right">{fmt(b.value)}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Bars({ flow }: { flow: BarFlow }) {
  if (grows(flow)) return (
    <figure className="gx-diagram gap-4">
      <figcaption className="t-h3 text-ink">{flow.title}</figcaption>
      <BarChart flow={flow} bars={flow.steps[flow.steps.length - 1].bars} />
      <ol className="m-0 grid list-none gap-2 border-t border-line p-0 pt-4">
        {flow.steps.map((s, i) => (
          <li key={i} className="grid grid-cols-[24px_minmax(0,1fr)] gap-2 text-sm leading-relaxed">
            <span className="num font-semibold" style={{ color: s.tone ? TONE[s.tone] : undefined }}>{i + 1}</span><span>{s.note}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
  return (
    <figure className="gx-diagram gap-4">
      <figcaption className="t-h3 text-ink">{flow.title}</figcaption>
      <ol className="m-0 grid list-none gap-4 p-0">
        {flow.steps.map((s, i) => (
          <Snap key={i} i={i} note={s.note} tone={s.tone}>
            <BarChart flow={flow} bars={s.bars} />
          </Snap>
        ))}
      </ol>
    </figure>
  );
}

/** The still picture of a flow, or null for a scene (shapes that move between steps), which keeps the player. */
export function stillFlow(flow: Flow): React.ReactNode | null {
  switch (flow.kind) {
    case undefined: case "chain": return <Flowchart flow={flow} />;
    case "lanes": return <Sequence flow={flow} />;
    case "grid": return <Grids flow={flow} />;
    case "bars": return <Bars flow={flow} />;
    case "scene": return null;
    default: {   // a new kind must get a still renderer here, or be listed as a scene
      const unknown: never = flow;
      throw new Error(`no still renderer for flow kind ${(unknown as Flow).kind}`);
    }
  }
}

/** A walk-through by id: still when it can be, else the player. */
export default function FlowById({ id }: { id: string }) {
  const flow = FLOWS[id];
  if (!flow) return null;
  return stillFlow(flow) ?? <FlowPlayer id={id} />;
}
