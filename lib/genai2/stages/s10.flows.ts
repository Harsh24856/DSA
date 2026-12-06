// Stage 10 (Frontier) animated walk-throughs. Every number is computed here or in s10.calc.ts.
import type { Flow, GridStep } from "../../other/flows.ts";
import { n0, r2, route, ROUTE_EX, THINK, thinkCost } from "./s10.calc.ts";

const sec = (s: number) => `${s.toFixed(s < 10 ? 1 : 0)} s`;

// reasoning-models: what a bigger thinking budget costs in time and money
function think(): Flow {
  const { rate, perM, answer, budgets } = THINK;
  const bars = (t: number) => [{ label: "thinking", value: thinkCost(t, rate, perM).s, tone: "hot" as const }, { label: "answer", value: thinkCost(answer, rate, perM).s, tone: "ok" as const }];
  return { kind: "bars", title: `Thinking budget at ${rate} tokens a second`, format: sec, steps: budgets.map((b, i) => {
    const c = thinkCost(b + answer, rate, perM);
    return { note: i === 0
      ? `No thinking: the ${answer} token answer streams at once and takes ${sec(c.s)}. The first visible token comes almost straight away.`
      : `A budget of ${n0(b)} thinking tokens adds ${sec(thinkCost(b, rate, perM).s)} before the answer starts. At $${perM} per million output tokens the request costs $${c.usd.toFixed(3)}, ${((b + answer) / answer).toFixed(0)} times the plain answer.`,
      tone: i === budgets.length - 1 ? "warn" : undefined, bars: bars(b) };
  }) };
}

// mixture-of-experts: four tokens through one router
function moeRoute(): Flow {
  const steps: GridStep[] = ROUTE_EX.map(([tok, s]) => {
    const { p, top } = route(s, 2), chosen = new Map(top.map((x) => [x.e, x.w]));
    return {
      note: `Token "${tok}": the router gives each of ${s.length} experts a probability. Only the top 2, experts ${top.map((x) => x.e + 1).join(" and ")}, run. Their outputs are mixed with weights ${top.map((x) => r2(x.w)).join(" and ")}, renormalised to sum to 1.`,
      tone: "hot",
      tables: [{ label: `router for "${tok}"`, head: ["expert", "p", "runs?", "weight"], rows: p.map((x, i) => [i + 1, r2(x), chosen.has(i) ? "yes" : "no", chosen.has(i) ? r2(chosen.get(i)!) : "-"]),
        tones: Object.fromEntries(top.map((x) => [String(x.e), "ok" as const])) }],
    };
  });
  const load = Array.from({ length: 8 }, (_, e) => ROUTE_EX.filter(([, s]) => route(s, 2).top.some((x) => x.e === e)).length);
  steps.push({ note: `Across the four tokens, experts got ${load.join(", ")} tokens. ${load.filter((l) => l === 0).length} experts sit idle while experts ${load.flatMap((l, e) => (l === Math.max(...load) ? [e + 1] : [])).join(" and ")} get ${Math.max(...load)} tokens each. Training adds pressure to spread tokens evenly, or GPUs holding busy experts become the bottleneck.`, tone: "warn",
    tables: [{ label: "tokens per expert", head: ["expert", "tokens"], rows: load.map((l, e) => [e + 1, l]) }] });
  return { kind: "grid", title: "Top-2 routing over 8 experts", steps };
}

export const FLOWS_10: Record<string, Flow> = {
  "s10-think": think(),
  "s10-moe-route": moeRoute(),
};
