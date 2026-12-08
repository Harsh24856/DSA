// Stage 8 (Agents): the small calculations shared by the flows, the walk-throughs, the figures and the module text. Client-safe: no module text here.

export const n0 = (x: number) => Math.round(x).toLocaleString("en-US");
export const pct = (x: number, d = 0) => `${(x * 100).toFixed(d)}%`;

// The agent loop resends the whole history on every call. Call i (from 0) carries the prompt plus i observations.
export const callInput = (prompt: number, obs: number, i: number) => prompt + i * obs;
export const loopInput = (prompt: number, obs: number, calls: number) => Array.from({ length: calls }, (_, i) => callInput(prompt, obs, i)).reduce((a, b) => a + b, 0);

// Steps that each succeed with chance p, all needed: the whole task succeeds with p^n (if failures are independent).
export const chainOk = (p: number, n: number) => p ** n;
// With up to r tries per step, a step fails only if every try fails.
export const stepWithRetries = (p: number, r: number) => 1 - (1 - p) ** r;

// N apps and M tools: custom glue for every pair, or one adapter each on a shared protocol.
export const glue = (apps: number, tools: number) => ({ pairs: apps * tools, protocol: apps + tools });

// Memory retrieval: a toy score that adds recency, importance and relevance, each from 0 to 1, with weights.
export const recency = (ageHours: number, halfLife: number) => 0.5 ** (ageHours / halfLife);
const memScore = (ageHours: number, importance: number, relevance: number, halfLife: number, w = [1, 1, 1]) =>
  w[0] * recency(ageHours, halfLife) + w[1] * importance + w[2] * relevance;
export type Memory = { id: string; text: string; age: number; imp: number; rel: number };
export const MEMORIES: Memory[] = [
  { id: "M1", text: "Nut allergy", age: 2160, imp: 0.9, rel: 0.8 },
  { id: "M2", text: "Table 8 pm", age: 1, imp: 0.3, rel: 0.6 },
  { id: "M3", text: "Window seat", age: 720, imp: 0.4, rel: 0.5 },
  { id: "M4", text: "Said hello", age: 0.5, imp: 0.05, rel: 0.1 },
  { id: "M5", text: "Thai food", age: 48, imp: 0.5, rel: 0.9 },
];
export const MEM_QUERY = "Book dinner for me tonight";
export const rankMemories = (halfLife: number, w = [1, 1, 1]) =>
  MEMORIES.map((m) => ({ ...m, rec: recency(m.age, halfLife), score: memScore(m.age, m.imp, m.rel, halfLife, w) })).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));


// Security: an attack that works with chance p per try, tried n times, succeeds at least once with 1 - (1 - p)^n.
export const atLeastOnce = (p: number, n: number) => 1 - (1 - p) ** n;
type Caps = { secrets: boolean; untrusted: boolean; outbound: boolean };
export const trifecta = (c: Caps) => c.secrets && c.untrusted && c.outbound;

// Sub-agents: one after another the times add up, all at once the slowest one sets the pace. Each agent has its own context, so tokens add up either way, plus one merge call.
export const seqLatency = (steps: number[]) => steps.reduce((a, b) => a + b, 0);
export const parLatency = (steps: number[]) => Math.max(...steps);
export const fanoutTokens = (agents: number, perAgent: number, merge: number) => agents * perAgent + merge;
if (seqLatency([2, 3, 4]) !== 9 || parLatency([2, 3, 4]) !== 4 || fanoutTokens(3, 1000, 500) !== 3500) throw new Error("fan-out helpers are wrong");
