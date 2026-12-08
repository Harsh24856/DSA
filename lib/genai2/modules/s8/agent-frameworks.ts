// Stage 8: agent frameworks (ADK, Microsoft Agent Framework, Strands) and the managed runtimes that host them. Every number is computed here or in the stage files; product facts follow the vendors' docs, linked in `real`.
import type { GModule } from "../../types.ts";
import { fanoutTokens, n0, parLatency, seqLatency } from "../../stages/s8.calc.ts";

// numeric: sub-agents that take different times
const T = [12, 18, 9, 15], SEQ = seqLatency(T), PAR = parLatency(T);
// numeric: tokens of a fan-out
const [FA, FP, FM] = [4, 3000, 800], FT = fanoutTokens(FA, FP, FM);
// points: three researchers, each reads its own context
const R = [8, 10, 6], [RA, RP, RM] = [3, 2500, 600], RT = fanoutTokens(RA, RP, RM);
// points: the same work as three lines of one agent
const ONE = fanoutTokens(1, RP, 0);

const CODE = String.raw`import inspect, json

TOOLS = {}
PY_TO_JSON = {int: "integer", float: "number", str: "string", bool: "boolean"}

def tool(fn):
    """Register fn as a tool; the schema comes from its type hints and docstring."""
    props = {n: {"type": PY_TO_JSON[p.annotation]} for n, p in inspect.signature(fn).parameters.items()}
    TOOLS[fn.__name__] = {"fn": fn, "schema": {"name": fn.__name__, "description": inspect.getdoc(fn), "parameters": {"type": "object", "properties": props, "required": list(props)}}}
    return fn

@tool
def get_order(order_id: str) -> str:
    """Look up the delivery date of an order."""
    return {"A-1042": "2026-11-19"}.get(order_id, "not found")

class Agent:
    def __init__(self, instructions, tools, model):
        self.instructions, self.tools, self.model = instructions, tools, model
        self.sessions = {}                                  # session id -> message history

    def run(self, session, text, max_steps=5):
        history = self.sessions.setdefault(session, [])
        history.append({"role": "user", "content": text})
        schemas = [TOOLS[t]["schema"] for t in self.tools]
        for _ in range(max_steps):                          # the loop: ask, run tools, ask again
            reply = self.model(self.instructions, schemas, history)
            history.append(reply)
            if "tool_call" not in reply:
                return reply["content"]
            name, args = reply["tool_call"]
            history.append({"role": "tool", "content": TOOLS[name]["fn"](**args)})
        return "stopped: step limit"

def fake_model(instructions, schemas, history):             # scripted: stands in for a real LLM
    if history[-1]["role"] == "user":
        return {"role": "assistant", "tool_call": ("get_order", {"order_id": "A-1042"})}
    return {"role": "assistant", "content": "Arrives " + history[-1]["content"]}

agent = Agent("You answer order questions.", ["get_order"], fake_model)
print(agent.run("s1", "When does A-1042 arrive?"))
print(json.dumps(TOOLS["get_order"]["schema"]["parameters"]))
assert TOOLS["get_order"]["schema"]["parameters"]["properties"] == {"order_id": {"type": "string"}}
assert TOOLS["get_order"]["schema"]["description"] == "Look up the delivery date of an order."
assert len(agent.sessions["s1"]) == 4 and "s2" not in agent.sessions
agent.run("s2", "And again?")
assert len(agent.sessions["s1"]) == 4 and len(agent.sessions["s2"]) == 4   # sessions stay apart
`;

export const AGENT_FRAMEWORKS: GModule = {
  id: "agent-frameworks",
  stage: 8,
  title: "Agent frameworks and cloud deployment",
  hook: "A working agent is a loop and a few tools, and you can write that in an afternoon. Production adds sessions, scale, identity, memory and traces. Frameworks and managed runtimes sell you those parts.",
  blocks: [
    { kind: "figure", id: "s8-agent-stack", caption: "Four layers. You write the agent; a framework runs its loop; a managed runtime hosts it. Each big cloud pairs one framework with one runtime, but the layers can be mixed." },
    { kind: "text", md: "**Three words people mix up.** **Generative AI** makes content when asked: text, images, code. An **AI agent** is a model in a loop with tools, working toward one goal ([[agent-loop-react]]). **Agentic AI** means systems of one or more agents that plan and act over many steps with little supervision. Frameworks and runtimes are how the second and third are built and run." },
    {
      kind: "compare",
      head: ["", "Google ADK", "Microsoft Agent Framework", "Strands Agents"],
      rows: [
        ["Agent", "LlmAgent", "Agent (Python), AIAgent (.NET)", "An agent that runs inside your own application process"],
        ["Tool", "Function, MCP and OpenAPI tools", "Tools and MCP servers", "@tool decorator in Python; MCP tools"],
        ["Multi-agent", "Sequential, loop and parallel workflows", "Sequential, concurrent, handoff, group chat, magentic", "Agents as tools, swarm, graph, workflow, A2A"],
        ["Where it deploys", "Google's Agent Runtime, Cloud Run, GKE, any container", "Foundry hosted agents, or self-hosting", "AgentCore, Lambda, Fargate, App Runner, EKS, EC2, Docker"],
      ],
    },
    {
      kind: "code",
      run: true,
      src: CODE,
    },
    { kind: "flow", id: "s8-deploy" },
    {
      kind: "predict",
      q: "A team built an agent with Strands Agents and now wants it on Bedrock AgentCore Runtime. What changes?",
      answer: "The framework and the agent's logic stay; the runtime now hosts the code, adding isolated sessions, scaling, identity and traces",
      wrong: ["They must rewrite the agent in a framework that AWS owns", "Only models served by Amazon Bedrock can be used from then on", "Every tool must first be rewritten as a Lambda function"],
      why: "AgentCore's services are modular and work with open-source frameworks such as Strands, LangGraph, CrewAI and Google ADK, and with models inside or outside Bedrock. Hosting changes where the code runs and what surrounds it, not what the loop does.",
    },
    { kind: "play", id: "s8-fanout" },
    {
      kind: "mermaid",
      src: `flowchart TB
  subgraph R1["Data and models live on one cloud"]
    direction TB
    S1["Use that cloud's pair"]:::ok --> A1["Google: ADK on Google's Agent Runtime<br/>Microsoft: Agent Framework on Foundry<br/>AWS: Strands on AgentCore"]
  end
  subgraph R2["You already use another framework"]
    direction TB
    S2["Host it as is"]:::hot --> A2["AgentCore, Foundry hosted agents and Google's Agent Runtime take several"]
  end
  subgraph R3["No vendor tie"]
    direction TB
    S3["Portable framework"]:::warn --> A3["Plain containers: Cloud Run, GKE or any cloud"]
  end
  R1 ~~~ R2
  R2 ~~~ R3`,
      caption: "Choosing a framework and a host. Start from where your data and models are, not from the framework.",
    },
    { kind: "points", title: "How it works", items: [
      "**A framework gives you the loop.** It turns your functions into tool schemas, calls the model, runs the tools, keeps each session's history and gives you multi-agent patterns. That is the code in the block above, plus retries, streaming and tests. It runs in your process, so it can run anywhere.",
      "**A runtime gives you everything around it.** The platform runs your code in an isolated session, scales it, stores memory, wraps your APIs as tools in a gateway, carries each user's identity and records traces. AgentCore, Foundry Agent Service and Google's Agent Runtime each offer these under different names.",
      `**Sub-agents run in one of three ways.** One after another: the times add. Three researchers taking ${R.join(", ")} s need ${seqLatency(R)} s in sequence. All at once: the slowest sets the pace, ${parLatency(R)} s. In a loop: repeat until a check passes, with a step limit. ADK, Agent Framework and Strands all offer these.`,
      "**Traces make a loop debuggable.** AgentCore Observability accepts telemetry in the OpenTelemetry format, so spans from your agent show up in tools you may already use. Foundry Agent Service also traces each model and tool call. Without traces, you only see the final answer.",
    ] },
    { kind: "points", title: "Where it breaks", items: [
      "**Abstractions hide the prompt and the loop.** When an agent misbehaves, the cause is often the text the framework built or the history it kept. Log the exact messages sent to the model. If you cannot read them, you cannot fix it.",
      "**Hosted memory and identity are lock-in.** Your code can stay portable while your users' memories and permissions live in one vendor's service. Keep a thin interface around memory and tools, and test that you could export what is stored.",
      `**Fan-out multiplies tokens.** ${RA} sub-agents each reading ${n0(RP)} tokens, plus a ${n0(RM)} token merge, cost ${n0(RT)} tokens, against ${n0(ONE)} for one agent. Parallel work saves time, not money, and only when the pieces are independent.`,
    ] },
    { kind: "points", title: "Interview angle", items: [
      "**Framework or a hand-written loop?** A loop with a few tools is small, and writing it once teaches you what happens. Reach for a framework when you need sessions, several agents, tracing or a team standard. Microsoft's own guide says that if a plain function can handle the task, write the function.",
      "**How do you pick a cloud?** Start from where the data, models and identity already are. Then check whether the platform can host the framework you chose: AgentCore lists Strands, LangGraph and CrewAI, and Foundry hosted agents take Agent Framework, LangGraph and others. If neither holds, use containers.",
    ] },
  ],
  keyPoints: [
    "An agent is a model in a loop with tools; agentic AI is systems of agents that plan and act over many steps with little supervision.",
    "A framework supplies the loop, sessions and multi-agent patterns inside your code; a managed runtime supplies isolation, scaling, memory, a tool gateway, identity and traces.",
    "Each big cloud pairs a framework with a runtime: ADK with Google's Agent Runtime, Agent Framework with Foundry Agent Service, Strands with AgentCore. The runtimes also host other frameworks.",
    "Parallel sub-agents finish when the slowest does and cost the same tokens as sequential ones; fan-out buys time, not savings.",
    "Pick the host from where your data, models and identity already are, and keep memory and tools behind a thin interface to limit lock-in.",
  ],
  questions: [
    { id: "af-agent-def", level: "easy", kind: "concept",
      q: "What separates an AI agent from a plain call to a generative model?",
      answer: "The agent runs in a loop with tools, working toward one goal over several steps",
      wrong: ["It always uses a larger model", "It never needs instructions", "It stores its weights on the user's device"],
      why: "A generative model call answers once. An agent calls the model repeatedly, runs the tools it asks for and feeds results back until the goal is met or a step limit stops it." },
    { id: "af-agentic", level: "easy", kind: "concept",
      q: "What does agentic AI mean?",
      answer: "Systems of one or more agents that plan and act over many steps with little supervision",
      wrong: ["Any chatbot that replies in full sentences", "A model trained only on code", "A model that runs without a GPU"],
      why: "The word describes the whole system, not the model. It may be one agent or several, and what marks it is autonomy over many steps, which is also why guardrails and tracing matter." },
    { id: "af-layers", level: "easy", kind: "concept",
      q: "Which layer is responsible for isolating each user's session and scaling the agent?",
      answer: "The managed runtime",
      wrong: ["The model", "The agent's system prompt", "The tool's JSON schema"],
      why: "The framework runs inside your code. Isolation and scaling come from the platform that hosts that code, such as AgentCore Runtime, Foundry Agent Service or Google's Agent Runtime." },
    { id: "af-adk-par", level: "medium", kind: "concept",
      q: "In ADK, which kind of workflow runs its sub-agents at the same time?",
      answer: "A parallel workflow",
      wrong: ["A sequential workflow", "A loop workflow", "None: ADK runs one agent at a time"],
      why: "ADK lists sequential, loop and parallel workflows for multi-agent systems. Sequential runs agents in order, loop repeats, and parallel runs them together and waits for all." },
    { id: "af-foundry-host", level: "medium", kind: "concept",
      q: "What does Foundry Agent Service let you host as a hosted agent?",
      answer: "Code you built with Agent Framework, LangGraph, the OpenAI Agents SDK, the Claude Agent SDK or your own code",
      wrong: ["Only agents built with Agent Framework", "Only agents defined in the portal with no code", "Only agents that use one model family"],
      why: "A prompt agent is configuration only. A hosted agent is code you ship as a container image or a zip, and Foundry adds the managed endpoint, scaling and a dedicated identity." },
    { id: "af-agentcore-fw", level: "medium", kind: "concept",
      q: "Which frameworks can AgentCore Runtime host?",
      answer: "Strands Agents plus open-source ones such as LangGraph, CrewAI, LlamaIndex and Google ADK",
      wrong: ["Strands Agents only", "Only frameworks written by AWS", "Only frameworks that use Amazon Bedrock models"],
      why: "The AgentCore docs describe its services as modular and framework and model agnostic. Strands is AWS's own framework, but it is one choice among several." },
    { id: "af-maf-wf", level: "hard", kind: "concept",
      q: "According to Microsoft's Agent Framework guide, when should you use a workflow instead of one agent?",
      answer: "When the process has well-defined steps and you need explicit control over execution order",
      wrong: ["When the task is open-ended and conversational", "When one model call with a tool is enough", "When you want the model to choose every step"],
      why: "Agents suit open-ended tasks where the model plans and picks tools. Workflows connect agents and functions through explicit paths. The guide adds: if you can write a function for the task, do that." },
    { id: "af-strands-inproc", level: "hard", kind: "concept",
      q: "Strands agents run inside your application process. What follows from that?",
      answer: "You can host one on serverless, containers, Kubernetes or a managed agent runtime, since it is just your code",
      wrong: ["It can only run on AgentCore", "It needs a separate Strands server for every agent", "It cannot use tools you wrote yourself"],
      why: "A framework as a library carries no hosting rule. The Strands docs list AgentCore, Lambda, Fargate, App Runner, EKS, EC2, Docker and Kubernetes." },
    { id: "af-seq", level: "easy", kind: "numeric",
      q: `Four sub-agents need ${T.join(", ")} seconds. Run one after another, how long does the whole job take?`,
      answer: `${SEQ} s`, wrong: [`${PAR} s`, `${SEQ + PAR} s`, `${Math.round(SEQ / T.length)} s`],
      why: `One after another the times add: ${T.join(" + ")} = ${SEQ} s.` },
    { id: "af-par", level: "medium", kind: "numeric",
      q: `The same four sub-agents (${T.join(", ")} s) run all at once and are independent. How long does the job take, ignoring the merge?`,
      answer: `${PAR} s`, wrong: [`${SEQ} s`, `${T[0]} s`, `${Math.round(SEQ / T.length)} s`],
      why: `The job ends when the slowest sub-agent ends: the maximum of ${T.join(", ")} is ${PAR} s. That is ${(SEQ / PAR).toFixed(1)} times faster than ${SEQ} s.` },
    { id: "af-tokens", level: "hard", kind: "numeric",
      q: `${FA} sub-agents each read ${n0(FP)} tokens, and one merge call reads ${n0(FM)}. How many tokens does the fan-out use in total?`,
      answer: n0(FT), wrong: [n0(FP + FM), n0(FA * FP), n0(FT * FA)],
      why: `${FA} × ${n0(FP)} + ${n0(FM)} = ${n0(FT)}. Running them in parallel or in order costs the same tokens; only the time differs.` },
    { id: "af-vs-loop", level: "medium", kind: "explain",
      q: "When is a framework worth using over a loop you write yourself?",
      answer: "A hand-written loop is short: build messages, call the model, run the tool it names, append the result, stop at a step limit. For one agent with a few tools it is easy to read and debug.\n\nA framework earns its place when you need what surrounds the loop: sessions kept per user, several agents with handoffs or parallel steps, tracing, tests and a shared standard across a team. Its cost is that the prompt and loop sit behind its abstractions, so log the messages it sends." },
    { id: "af-pick-cloud", level: "hard", kind: "explain",
      q: "Your data is in one cloud, but a teammate wants LangGraph. How do you choose a host?",
      answer: "Start with where the data, models and user identity already live: moving them costs more than any framework difference. Then check that the platform's runtime can host LangGraph. AgentCore lists LangGraph, and Foundry hosted agents accept it, so the native cloud usually works.\n\nIf you want no vendor tie, package it as a plain container and run it on Cloud Run, Kubernetes or any cloud, and accept doing sessions, memory and tracing yourself." },
    { id: "af-runtime-gives", level: "easy", kind: "explain",
      q: "What does a managed agent runtime give you that a framework alone does not?",
      answer: "- Session isolation, so one user's state never reaches another's.\n- Scaling and hosting without servers to manage.\n- Memory that persists across sessions.\n- A gateway that turns your APIs into tools.\n- Identity for each user and agent.\n- Traces of every model and tool call." },
    { id: "af-trap-strands", level: "medium", kind: "trap",
      claim: "AgentCore Runtime can only host agents built with Strands Agents.",
      truth: false,
      why: "AgentCore works with custom frameworks and open-source ones such as LangGraph, CrewAI, LlamaIndex, Google ADK and the OpenAI Agents SDK. Strands is the AWS option, not the only one." },
    { id: "af-trap-par", level: "hard", kind: "trap",
      claim: "Running sub-agents in parallel finishes sooner but does not reduce the total tokens they read.",
      truth: true,
      why: "Each sub-agent reads its own context whichever way it runs, so tokens add up the same. Parallelism shortens the wait to the slowest agent. It can even cost more if some work was not needed." },
    { id: "af-trap-prompt", level: "easy", kind: "trap",
      claim: "A Foundry prompt agent needs you to write and host container code.",
      truth: false,
      why: "A prompt agent is defined entirely by configuration: instructions, a model and tools. Foundry runs it with no application code or containers for you to manage. Hosted agents are the type that need code." },
  ],
  real: [
    { who: "Google", when: "9 April 2025",
      what: "Google announced the Agent Development Kit, an open-source framework for building agents and multi-agent systems, at Google Cloud NEXT 2025. The post describes workflow agents (sequential, parallel, loop) and says you can deploy to any container runtime or use Vertex AI Agent Engine, which it calls a fully managed, scalable, enterprise-grade runtime.",
      takeaway: "The framework is open source and portable, and a managed runtime is offered as an option, not a requirement.",
      url: "https://developers.googleblog.com/en/agent-development-kit-easy-to-build-multi-agent-applications/" },
    { who: "Microsoft", when: "1 October 2025",
      what: "Microsoft introduced Microsoft Agent Framework on the Foundry blog as an open-source SDK and runtime for multi-agent systems. The post says it combines Semantic Kernel's enterprise foundations with AutoGen's orchestration patterns, and that most new investment goes into the framework.",
      takeaway: "Two earlier frameworks were merged into one, which is why migration guides exist for both.",
      url: "https://devblogs.microsoft.com/foundry/introducing-microsoft-agent-framework-the-open-source-engine-for-agentic-ai-apps/" },
  ],
};
