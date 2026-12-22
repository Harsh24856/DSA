// Stage 8 (Agents) animated walk-throughs. Every number is computed here or in s8.calc.ts.
import type { Flow } from "../../other/flows.ts";
import { MEM_QUERY, MEMORIES, type Memory, n0, rankMemories } from "./s8.calc.ts";

// tool-calling: the model sends bad arguments, your code rejects them with a useful error, the model fixes them
const iso = (d: Date) => d.toISOString().slice(0, 10);
const TODAY = new Date("2026-11-17T12:00:00Z");
export const FRIDAY = iso(new Date(TODAY.getTime() + (((5 - TODAY.getUTCDay() + 7) % 7) || 7) * 86400000));
function toolRetry(): Flow {
  return { kind: "lanes", title: "A bad tool call, caught and fixed", lanes: ["Your code", "Model", "Calendar"], steps: [
    { from: 0, to: 1, label: "question + schema", note: `"Move my 3pm meeting to Friday." Your code sends it with one tool, move_event, whose date field must be YYYY-MM-DD. Today is ${iso(TODAY)}.` },
    { from: 1, to: 0, label: "move_event(\"Friday\")", note: "The model fills the date in words. A schema guides the model, but nothing forces it to obey unless you check.", tone: "warn" },
    { from: 0, to: 0, label: "check: bad date", note: "Your code validates the arguments before anything runs. The calendar is never touched.", tone: "bad" },
    { from: 0, to: 1, label: "error as text", note: `It returns the error as the tool result, in words the model can act on: "date must be YYYY-MM-DD; today is ${iso(TODAY)}".`, tone: "hot" },
    { from: 1, to: 0, label: `move_event("${FRIDAY}")`, note: `The model reads the error and works out the date: the Friday after ${iso(TODAY)} is ${FRIDAY}.` },
    { from: 0, to: 2, label: "run move_event", note: "The arguments pass. Your code also checks that this user owns the event, then calls the real API.", tone: "warn" },
    { from: 2, to: 0, label: "moved", note: "Return only what the model needs: the new time and the event title, not the whole calendar record." },
    { from: 0, to: 1, label: "tool result", note: "Append it to the history and call the model again." },
    { from: 1, to: 0, label: "answer", note: "The model confirms in plain words. One bad call cost one extra round trip, not a broken calendar.", tone: "ok" },
  ] };
}

// agent-loop-react: one ReAct trace, with the context the model reads on each call
export const REACT = { prompt: 1200, obs: 300, eta: "2026-11-19", deadline: "2026-11-20" };
const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
function react(): Flow {
  const { prompt, obs, eta, deadline } = REACT, early = days(eta, deadline);
  return { title: "ReAct: think, act, observe, repeat", steps: [
    { node: "Q: will A-1042 arrive by Fri?", note: `The user asks whether order A-1042 arrives by ${deadline}. Call 1 reads the prompt and tool definitions: ${n0(prompt)} tokens.` },
    { node: "Thought: I need the order", note: "The model writes a short plan in words. The reasoning picks the next action; nobody has to code that rule.", tone: "hot" },
    { node: "Act: get_order(A-1042)", note: "It asks for a tool. Your code runs it." },
    { node: `Observe: eta ${eta}`, note: `The result is appended to the history. Call 2 now reads ${n0(prompt + obs)} tokens, because everything is resent.`, tone: "warn" },
    { node: `Thought: ${eta.slice(5)} is before ${deadline.slice(5)}`, note: `The model compares the dates using the observation, not its memory: ${early} day${early === 1 ? "" : "s"} early. No more tools are needed.` },
    { node: "Answer: yes, a day early", note: "It stops asking for tools, so the loop ends. Without a stop like this, a step limit must end it.", tone: "ok" },
  ] };
}

// state-graphs: how reducers merge node updates into the shared state, one super-step at a time
type Val = string | string[];
type Reducer = (old: Val, upd: Val) => Val;
const REDUCERS: Record<string, [string, Reducer]> = {
  status: ["replace", (_o, u) => u],
  notes: ["append", (o, u) => [...(o as string[]), ...(u as string[])]],
};
export function applyStep(state: Record<string, Val>, updates: Record<string, Val>[]): Record<string, Val> {
  const next = { ...state };
  for (const u of updates) for (const [k, v] of Object.entries(u)) next[k] = REDUCERS[k][1](next[k], v);
  return next;
}
export const SUPER_STEPS: [string, Record<string, Val>][][] = [
  [["plan", { status: "planning", notes: ["plan: 2 searches"] }]],
  [["web", { notes: ["web: 3 hits"] }], ["docs", { notes: ["docs: 1 hit"] }]],
  [["write", { status: "done", notes: ["draft written"] }]],
];
export const START_STATE: Record<string, Val> = { status: "new", notes: [] };

// mcp-a2a: one tool call over MCP, as the 2026-07-28 spec has it (stateless: no initialize handshake, no session)
const MCP_VERSION = "2026-07-28";
function mcp(): Flow {
  return { kind: "lanes", title: "One tool call over MCP", lanes: ["App + model", "MCP client", "MCP server"], steps: [
    { from: 1, to: 2, label: "server/discover", note: `Optional: the client asks which protocol versions and capabilities the server supports. Since the ${MCP_VERSION} spec there is no initialize handshake and no session.` },
    { from: 1, to: 2, label: "tools/list", note: "Every request carries the protocol version and the client's capabilities in its _meta field, so the server keeps no state between requests." },
    { from: 2, to: 1, label: "names + schemas", note: "The app adds them to the model's tool list. It wrote no custom code for this tool.", tone: "hot" },
    { from: 0, to: 1, label: "model picks a tool", note: "The model asks for a tool in the usual way. The spec wants a person able to deny tool calls, so risky ones are confirmed first.", tone: "warn" },
    { from: 1, to: 2, label: "tools/call", note: "A JSON-RPC request with an id: one line on stdio for a local server, an HTTP POST for a remote one." },
    { from: 2, to: 1, label: "isError: true", note: "The upstream API is down. That is a tool execution error, so it returns as a normal result, not a JSON-RPC error.", tone: "bad" },
    { from: 1, to: 0, label: "result to model", note: "The model reads the error and can wait or try another way. Treat every result as untrusted input.", tone: "ok" },
  ] };
}

// mcp-a2a: one agent hands a task to another over A2A, including a pause for the user's input
export const HOTEL = { nights: 2, budget: 150, offers: [["Hotel Rio", 180], ["Casa Azul", 140], ["Hostel Sol", 60]] as [string, number][] };

// agent-memory: ranking stored memories for one request by recency, importance and relevance
export const MEM_HALF_LIFE = 24, MEM_K = 2;
function memRank(): Flow {
  const r2 = (x: number) => x.toFixed(2), ranked = rankMemories(MEM_HALF_LIFE), top = ranked.slice(0, MEM_K).map((m) => m.id);
  const byRec = [...ranked].sort((a, b) => b.rec - a.rec || a.id.localeCompare(b.id)).slice(0, MEM_K).map((m) => m.id);
  const rows = MEMORIES.map((m) => ranked.find((x) => x.id === m.id)!);
  const tone = (ids: string[], t: "ok" | "warn") => Object.fromEntries(rows.flatMap((m, i) => (ids.includes(m.id) ? [[String(i), t]] : [])));
  const age = (h: number) => (h >= 48 ? `${Math.round(h / 24)} d` : h >= 1 ? `${h} h` : `${Math.round(h * 60)} min`);
  const text = (m: Memory) => m.text;
  return { kind: "grid", title: `"${MEM_QUERY}": which ${MEM_K} memories?`, steps: [
    { note: `The store holds ${MEMORIES.length} memories about this user. Only ${MEM_K} fit the budget for this call. Each has an age, an importance (scored when it was saved) and a relevance to the request (from embeddings).`, tables: [{ head: ["id", "memory", "age"], rows: rows.map((m) => [m.id, text(m), age(m.age)]) }] },
    { note: `Recency alone: halve the weight every ${MEM_HALF_LIFE} hours. The top ${MEM_K} would be ${byRec.join(" and ")}, including small talk, and the allergy from ${Math.round(MEMORIES[0].age / 24)} days ago scores ${r2(rows[0].rec)}.`, tone: "warn", tables: [{ head: ["id", "age", "recency"], rows: rows.map((m) => [m.id, age(m.age), r2(m.rec)]), tones: tone(byRec, "warn") }] },
    { note: `Add importance and relevance: score = recency + importance + relevance. The top ${MEM_K} are ${top.join(" and ")}: ${top.map((id) => MEMORIES.find((m) => m.id === id)!.text.toLowerCase()).join(", and ")}. An important old fact survives.`, tone: "ok", tables: [{ head: ["id", "rec", "imp", "rel", "score"], rows: rows.map((m) => [m.id, r2(m.rec), r2(m.imp), r2(m.rel), r2(m.score)]), tones: tone(top, "ok") }] },
  ] };
}

// security-guardrails: data leaving through a markdown image, and the output check that stops it
export const EXFIL = { allow: ["docs.example.com"], secret: "acct 4417" };
const host = (u: string) => new URL(u).hostname;
export const allowedUrl = (u: string, allow = EXFIL.allow) => allow.includes(host(u));

// agent-frameworks: one request on a managed agent runtime (the pieces are the ones AgentCore, Foundry Agent Service and Agent Runtime on Google Cloud each offer under their own names)
function deploy(): Flow {
  return { kind: "lanes", title: "One request on a managed agent runtime", lanes: ["User", "Cloud", "Agent", "Model", "Tools"], steps: [
    { from: 0, to: 1, label: "request + session id", note: "The user's request arrives at the runtime's endpoint with a session id and the user's identity token." },
    { from: 1, to: 1, label: "isolated session", note: "The runtime starts or reuses an isolated environment for this session, so one user's state and files never reach another's.", tone: "hot" },
    { from: 1, to: 2, label: "invoke handler", note: "Your agent code runs inside it. The framework (ADK, Agent Framework, Strands) is just a library your code imports." },
    { from: 2, to: 1, label: "load memory", note: "The agent asks the platform's memory service for the session's short-term history and what is known about this user from before." },
    { from: 2, to: 3, label: "call the model", note: "Instructions, memory and the question go to the model, which answers with a tool call." },
    { from: 3, to: 2, label: "tool call", note: "The model does not run anything itself. It replies asking for a tool, with the arguments, and the agent code acts on it." },
    { from: 2, to: 4, label: "tool call + user identity", note: "The call goes through the tool gateway, which turns existing APIs into MCP-style tools and checks that this user may use this tool.", tone: "warn" },
    { from: 4, to: 2, label: "tool result", note: "The result comes back as data. Treat it as untrusted text, as in the security module." },
    { from: 1, to: 1, label: "trace span", note: "Each model call and tool call is recorded as a span in an OpenTelemetry-style trace, so you can replay what happened.", tone: "ok" },
    { from: 1, to: 0, label: "answer", note: "The final answer returns to the user. The session can be kept for the next turn or ended and cleaned up.", tone: "ok" },
  ] };
}

export const FLOWS_8: Record<string, Flow> = {
  "s8-mem-rank": memRank(),
  "s8-mcp": mcp(),
  "s8-tool-retry": toolRetry(),
  "s8-react": react(),
  "s8-deploy": deploy(),
};
