// Diagram specs: a renderer kind plus precomputed frames. Simulators in lib/sim.ts build these by
// running the real algorithm on a tiny input, so every frame is a true intermediate state.

export type Tone = "active" | "window" | "done" | "found" | "bad" | "muted";
export type Mark = { i: number; label: string; row?: number };

/** What the algorithm is holding on the side: a queue (front first), a stack (top last) or a heap (root first). */
export type Hold = { name: string; shape: "queue" | "stack" | "heap" | "set"; items: (string | number)[]; ends?: [string, string]; tones?: Record<number, Tone> };

export type CellsFrame = { note: string; hold?: Hold[]; rows?: (string | number)[][]; tones?: Record<string, Tone>; marks?: Mark[] }; // tone key "row:i"
export type TreeFrame = { note: string; hold?: Hold[]; tones?: Record<number, Tone>; labels?: Record<number, string>; badges?: Record<number, string> };
export type GraphFrame = { note: string; hold?: Hold[]; tones?: Record<number, Tone>; edgeTones?: Record<string, Tone>; badges?: Record<number, string> }; // edge key "a-b"
export type TableFrame = { note: string; hold?: Hold[]; cells: (string | number | null)[][]; active?: [number, number]; deps?: [number, number][]; tones?: Record<string, Tone> };
export type StackFrame = { note: string; items: (string | number)[]; incoming?: string | number; popped?: (string | number)[]; side?: string };
export type ListFrame = { note: string; next: number[]; ptrs: Mark[]; tones?: Record<number, Tone>; values?: (string | number)[] }; // next[i] = target node, -1 = null
export type SqlTable = { name: string; cols: string[]; rows: (string | number | null)[][]; hl?: number[]; tone?: Tone };
export type TablesFrame = { note: string; tables: SqlTable[] };
export type IntervalsFrame = { note: string; tones?: Record<number, Tone>; result?: [number, number][]; line?: number };

export type Diagram =
  /** `bars` draws row 0 as columns of that height (heights, prices, histograms); "water" pours row 1 on top of them.
   *  `ring` bends the row into a circle (a circular buffer). */
  | { kind: "cells"; title: string; bars?: boolean | "water"; ring?: boolean; rowLabels?: string[]; rows: (string | number)[][]; frames: CellsFrame[] }
  /** `array`: node ids are array indexes, so the array is drawn under the tree (heaps, segment trees). */
  | { kind: "tree"; title: string; array?: boolean; nodes: { id: number; label: string; parent: number | null; side?: "L" | "R"; edge?: string }[]; frames: TreeFrame[] }
  | { kind: "graph"; title: string; legend?: Partial<Record<Tone, string>>; nodes: { id: number; label: string; x: number; y: number }[]; edges: { a: number; b: number; w?: number; directed?: boolean }[]; frames: GraphFrame[] }
  | { kind: "table"; title: string; rowHead: string[]; colHead: string[]; frames: TableFrame[] }
  /** `shape: "heap"` draws the items as the tree they are. `top` says which end is the root. */
  | { kind: "stack"; title: string; shape?: "heap"; top?: "first" | "last"; input?: (string | number)[]; frames: StackFrame[] }
  /** `pos` places the nodes ([column, row]) when the list is not one straight line. */
  | { kind: "list"; title: string; pos?: [number, number][]; values: (string | number)[]; frames: ListFrame[] }
  | { kind: "intervals"; title: string; items: [number, number][]; frames: IntervalsFrame[] }
  | { kind: "tables"; title: string; frames: TablesFrame[] };
