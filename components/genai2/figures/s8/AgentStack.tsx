// The four layers between a model and a production agent, and what each cloud calls the top two. Names follow each vendor's docs.
import { useId } from "react";

const LAYERS = [
  { name: "Managed runtime", sub: "isolation, scaling, memory, gateway, identity, tracing" },
  { name: "Framework", sub: "loop, sessions and state, multi-agent patterns" },
  { name: "Agent", sub: "instructions and tools" },
  { name: "Model", sub: "predicts the next token" },
];
const CLOUDS = [
  ["Google Cloud: Agent Runtime", "Microsoft: Foundry Agent Service", "AWS: Bedrock AgentCore"],
  ["Google: ADK", "Microsoft: Agent Framework", "AWS: Strands Agents"],
];
const LH = 58, GAP = 8, LW = 150, W = 380;

export function AgentStack() {
  const t = useId();
  const H = LAYERS.length * LH + (LAYERS.length - 1) * GAP;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-[520px]" role="img" aria-labelledby={t}>
      <title id={t}>{`Four layers from the bottom: the model, the agent, the framework and the managed runtime. Beside the top two: Google Cloud uses ADK on Agent Runtime, Microsoft uses Agent Framework on Foundry Agent Service, and AWS uses Strands Agents on Bedrock AgentCore.`}</title>
      {LAYERS.map((l, i) => {
        const y = i * (LH + GAP);
        return (
          <g key={l.name}>
            <rect x={0} y={y} width={LW} height={LH} rx={8} fill={i < 2 ? "var(--soft)" : "var(--surface)"} stroke={i === 0 ? "var(--accent)" : "var(--line)"} strokeWidth={1.5} />
            <text x={10} y={y + 22} fontSize={12} fontWeight={600} fill="var(--ink)">{l.name}</text>
            <foreignObject x={10} y={y + 28} width={LW - 20} height={LH - 30}>
              <p style={{ margin: 0, fontSize: 11, lineHeight: 1.25, color: "var(--muted)" }}>{l.sub}</p>
            </foreignObject>
            {i < 2 && CLOUDS[i].map((c, j) => (
              <text key={c} x={LW + 14} y={y + 16 + j * 17} fontSize={11} fill="var(--ink)">{c}</text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
