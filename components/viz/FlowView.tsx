"use client";
// A walk-through by id, in the site's player.
import { FLOWS, type Flow } from "@/lib/other/flows";
import { MAPS, type FlowMap } from "@/lib/other/maps";
import { FlowStage } from "./FlowStage";
import { Player } from "./Player";
import { FLOW } from "./tones";

export function FlowPlayer({ flow, map, keep }: { flow: Flow; map?: FlowMap; keep?: boolean }) {
  const steps = flow.steps as { note: string; tone?: keyof typeof FLOW; node?: string; label?: string }[];
  return (
    <Player title={flow.title} notes={steps.map((s) => s.note)} heads={steps.map((s) => s.node ?? s.label)} edges={steps.map((s) => s.tone && FLOW[s.tone])} keep={keep}>
      {(at, w) => <FlowStage flow={flow} map={map} at={at} w={w} />}
    </Player>
  );
}

export default function FlowById({ id }: { id: string }) {
  const flow = FLOWS[id];
  return flow ? <FlowPlayer flow={flow} map={MAPS[id]} /> : null;
}
