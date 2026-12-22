"use client";
// Plays a lib/diagram.ts picture: every frame is a real step the algorithm took (lib/sim.ts, lib/solutions).
import { useMemo, type ReactNode } from "react";
import type { Diagram } from "@/lib/diagram";
import { Player } from "./viz/Player";
import { DiagramStage } from "./viz/DiagramStage";
import { legendOf } from "./viz/tones";

/** `keys`: arrow keys and space work anywhere on the page, for players inside a sheet. `autoplay`: starts by itself. */
export function Visualizer({ diagram: d, input, keys, autoplay }: { diagram: Diagram; input?: ReactNode; keys?: boolean; autoplay?: boolean }) {
  const { notes, legend } = useMemo(() => {
    const used = new Set<string>();
    for (const f of d.frames) {
      for (const k of ["tones", "edgeTones"] as const) if (k in f) Object.values((f as Record<string, unknown>)[k] ?? {}).forEach((t) => used.add(t as string));
      if ("active" in f && f.active) used.add("active");
      if ("deps" in f && f.deps?.length) used.add("window");
    }
    return { notes: d.frames.map((f) => f.note), legend: legendOf(used, d.kind === "table" ? { window: "Read to fill it", active: "Being filled" } : d.kind === "graph" ? d.legend : {}) };
  }, [d]);
  return <Player title={d.title} notes={notes} legend={legend} input={input} keys={keys} autoplay={autoplay} predict>{(at, w) => <DiagramStage d={d} at={at} w={w} />}</Player>;
}
