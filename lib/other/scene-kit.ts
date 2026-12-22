// Shapes for the aptitude pictures (flows-play-logic.ts, flows-play-quant.ts): a clock dial, a point on a circle.
import type { SceneTone, Shape } from "./flows.ts";

/** A point `deg` degrees clockwise from the top of a circle. */
export const onDial = (cx: number, cy: number, r: number, deg: number) => ({ x: cx + r * Math.sin((deg * Math.PI) / 180), y: cy - r * Math.cos((deg * Math.PI) / 180) });
export const arc = (cx: number, cy: number, r: number, from: number, to: number) =>
  Array.from({ length: 49 }, (_, i) => onDial(cx, cy, r, from + ((to - from) * i) / 48)).flatMap((p) => [p.x, p.y]);
export const text = (id: string, x: number, y: number, t: string, tone: SceneTone = "ink", size = 18, bold = false): Shape => ({ t: "text", id, x, y, text: t, tone, size, bold, anchor: "middle" });
/** A clock face with its 12 numbers; `flip` draws it as a mirror shows it. */
export function dial(id: string, cx: number, cy: number, r: number, hour: number, min: number, tones: { hour?: SceneTone; min?: SceneTone } = {}, flip = false): Shape[] {
  const s = flip ? -1 : 1, h = onDial(cx, cy, r * 0.5, s * hour), m = onDial(cx, cy, r * 0.76, s * min);
  return [
    { t: "path", id: `${id}-rim`, pts: arc(cx, cy, r, 0, 360), tone: "muted", w: 3 },
    ...Array.from({ length: 12 }, (_, i) => { const p = onDial(cx, cy, r * 0.87, s * 30 * (i + 1)); return text(`${id}-n${i}`, p.x, p.y, `${i + 1}`, "muted", r > 90 ? 17 : 15); }),
    { t: "line", id: `${id}-h`, x1: cx, y1: cy, x2: h.x, y2: h.y, w: 8, tone: tones.hour ?? "ink" },
    { t: "line", id: `${id}-m`, x1: cx, y1: cy, x2: m.x, y2: m.y, w: 4, tone: tones.min ?? "ink" },
    { t: "dot", id: `${id}-c`, x: cx, y: cy, r: 6 },
  ];
}
