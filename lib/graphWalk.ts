// A fixed graph and the order breadth first search visits it, for the 3D scene on the landing page (components/fx/GraphScene.tsx).
export type GraphWalk = { points: [number, number, number][]; edges: [number, number][]; order: number[]; level: number[]; parent: number[] };

export function graphWalk(n = 42, seed = 11): GraphWalk {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const points: [number, number, number][] = [];
  const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // spread inside a flattened ball, keeping nodes apart
  for (let gap = 0.95; points.length < n; gap *= 0.999) {
    const p: [number, number, number] = [(rnd() * 2 - 1) * 3, (rnd() * 2 - 1) * 2.6, (rnd() * 2 - 1) * 1.8];
    if ((p[0] / 3) ** 2 + (p[1] / 2.6) ** 2 + (p[2] / 1.8) ** 2 <= 1 && points.every((q) => dist(p, q) > gap)) points.push(p);
  }
  points.sort((a, b) => a[0] - b[0]);   // node 0, where the search starts, is the leftmost
  const seen = new Set<string>(), edges: [number, number][] = [];
  const link = (a: number, b: number) => { const k = a < b ? `${a}-${b}` : `${b}-${a}`; if (!seen.has(k)) { seen.add(k); edges.push([a, b]); } };
  for (let i = 0; i < n; i++) {
    const near = points.map((_, j) => j).filter((j) => j !== i).sort((a, b) => dist(points[i], points[a]) - dist(points[i], points[b]));
    link(i, near[0]); link(i, near[1]);
    if (i) link(i, near.find((j) => j < i)!);   // a link to an earlier node keeps the graph in one piece
  }
  const adj: number[][] = points.map(() => []);
  for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a); }
  const level = points.map(() => -1), parent = points.map(() => -1), order = [0];
  level[0] = 0;
  for (let i = 0; i < order.length; i++) for (const v of adj[order[i]]) if (level[v] < 0) { level[v] = level[order[i]] + 1; parent[v] = order[i]; order.push(v); }
  return { points, edges, order, level, parent };
}
