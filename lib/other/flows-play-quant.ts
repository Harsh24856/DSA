// Interactive walk-throughs for the aptitude chapters (see flows-play.ts). Every number is computed from the learner's values.
import { PlayError, type PlayFlow } from "./flows-play-types.ts";
import type { Bar, Flow, FlowTone, GridTable, SceneTone, Shape } from "./flows.ts";
import { text } from "./scene-kit.ts";

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** "7/2" style fraction in lowest terms, or a whole number. */
const frac = (n: number, d: number) => { const g = gcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
/** at most 2 decimals, Indian grouping (1,20,000) */
const n2 = (x: number) => (Math.round(x * 100) / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const inr = (x: number) => `₹${n2(x)}`;
const n4 = (x: number) => (Math.round(x * 1e4) / 1e4).toLocaleString("en-IN", { maximumFractionDigits: 4 });
const signed = (x: number) => (x < 0 ? `−${n2(-x)}` : `+${n2(x)}`);
const sup = (k: number) => String(k).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]);
const fact = (k: number): number => (k < 2 ? 1 : k * fact(k - 1));

/** HCF and LCM from a table of prime powers: lowest power of each prime for the HCF, highest for the LCM. */
function hcfLcm(v: Record<string, number>): Flow {
  const { a, b } = v;
  if (a === b) throw new PlayError("Pick two different numbers; the HCF and LCM of a number with itself is just the number.");
  const powers = (n: number) => { const m = new Map<number, number>(); for (let p = 2; n > 1; p++) while (n % p === 0) { m.set(p, (m.get(p) ?? 0) + 1); n /= p; } return m; };
  const fa = powers(a), fb = powers(b), primes = [...new Set([...fa.keys(), ...fb.keys()])].sort((x, y) => x - y);
  const ea = primes.map((p) => fa.get(p) ?? 0), eb = primes.map((p) => fb.get(p) ?? 0);
  const lo = primes.map((_, i) => Math.min(ea[i], eb[i])), hi = primes.map((_, i) => Math.max(ea[i], eb[i]));
  const value = (e: number[]) => primes.reduce((s, p, i) => s * p ** e[i], 1);
  const spell = (e: number[]) => primes.map((p, i) => (e[i] ? (e[i] > 1 ? `${p}${sup(e[i])}` : `${p}`) : "")).filter(Boolean).join(" × ") || "1";
  const cells = (e: number[]) => primes.map((p, i) => `${p}${sup(e[i])}`), blank = primes.map(() => "");
  const h = value(lo), l = value(hi);
  const table = (rows: string[][], tones?: Record<string, FlowTone>): GridTable => ({ label: "powers of each prime", head: primes.map(String), rowHead: [String(a), String(b), "HCF", "LCM"], rows, tones });
  return { kind: "grid", title: `HCF and LCM of ${a} and ${b}`, steps: [
    { note: `Factorise ${a} into primes: ${a} = ${spell(ea)}. A prime it lacks gets power 0.`, tables: [table([cells(ea), blank, blank, blank], { "0": "hot" })] },
    { note: `Factorise ${b} the same way: ${b} = ${spell(eb)}.`, tables: [table([cells(ea), cells(eb), blank, blank], { "1": "hot" })] },
    { note: h === 1 ? `For the HCF take each prime at its lowest power. No prime is in both, so the HCF is 1.` : `For the HCF take each prime at its lowest power: ${spell(lo)} = ${h}.`, tone: "hot", tables: [table([cells(ea), cells(eb), cells(lo), blank], { "2": "hot" })] },
    { note: `For the LCM take each prime at its highest power: ${spell(hi)} = ${l}.`, tone: "hot", tables: [table([cells(ea), cells(eb), cells(lo), cells(hi)], { "2": "ok", "3": "hot" })] },
    { note: `HCF is ${h} and LCM is ${l}. Check: ${h} × ${l} = ${h * l}, which is ${a} × ${b}.`, tone: "ok", tables: [table([cells(ea), cells(eb), cells(lo), cells(hi)], { "2": "ok", "3": "ok" })] },
  ] };
}

/** Simple interest: the same interest on the original principal every year. */
function simpleInterest(v: Record<string, number>): Flow {
  const { p, r, t } = v, yearly = (p * r) / 100, si = yearly * t, years = Array.from({ length: t }, (_, i) => i + 1);
  const bars = (shown: number, tone?: FlowTone): Bar[] => [{ label: "principal", value: p }, ...years.map((y) => ({ label: `year ${y}`, value: y <= shown ? p + y * yearly : 0, tone: y === shown ? tone : undefined }))];
  return { kind: "bars", title: `${inr(p)} at ${r}% simple interest for ${t} years`, max: p + si, format: (x) => inr(Math.round(x)), steps: [
    { note: `Start with the principal, ${inr(p)}. Simple interest is always worked out on this amount.`, bars: bars(0) },
    ...years.map((y) => ({ note: y === 1 ? `Year 1 adds ${r}% of ${inr(p)} = ${inr(yearly)}, so the amount is ${inr(p + yearly)}.` : `Year ${y} adds the same ${inr(yearly)} again, since the interest never earns interest. Amount: ${inr(p + y * yearly)}.`, tone: "hot" as const, bars: bars(y, "hot") })),
    { note: `SI = P × R × T / 100 = ${n2(p)} × ${r} × ${t} / 100 = ${inr(si)}, so the amount is ${inr(p + si)}.`, tone: "ok" as const, bars: bars(t, "ok") },
  ] };
}

/** Compound against simple interest year by year: CI earns interest on last year's interest. */
function compoundInterest(v: Record<string, number>): Flow {
  const { p, r, n } = v;
  const ci = (k: number) => (p * (100 + r) ** k) / 100 ** k;
  for (let k = 1; k <= n; k++) if (!Number.isInteger(ci(k))) throw new PlayError("The amount comes out in paise. Try a rate of 10% or 20%, or a principal that is a multiple of 8,000.");
  const si = (k: number) => p + (k * p * r) / 100;
  const bars = (k: number, tone?: FlowTone): Bar[] => [{ label: "with SI", value: si(k) }, { label: "with CI", value: ci(k), tone }, { label: "CI − SI", value: ci(k) - si(k), tone }];
  const diff = ci(n) - si(n), q = r / 100;
  const check = n === 2 ? `P(R/100)² = ${n2(p)} × ${q}² = ${inr(p * q * q)}` : `P(R/100)²(3 + R/100) = ${n2(p)} × ${q}² × ${3 + q} = ${inr(p * q * q * (3 + q))}`;
  return { kind: "bars", title: `${inr(p)} at ${r}% a year for ${n} years`, max: ci(n), format: (x) => inr(Math.round(x)), steps: [
    { note: `Both start at ${inr(p)}. Simple interest adds ${r}% of ${inr(p)} = ${inr((p * r) / 100)} every year.`, bars: bars(0) },
    ...Array.from({ length: n }, (_, i) => i + 1).map((k) => ({ note: k === 1 ? `Year 1: both earn ${inr((p * r) / 100)}. With one year there is no interest on interest yet.` : `Year ${k}: CI earns ${r}% of ${inr(ci(k - 1))} = ${inr(ci(k) - ci(k - 1))}, while SI earns ${inr((p * r) / 100)} again. The gap is ${inr(ci(k) - si(k))}.`, tone: "hot" as const, bars: bars(k, "hot") })),
    { note: `After ${n} years CI gives ${inr(ci(n))} and SI gives ${inr(si(n))}, so CI is ahead by ${inr(diff)}. Shortcut: ${check}.`, tone: "ok" as const, bars: bars(n, "ok") },
  ] };
}

/** Two trains crossing: the distance is both lengths, the speed is the relative speed. */
function trains(v: Record<string, number>): Flow {
  const { l1, v1, v2 } = v, l2 = 100, m1 = (v1 * 5) / 18, m2 = (v2 * 5) / 18, dist = l1 + l2, close = m1 + m2, gain = Math.abs(m1 - m2), aFast = m1 >= m2;
  // both trains to scale on two tracks: `front` is where a train's front is, `dir` the way it faces
  const k = 190 / dist, A = l1 * k, B = l2 * k;
  const train = (id: string, front: number, dir: number, len: number, y: number, name: string, speed: number, tone: SceneTone): Shape[] => {
    const x = dir > 0 ? front - len : front;
    return [{ t: "line", id: `${id}rail`, x1: 12, y1: y + 20, x2: 468, y2: y + 20, tone: "muted", w: 2 }, { t: "rect", id, x, y: y - 16, w: len, h: 32, tone, fill: 40, edge: true },
      text(`${id}n`, x + len / 2, y, name, "ink", 17, true), text(`${id}v`, x + len / 2, y - 32, `${n2(speed)} m/s`, tone, 16)];
  };
  const both = (fa: number, fb: number, dirB: number, tone: SceneTone, extra: Shape[] = []) => [...train("a", fa, 1, A, 60, "A", m1, "hot"), ...train("b", fb, dirB, B, 150, "B", m2, tone), ...extra];
  const span = (from: number, to: number, s: string, tone: SceneTone): Shape[] => [{ t: "line", id: "span", x1: from, y1: 196, x2: to, y2: 196, tone, w: 4 }, text("spant", (from + to) / 2, 216, s, tone, 18, true)];
  const back = aFast ? [240 - B, 240] : [240, 240 - A], past = aFast ? [240 + A, 240] : [240, 240 + B];   // [front of A, front of B] as an overtake starts and ends
  return { kind: "scene", height: 234, title: `Train A: ${l1} m at ${v1} km/h, train B: ${l2} m at ${v2} km/h`, steps: [
    { note: `Times 5/18 turns km/h into m/s: A does ${n2(m1)} m/s and B does ${n2(m2)} m/s.`, shapes: both(A + 14, 466 - B, -1, "warn") },
    { note: `They head towards each other, so the gap closes at ${n2(m1)} + ${n2(m2)} = ${n2(close)} m/s: add the speeds.`, tone: "hot", shapes: both(240, 240, -1, "warn", span(240 - A, 240 + B, `${l1} + ${l2} = ${dist} m still to pass`, "hot")) },
    { note: `From the fronts meeting to the tails parting, they cover both lengths, ${dist} m. Time to cross = ${dist} / ${n2(close)} = ${n2(dist / close)} seconds.`, tone: "ok", shapes: both(240 + (A * m1 + B * m1) / close, 240 + (A * m1 + B * m1) / close - A - B, -1, "warn", [text("spant", 240, 210, `crossed in ${n2(dist / close)} s`, "ok", 18, true)]) },
    ...(gain === 0
      ? [{ note: "Going the same way at the same speed, the gap never closes, so neither train passes the other.", tone: "warn" as const, shapes: both(200, 380, 1, "warn", [text("spant", 240, 210, "same way, same speed", "warn", 18, true)]) }]
      : [
        { note: `Going the same way, subtract the speeds: the faster train gains only ${n2(Math.max(m1, m2))} − ${n2(Math.min(m1, m2))} = ${n2(gain)} m/s.`, tone: "warn" as const, shapes: both(back[0], back[1], 1, "warn", [text("spant", 240, 210, `${aFast ? "A" : "B"} gains ${n2(gain)} m/s`, "warn", 18, true)]) },
        { note: `Overtaking covers the same ${dist} m, so it takes ${dist} / ${n2(gain)} = ${n2(dist / gain)} seconds.`, tone: "ok" as const, shapes: both(past[0], past[1], 1, "warn", [text("spant", 240, 210, `past in ${n2(dist / gain)} s`, "ok", 18, true)]) },
      ]),
  ] };
}

/** Boats and streams: downstream b + s, upstream b − s, then distance / speed each way. */
function boats(v: Record<string, number>): Flow {
  const { b, s, d } = v;
  if (s >= b) throw new PlayError("The boat could never go upstream. Make the boat faster than the stream.");
  const D = b + s, U = b - s, td = d / D, tu = d / U, k = 150 / D;
  // the river flows left to right; under it, the speeds as arrows laid end to end
  const arrow = (id: string, from: number, to: number, y: number, label: string, tone: SceneTone): Shape[] => {
    const w = to > from ? -9 : 9;
    return [{ t: "line", id, x1: from, y1: y, x2: to, y2: y, tone, w: 5 }, { t: "path", id: `${id}h`, pts: [to + w, y - 7, to, y, to + w, y + 7], tone, w: 5 }, text(`${id}t`, (from + to) / 2, y + 22, label, tone, 16, true)];
  };
  const river = (at: number, tone: SceneTone, extra: Shape[] = []): Shape[] => [
    { t: "rect", id: "water", x: 20, y: 40, w: 440, h: 74, tone: "hot", fill: 14 },
    ...[0, 1, 2, 3].map((i): Shape => ({ t: "path", id: `wave${i}`, pts: [60 + i * 104, 100, 70 + i * 104, 95, 80 + i * 104, 100, 90 + i * 104, 95, 100 + i * 104, 100], tone: "muted", w: 2 })),
    text("up", 66, 20, "upstream", "muted", 17), text("down", 404, 20, "downstream", "muted", 17),
    { t: "path", id: "hull", pts: [at - 30, 66, at + 30, 66, at + 20, 84, at - 20, 84, at - 30, 66], tone, w: 4 }, { t: "path", id: "sail", pts: [at, 66, at, 46, at + 16, 62, at, 62], tone, w: 3 }, ...extra,
  ];
  const X = 165;
  return { kind: "scene", height: 226, title: `Boat ${b} km/h, stream ${s} km/h, ${d} km each way`, steps: [
    { note: `In still water the boat goes ${b} km/h. The river flows at ${s} km/h towards the downstream town: a floating log would move at that speed.`, shapes: river(66, "ink", [...arrow("boat", X, X + b * k, 140, `boat ${b}`, "ink"), ...arrow("flow", X, X + s * k, 190, `stream ${s}`, "hot")]) },
    { note: `Going downstream the stream helps: ${b} + ${s} = ${D} km/h.`, tone: "hot", shapes: river(240, "hot", [...arrow("boat", X, X + b * k, 140, `boat ${b}`, "ink"), ...arrow("flow", X + b * k, X + D * k, 140, `+ ${s}`, "hot"), ...arrow("sum", X, X + D * k, 190, `${D} km/h`, "hot")]) },
    { note: `Time downstream = ${d} / ${D} = ${n2(td)} hours.`, shapes: river(408, "ink", [text("tt", 240, 160, `${d} km in ${n2(td)} h`, "ink", 20, true)]) },
    { note: `Coming back upstream the stream holds it back: ${b} − ${s} = ${U} km/h.`, tone: "warn", shapes: river(240, "warn", [...arrow("boat", X + D * k, X + D * k - b * k, 140, `boat ${b}`, "ink"), ...arrow("flow", X + D * k - b * k, X + D * k - U * k, 190, `− ${s}`, "hot"), ...arrow("sum", X + D * k, X + D * k - U * k, 190, `${U} km/h`, "warn")]) },
    { note: `Time upstream = ${d} / ${U} = ${n2(tu)} hours, longer than going down.`, shapes: river(66, "ink", [text("tt", 240, 160, `${d} km in ${n2(tu)} h`, "ink", 20, true)]) },
    { note: `The round trip takes ${n2(td)} + ${n2(tu)} = ${n2(td + tu)} hours. Check: (${D} + ${U}) / 2 = ${b} is the boat, and (${D} − ${U}) / 2 = ${s} is the stream.`, tone: "ok", shapes: river(66, "ok", [text("tt", 240, 160, `there and back: ${n2(td + tu)} h`, "ok", 20, true)]) },
  ] };
}

/** A rectangle whose every side changes by p%: lengths and perimeter scale by (1 + p/100), the area by its square. */
function rectangle(v: Record<string, number>): Flow {
  const { l, b, p } = v;
  if (p === 0) throw new PlayError("Move the change off 0% so the sides actually change.");
  const k = (100 + p) / 100, l2 = l * k, b2 = b * k, per = 2 * (l + b), area = l * b, areaPct = 2 * p + (p * p) / 100, per2 = n4(2 * (l2 + b2)), area2 = n4(l2 * b2);
  const up = p > 0 ? "up" : "down", pp = p < 0 ? `(−${-p})` : `${p}`;
  // both rectangles share a corner, so what was added (or lost) is the strip between them
  const z = Math.min(300 / (l * Math.max(1, k)), 190 / (b * Math.max(1, k))), X = 90, Y = 40, w1 = l * z, h1 = b * z, w2 = w1 * k, h2 = h1 * k, w = Math.max(w1, w2), h = Math.max(h1, h2);
  const draw = (after: boolean, inside: string, tone: SceneTone, side: SceneTone = "ink", edge = false): Shape[] => [
    ...(after ? [{ t: "rect", id: "new", x: X, y: Y, w: w2, h: h2, tone, fill: 26, edge: true } as Shape] : []),
    { t: "rect", id: "old", x: X, y: Y, w: w1, h: h1, tone: "ink", fill: after ? 0 : 8, edge: true },
    ...(edge ? [{ t: "path", id: "edge", pts: [X, Y, X + w2, Y, X + w2, Y + h2, X, Y + h2, X, Y], tone, w: 6 } as Shape] : []),
    text("l", X + w / 2, 18, after ? `${l} to ${n2(l2)} m` : `${l} m`, side, 17, true), text("b", 44, Y + h / 2 - 11, after ? `${b} to` : `${b} m`, side, 17, true), ...(after ? [text("b2", 44, Y + h / 2 + 11, `${n2(b2)} m`, side, 17, true)] : []),
    text("in", 240, Y + h + 26, inside, tone, 20, true),
  ];
  return { kind: "scene", height: Y + h + 46, title: `A ${l} m by ${b} m rectangle, every side ${up} ${Math.abs(p)}%`, steps: [
    { note: `Perimeter = 2(${l} + ${b}) = ${per} m and area = ${l} × ${b} = ${area} m².`, shapes: draw(false, `area ${area} m²`, "ink") },
    { note: `Every side goes ${up} ${Math.abs(p)}%, so each is multiplied by ${n2(k)}: ${n2(l2)} m and ${n2(b2)} m.`, tone: "hot", shapes: draw(true, `sides × ${n2(k)}`, "hot", "hot") },
    { note: `The perimeter is a length too, so it also changes by ${signed(p)}%: 2(${n2(l2)} + ${n2(b2)}) = ${per2} m.`, shapes: draw(true, `perimeter ${signed(p)}%`, "warn", "ink", true) },
    { note: `Area multiplies two lengths, so it is multiplied by ${n2(k)} × ${n2(k)} = ${n4(k * k)}: ${n2(l2)} × ${n2(b2)} = ${area2} m².`, tone: "hot", shapes: draw(true, `area ${area2} m²`, "hot") },
    { note: `Area change = 2 × ${pp} + ${pp} × ${pp} / 100 = ${signed(areaPct)}%, whatever the starting sides were.`, tone: "ok", shapes: draw(true, `area ${signed(areaPct)}%`, "ok") },
  ] };
}

/** A triangle from two angles: the third from the 180° sum, outside angles, and what the largest angle says. */
function triangle(v: Record<string, number>): Flow {
  const { A, B } = v, C = 180 - A - B;
  if (C <= 0) throw new PlayError("Angles A and B must add up to less than 180°. Make one of them smaller.");
  const ang = [A, B, C], out = ang.map((x) => 180 - x), deg = (x: number) => `${x}°`, names = ["A", "B", "C"];
  const big = Math.max(...ang), at = names.filter((_, i) => ang[i] === big);
  const kind = big === 90 ? "right" : big > 90 ? "obtuse" : "acute";
  const equal = new Set(ang).size === 2 ? " Two angles are equal, so the sides opposite them are equal: it is isosceles." : "";
  // A and B on the base, C above it by the sine rule, scaled to fit
  const rad = Math.PI / 180, side = Math.sin(B * rad) / Math.sin(C * rad), cx = side * Math.cos(A * rad), cy = side * Math.sin(A * rad);
  const left = Math.min(0, cx), wide = Math.max(1, cx) - left, k = Math.min(330 / wide, 190 / cy), X = (q: number) => 240 + (q - left - wide / 2) * k, H = cy * k;
  const pt = [[X(0), 44 + H], [X(1), 44 + H], [X(cx), 44]] as const, mx = (pt[0][0] + pt[1][0] + pt[2][0]) / 3, my = (pt[0][1] + pt[1][1] + pt[2][1]) / 3;
  /** `show` is the label at each corner, "" for none; `o` marks which outside angles are drawn. */
  const draw = (show: string[], tones: (SceneTone | undefined)[], outs: boolean[] = [], total = ""): Shape[] => [
    { t: "path", id: "tri", pts: [...pt[0], ...pt[1], ...pt[2], ...pt[0]], w: 4 },
    ...outs.flatMap((on, i): Shape[] => { if (!on) return []; const from = pt[i === 1 ? 0 : 1], [x, y] = pt[i], q = Math.hypot(x - from[0], y - from[1]) || 1, ex = x + ((x - from[0]) / q) * 46, ey = y + ((y - from[1]) / q) * 46; return [{ t: "line", id: `ext${i}`, x1: x, y1: y, x2: ex, y2: ey, tone: "hot", dash: true, w: 3 }, text(`out${i}`, i === 2 ? ex - 26 : ex, i === 2 ? ey + 6 : ey - 18, `${out[i]}°`, "hot", 17, true)]; }),
    ...pt.flatMap(([x, y], i): Shape[] => { const q = Math.hypot(x - mx, y - my) || 1; return [{ t: "dot", id: `p${i}`, x, y, r: 7, tone: tones[i] ?? "ink" }, text(`a${i}`, Math.max(46, Math.min(434, i === 2 && outs[2] ? x + 44 : x + ((x - mx) / q) * 34)), i === 2 ? 18 : y + 28, show[i], tones[i] ?? "ink", 19, true)]; }),
    ...(total ? [text("total", 240, 44 + H + 60, total, "hot", 18, true)] : []),
  ];
  const ins = names.map((n, i) => `${n} ${deg(ang[i])}`);
  const last = kind === "right"
    ? `${at[0]} = 90°, so it is a right triangle. The side opposite ${at[0]} is the hypotenuse, and Pythagoras holds: the squares of the other two sides add to its square.`
    : at.length === 3 ? "All three angles are 60°, so the triangle is acute and equilateral: all three sides are equal."
    : `The largest angle${at.length > 1 ? "s are" : " is"} ${at.join(" and ")} = ${big}°, ${kind === "obtuse" ? "over" : "under"} 90°, so the triangle is ${kind}. The longest side is opposite ${at.length > 1 ? "those angles" : at[0]}.`;
  return { kind: "scene", height: 44 + H + 78, title: `A triangle with A = ${A}° and B = ${B}°`, steps: [
    { note: `Two angles are given: A = ${A}° and B = ${B}°. The third, C, is unknown.`, shapes: draw([ins[0], ins[1], "C ?"], ["hot", "hot"]) },
    { note: `The angles of a triangle add to 180°, so C = 180 − ${A} − ${B} = ${C}°.`, tone: "hot", shapes: draw(ins, [undefined, undefined, "hot"], [], `${A} + ${B} + ${C} = 180`) },
    { note: `The outside angle at A is 180 − ${A} = ${out[0]}°, the same as the two far angles B + C = ${B} + ${C}.`, tone: "hot", shapes: draw(ins, [undefined, "hot", "hot"], [true, false, false], `${B} + ${C} = ${out[0]}`) },
    { note: `Likewise the outside angles at B and C are ${out[1]}° and ${out[2]}°. All three outside angles add to 360°.`, shapes: draw(ins, [], [true, true, true], `outside: ${out.join(" + ")} = 360`) },
    { note: last + equal, tone: "ok", shapes: draw(ins, names.map((n) => (at.includes(n) ? "ok" : undefined))) },
  ] };
}

/** Two dice: the 6 × 6 grid of sums, the cells that hit the target, favourable over 36. */
function dice(v: Record<string, number>): Flow {
  const { s } = v, faces = [1, 2, 3, 4, 5, 6];
  const hits = faces.flatMap((r) => faces.filter((c) => r + c === s).map((c) => [r, c]));
  const k = hits.length, tones = (t: FlowTone) => Object.fromEntries(hits.map(([r, c]) => [`${r - 1}:${c - 1}`, t]));
  const table = (tn?: Record<string, FlowTone>): GridTable => ({ label: "first die down, second across", head: faces.map(String), rowHead: faces.map(String), rows: faces.map((r) => faces.map((c) => r + c)), tones: tn });
  return { kind: "grid", title: `Two dice: chance of a sum of ${s}`, steps: [
    { note: "Two dice give 6 × 6 = 36 equally likely outcomes. Each cell shows the sum of one outcome.", tables: [table()] },
    { note: `Mark every cell where the sum is ${s}. They lie on one diagonal, and the diagonal through 7 is the longest.`, tone: "hot", tables: [table(tones("hot"))] },
    { note: `Count them: ${hits.map(([r, c]) => `(${r}, ${c})`).join(", ")}. That is ${k} ${k === 1 ? "way" : "ways"}, and 6 − |${s} − 7| = ${6 - Math.abs(s - 7)} agrees.`, tone: "hot", tables: [table(tones("hot"))] },
    { note: `P(sum is ${s}) = favourable / total = ${k}/36${frac(k, 36) === `${k}/36` ? "" : ` = ${frac(k, 36)}`}.`, tone: "ok", tables: [table(tones("ok"))] },
    { note: `So P(sum is not ${s}) = 1 − ${frac(k, 36)} = ${frac(36 - k, 36)}: the other ${36 - k} cells.`, tables: [table(Object.fromEntries(faces.flatMap((r) => faces.filter((c) => r + c !== s).map((c) => [`${r - 1}:${c - 1}`, "warn" as const]))))] },
  ] };
}

export const PLAY: Record<string, PlayFlow> = {
  "play-numbers": { title: "HCF and LCM by prime factors", knobs: [
    { key: "a", label: "First number", min: 2, max: 200, value: 84 },
    { key: "b", label: "Second number", min: 2, max: 200, value: 120 },
  ], make: hcfLcm },
  "play-si": { title: "Simple interest year by year", knobs: [
    { key: "p", label: "Principal", min: 1000, max: 20000, step: 500, value: 5000, unit: " rupees" },
    { key: "r", label: "Rate", min: 1, max: 15, value: 8, unit: "% a year" },
    { key: "t", label: "Time", min: 2, max: 6, value: 4, unit: " years" },
  ], make: simpleInterest },
  "play-ci": { title: "Compound against simple interest", knobs: [
    { key: "p", label: "Principal", min: 1000, max: 20000, step: 1000, value: 10000, unit: " rupees" },
    { key: "r", label: "Rate", min: 5, max: 20, step: 5, value: 10, unit: "% a year" },
    { key: "n", label: "Time", min: 2, max: 3, value: 3, unit: " years" },
  ], make: compoundInterest },
  "play-speed": { title: "Two trains crossing", knobs: [
    { key: "l1", label: "Train A's length", min: 50, max: 400, step: 10, value: 150, unit: " m" },
    { key: "v1", label: "Train A's speed", min: 18, max: 144, step: 18, value: 54, unit: " km/h" },
    { key: "v2", label: "Train B's speed", min: 18, max: 144, step: 18, value: 36, unit: " km/h" },
  ], make: trains },
  "play-boats": { title: "Downstream and back", knobs: [
    { key: "b", label: "Boat in still water", min: 4, max: 30, value: 12, unit: " km/h" },
    { key: "s", label: "Stream", min: 1, max: 10, value: 3, unit: " km/h" },
    { key: "d", label: "Distance each way", min: 6, max: 96, step: 6, value: 36, unit: " km" },
  ], make: boats },
  "play-area": { title: "A rectangle that grows or shrinks", knobs: [
    { key: "l", label: "Length", min: 2, max: 50, value: 20, unit: " m" },
    { key: "b", label: "Breadth", min: 2, max: 50, value: 15, unit: " m" },
    { key: "p", label: "Every side changes by", min: -50, max: 100, step: 5, value: 10, unit: "%" },
  ], make: rectangle },
  "play-geometry": { title: "The angles of a triangle", knobs: [
    { key: "A", label: "Angle A", min: 10, max: 150, step: 5, value: 50, unit: "°" },
    { key: "B", label: "Angle B", min: 10, max: 150, step: 5, value: 60, unit: "°" },
  ], make: triangle },
  "play-probability": { title: "Two dice and a target sum", knobs: [
    { key: "s", label: "Target sum", min: 2, max: 12, value: 7 },
  ], make: dice },
};
