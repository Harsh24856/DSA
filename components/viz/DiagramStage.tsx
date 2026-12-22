"use client";
// Draws one step of a lib/diagram.ts picture at the width it has: cells, trees (with the array under them), graphs with
// the queue, stack or heap that drives them, tables, stacks, lists whose arrows rewire, intervals and SQL tables.
import { useMemo, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Diagram, Hold, Mark, Tone } from "@/lib/diagram";
import { paint, WIRE } from "./tones";

type D<K extends Diagram["kind"]> = Extract<Diagram, { kind: K }>;
type F<K extends Diagram["kind"]> = D<K>["frames"][number];
const SPRING = { type: "spring" as const, stiffness: 380, damping: 34 };
const OUT = { opacity: 0, transition: { duration: 0.12 } };
const EASE = { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const };
/** A picture wider than its stage shrinks a little before it scrolls; text never drops under 12px. */
const fit = (W: number, w: number) => (W <= w ? W : Math.max(w, W * 0.82));
const clamp = (lo: number, v: number, hi: number) => Math.max(lo, Math.min(hi, v));
const FADE = { transition: "fill .3s, stroke .3s, opacity .3s" };

export function DiagramStage({ d, at, w }: { d: Diagram; at: number; w: number }) {
  const f = d.frames[at] as never;
  switch (d.kind) {
    case "cells": if (d.ring) return <Ring f={{ ...(f as F<"cells">), rows: (f as F<"cells">).rows ?? d.rows }} />;
      return <Beside hold={(f as F<"cells">).hold} holds={holdsOf(d)} w={w}>{(x) => <Cells d={d} f={f} w={x} />}</Beside>;
    case "tree": return <Beside hold={(f as F<"tree">).hold} holds={holdsOf(d)} w={w}>{(x) => <Tree d={d} f={f} w={x} />}</Beside>;
    case "graph": return <Beside roomy hold={(f as F<"graph">).hold} holds={holdsOf(d)} w={w}>{(x) => <Graph d={d} f={f} w={x} />}</Beside>;
    case "table": return <Beside hold={(f as F<"table">).hold} holds={holdsOf(d)} w={w}>{(x) => <Table d={d} f={f} w={x} />}</Beside>;
    case "stack": return <Stack d={d} f={f} w={w} />;
    case "list": return <List d={d} f={f} w={w} />;
    case "intervals": return <Intervals d={d} f={f} w={w} />;
    case "tables": return <Tables f={f} />;
  }
}
const holdsOf = (d: Diagram) => d.frames.flatMap((f) => ("hold" in f && f.hold ? [f.hold] : []));

/* ---------- what the algorithm holds on the side ---------- */
/** The picture with its queue, stack or heap: beside it when there is room, else under it. Space is kept for the fullest one. */
function Beside({ hold, holds, w, roomy, children }: { hold?: Hold[]; holds: Hold[][]; w: number; roomy?: boolean; children: (w: number) => ReactNode }) {
  if (!holds.length) return <>{children(w)}</>;
  const most = holds[0].map((h, k) => holds.reduce((a, b) => ((b[k]?.items.length ?? 0) > a.items.length ? b[k] : a), h));
  const now = most.map((h, k) => hold?.[k] ?? { ...h, items: [], tones: undefined }), side = most[0].shape === "stack" && most.length === 1 && w >= 560 || most[0].shape === "heap" && most.length === 1 && w >= 640 && roomy, pw = most[0].shape === "heap" ? 210 : 160;
  const column = most.length === 1 || w < 480 && most[0].shape !== "stack" || most.some((h) => h.shape === "queue") ? w : (w - 24) / 2;
  return (
    <div className={side ? "flex items-center gap-6" : "grid grid-cols-1 gap-8"}>
      <div className="min-w-0 overflow-x-auto pt-1" style={{ width: side ? w - pw - 24 : "100%" }}>{children(side ? w - pw - 24 : w)}</div>
      <div className={column === w ? "mx-auto grid grid-cols-1 gap-6" : "grid grid-cols-2 items-start gap-6"} style={{ width: side ? pw : "100%" }}>
        {now.map((h, k) => <HoldView key={k} hold={h} most={most[k]} w={side ? pw : column} />)}
      </div>
    </div>
  );
}
function HoldView({ hold, most, w }: { hold: Hold; most: Hold; w: number }) {
  const n = most.items.length;
  return (
    <div className="grid justify-items-center gap-3">
      <p className="text-base font-medium">{hold.name}</p>
      {hold.shape === "stack" ? <Bucket items={hold.items} room={n} tones={hold.tones} />
        : hold.shape === "heap" ? <HeapTree items={hold.items} room={n} w={Math.min(w, 300)} tones={hold.tones} />
          : <Queue items={hold.items} room={n} ends={hold.shape === "set" ? undefined : hold.ends ?? ["front", "back"]} tones={hold.tones} />}
    </div>
  );
}
const chip = "num grid h-10 place-items-center rounded-control border px-2 text-base font-semibold whitespace-nowrap";
/** Equal values are told apart by which copy they are, so each keeps its own box while it moves. */
const keyed = (items: (string | number)[]) => { const n = new Map<string, number>(); return items.map((x) => { const s = String(x), k = n.get(s) ?? 0; n.set(s, k + 1); return `${s}#${k}`; }); };

function Queue({ items, room, ends, tones }: { items: (string | number)[]; room: number; ends?: [string, string]; tones?: Record<number, Tone> }) {
  const keys = keyed(items);
  return (
    <div className="flex max-w-full items-center gap-3 text-sm text-muted">
      {ends && <span>{ends[0]}</span>}
      <div className={`flex min-h-14 flex-wrap items-center gap-2 py-2 ${ends ? "border-y-2 border-line-strong px-2" : "justify-center"}`} style={{ minWidth: Math.min(5, Math.max(2, room)) * 48 }}>
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((x, i) => (
            <motion.div key={keys[i]} layout initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={OUT} transition={SPRING} className={`${chip} min-w-10`} style={still(tones?.[i])}>{x}</motion.div>
          ))}
        </AnimatePresence>
        {!items.length && <span className="px-2">empty</span>}
      </div>
      {ends && <span>{ends[1]}</span>}
    </div>
  );
}
function Bucket({ items, room, tones }: { items: (string | number)[]; room: number; tones?: Record<number, Tone> }) {
  const long = Math.max(0, ...items.map((x) => String(x).length));
  return (
    <div className="flex flex-col-reverse items-stretch gap-1 rounded-b-[14px] border-x-2 border-b-2 border-line-strong p-2" style={{ minHeight: Math.max(2, room) * 44 + 16, minWidth: Math.max(128, long * 9 + 40) }}>
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((x, i) => (
          <motion.div key={`${i}-${x}`} initial={{ opacity: 0, y: -28 }} animate={{ opacity: 1, y: 0 }} exit={OUT} transition={SPRING}
            className={chip} style={still(tones?.[i] ?? (i === items.length - 1 ? "active" : undefined))}>{x}</motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
/** The same without opacity, for boxes that fade in and out themselves. */
const still = (t?: Tone) => { const p = paint(t); return { background: p.fill, color: p.text, borderColor: p.edge, transition: "background .3s,border-color .3s,color .3s" }; };
const box = (t?: Tone) => { const p = paint(t); return { background: p.fill, color: p.text, borderColor: p.edge, opacity: p.op, transition: "background .3s,border-color .3s,color .3s,opacity .3s" }; };

/** Items in heap order (root first) as the tree they are. */
function HeapTree({ items, room, w, tones }: { items: (string | number)[]; room: number; w: number; tones?: Record<number, Tone> }) {
  const levels = Math.max(1, Math.ceil(Math.log2(Math.max(1, room) + 1))), r = 21, long = Math.max(1, ...items.map((x) => String(x).length)), rw = Math.max(r, long * 4.4 + 9);
  const W = Math.max(w, 2 ** (levels - 1) * (rw * 2 + 6)), H = levels * 60 + 2, keys = keyed(items);
  const at = (i: number) => { const l = Math.floor(Math.log2(i + 1)), k = i + 1 - 2 ** l; return { x: (W * (k + 0.5)) / 2 ** l, y: l * 60 + r + 3 }; };
  return (
    <>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="max-w-full" aria-hidden>
        {!items.length && <text x={W / 2} y={28} fontSize={14} textAnchor="middle" fill="var(--muted)">empty</text>}
        {items.map((_, i) => { if (!i) return null; const a = at((i - 1) >> 1), b = at(i); return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--line-strong)" strokeWidth={2} />; })}
        <AnimatePresence initial={false}>
          {items.map((x, i) => { const p = at(i), c = paint(tones?.[i] ?? (i ? undefined : "active")); return (
            <motion.g key={keys[i]} initial={{ opacity: 0, x: p.x, y: p.y + 20 }} animate={{ opacity: 1, x: p.x, y: p.y }} exit={OUT} transition={SPRING}>
              <rect x={-rw} y={-r} width={rw * 2} height={r * 2} rx={r} fill={c.fill} stroke={c.edge} strokeWidth={2} style={FADE} />
              <text y={5} fontSize={15} fontWeight={600} textAnchor="middle" fill={c.text} className="num">{x}</text>
            </motion.g>); })}
        </AnimatePresence>
      </svg>
      <p className="sr-only">{items.length ? `Top ${items[0]}${items.length > 1 ? `, then ${items.slice(1).join(", ")}` : ""}` : "empty"}</p>
    </>
  );
}

/* ---------- ring: a row of slots bent into a circle ---------- */
function Ring({ f }: { f: F<"cells"> }) {
  const row = f.rows![0], n = row.length, R = n > 6 ? 104 : 82, S = 2 * R + 130, at = (i: number, r: number) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2; return [S / 2 + r * Math.cos(a), S / 2 + r * Math.sin(a)]; };
  return (
    <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} className="mx-auto block max-w-full" role="img" aria-label={`Slots: ${row.map((v) => (v === "" ? "empty" : v)).join(", ")}`}>
      <circle cx={S / 2} cy={S / 2} r={R} fill="none" stroke="var(--line)" strokeWidth={2} />
      {row.map((v, i) => { const [x, y] = at(i, R), [ix, iy] = at(i, R - 38), c = paint(v === "" && f.tones?.[`0:${i}`] !== "bad" ? undefined : f.tones?.[`0:${i}`]); return (
        <g key={`${n}-${i}`}>
          <rect x={x - 23} y={y - 23} width={46} height={46} rx={10} fill={c.fill} stroke={c.edge} strokeWidth={2} strokeDasharray={v === "" ? "4 5" : undefined} style={FADE} />
          <text x={x} y={y + 6} fontSize={17} fontWeight={600} textAnchor="middle" fill={c.text} className="num">{v}</text>
          <text x={ix} y={iy + 5} fontSize={13} textAnchor="middle" fill="var(--muted)" className="num">{i}</text>
        </g>); })}
      {(f.marks ?? []).map((m, k) => { const same = f.marks!.filter((o) => o.i === m.i).indexOf(m), [x, y] = at(m.i, R + 42); return <motion.text key={m.label} initial={false} animate={{ x, y: y + 5 + same * 17 }} transition={SPRING} fontSize={15} fontWeight={600} textAnchor="middle" fill="var(--accent)" data-k={k}>{m.label}</motion.text>; })}
    </svg>
  );
}

/* ---------- cells ---------- */
function Cells({ d, f, w }: { d: D<"cells">; f: F<"cells">; w: number }) {
  const all = useMemo(() => d.frames.map((x) => x.rows ?? d.rows), [d]);
  const n = Math.max(...all.flat().map((r) => r.length)), above = !!d.rowLabels && w < 480, label = d.rowLabels && !above ? Math.min(110, 14 + 7.6 * Math.max(...d.rowLabels.map((x) => x.length))) : 0;
  const long = Math.max(...all.flat(2).map((v) => String(v).length)), gap = n > 14 || w < 480 && n > 8 ? 3 : 6;
  const cw = Math.max(clamp(22, Math.floor((w - label - (label ? 12 : 0)) / n) - gap, 56), long > 2 ? long * 9.2 + 18 : 0), step = cw + gap, size = clamp(13, cw * 0.38, 18);
  const rows = f.rows ?? d.rows, words = long > 3 && rows.length === 1 && !d.bars && !d.frames.some((x) => x.marks?.length);   // a row of words may wrap
  // pointers keep their lanes from step to step, so nothing under them jumps
  const lanesOf = (ms: Mark[]) => { const seen: Record<number, number> = {}; let m = 0; for (const x of ms) m = Math.max(m, (seen[x.i] = (seen[x.i] ?? 0) + 1)); return m; };
  const lanes = useMemo(() => rows.map((_, r) => Math.max(0, ...d.frames.map((x) => lanesOf((x.marks ?? []).filter((m) => (m.row ?? 0) === r))))), [d, rows.length]);   // eslint-disable-line react-hooks/exhaustive-deps
  const num = (v: unknown) => Number(v) || 0, water = d.bars === "water", tall = d.bars ? Math.max(1, ...all.flatMap((r) => (r[0] ?? []).map((v, i) => num(v) + (water ? num(r[1]?.[i]) : 0)))) : 1;
  return (
    <div className={`mx-auto grid gap-3 ${words ? "" : "w-fit"}`} role="img" aria-label={rows.map((r, i) => `${d.rowLabels?.[i] ?? ""} ${r.join(", ")}`).join("; ")}>
      {rows.map((row, r) => {
        const ms = (f.marks ?? []).filter((m) => (m.row ?? 0) === r), slot = (m: Mark) => ms.filter((o) => o.i === m.i).indexOf(m);
        return (
          <div key={r} className={above ? "grid gap-1" : "flex items-start"} style={{ gap: label ? 12 : undefined }}>
            {above && <span className="text-sm text-muted">{d.rowLabels![r]}</span>}
            {label > 0 && d.rowLabels && <span className="num flex shrink-0 items-center justify-end text-right text-sm leading-tight text-muted" style={{ width: label, minHeight: Math.max(40, cw * 0.86) }}>{d.rowLabels[r]}</span>}
            <div>
              <div className={`flex items-end ${words ? "flex-wrap justify-center" : ""}`} style={{ gap }}>
                {row.map((v, i) => {
                  const t = f.tones?.[`${r}:${i}`], c = paint(t);
                  return (
                    <div key={i} className="grid shrink-0 justify-items-center gap-1" data-now={t === "active" || undefined} style={{ width: cw }}>
                      {water && r === 0 && <motion.div className="-mb-1 w-full" initial={false} animate={{ height: num(rows[1]?.[i]) / tall * 140 }} transition={EASE} style={{ background: "color-mix(in oklab,var(--accent) 45%,var(--surface))" }} />}
                      {d.bars && r === 0 && <motion.div className={`w-full ${water && num(rows[1]?.[i]) ? "" : "rounded-t-[6px]"}`} initial={false} animate={{ height: 4 + num(v) / tall * 140 }} transition={EASE} style={{ background: t ? c.edge : "var(--line-strong)", opacity: c.op, transition: "background .3s" }} />}
                      <motion.div initial={false} animate={{ y: t === "active" && !d.bars ? -4 : 0 }} transition={SPRING}
                        className="num grid w-full place-items-center overflow-hidden rounded-[9px] border font-semibold" style={{ ...box(t), height: Math.max(36, Math.min(48, cw * 0.86)), fontSize: size, ...(v === "" && t !== "active" && t !== "bad" ? { background: "transparent", borderStyle: "dashed", borderColor: "var(--line-strong)" } : {}) }}>
                        <motion.span key={String(v)} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={SPRING}>{String(v)}</motion.span>
                      </motion.div>
                      {r === 0 && !d.rowLabels && long < 4 && <span className="num text-[13px] leading-5 text-muted">{i}</span>}
                    </div>
                  );
                })}
              </div>
              {lanes[r] > 0 && (
                <div className="relative mt-1" style={{ height: lanes[r] * 26 + 6 }}>
                  {ms.map((m) => (
                    <motion.div key={m.label} className="absolute left-0 top-0 flex flex-col items-center" style={{ width: cw }} initial={false} animate={{ x: m.i * step, y: slot(m) * 26 }} transition={SPRING}>
                      {slot(m) === 0 && <span className="h-0 w-0 border-x-[5px] border-b-[6px] border-x-transparent border-b-[var(--accent)]" aria-hidden />}
                      <span className="num whitespace-nowrap text-sm font-semibold leading-[22px] text-accent">{m.label}</span>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- tree ---------- */
function Tree({ d, f, w }: { d: D<"tree">; f: F<"tree">; w: number }) {
  const pos = useMemo(() => {
    const kids = new Map<number | null, D<"tree">["nodes"]>();
    d.nodes.forEach((nd) => { const l = kids.get(nd.parent) ?? []; l.push(nd); kids.set(nd.parent, l); });
    const out = new Map<number, { x: number; y: number }>(); let cursor = 0;
    const binary = d.nodes.every((nd) => nd.parent == null || nd.side), kidsOf = (id: number) => kids.get(id) ?? [];
    // binary trees: x = in-order rank (left subtree, node, right subtree); others: parents centred over their leaves
    const place = (id: number, depth: number): number => {
      const ch = kidsOf(id);
      if (binary) {
        const L = ch.find((c) => c.side === "L"), R = ch.find((c) => c.side === "R");
        if (L) place(L.id, depth + 1);
        const x = cursor++;
        if (R) place(R.id, depth + 1);
        out.set(id, { x, y: depth }); return x;
      }
      const xs = ch.map((c) => place(c.id, depth + 1)), x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : cursor++;
      out.set(id, { x, y: depth }); return x;
    };
    d.nodes.filter((nd) => nd.parent == null).forEach((r) => place(r.id, 0));
    return { out, binary };
  }, [d]);
  const at = (id: number) => pos.out.get(id)!, cols = Math.max(...[...pos.out.values()].map((p) => p.x)) + 1, rows = Math.max(...[...pos.out.values()].map((p) => p.y)) + 1;
  const text = (nd: { id: number; label: string }) => f.labels?.[nd.id] ?? nd.label;
  const long = Math.max(...d.nodes.map((nd) => Math.max(nd.label.length, ...d.frames.map((x) => x.labels?.[nd.id]?.length ?? 0)))), badge = Math.max(0, ...d.frames.flatMap((x) => Object.values(x.badges ?? {}).map((b) => b.length)));
  const half = Math.max(19, long * 4.4 + 7), pad = half + 4 + (badge ? 14 : 0);
  // in-order neighbours sit on different levels, so a binary tree may be squeezed; a wide tree needs its boxes side by side
  const sx = clamp(pos.binary ? Math.max(24, half * 1.05) : half * 2 + 8, (w - pad * 2) / Math.max(1, cols - 1), 72), sy = 68, W = Math.max(pad * 2 + (cols - 1) * sx, 80), H = (rows - 1) * sy + 38 + 28;
  const X = (id: number) => pad + at(id).x * sx, Y = (id: number) => 36 + at(id).y * sy;
  const lone = d.array ? d.nodes.slice().sort((a, b) => a.id - b.id) : [];
  return (
    <div className="mx-auto grid w-fit justify-items-center gap-5">
      <svg width={fit(W, w)} height={H * fit(W, w) / W} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={d.title}>
        {d.nodes.map((nd) => {
          if (nd.parent == null) return null; const t = f.tones?.[nd.id];
          return <g key={`e${nd.id}`} opacity={t === "muted" ? 0.35 : 1} style={FADE}>
            <line x1={X(nd.parent)} y1={Y(nd.parent)} x2={X(nd.id)} y2={Y(nd.id)} stroke={WIRE[t ?? "none"]} strokeWidth={2} style={FADE} />
            {nd.edge && <text x={(X(nd.parent) + X(nd.id)) / 2 + (X(nd.id) < X(nd.parent) ? -10 : 10)} y={(Y(nd.parent) + Y(nd.id)) / 2 + 4} fontSize={13} fontWeight={600} textAnchor="middle" fill="var(--muted)">{nd.edge}</text>}
          </g>;
        })}
        {d.nodes.map((nd) => {
          const t = f.tones?.[nd.id], c = paint(t), s = text(nd), b = f.badges?.[nd.id], rx = Math.max(19, s.length * 4.4 + 7);
          return <g key={nd.id} data-now={t === "active" || undefined} transform={`translate(${X(nd.id)} ${Y(nd.id)})`}>
            <motion.g initial={false} animate={{ opacity: c.op ?? 1, scale: t === "active" ? 1.1 : 1 }} transition={SPRING}>
              <rect x={-rx} y={-19} width={rx * 2} height={38} rx={19} fill={c.fill} stroke={c.edge} strokeWidth={2} style={FADE} />
              <text y={5} fontSize={s.length > 5 ? 13 : 15} fontWeight={600} textAnchor="middle" fill={c.text} className="num">{s}</text>
            </motion.g>
            {b && <text x={rx - 2} y={-20} fontSize={13} fontWeight={600} fill="var(--accent)" className="num">{b}</text>}
          </g>;
        })}
      </svg>
      {d.array && (
        <div className="flex flex-wrap justify-center gap-1" aria-hidden>
          {lone.map((nd) => <div key={nd.id} className="grid justify-items-center"><span className="num grid h-9 min-w-9 place-items-center rounded-[8px] border px-1 text-sm font-semibold" style={box(f.tones?.[nd.id])}>{text(nd)}</span><span className="num text-[13px] leading-5 text-muted">{nd.id}</span></div>)}
        </div>
      )}
    </div>
  );
}

/* ---------- graph ---------- */
function Graph({ d, f, w }: { d: D<"graph">; f: F<"graph">; w: number }) {
  const W = Math.min(680, w), H = W < 450 ? 330 : 300, R = W < 450 ? 19 : 22, X = (x: number) => 34 + x * (W - 68) / 100, Y = (y: number) => 40 + y * (H - 72) / 100;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="mx-auto block" role="img" aria-label={d.title}>
      <defs>{(["none", "active", "found", "bad"] as const).map((t) => <marker key={t} id={`ar-${t}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill={WIRE[t]} /></marker>)}</defs>
      {d.edges.map((e) => {
        const a = d.nodes[e.a], b = d.nodes[e.b], t = f.edgeTones?.[`${Math.min(e.a, e.b)}-${Math.max(e.a, e.b)}`];
        const dx = X(b.x) - X(a.x), dy = Y(b.y) - Y(a.y), L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
        return <g key={`${e.a}-${e.b}`} opacity={t === "muted" ? 0.4 : 1} style={FADE}>
          <line x1={X(a.x) + ux * (R + 2)} y1={Y(a.y) + uy * (R + 2)} x2={X(b.x) - ux * (R + 4)} y2={Y(b.y) - uy * (R + 4)} stroke={WIRE[t ?? "none"]} strokeWidth={t && t !== "muted" ? 4 : 2} strokeLinecap="round" strokeDasharray={t === "bad" ? "6 6" : undefined}
            markerEnd={e.directed ? `url(#ar-${t === "bad" || t === "found" || t === "active" ? t : "none"})` : undefined} style={{ transition: "stroke .3s, stroke-width .3s" }} />
          {e.w != null && <text x={(X(a.x) + X(b.x)) / 2 + uy * 14} y={(Y(a.y) + Y(b.y)) / 2 - ux * 14 + 5} fontSize={15} textAnchor="middle" fill="var(--muted)" className="num" fontWeight={600}>{e.w}</text>}
        </g>;
      })}
      {d.nodes.map((nd) => {
        const t = f.tones?.[nd.id], c = paint(t), b = f.badges?.[nd.id], bw = b ? b.length * 8 + 12 : 0;
        return <g key={nd.id} transform={`translate(${X(nd.x)} ${Y(nd.y)})`} opacity={c.op ?? 1} style={FADE}>
          <motion.g initial={false} animate={{ scale: t === "active" ? 1.14 : 1 }} transition={SPRING}>
            <rect x={-Math.max(R, nd.label.length * 4.6 + 8)} y={-R} width={Math.max(R, nd.label.length * 4.6 + 8) * 2} height={R * 2} rx={R} fill={c.fill} stroke={c.edge} strokeWidth={2} style={FADE} />
            <text y={5} fontSize={nd.label.length > 3 ? 14 : 16} fontWeight={600} textAnchor="middle" fill={c.text}>{nd.label}</text>
          </motion.g>
          {b && <g transform={`translate(0 ${-R - 14})`}><rect x={-bw / 2} y={-10} width={bw} height={20} rx={10} fill="var(--surface)" /><text y={5} fontSize={14} fontWeight={600} textAnchor="middle" fill="var(--accent)" className="num">{b}</text></g>}
        </g>;
      })}
    </svg>
  );
}

/* ---------- table: the cells it reads are joined to the cell it writes ---------- */
function Table({ d, f, w }: { d: D<"table">; f: F<"table">; w: number }) {
  const cols = Math.max(...d.frames.map((x) => x.cells[0]?.length ?? 0)), long = Math.max(1, ...d.frames.flatMap((x) => x.cells.flat().map((v) => String(v ?? "").length)), ...d.colHead.map((h) => h.length));
  const rh = Math.max(20, 8 * Math.max(0, ...d.rowHead.map((h) => h.length)) + 10), head = d.colHead.length ? 28 : 0, g = 4;
  const cw = Math.max(clamp(30, Math.floor((w - rh) / cols) - g, 60), long > 2 ? long * 8.4 + 12 : 0), ch = Math.min(44, Math.max(36, cw * 0.8));
  const cx = (c: number) => rh + c * (cw + g) + cw / 2, cy = (r: number) => head + r * (ch + g) + ch / 2, act = f.active;
  const W = rh + cols * (cw + g), H = head + f.cells.length * (ch + g);
  return (
    <div className="relative mx-auto" style={{ width: W, height: H }}>
      <table className="num border-separate" style={{ borderSpacing: 0, width: W }}>
        {head > 0 && <thead><tr style={{ height: head }}><th style={{ width: rh, padding: 0, border: 0 }} />{d.colHead.map((h, c) => <th key={c} scope="col" className="whitespace-nowrap text-sm font-medium text-muted" style={{ width: cw + g, padding: `0 ${g}px 0 0`, border: 0, textAlign: "center" }}>{h}</th>)}</tr></thead>}
        <tbody>
          {f.cells.map((row, r) => (
            <tr key={r}>
              <th scope="row" className="whitespace-nowrap text-sm font-medium text-muted" style={{ width: rh, height: ch + g, padding: `0 8px ${g}px 0`, border: 0, textAlign: "right" }}>{d.rowHead[r]}</th>
              {row.map((v, c) => {
                const on = act?.[0] === r && act[1] === c, dep = f.deps?.some(([a, b]) => a === r && b === c);
                return <td key={c} style={{ width: cw + g, height: ch + g, padding: `0 ${g}px ${g}px 0`, border: 0 }}>
                  <div className="grid place-items-center rounded-[8px] border text-base font-semibold" style={{ ...box(on ? "active" : dep ? "window" : f.tones?.[`${r}:${c}`]), height: ch, ...(v == null && !on ? { background: "transparent", borderStyle: "dashed", borderColor: "var(--line)" } : {}) }}>
                    {v != null && <motion.span key={String(v)} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={SPRING}>{String(v)}</motion.span>}
                  </div></td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {act && f.deps?.length ? (
        <svg className="pointer-events-none absolute inset-0" width={W} height={H} aria-hidden>
          {f.deps.map(([r, c]) => {
            const x1 = cx(c), y1 = cy(r), x2 = cx(act[1]), y2 = cy(act[0]), L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, edge = Math.min(cw / 2 / Math.max(0.01, Math.abs(ux)), ch / 2 / Math.max(0.01, Math.abs(uy)));
            // from the rim of the cell it reads to just inside the cell it writes
            const a = [x1 + ux * (edge - 6), y1 + uy * (edge - 6)], b = [x2 - ux * (edge - 7), y2 - uy * (edge - 7)];
            return <motion.g key={`${r}-${c}-${act}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={EASE}>
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--accent)" strokeWidth={3} strokeLinecap="round" />
              <circle cx={a[0]} cy={a[1]} r={4} fill="var(--accent)" />
            </motion.g>;
          })}
        </svg>
      ) : null}
    </div>
  );
}

/* ---------- stack or heap, with the input that feeds it ---------- */
function Stack({ d, f, w }: { d: D<"stack">; f: F<"stack">; w: number }) {
  const room = Math.max(1, ...d.frames.map((x) => x.items.length)), heap = d.shape === "heap", items = heap && d.top === "last" ? [...f.items].reverse() : f.items;
  // the same value can appear twice in the input: light the one this step has reached
  const seen = d.input ? d.frames.slice(0, d.frames.indexOf(f) + 1).filter((x, i, all) => x.incoming != null && (i === 0 || all[i - 1] !== x)).length : 0;
  const hit = d.input ? (() => { const at = d.input.map((x, i) => (String(x) === String(f.incoming) ? i : -1)).filter((i) => i >= 0); return at.find((i) => i >= seen - 1) ?? at.at(-1) ?? -1; })() : -1;
  const side = d.frames.some((x) => x.side || x.popped?.length), long = Math.max(3, ...d.frames.flatMap((x) => x.items.map((v) => String(v).length)));
  return (
    <div className="grid justify-items-center gap-6">
      {d.input && <div className="flex flex-wrap justify-center gap-1">{d.input.map((x, i) => <span key={i} className={`${chip} min-w-10`} style={box(i === hit ? "active" : hit >= 0 && i < hit ? "done" : undefined)}>{x}</span>)}</div>}
      <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
        {heap && 2 ** Math.floor(Math.log2(room)) * (long * 8.8 + 24) <= w ? <HeapTree items={items} room={room} w={Math.min(w, room > 7 ? 460 : 300)} /> : <Bucket items={items} room={room} />}
        {side && (
          <div className="grid min-h-20 w-56 content-center gap-3">
            {!!f.popped?.length && <div className="flex flex-wrap items-center gap-2 text-sm text-muted">popped {f.popped.map((p, i) => <motion.span key={`${i}${p}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={SPRING} className={`${chip} min-w-10`} style={box("bad")}>{p}</motion.span>)}</div>}
            {f.side && <p className="num text-base">{f.side}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- linked list ---------- */
function List({ d, f, w }: { d: D<"list">; f: F<"list">; w: number }) {
  const n = d.values.length, cols = d.pos ? Math.max(...d.pos.map((p) => p[0])) + 1 : n, rows = d.pos ? Math.max(...d.pos.map((p) => p[1])) + 1 : 1;
  const long = Math.max(...d.frames.flatMap((x) => (x.values ?? d.values).map((v) => String(v).length))), half = Math.max(17, long * 4.6 + 9);
  const sx = clamp(half * 2 + (w < 480 ? 12 : 20), (w - half * 2 - 44) / Math.max(1, cols - 1), half * 2 + 48), W = (cols - 1) * sx + half * 2 + 44, top = 58, sy = 118, H = top + (rows - 1) * sy + 86;
  const up = (i: number) => d.pos?.[i][1] === 0;   // two rows: labels stay outside, clear of the arrows between them
  const X = (i: number) => half + 4 + (d.pos?.[i][0] ?? i) * sx, Y = (i: number) => top + (d.pos?.[i][1] ?? 0) * sy;
  return (
    <svg width={fit(W, w)} height={H * fit(W, w) / W} viewBox={`0 0 ${W} ${H}`} className="mx-auto block" role="img" aria-label={d.title}>
      <defs><marker id="li-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--accent)" /></marker></defs>
      {f.next.map((j, i) => {
        if (j < 0) return null;
        const same = Y(i) === Y(j), ahead = X(j) > X(i), near = same && Math.abs(X(j) - X(i)) < sx * 1.1;
        // always one cubic curve, so an arrow that is rewired swings to its new target
        const p = near ? [X(i) + (ahead ? half : -half), Y(i), X(i) + (ahead ? sx * 0.7 : -sx * 0.7) * 0.6, Y(i), X(j) + (ahead ? -sx : sx) * 0.4, Y(j), X(j) + (ahead ? -half - 4 : half + 4), Y(j)]
          : same ? [X(i), Y(i) + (ahead ? 20 : -20), X(i), Y(i) + (ahead ? 56 : -56), X(j), Y(j) + (ahead ? 56 : -56), X(j), Y(j) + (ahead ? 24 : -24)]
            : [X(i), Y(i) + (Y(j) > Y(i) ? 20 : -20), X(i), (Y(i) + Y(j)) / 2, X(j), (Y(i) + Y(j)) / 2, X(j), Y(j) + (Y(j) > Y(i) ? -24 : 24)];
        return <motion.path key={i} initial={false} animate={{ d: `M ${p[0]} ${p[1]} C ${p[2]} ${p[3]} ${p[4]} ${p[5]} ${p[6]} ${p[7]}` }} transition={EASE} fill="none" stroke="var(--accent)" strokeWidth={2.5} markerEnd="url(#li-ar)" />;
      })}
      {(f.values ?? d.values).map((v, i) => {
        const c = paint(f.tones?.[i]);
        return <g key={i} transform={`translate(${X(i)} ${Y(i)})`} opacity={c.op ?? 1} style={FADE}>
          <rect x={-half} y={-20} width={half * 2} height={40} rx={10} fill={c.fill} stroke={c.edge} strokeWidth={2} style={FADE} />
          <text y={5} fontSize={16} fontWeight={600} textAnchor="middle" fill={c.text} className="num">{v}</text>
          {f.next[i] === -1 && c.op == null && f.next[i + 1] !== i && <text x={half + 6} y={5} fontSize={13} fill="var(--muted)">null</text>}
        </g>;
      })}
      {f.ptrs.map((p) => {
        const lane = f.ptrs.filter((o) => o.i === p.i).indexOf(p);
        if (p.i < 0 || p.i >= n) return null;
        return <motion.g key={p.label} initial={false} animate={{ x: X(p.i), y: up(p.i) ? Y(p.i) - 34 - lane * 18 : Y(p.i) + 34 + lane * 18 }} transition={SPRING}>
          {lane === 0 && <path d={up(p.i) ? "M0 8L5 1H-5z" : "M0 -8L5 -1H-5z"} fill="var(--accent)" />}
          <text y={up(p.i) ? -4 : 13} fontSize={14} fontWeight={600} textAnchor="middle" fill="var(--accent)">{p.label}</text>
        </motion.g>;
      })}
    </svg>
  );
}

/* ---------- intervals ---------- */
function Intervals({ d, f, w }: { d: D<"intervals">; f: F<"intervals">; w: number }) {
  const lo = Math.min(...d.items.map((x) => x[0])), hi = Math.max(...d.items.map((x) => x[1])), W = Math.min(w, 720), P = 20, row = 38, X = (v: number) => P + ((v - lo) / Math.max(1, hi - lo)) * (W - 2 * P);
  const has = d.frames.some((x) => x.result), y0 = 14, resY = y0 + d.items.length * row + 26, H = (has ? resY + 34 : y0 + d.items.length * row) + 34;
  const gap = Math.max(1, Math.ceil((hi - lo) / Math.max(2, Math.floor((W - 2 * P) / 48)))), ticks = Array.from({ length: Math.floor((hi - lo) / gap) + 1 }, (_, k) => lo + k * gap);
  const bar = ([s, e]: [number, number], y: number, t: Tone | undefined, key: string) => {
    const c = paint(t), x = X(s), bw = Math.max(6, X(e) - x), txt = `${s} to ${e}`, fits = bw > txt.length * 7.6 + 12;
    return <motion.g key={key} initial={{ opacity: 0 }} animate={{ opacity: c.op ?? 1 }} transition={EASE}>
      <rect x={x} y={y} width={bw} height={28} rx={8} fill={c.fill} stroke={c.edge} strokeWidth={2} style={FADE} />
      <text x={fits ? x + bw / 2 : x + bw + 8 + txt.length * 7 < W ? x + bw + 7 : x - 7} y={y + 19} textAnchor={fits ? "middle" : x + bw + 8 + txt.length * 7 < W ? "start" : "end"} fontSize={14} fontWeight={600} fill={fits ? c.text : "var(--ink)"} className="num">{txt}</text>
    </motion.g>;
  };
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="mx-auto block" role="img" aria-label={d.title}>
      {ticks.map((t) => <g key={t}><line x1={X(t)} x2={X(t)} y1={6} y2={H - 26} stroke="var(--line)" /><text x={X(t)} y={H - 8} fontSize={13} textAnchor="middle" fill="var(--muted)" className="num">{t}</text></g>)}
      {d.items.map((it, i) => bar(it, y0 + i * row, f.tones?.[i], `i${i}`))}
      {has && <text x={0} y={resY - 6} fontSize={13} fontWeight={600} fill="var(--easy)">Result</text>}
      {f.result?.map((it, k) => bar(it, resY + 2, "found", `r${k}-${it}`))}
      {f.line != null && <motion.line initial={false} animate={{ x1: X(f.line), x2: X(f.line) }} transition={EASE} y1={2} y2={H - 26} stroke="var(--accent)" strokeWidth={3} strokeLinecap="round" />}
    </svg>
  );
}

/* ---------- SQL tables ---------- */
function Tables({ f }: { f: F<"tables"> }) {
  return (
    <div className="flex flex-wrap items-start justify-center gap-6">
      {f.tables.map((t) => (
        <motion.div key={t.name} layout="position" className="min-w-0 max-w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={EASE}>
          <p className={`mb-2 text-sm font-semibold ${t.tone === "found" ? "text-easy" : ""}`}>{t.name}</p>
          <div className="overflow-x-auto rounded-tile bg-card p-1">
            <table className="num border-separate border-spacing-0 text-sm">
              <thead><tr>{t.cols.map((c) => <th key={c} className="whitespace-nowrap px-3 py-1.5 text-left font-medium text-muted">{c}</th>)}</tr></thead>
              <tbody>
                {t.rows.map((r, i) => {
                  const c = t.hl?.includes(i) ? paint(t.tone === "bad" ? "bad" : t.tone === "found" ? "found" : "window") : null;
                  return <tr key={i} style={{ background: c?.fill, transition: "background .3s" }}>{r.map((v, j) => <td key={j} className="whitespace-nowrap px-3 py-1.5 first:rounded-l-lg last:rounded-r-lg">{v == null ? <span className="text-muted">null</span> : String(v)}</td>)}</tr>;
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
