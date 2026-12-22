// Interactive walk-throughs for the aptitude chapters (see flows-play.ts). Every number is computed from the learner's values.
import { PlayError, type PlayFlow } from "./flows-play-types.ts";
import type { Flow, FlowTone, GridTable, SceneTone, Shape } from "./flows.ts";
import { arc, dial, onDial, text } from "./scene-kit.ts";
import {
  DAYS, Family, MON, dayName, handAngle, mirrorTime, mlen, oddDays, towards, walk,
} from "./aptitude-logic.ts";

const mod = (a: number, n: number) => ((a % n) + n) % n;
/** A signed number with a real minus sign, and "+ 3" / "− 3" for sums. */
const sg = (n: number) => (n < 0 ? `−${-n}` : `${n}`), pm = (n: number) => (n < 0 ? `− ${-n}` : `+ ${n}`);
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const pad = (m: number) => String(m).padStart(2, "0");

/* ---------- clocks: angle = |30H − 5.5M| ---------- */
function clocks(v: Record<string, number>): Flow {
  const { h, m } = v, H = h % 12, hour = 30 * H + 0.5 * m, min = 6 * m, raw = Math.abs(hour - min), ang = handAngle(h, m), t = `${h}:${pad(m)}`;
  const CX = 240, CY = 150, R = 130, lo = Math.min(hour, min), hi = Math.max(hour, min);
  // the angle is drawn between the hands, the long way round when that is what has been worked out so far
  const wedge = (from: number, to: number, label: string, tone: FlowTone): Shape[] => { const wide = to - from > 44, p = onDial(CX, CY, wide ? 64 : 48, (from + to) / 2 + (wide ? 0 : 180)); return [{ t: "path", id: "gap", pts: arc(CX, CY, 38, from, to), tone, w: 6 }, text("deg", p.x, p.y, label, tone, 18, true)]; };
  const face = (tones: Parameters<typeof dial>[6], extra: Shape[] = []) => [...dial("d", CX, CY, R, hour, min, tones), ...extra];
  const short = raw > 180 ? wedge(hi, lo + 360, `${ang}°`, "ok") : wedge(lo, hi, `${ang}°`, "ok");
  return { kind: "scene", height: 300, title: `The angle between the hands at ${t}`, steps: [
    { note: `At ${t}, measure where each hand points in degrees from 12, going clockwise.`, shapes: face({}) },
    { note: `The hour hand turns 30° an hour and 0.5° a minute: 30 × ${H} + 0.5 × ${m} = ${hour}°.${h === 12 ? " At 12 the hour counts as 0." : ""}`, tone: "hot", shapes: face({ hour: "hot", min: "muted" }, wedge(0, hour, `${hour}°`, "hot")) },
    { note: `The minute hand turns 6° a minute: 6 × ${m} = ${min}°.`, tone: "hot", shapes: face({ hour: "muted", min: "hot" }, wedge(0, min, `${min}°`, "hot")) },
    { note: `The gap is |30H − 5.5M| = |${30 * H} − ${5.5 * m}| = ${raw}°.`, shapes: face({}, wedge(lo, hi, `${raw}°`, "hot")) },
    ...(raw > 180 ? [{ note: `${raw}° is more than 180°, so the smaller angle is 360 − ${raw} = ${ang}°.`, tone: "warn" as const, shapes: face({}, wedge(hi, lo + 360, `${ang}°`, "warn")) }] : []),
    { note: `At ${t} the hands are ${ang}° apart.${ang === 0 ? " They lie on top of each other." : ang === 180 ? " They point in opposite directions." : ""}`, tone: "ok", shapes: face({}, short) },
  ] };
}

/* ---------- calendar: odd days, checked against the real calendar ---------- */
function calendar(v: Record<string, number>): Flow {
  const { d, m, y } = v, ml = mlen(y, m);
  if (d > ml) throw new PlayError(`${MON[m - 1]} ${y} has only ${ml} days. Pick an earlier day.`);
  const { rows, total } = oddDays(y, m, d);
  const done = y - 1, four = Math.floor(done / 400) * 400, cent = Math.floor((done % 400) / 100), rest = done % 100, leaps = Math.floor(rest / 4);
  const monDays = (Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 864e5, date = `${d} ${MON[m - 1]} ${y}`, r = mod(total, 7);
  const notes = [
    `Count the odd days (days left over after whole weeks) in the ${done} full years before ${y}. Every 400 years give 0, so the first ${four} years add nothing.`,
    ...(cent ? [`The next ${cent * 100} years give ${[0, 5, 3, 1][cent]} odd day${cent === 3 ? "" : "s"}: 100 years give 5, 200 give 3, 300 give 1.`] : []),
    `The last ${rest} years hold ${leaps} leap years, 1 odd day each plus 1 more per leap year: ${rest + leaps}, which leaves ${mod(rest + leaps, 7)} after dividing by 7.`,
    `Inside ${y}, 1 January to ${d} ${MON[m - 1]} is ${monDays} days, which leaves ${mod(monDays, 7)}.`,
    `Add them: ${total} odd days. ${total} mod 7 = ${r}, and counting from 0 = Sunday, ${r} is ${DAYS[r]}.`,
  ];
  const head = ["part", "odd days"], table = (k: number, tone: FlowTone): GridTable => ({ head, rows: rows.slice(0, k + 1), tones: { [`${k}`]: tone } });
  return { kind: "grid", title: `Which day was ${date}?`, steps: [
    ...rows.map((_, k) => ({ note: notes[k], ...(k === rows.length - 1 ? { tone: "hot" as const } : {}), tables: [table(k, "hot")] })),
    { note: `${date} falls on a ${dayName(y, m, d)}, and a real calendar agrees.`, tone: "ok", tables: [table(rows.length - 1, "ok")] },
  ] };
}

/* ---------- direction: walk on a grid, then Pythagoras ---------- */
function direction(v: Record<string, number>): Flow {
  const { a, b, c } = v, legs: [string, number][] = [["none", a], ["right", b], ["right", c]];
  const at = (k: number) => walk("north", legs.slice(0, k) as Parameters<typeof walk>[1]), end = at(3), { x, y } = end;
  const p = (k: number) => `(${sg(at(k).x)}, ${sg(at(k).y)})`, sq = x * x + y * y, dist = Number.isInteger(end.dist) ? `${end.dist}` : `√${sq} ≈ ${end.dist.toFixed(2)}`;
  const ns = y > 0 ? `${y} km north` : y < 0 ? `${-y} km south` : "no distance north or south";
  // the walk, to scale: x runs 0 to b and y runs from the lowest point to a
  const low = Math.min(0, y), k = Math.min(250 / b, 220 / (a - low)), X = (q: number) => 240 + (q - b / 2) * k, Y = (q: number) => 40 + (a - q) * k, H = 80 + (a - low) * k;
  const spot = [0, 1, 2, 3].map((i) => ({ x: X(at(i).x), y: Y(at(i).y) }));
  const compass: Shape[] = [{ t: "line", id: "ns", x1: 36, y1: 62, x2: 36, y2: 34, tone: "muted" }, { t: "line", id: "n1", x1: 36, y1: 34, x2: 30, y2: 42, tone: "muted" }, { t: "line", id: "n2", x1: 36, y1: 34, x2: 42, y2: 42, tone: "muted" }, text("n", 36, 18, "N", "muted", 16, true)];
  const tags = [[spot[0].x - 34, (spot[0].y + spot[1].y) / 2, `${a} km`], [(spot[1].x + spot[2].x) / 2, spot[1].y - 18, `${b} km`], [spot[2].x + 34, (spot[2].y + spot[3].y) / 2, `${c} km`]] as const;
  const draw = (n: number, tone: FlowTone = "hot", back = 0): Shape[] => [
    ...compass,
    ...[0, 1, 2].flatMap((i): Shape[] => { const on = i < n, q = on ? spot[i + 1] : spot[Math.min(i, n)], z = on ? spot[i] : q; return [{ t: "line", id: `leg${i}`, x1: z.x, y1: z.y, x2: q.x, y2: q.y, w: on ? 5 : 0.01, tone: i === n - 1 && !back ? tone : "ink" }]; }),
    ...tags.slice(0, n).map(([tx, ty, s], i) => text(`t${i}`, tx, ty, s, i === n - 1 && !back ? tone : "muted", 17)),
    ...(back && y ? [{ t: "line", id: "east", x1: spot[0].x, y1: spot[0].y, x2: spot[3].x, y2: spot[0].y, tone: "hot", dash: true, w: 3 }, { t: "line", id: "north", x1: spot[3].x, y1: spot[0].y, x2: spot[3].x, y2: spot[3].y, tone: "hot", dash: true, w: 3 }] as Shape[] : []),
    ...(back > 1 ? [{ t: "line", id: "home", x1: spot[0].x, y1: spot[0].y, x2: spot[3].x, y2: spot[3].y, tone: back > 2 ? "ok" : "hot", w: 5 }] as Shape[] : []),
    { t: "dot", id: "s", x: spot[0].x, y: spot[0].y, r: 8, ring: true }, text("start", spot[0].x, spot[0].y + 24, "start", "muted", 16),
    { t: "dot", id: "me", x: spot[n].x, y: spot[n].y, r: 9, tone: back > 2 ? "ok" : "hot" },
  ];
  return { kind: "scene", height: H, title: `North ${a} km, right ${b} km, right ${c} km`, steps: [
    { note: "Put the start at (0, 0). East adds to x and north adds to y.", shapes: draw(0) },
    { note: `Walking ${a} km north adds ${a} to y: now at ${p(1)}.`, shapes: draw(1) },
    { note: `Facing north, a right turn points east. Walking ${b} km east adds ${b} to x: now at ${p(2)}.`, shapes: draw(2) },
    { note: `Facing east, a right turn points south. Walking south takes ${c} from y, so y is ${a} − ${c} = ${sg(y)}: now at ${p(3)}.`, tone: "hot", shapes: draw(3) },
    { note: `Read the end point ${p(3)}: ${x} km east and ${ns} of the start.`, shapes: draw(3, "hot", 1) },
    ...(y ? [{ note: `The straight line back is the long side of a right triangle: √(${x * x} + ${y * y}) = ${dist} km.`, tone: "hot" as const, shapes: draw(3, "hot", 2) }] : []),
    { note: `The walker ends ${dist} km to the ${towards(x, y)} of the start, facing ${end.face}.`, tone: "ok", shapes: draw(3, "ok", 3) },
  ] };
}

/* ---------- blood relations: walk up and down a family tree ---------- */
/** Where each person stands in the drawing: couples side by side, children under their parents. */
const SPOT: Record<string, [number, number]> = { Ramesh: [186, 28], Sita: [290, 28], Gita: [44, 116], Mohan: [144, 116], Lata: [330, 116], Ravi: [430, 116], Asha: [54, 204], Vikram: [164, 204], Kabir: [380, 204], Dev: [54, 292], Tara: [164, 292], Mira: [54, 380] };
const COUPLES = [["Ramesh", "Sita"], ["Gita", "Mohan"], ["Lata", "Ravi"]], KIDS: [string[], string[]][] = [[["Ramesh", "Sita"], ["Mohan", "Lata"]], [["Gita", "Mohan"], ["Asha", "Vikram"]], [["Lata", "Ravi"], ["Kabir"]], [["Asha"], ["Dev"]], [["Vikram"], ["Tara"]], [["Dev"], ["Mira"]]];
const FAM = new Family().male("Ramesh", "Mohan", "Ravi", "Vikram", "Kabir", "Dev").female("Sita", "Gita", "Lata", "Asha", "Tara", "Mira")
  .marry("Ramesh", "Sita").parent("Ramesh", "Mohan", "Lata").marry("Mohan", "Gita").marry("Lata", "Ravi")
  .parent("Mohan", "Asha", "Vikram").parent("Lata", "Kabir").parent("Asha", "Dev").parent("Vikram", "Tara").parent("Dev", "Mira");
/** Going down from an ancestor, take the branch away from Asha (her brother's line, or her aunt's). */
const DOWN: Record<string, string[]> = { Asha: ["Dev", "Mira"], Mohan: ["Vikram", "Tara"], Ramesh: ["Lata", "Kabir"] };
const relTo = (a: string, b: string) => FAM.rel(a, b) ?? (() => { throw new Error(`blood play: ${a} to ${b}`); })();
function blood(v: Record<string, number>): Flow {
  const { up, down } = v;
  if (!up && !down) throw new PlayError("Move at least one generation up or down from Asha.");
  const ups = ["Asha", "Mohan", "Ramesh"].slice(0, up + 1), path = [...ups, ...DOWN[ups[up]].slice(0, down)], target = path.at(-1)!;
  const mid = (ps: string[]) => ps.reduce((n, p) => n + SPOT[p][0], 0) / ps.length;
  const wires: Shape[] = [...COUPLES.map(([a, b]): Shape => ({ t: "line", id: `c${a}`, x1: SPOT[a][0], y1: SPOT[a][1], x2: SPOT[b][0], y2: SPOT[b][1], tone: "muted", w: 2 })),
    ...KIDS.flatMap(([ps, ks]) => ks.map((c): Shape => { const x0 = mid(ps), y0 = SPOT[ps[0]][1], y1 = SPOT[c][1]; return { t: "path", id: `k${c}`, pts: [x0, y0, x0, y0 + 44, SPOT[c][0], y0 + 44, SPOT[c][0], y1], tone: "muted", w: 2 }; }))];
  const table = (k: number, last: FlowTone = "hot"): Shape[] => [...wires, ...Object.entries(SPOT).map(([p, [x, y]]): Shape => { const i = path.slice(0, k + 1).indexOf(p); return { t: "node", id: p, x, y, w: 84, text: p, ...(i < 0 ? {} : { tone: i === k ? last : p === "Asha" ? "warn" as const : "hot" as const }) }; })];
  const move = (k: number) => {
    const [from, to] = [path[k - 1], path[k]], goingUp = k <= up;
    return goingUp ? `Up one generation: ${from}'s ${relTo(to, from)} is ${to}.`
      : `Down one generation${k === up + 1 && up ? `, on the branch away from ${path[k - 2]}` : ""}: ${from}'s ${relTo(to, from)} is ${to}.`;
  };
  return { kind: "scene", height: 408, title: `${up} up and ${down} down from Asha`, steps: [
    { note: `Start at Asha. Couples are joined side by side, and children hang below their parents.`, shapes: table(0) },
    ...path.slice(1).map((_, i) => ({ note: move(i + 1), shapes: table(i + 1) })),
    { note: `Read the path: ${target} is Asha's ${relTo(target, "Asha")}.`, tone: "ok", shapes: table(path.length - 1, "ok") },
    { note: `Turn it round: Asha is ${target}'s ${relTo("Asha", target)}.`, tone: "ok", shapes: table(path.length - 1, "ok") },
  ] };
}

/* ---------- mirror clock: 11:60 − time ---------- */
function mirror(v: Record<string, number>): Flow {
  const { h, m } = v, t = `${h}:${pad(m)}`, base = h === 12 ? 23 : 11, carry = m === 0, mOut = carry ? 0 : 60 - m, hRaw = base - h + (carry ? 1 : 0), hOut = hRaw || 12;
  const got = `${hOut}:${pad(mOut)}`, want = mirrorTime(h, m);
  if (got !== want) throw new Error(`mirror play: ${t} gives ${got}, expected ${want}`);
  const hour = 30 * (h % 12) + 0.5 * m, min = 6 * m;
  // left, the real clock; right, what the mirror shows: the same hands flipped left to right
  const draw = (read: string, right: Parameters<typeof dial>[6] = {}, tone: SceneTone = "muted"): Shape[] => [
    ...dial("a", 112, 116, 98, hour, min), text("at", 112, 236, `clock ${t}`, "ink", 18, true),
    { t: "line", id: "glass", x1: 240, y1: 14, x2: 240, y2: 220, tone: "hot", w: 3, dash: true },
    ...dial("b", 368, 116, 98, -hour, -min, right), text("bt", 368, 236, read, tone, 18, true),
  ];
  return { kind: "scene", height: 256, title: `${t} in a mirror`, steps: [
    { note: "A mirror swaps left and right, so each hand lands the same distance on the other side of 12. Read the mirror's hands as if they were a normal clock.", shapes: draw("mirror") },
    { note: h === 12 ? "A time in the 12 o'clock hour uses 23:60 (that is 24:00) instead of 11:60, so the hours can be taken away." : "So the clock and its mirror image add up to 12:00. Write 12:00 as 11:60 so the minutes can be taken away.", shapes: draw(`${base}:60 − ${t}`) },
    { note: carry ? "60 − 0 = 60 minutes, a full hour: write 00 and carry 1 to the hours." : `Minutes: 60 − ${m} = ${mOut}.`, tone: carry ? "warn" : "hot", shapes: draw(`?:${pad(mOut)}`, { min: "hot" }, "hot") },
    { note: `Hours: ${base} − ${h}${carry ? " + 1" : ""} = ${hRaw}.${hRaw ? "" : " A dial has no 0, so it reads 12."}`, tone: "hot", shapes: draw(got, { hour: "hot" }, "hot") },
    { note: `The mirror shows ${want}. Check: ${t} and ${want} add up to ${h === 12 ? "24:00" : "12:00"}.`, tone: "ok", shapes: draw(want, { hour: "ok", min: "ok" }, "ok") },
  ] };
}

/* ---------- seating: n! in a row, (n − 1)! round a table ---------- */
function seating(v: Record<string, number>): Flow {
  const { n } = v, choices = Array.from({ length: n }, (_, i) => n - i);
  const prod = (k: number) => Array.from({ length: k }, (_, i) => k - i).join(" × ");
  // each seat shows how many people could still take it
  const seat = (id: string, x: number, y: number, on: boolean, label: string, tone: SceneTone): Shape[] => [{ t: "dot", id, x, y, r: 21, ring: true, tone: on ? tone : "muted" }, ...(on ? [text(`${id}t`, x, y, label, tone === "muted" ? "ink" : tone, 18, true)] : [])];
  const row = (k: number, tone: SceneTone): Shape[] => [text("rl", 240, 16, "in a row", "muted", 17), ...choices.flatMap((c, i) => seat(`r${i}`, 240 + (i - (n - 1) / 2) * 56, 54, i < k, `${c}`, tone))];
  const ring = (k: number, tone: SceneTone): Shape[] => [
    { t: "path", id: "table", pts: arc(240, 212, 52, 0, 360), tone: "muted", w: 3 }, text("tl", 240, 212, "table", "muted", 17),
    ...choices.flatMap((c, i) => { const p = onDial(240, 212, 88, (360 / n) * i); return seat(`t${i}`, p.x, p.y, i < k, i ? `${c}` : "fix", i ? tone : "warn"); }),
  ];
  return { kind: "scene", height: 330, title: `${n} people in a row and round a table`, steps: [
    { note: `${n} people and ${n} seats in a row. The first seat can take any of the ${n}.`, shapes: [...row(1, "hot"), ...ring(0, "muted")] },
    { note: `Each next seat has one person fewer left to choose from: ${choices.join(", ")}.`, shapes: [...row(n, "hot"), ...ring(0, "muted")] },
    { note: `Multiply the choices: ${n}! = ${prod(n)} = ${fact(n)} ways in a row.`, tone: "hot", shapes: [...row(n, "ok"), ...ring(0, "muted")] },
    { note: "Round a table, moving everyone one seat along gives the same seating. So fix one person's seat first.", tone: "warn", shapes: [...row(n, "muted"), ...ring(1, "hot")] },
    { note: `The other ${n - 1} people fill the remaining seats: ${prod(n - 1)}.`, shapes: [...row(n, "muted"), ...ring(n, "hot")] },
    { note: `${n - 1}! = ${fact(n - 1)} ways round the table. That is ${fact(n)} / ${n}: each round seating appeared ${n} times among the row seatings.`, tone: "ok", shapes: [...row(n, "muted"), ...ring(n, "ok")] },
  ] };
}

/* ---------- Venn: fill the overlap first ---------- */
function venn(v: Record<string, number>): Flow {
  const { a, b, ab } = v;
  if (ab > Math.min(a, b)) throw new PlayError(`"Both" cannot be more than the smaller group (${Math.min(a, b)}). Lower "both" or raise the groups.`);
  const oa = a - ab, ob = b - ab, u = a + b - ab;
  const circle = (id: string, cx: number, tone: SceneTone): Shape => ({ t: "path", id, pts: arc(cx, 150, 100, 0, 360), tone, w: 4 });
  // the four numbers of the picture; -1 is a region not worked out yet
  const draw = (x: number, y: number, z: number, w: number, hot = -1, tone: FlowTone = "hot"): Shape[] => [
    circle("a", 180, hot === 0 || hot === 3 ? tone : "ink"), circle("b", 300, hot === 2 || hot === 3 ? tone : "ink"),
    text("al", 130, 28, `cricket ${a}`, "muted", 18), text("bl", 350, 28, `football ${b}`, "muted", 18),
    ...([[x, 132], [y, 240], [z, 348]] as const).map(([q, cx], i) => text(`v${i}`, cx, 150, q < 0 ? "?" : `${q}`, i === hot || hot === 3 ? tone : q < 0 ? "muted" : "ink", 30, true)),
    ...(w < 0 ? [] : [text("w", 240, 276, `at least one: ${w}`, tone, 20, true)]),
  ];
  return { kind: "scene", height: 296, title: `Cricket ${a}, football ${b}, both ${ab}`, steps: [
    { note: `${a} play cricket, ${b} play football and ${ab} play both. Fill the middle region first: ${ab}.`, tone: "hot", shapes: draw(-1, ab, -1, -1, 1) },
    { note: `Only cricket = cricket − both = ${a} − ${ab} = ${oa}.`, shapes: draw(oa, ab, -1, -1, 0) },
    { note: `Only football = football − both = ${b} − ${ab} = ${ob}.`, shapes: draw(oa, ab, ob, -1, 2) },
    { note: `At least one game: ${a} + ${b} counts the ${ab} in the middle twice, so take them away once: ${a} + ${b} − ${ab} = ${u}.`, tone: "hot", shapes: draw(oa, ab, ob, u, 3) },
    { note: `Check: the regions add up, ${oa} + ${ab} + ${ob} = ${u}. Exactly one game: ${oa} + ${ob} = ${oa + ob}.`, tone: "ok", shapes: draw(oa, ab, ob, u, 3, "ok") },
  ] };
}

/* ---------- number series: differences, and differences of differences ---------- */
function numberSeries(v: Record<string, number>): Flow {
  const { a, d, g } = v;
  if (!d && !g) throw new PlayError("With a gap of 0 that never grows, every term is the same. Change the gap or its growth.");
  const gaps = Array.from({ length: 5 }, (_, i) => d + g * i), ts = [a];
  gaps.forEach((x, i) => ts.push(ts[i] + x));
  const head = ts.map((_, i) => `${i + 1}`);
  const table = (k: number, tone: FlowTone = "hot"): GridTable => ({ head, rowHead: ["term", "gap"], rows: [ts.map((t, i) => (i <= k ? t : i === 5 ? "?" : "")), ts.map((_, i) => (i && i <= k ? sg(gaps[i - 1]) : ""))], tones: { [`:${k}`]: tone } });
  const say = (i: number) => `${i > 1 && g ? `the gap grows by ${g} to ${sg(gaps[i - 1])}, so ` : ""}${ts[i - 1]} ${pm(gaps[i - 1])} = ${ts[i]}.`;
  return { kind: "grid", title: `Start ${a}, gap ${sg(d)}, gap grows by ${g}`, steps: [
    { note: `The series starts at ${a}. Write the gaps under the terms: the first gap is ${sg(d)}${g ? `, and each gap is ${g} more than the one before` : ", and every gap is the same"}.`, tables: [table(0)] },
    ...[1, 2, 3, 4].map((i) => ({ note: `Term ${i + 1}: ${say(i)}`, tables: [table(i)] })),
    { note: `The missing term: ${say(5)} ${g ? `The second differences are all ${g}.` : `The differences are all ${sg(d)}.`}`, tone: "ok", tables: [table(5, "ok")] },
  ] };
}

export const PLAY: Record<string, PlayFlow> = {
  "play-clocks": { title: "Angle between the hands", knobs: [
    { key: "h", label: "Hour", min: 1, max: 12, value: 4 },
    { key: "m", label: "Minutes", min: 0, max: 59, value: 20, unit: " min" },
  ], make: clocks },
  "play-calendar": { title: "Day of the week by odd days", knobs: [
    { key: "d", label: "Day", min: 1, max: 31, value: 15 },
    { key: "m", label: "Month", min: 1, max: 12, value: 8 },
    { key: "y", label: "Year", min: 1600, max: 2400, value: 1947 },
  ], make: calendar },
  "play-direction": { title: "Distance and direction from the start", knobs: [
    { key: "a", label: "Walks north", min: 1, max: 15, value: 10, unit: " km" },
    { key: "b", label: "Turns right, walks", min: 1, max: 15, value: 6, unit: " km" },
    { key: "c", label: "Turns right again, walks", min: 1, max: 15, value: 2, unit: " km" },
  ], make: direction },
  "play-blood": { title: "Reading a relation off a family tree", knobs: [
    { key: "up", label: "Generations up from Asha", min: 0, max: 2, value: 2 },
    { key: "down", label: "Then generations down", min: 0, max: 2, value: 2 },
  ], make: blood },
  "play-mirror": { title: "A clock in a mirror", knobs: [
    { key: "h", label: "Hour", min: 1, max: 12, value: 7 },
    { key: "m", label: "Minutes", min: 0, max: 59, value: 25, unit: " min" },
  ], make: mirror },
  "play-seating": { title: "Arrangements in a row and round a table", knobs: [
    { key: "n", label: "People", min: 3, max: 8, value: 5 },
  ], make: seating },
  "play-venn": { title: "Two overlapping groups", knobs: [
    { key: "a", label: "Play cricket", min: 5, max: 60, value: 35 },
    { key: "b", label: "Play football", min: 5, max: 60, value: 28 },
    { key: "ab", label: "Play both", min: 0, max: 30, value: 12 },
  ], make: venn },
  "play-number-series": { title: "A number series from its gaps", knobs: [
    { key: "a", label: "First term", min: 1, max: 30, value: 3 },
    { key: "d", label: "First gap", min: -5, max: 10, value: 1 },
    { key: "g", label: "Gap grows by", min: 0, max: 4, value: 2 },
  ], make: numberSeries },
};
