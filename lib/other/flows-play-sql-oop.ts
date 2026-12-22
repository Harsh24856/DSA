// Interactive walk-throughs for SQL and OOP chapters (see flows-play.ts). The SQL ones evaluate the query in code on the
// learner's numbers, and SQL_PLAY_SQL gives the same data and query so check:other can run them in SQLite and compare the
// last table. The OOP ones simulate what the language really does: object layout, copies, constructor order, unwinding.
// Chapters that already have a lab (SQL clause order and NULLs, OOP polymorphism) are left out.
import { type PlayFlow } from "./flows-play-types.ts";
import type { Flow, FlowTone, GridStep, GridTable } from "./flows.ts";

type V = Record<string, number>;
const n0 = (x: number) => Math.round(x).toLocaleString("en-US");
const plural = (k: number, w: string) => `${n0(k)} ${w}${k === 1 ? "" : "s"}`;
const tonesOf = (rows: unknown[], f: (i: number) => FlowTone | undefined) => Object.fromEntries(rows.map((_, i) => [String(i), f(i)]).filter(([, t]) => t)) as Record<string, FlowTone>;
const vals = (rows: (string | number | null)[][]) => rows.map((r) => `(${r.map((x) => (x === null ? "NULL" : typeof x === "number" ? x : `'${x}'`)).join(", ")})`).join(", ");

/* =============================== SQL =============================== */

/* ---------- joins ---------- */
const JOINS = ["INNER", "LEFT", "RIGHT", "FULL"];
const joinData = (k: number) => ({
  customers: [[1, "ana"], [2, "bo"], [3, "cy"]] as [number, string][],
  orders: [...Array.from({ length: k }, (_, i) => [i + 1, 1]), [k + 1, 2], [k + 2, 9]] as [number, number][],
});
function join(v: V): Flow {
  const type = JOINS[v.type - 1], k = v.k, { customers, orders } = joinData(k);
  const keepLeft = type === "LEFT" || type === "FULL", keepRight = type === "RIGHT" || type === "FULL";
  const head = ["customer", "order"], out: [number | null, string, string][] = [];
  const res = (hot: number[] = []): GridTable => ({ label: "result", head, rows: out.map(([, c, o]) => [c, o]), tones: Object.fromEntries(hot.map((i) => [String(i), "hot" as FlowTone])) });
  const ordersT = (hot?: number): GridTable => ({ label: "orders", head: ["id", "cust"], rows: orders.map(([id, c]) => [id, c]), tones: tonesOf(orders, (i) => (orders[i][1] === hot ? "hot" : undefined)) });
  const steps: GridStep[] = [{ note: `customers ${type} JOIN orders ON o.cust = c.id. ana has ${plural(k, "order")}, bo has 1, cy has none, and order ${k + 2} belongs to customer 9, who was deleted.`,
    tables: [{ label: "customers", head: ["id", "name"], rows: customers.map(([id, n]) => [id, n]) }, ordersT()] }];
  for (const [id, name] of customers) {
    const mine = orders.filter(([, c]) => c === id), from = out.length;
    if (mine.length) mine.forEach(([oid]) => out.push([id, name, String(oid)]));
    else if (keepLeft) out.push([id, name, "NULL"]);
    const added = Array.from({ length: out.length - from }, (_, i) => from + i);
    steps.push({ note: mine.length ? `${name} matches ${plural(mine.length, "order")}, so ${name} appears ${mine.length === 1 ? "once" : `${mine.length} times`}${mine.length > 1 ? ": a join repeats a row once for every match, which is why a SUM after a join can double count" : ""}.`
      : keepLeft ? `${name} matches no order. ${type} JOIN keeps every customer, so ${name} appears once with NULL for the order.` : `${name} matches no order, so ${type} JOIN drops ${name}.`,
      tone: mine.length ? "hot" : keepLeft ? "warn" : "bad", tables: [res(added), ordersT(id)] });
  }
  const orphan = orders.at(-1)![0];
  if (keepRight) out.push([null, "NULL", String(orphan)]);
  steps.push({ note: keepRight ? `Order ${orphan} matches no customer. ${type} JOIN keeps every order, so it appears with NULL for the customer.` : `Order ${orphan} matches no customer. ${type} JOIN keeps only rows with a customer, so it is dropped.`, tone: keepRight ? "warn" : "bad", tables: [res(keepRight ? [out.length - 1] : []), ordersT(9)] });
  steps.push({ note: `${plural(out.length, "row")}. INNER keeps matches only, LEFT adds customers with no order, RIGHT adds orders with no customer, FULL adds both. Count from the right table (COUNT(o.id)) so NULL rows count as 0.`, tone: "ok", tables: [res()] });
  return { kind: "grid", title: `${type} JOIN, ana with ${plural(k, "order")}`, steps };
}
const joinSql = (v: V) => { const { customers, orders } = joinData(v.k); return { setup: `CREATE TABLE customers (id INT, name TEXT); CREATE TABLE orders (id INT, cust INT); INSERT INTO customers VALUES ${vals(customers)}; INSERT INTO orders VALUES ${vals(orders)};`, query: `SELECT c.name, o.id FROM customers c ${JOINS[v.type - 1]} JOIN orders o ON o.cust = c.id ORDER BY c.id IS NULL, c.id, o.id` }; };

/* ---------- index or full scan ---------- */
const RANDOM_COST = 4, FANOUT = 200;

/* ---------- switch on type or one class per type ---------- */
const SHAPES = ["Circle", "Square", "Triangle", "Hexagon", "Ellipse", "Star", "Ring", "Kite"], OPS = ["area", "perimeter", "draw", "scale", "rotate", "toJSON"];

export const PLAY: Record<string, PlayFlow> = {
  "sql-play-join": { title: "Four joins on the same tables", knobs: [{ key: "type", label: "join (INNER, LEFT, RIGHT, FULL)", min: 1, max: 4, value: 2 }, { key: "k", label: "orders for ana", min: 0, max: 3, value: 2 }], make: join },
};

/** The data and query each SQL walk-through evaluates, so check:other can run it in SQLite and compare the last table. */
export const SQL_PLAY_SQL: Record<string, (v: V) => { setup: string; query: string }> = {
  "sql-play-join": joinSql,
};

/** Chapter id to its interactive walk-through, per subject. */
export const SQL_OOP_PLAY: Record<"sql" | "oops", Record<string, string>> = {
  sql: { joins: "sql-play-join", },
  oops: { },
};
