// Stage 10 diagram figures. Counts and sizes computed from s10.calc.
import { useId } from "react";
import { B, moeCount, patchTokens, route, ROUTE_EX } from "@/lib/genai2/stages/s10.calc";

const W = 340;

// mixture-of-experts: one token, a router, 8 experts, 2 of them run
export function MoeLayer() {
  const t = useId(), [tok, s] = ROUTE_EX[0], { top } = route(s, 2), on = new Map(top.map((x) => [x.e, x.w])), m = moeCount();
  const bw = 36, gap = (W - 8 * bw) / 7;
  return (
    <svg viewBox={`0 0 ${W} 250`} className="mx-auto w-full max-w-[520px]" role="img" aria-labelledby={t}>
      <title id={t}>{`The token "${tok}" goes to a router, which scores 8 expert feed-forward networks. Only experts ${top.map((x) => x.e + 1).join(" and ")} run, with weights ${top.map((x) => x.w.toFixed(2)).join(" and ")}. The example model stores ${B(m.total)} parameters but uses ${B(m.active)} per token.`}</title>
      <rect x={130} y={4} width={80} height={26} rx={8} fill="var(--accent-soft)" stroke="var(--accent)" />
      <text x={170} y={21} fontSize={12} textAnchor="middle" fill="var(--ink)">{`token "${tok}"`}</text>
      <rect x={110} y={46} width={120} height={26} rx={8} fill="var(--surface-2)" stroke="var(--line-strong)" />
      <text x={170} y={63} fontSize={12} textAnchor="middle" fill="var(--ink)">router: top 2 of 8</text>
      <line x1={170} y1={30} x2={170} y2={46} stroke="var(--line-strong)" />
      {Array.from({ length: 8 }, (_, e) => {
        const x = e * (bw + gap), lit = on.has(e);
        return (
          <g key={e}>
            <line x1={170} y1={72} x2={x + bw / 2} y2={104} stroke={lit ? "var(--accent)" : "var(--line)"} strokeWidth={lit ? 2 : 1} strokeDasharray={lit ? undefined : "3 3"} />
            <rect x={x} y={104} width={bw} height={44} rx={6} fill={lit ? "var(--accent)" : "var(--surface-2)"} stroke={lit ? "var(--accent)" : "var(--line-strong)"} />
            <text x={x + bw / 2} y={124} fontSize={11} textAnchor="middle" fill={lit ? "var(--accent-ink)" : "var(--muted)"}>{`E${e + 1}`}</text>
            <text x={x + bw / 2} y={140} fontSize={10} textAnchor="middle" fill={lit ? "var(--accent-ink)" : "var(--muted)"}>{lit ? on.get(e)!.toFixed(2) : "off"}</text>
          </g>
        );
      })}
      <text x={0} y={172} fontSize={11} fill="var(--muted)">Output: the two experts' outputs, mixed by those weights.</text>
      {([["stored", m.total, "var(--medium)"], ["used per token", m.active, "var(--accent)"]] as const).map(([label, v, c], i) => (
        <g key={label}>
          <text x={0} y={200 + i * 24} fontSize={11} fill="var(--ink)">{label}</text>
          <rect x={96} y={189 + i * 24} width={((W - 150) * v) / m.total} height={14} rx={3} fill={c} />
          <text x={100 + ((W - 150) * v) / m.total} y={200 + i * 24} fontSize={11} fill="var(--ink)">{B(v)}</text>
        </g>
      ))}
    </svg>
  );
}

// vision-language: an image cut into patches, each one a token
export function PatchGrid() {
  const t = useId(), side = 224, patch = 28, n = side / patch, cell = 16, toks = patchTokens(side, side, 14);
  return (
    <svg viewBox={`0 0 ${W} 200`} className="mx-auto w-full max-w-[520px]" role="img" aria-labelledby={t}>
      <title id={t}>{`A ${side} by ${side} image drawn as an ${n} by ${n} grid of ${patch} pixel patches, ${n * n} in all. Each patch is flattened into a vector and becomes one token in the language model's input, after the text tokens of the question. With 14 pixel patches the same image is ${toks} tokens.`}</title>
      {Array.from({ length: n * n }, (_, i) => {
        const r = Math.floor(i / n), c = i % n, hot = r === 2 && c === 5;
        return <rect key={i} x={c * cell} y={10 + r * cell} width={cell - 1} height={cell - 1} fill={hot ? "var(--accent)" : (r + c) % 2 ? "var(--surface-2)" : "var(--line)"} />;
      })}
      <text x={0} y={10 + n * cell + 16} fontSize={11} fill="var(--muted)">{`${side} x ${side} px, ${patch} px patches: ${n * n}`}</text>
      <line x1={n * cell + 6} y1={10 + 2.5 * cell} x2={n * cell + 34} y2={10 + 2.5 * cell} stroke="var(--accent)" strokeWidth={2} markerEnd="url(#s10arr)" />
      <defs><marker id="s10arr" viewBox="0 0 8 8" refX={6} refY={4} markerWidth={6} markerHeight={6} orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="var(--accent)" /></marker></defs>
      <text x={n * cell + 44} y={22} fontSize={11} fill="var(--ink)">LLM input, in order</text>
      {["What", "is", "this", "?", "img 1", "img 2", "...", `img ${n * n}`].map((w, i) => {
        const y = 32 + i * 18, img = w.startsWith("img");
        return (
          <g key={w + i}>
            <rect x={n * cell + 44} y={y} width={96} height={15} rx={4} fill={img ? "var(--accent-soft)" : "var(--surface-2)"} stroke={i === 5 ? "var(--accent)" : "var(--line)"} />
            <text x={n * cell + 50} y={y + 11} fontSize={10} fill="var(--ink)">{w}</text>
          </g>
        );
      })}
      <text x={0} y={192} fontSize={11} fill="var(--muted)">{`At 14 px patches the same image costs ${toks} tokens.`}</text>
    </svg>
  );
}

