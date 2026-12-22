"use client";
// Draws one step of a walk-through (lib/other/flows.ts): a map of the real parts with messages moving between them, a
// sequence of messages, tables that fill in, bars, or a scene of shapes. The words stay in the player's caption.
import { motion } from "motion/react";
import {
  ArrowsSplit, Bell, BracketsCurly, Brain, Browser, Car, ChartLine, Clock, Cpu, CreditCard, Database, DeviceMobile, FileText, Gear,
  Globe, HardDrives, Image, Lightning, ListBullets, Lock, MagnifyingGlass, Package, Queue, Storefront, User, type Icon,
} from "@phosphor-icons/react";
import type { BarFlow, Flow, FlowTone, GridFlow, GridTable, LaneFlow, SceneFlow, SceneTone, Shape } from "@/lib/other/flows";
import type { FlowMap, MapIcon } from "@/lib/other/maps";
import { FLOW, flowPaint } from "./tones";

const ICON: Record<MapIcon, Icon> = {
  user: User, phone: DeviceMobile, browser: Browser, server: HardDrives, db: Database, cache: Lightning, queue: Queue, globe: Globe,
  split: ArrowsSplit, file: FileText, cpu: Cpu, clock: Clock, bell: Bell, lock: Lock, card: CreditCard, car: Car, box: Package,
  gear: Gear, brain: Brain, chart: ChartLine, list: ListBullets, search: MagnifyingGlass, shop: Storefront, class: BracketsCurly, image: Image,
};
const EASE = [0.22, 1, 0.36, 1] as const, MOVE = { duration: 0.45, ease: EASE };
const mix = (pct: number, c: string, on = "var(--card)") => `color-mix(in oklab, ${c} ${pct}%, ${on})`;

/* ---------- a map: parts, wires, and what moved in this step ---------- */
function MapStage({ map, at, w, tone }: { map: FlowMap; at: number; w: number; tone?: FlowTone }) {
  const small = w < 520, ids = Object.keys(map.nodes), cols = ids.map((k) => map.nodes[k][2]), rows = ids.map((k) => map.nodes[k][3]);
  const left = Math.min(...cols), span = Math.max(...cols) - left + 1, px = Math.min(236, w / span), py = small ? 134 : 116;
  const cw = Math.min(196, px - (small ? 18 : 40)), ch = small ? 106 : 78, W = px * span, H = Math.max(...rows) * py + ch + 8;
  const spot = (k: string) => ({ x: (map.nodes[k][2] - left + 0.5) * px, y: map.nodes[k][3] * py + ch / 2 + 4 });
  const here = (k: string) => (map.nodes[k][4] ?? 0) <= at;
  const now = map.steps[at], state: Record<string, string> = {}, color = FLOW[tone ?? "hot"];
  for (let i = 0; i <= at; i++) Object.assign(state, map.steps[i][1]);
  // a message that leaves a part another message is still travelling to waits for it
  const due: Record<string, number> = {};
  const moves = now[0].split(" ").filter((m) => m.includes(">")).map((m) => {
    const [a, b] = m.split(">"), wait = due[a] ?? 0; due[b] = wait + 0.55;
    return { a, b, wait };
  }).map((m, i, all) => ({ ...m, gone: all.slice(i + 1).some((r) => r.a === m.b && r.b === m.a) }));   // a request fades as its answer comes back the same way
  const busy = new Set(now[0].split(/[ >]/)), ends = new Set(moves.length ? moves.map((m) => m.b) : now[0].split(" "));
  /** Where the line between two cards meets the edge of the second one. */
  const edge = (a: { x: number; y: number }, b: { x: number; y: number }, gap: number) => {
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const t = Math.min(Math.abs(dx) > 0.01 ? (cw / 2) / Math.abs(dx) : 9, Math.abs(dy) > 0.01 ? (ch / 2) / Math.abs(dy) : 9);
    return { x: b.x - dx * t - (dx / len) * gap, y: b.y - dy * t - (dy / len) * gap };
  };
  return (
    <div className="relative mx-auto" style={{ width: W, height: H }}>
      <svg width={W} height={H} className="absolute inset-0" aria-hidden>
        {map.wires.split(" ").filter((e) => e.split("-").every(here)).map((e) => {
          const [a, b] = e.split("-").map(spot);
          return <line key={e} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--line-strong)" strokeWidth={2} />;
        })}
        {moves.map(({ a, b, wait, gone }) => {
          const A = spot(a), B = spot(b), from = edge(B, A, 0), to = edge(A, B, 10), ang = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
          return (
            <motion.g key={`${at}${a}${b}`} animate={{ opacity: gone ? 0 : 1 }} transition={{ delay: wait + 0.6, duration: 0.15 }}>
              <motion.line x1={from.x} y1={from.y} stroke={color} strokeWidth={4} strokeLinecap="round" initial={{ x2: from.x, y2: from.y, opacity: 0 }} animate={{ x2: to.x, y2: to.y, opacity: 1 }} transition={{ ...MOVE, duration: 0.6, delay: wait }} />
              <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: wait + 0.4, duration: 0.15 }}><path d="M0,0 L-11,-7 L-11,7 Z" fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" transform={`translate(${to.x + Math.cos((ang * Math.PI) / 180) * 7},${to.y + Math.sin((ang * Math.PI) / 180) * 7}) rotate(${ang})`} /></motion.g>
            </motion.g>
          );
        })}
      </svg>
      {ids.map((k) => {
        const [icon, name] = map.nodes[k], I = ICON[icon], p = spot(k), on = busy.has(k), end = ends.has(k), fresh = now[1]?.[k] !== undefined && now[1][k] !== "";
        return (
          <motion.div key={k} data-now={end ? "" : undefined} data-part={k} aria-hidden={!here(k)} initial={false} animate={{ opacity: here(k) ? 1 : 0 }} transition={{ duration: 0.25 }}
            className={`absolute flex overflow-hidden rounded-xl border-2 transition-colors duration-300 ${small ? "flex-col items-center justify-center gap-0.5 px-0.5 text-center" : "items-center gap-3 px-3"}`}
            style={{ left: p.x - cw / 2, top: p.y - ch / 2, width: cw, height: ch, borderColor: end ? color : on ? mix(55, color) : "var(--line)", background: end ? mix(16, color) : "var(--card)" }}>
            <I size={small ? 20 : 26} weight={on ? "fill" : "regular"} className="shrink-0" style={{ color: on ? color : "var(--muted)" }} aria-hidden />
            <span className="grid min-w-0 max-w-full">
              <span className={`font-semibold ${small ? "text-xs leading-4" : "text-sm leading-5"} break-words`}>{name}</span>
              {state[k] && <motion.span key={state[k]} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: due[k] ?? 0, duration: 0.25 }} className={`num text-xs leading-4 break-words ${fresh ? "font-medium text-ink" : "text-muted"}`}>{state[k]}</motion.span>}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

/* ---------- messages between parties, one at a time ---------- */
function LaneStage({ flow, at, w }: { flow: LaneFlow; at: number; w: number }) {
  const n = flow.lanes.length, W = Math.min(w, 760), lane = W / n, small = W < 520, row = small ? 58 : 50, x = (i: number) => (i + 0.5) * lane;
  return (
    <div className="mx-auto" style={{ width: W }}>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {flow.lanes.map((l, i) => {
          const s = flow.steps[at], on = i === s.from || i === s.to;
          return <div key={l} className={`grid min-h-10 place-items-center rounded-control border-2 bg-card px-1 py-1 text-center font-semibold break-words transition-colors duration-300 ${small ? "text-xs leading-4" : "text-sm leading-5"}`} style={{ borderColor: on ? FLOW[s.tone ?? "hot"] : "var(--line)" }}>{l}</div>;
        })}
      </div>
      <div className="relative" style={{ height: flow.steps.length * row + 12 }}>
        {flow.lanes.map((l, i) => <span key={l} className="absolute inset-y-0 w-px bg-line-strong" style={{ left: x(i) }} aria-hidden />)}
        {flow.steps.slice(0, at + 1).map((s, i) => {
          const now = i === at, c = FLOW[s.tone ?? "hot"], self = s.from === s.to, right = s.to > s.from, a = x(Math.min(s.from, s.to)), len = Math.abs(s.to - s.from) * lane;
          const room = Math.min(W, Math.max(len - 12, small ? 150 : 190)), mid = Math.max(room / 2, Math.min(W - room / 2, (x(s.from) + x(s.to)) / 2));
          return (
            <motion.div key={i} data-now={now ? "" : undefined} className="absolute inset-x-0" style={{ top: i * row, height: row }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <span className={`absolute grid place-items-center text-center font-medium ${small ? "text-xs leading-4" : "text-sm leading-5"}`} style={{ left: mid - room / 2, width: room, bottom: self ? 10 : 16 }}>
                <span className={`rounded-md px-2 py-0.5 ${now ? "" : "text-muted"}`} style={self ? { background: mix(18, c), boxShadow: `inset 0 0 0 ${now ? 2 : 1}px ${c}` } : { background: "var(--surface)" }}>{s.label}</span>
              </span>
              {!self && (
                <svg className="absolute" style={{ left: a, bottom: 2 }} width={len} height={14} opacity={now ? 1 : 0.55} aria-hidden>
                  <motion.g initial={now ? { clipPath: right ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)" } : false} animate={{ clipPath: "inset(0 0% 0 0%)" }} transition={{ duration: 0.5, ease: EASE }}>
                    <line x1={right ? 2 : 10} x2={right ? len - 10 : len - 2} y1={7} y2={7} stroke={c} strokeWidth={now ? 3.5 : 2} />
                    <path d={right ? `M${len - 2},7 l-11,-6 v12 z` : "M2,7 l11,-6 v12 z"} fill={c} />
                  </motion.g>
                </svg>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- tables whose cells change ---------- */
const isWord = (v: string | number) => typeof v === "string" && v.length > 14;
export function LiveTable({ t, before, small }: { t: GridTable; before?: GridTable; small?: boolean }) {
  const tone = (r: number, c: number) => t.tones?.[`${r}:${c}`] ?? t.tones?.[`${r}`] ?? t.tones?.[`:${c}`];
  const side = small ? "px-1.5" : "px-3";
  return (
    <div className="grid max-w-full min-w-0 justify-items-center gap-2">
      {t.label && <p className="text-sm font-medium text-muted">{t.label}</p>}
      <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label={t.label ?? "Table"}>
        <table className="num border-separate border-spacing-1 text-sm">
          {t.head && <thead><tr>{t.rowHead && <td />}{t.head.map((h, c) => <th key={c} scope="col" className={`${side} pb-1 text-center font-medium text-muted`}>{h}</th>)}</tr></thead>}
          <tbody>{t.rows.map((row, r) => (
            <tr key={r}>
              {t.rowHead && <th scope="row" className="pr-2 text-left font-medium text-muted">{t.rowHead[r]}</th>}
              {row.map((v, c) => {
                const k = tone(r, c), p = flowPaint(k), changed = before && before.rows[r]?.[c] !== v;
                return (
                  <td key={c} data-now={k === "hot" ? "" : undefined} className={`h-9 min-w-9 rounded-lg ${side} py-1 ${isWord(v) ? "text-left" : "text-center"} ${k ? "font-semibold" : ""} transition-colors duration-300`} style={{ background: p.fill, boxShadow: `inset 0 0 0 ${k ? 2 : 1}px ${p.edge}` }}>
                    <motion.span key={String(v)} className="inline-block" initial={changed ? { opacity: 0, y: -8 } : false} animate={{ opacity: 1, y: 0 }} transition={MOVE}>{v}</motion.span>
                  </td>
                );
              })}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
function GridStage({ flow, at, w }: { flow: GridFlow; at: number; w: number }) {
  const was = flow.steps[at - 1];
  return <div className="flex flex-wrap items-start justify-center gap-x-10 gap-y-6">{flow.steps[at].tables.map((t, i) => <LiveTable key={i} t={t} before={was?.tables[i]} small={w < 480} />)}</div>;
}

/* ---------- bars ---------- */
export function BarStage({ flow, at, w }: { flow: BarFlow; at: number; w: number }) {
  const max = flow.max ?? Math.max(...flow.steps.flatMap((s) => s.bars.map((b) => b.value)), 1e-9), small = w < 480;
  const show = flow.format ?? ((x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(2)));
  return (
    <dl className="mx-auto grid w-full max-w-2xl gap-x-4 gap-y-3" style={{ gridTemplateColumns: small ? "minmax(0,1fr)" : "minmax(80px,max-content) minmax(0,1fr)" }}>
      {flow.steps[at].bars.map((b, i) => (
        <div key={i} className={small ? "grid gap-1" : "contents"}>
          <dt className="self-center text-sm font-medium">{b.label}</dt>
          <dd className="m-0 flex items-center gap-3">
            <motion.span className="h-7 min-w-1 rounded-lg transition-colors duration-300" initial={false} animate={{ width: `${Math.max(0, Math.min(1, b.value / max)) * 74}%` }} transition={{ duration: 0.5, ease: EASE }}
              style={{ background: b.tone ? FLOW[b.tone] : mix(38, "var(--accent)") }} aria-hidden />
            <span className="num text-sm font-semibold">{show(b.value)}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- a scene of shapes: a shape that keeps its id glides ---------- */
const INK: Record<SceneTone, string> = { ...FLOW, ink: "var(--ink)", muted: "var(--muted)" };
function Draw({ s }: { s: Shape }) {
  const c = INK[s.tone ?? "ink"], enter = { opacity: 0 };
  switch (s.t) {
    case "dot": return <motion.circle initial={{ ...enter, cx: s.x, cy: s.y, r: s.r ?? 7 }} animate={{ opacity: 1, cx: s.x, cy: s.y, r: s.r ?? 7 }} transition={MOVE} fill={s.ring ? "var(--surface)" : c} stroke={c} strokeWidth={s.ring ? 3 : 0} />;
    case "line": { const to = { x1: s.x1, y1: s.y1, x2: s.x2, y2: s.y2 }; return <motion.line initial={{ ...enter, ...to }} animate={{ opacity: 1, ...to }} transition={MOVE} stroke={c} strokeWidth={s.w ?? 3} strokeDasharray={s.dash ? "8 6" : undefined} strokeLinecap="round" />; }
    case "rect": { const to = { attrX: s.x, attrY: s.y, width: Math.max(0, s.w), height: Math.max(0, s.h) }; return <motion.rect initial={{ ...enter, ...to }} animate={{ opacity: 1, ...to }} transition={MOVE} rx={3} style={{ fill: s.fill === 0 ? "none" : mix(s.fill ?? 20, c, "var(--surface)"), transition: "fill .3s" }} stroke={s.edge ? c : "none"} strokeWidth={2} />; }
    case "path": { const d = s.pts.reduce((a, v, i) => a + (i % 2 ? `,${v.toFixed(1)}` : `${i ? " L" : "M"}${v.toFixed(1)}`), ""); return <motion.path initial={{ ...enter, d }} animate={{ opacity: 1, d }} transition={MOVE} fill="none" stroke={c} strokeWidth={s.w ?? 3} strokeDasharray={s.dash ? "8 6" : undefined} strokeLinejoin="round" />; }
    case "text": return <motion.text initial={{ ...enter, attrX: s.x, attrY: s.y }} animate={{ opacity: 1, attrX: s.x, attrY: s.y }} transition={MOVE} fill={c} fontSize={s.size ?? 18} fontWeight={s.bold ? 600 : 500} textAnchor={s.anchor ?? "start"} dominantBaseline="central" className="num">{s.text}</motion.text>;
    case "node": {
      const lines = s.text.split("\n"), h = lines.length * 20 + 12, to = { attrX: s.x - s.w / 2, attrY: s.y - h / 2 };
      return (
        <motion.g initial={enter} animate={{ opacity: 1 }} transition={MOVE}>
          <motion.rect initial={to} animate={to} transition={MOVE} width={s.w} height={h} rx={10} fill={s.tone ? mix(24, c) : "var(--card)"} stroke={s.tone ? c : "var(--line-strong)"} strokeWidth={2} />
          {lines.map((l, i) => { const y = s.y - h / 2 + 16 + i * 20; return <motion.text key={i} initial={{ attrX: s.x, attrY: y }} animate={{ attrX: s.x, attrY: y }} transition={MOVE} fill="var(--ink)" fontSize={16} fontWeight={i ? 500 : 600} textAnchor="middle" dominantBaseline="central" className="num">{l}</motion.text>; })}
        </motion.g>
      );
    }
  }
}
export const SceneStage = ({ flow, at }: { flow: SceneFlow; at: number }) => (
  <svg viewBox={`0 0 480 ${flow.height}`} className="mx-auto block w-full max-w-[560px]" aria-hidden>{flow.steps[at].shapes.map((s) => <Draw key={`${s.t}${s.id}`} s={s} />)}</svg>
);

export function FlowStage({ flow, map, at, w }: { flow: Flow; map?: FlowMap; at: number; w: number }) {
  switch (flow.kind) {
    case "lanes": return <LaneStage flow={flow} at={at} w={w} />;
    case "grid": return <GridStage flow={flow} at={at} w={w} />;
    case "bars": return <BarStage flow={flow} at={at} w={w} />;
    case "scene": return <SceneStage flow={flow} at={at} />;
    default: return map ? <MapStage map={map} at={at} w={w} tone={flow.steps[at].tone} /> : null;
  }
}
