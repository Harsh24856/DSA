// Stage 10 line-chart figures. Every point is computed from s10.calc.
import { majority, pct } from "@/lib/genai2/stages/s10.calc";
import { Lines } from "./Lines";

const range = (a: number, b: number, s = 1) => Array.from({ length: Math.floor((b - a) / s) + 1 }, (_, i) => a + i * s);
const COLORS = ["var(--hard)", "var(--medium)", "var(--easy)"];

// reasoning-models: majority vote accuracy against the number of samples
const VP = [0.4, 0.6, 0.8], VN = range(1, 31, 2);
export function VoteCurves() {
  const series = VP.map((p, i) => ({ label: `p = ${p}`, color: COLORS[i], pts: VN.map((n) => [n, majority(p, n)] as [number, number]) }));
  return <Lines title={`Majority vote accuracy against samples. ${VP.map((p) => `p ${p}: ${pct(majority(p, 1))} at 1 sample, ${pct(majority(p, 31))} at 31`).join("; ")}. Voting helps only when one sample is right more than half the time.`}
    series={series} xMax={31} yMax={1} xLabel="samples (n), majority vote" yLabel="chance the vote is right" xTicks={[1, 11, 21, 31]} yTicks={[0, 0.25, 0.5, 0.75, 1]} yFmt={(v) => pct(v)}
    note="Wrong answers assumed to agree, the worst case." />;
}

