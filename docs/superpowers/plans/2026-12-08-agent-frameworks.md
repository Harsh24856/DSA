# Agent frameworks on the cloud: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the topics of `/Users/harsh/Downloads/Agentic_AI_Free_Learning_Kit.pdf` (Google ADK, Microsoft Agent Framework, AWS Strands Agents and Bedrock AgentCore, deploying agents on each cloud, and generative AI vs AI agents vs agentic AI) to the Gen AI Agents stage.

**Architecture:** The new module `agent-frameworks` ("Agent frameworks and cloud deployment") comes last in the Agents stage, after `agent-memory`, in `lib/genai2/roadmap.ts`. Because its `needs` default to the previous row, Serving's first module will need it automatically. It is a `GModule` in `lib/genai2/modules/s8/agent-frameworks.ts` with a stage 8 figure, flow and slider walk-through. Every number is computed in `lib/genai2/stages/s8.calc.ts`. The PDF's official docs and a short video list go in a new section of the Resources reference page (`lib/genai2/extras/data.ts`).

**Tech Stack:** Next.js 16, TypeScript, existing Gen AI module types (`lib/genai2/types.ts`), `npm run check:genai`.

**Spec:** the user's request ("ADD IN agent in genai"), the PDF above (topics only), and the module rules in `CLAUDE.md` and `lib/genai2/genai.check.ts`.

## Global Constraints

- All text is original. The PDF supplies topics and links only; never copy its wording.
- No em dash anywhere (`—`), in code, text or comments.
- Every number in module text comes from code in `lib/genai2/stages/s8.calc.ts` or the module file's top constants (as in `modules/s8/mcp-a2a.ts`). No hand-typed results.
- `points` blocks: "How it works" has 3 to 6 items, "Where it breaks" 2 to 4, "Interview angle" 2 to 3. Each item starts with `**bold lead**` and is at most 60 words.
- 12 to 20 questions per module. Include concept, explain, trap (both a true and a false claim), and numeric or output, at easy, medium and hard levels. MCQs have 4 distinct options with no "of the above".
- The first block is visual. The module needs a `flow`, a `figure` and a `predict` block, at least 3 visual blocks (flow, play, lab, figure, mermaid), and more visual blocks than text blocks. Each text block has at most 80 words.
- `real` stories use only facts from a page you fetched in this session. Keep every number and date to what that page says, and use an https URL.
- Product facts (class names, deploy targets, service features) must be checked against the official docs before you write them (Context7 or a web fetch of the docs URLs listed in Task 1). If you cannot verify a fact, leave it out.
- Flow, play and figure ids start with `s8-`. Figures use token colors only (no hex or rgb), with `aria-label` or visible text. Mermaid is `flowchart TB` and phone-first.
- Python run with `PATH=/Users/harsh/.venvs/ml/bin:$PATH`.

## Review Focus

- A 375px phone screen: the figure, compare table and mermaid must not cause sideways scroll. Check it with `npm run test:ui`, or in a browser at 375px.
- Light and dark themes: the figure must use tokens so both themes read at AA contrast.
- Serving's `time-memory` now needs `agent-frameworks`. `withNeeds` must still pass, and the hub must show the new module before Serving.
- Module count: `lib/landingFacts.ts` `genaiModules` and the CLAUDE.md count move from 49 to 50. `check:genai` asserts the facts value.
- The slider walk-through must work at its defaults and on at least 50 of 150 random settings, with no NaN, null or Infinity in its text. `check:genai` covers this.

---

### Task 1: The `agent-frameworks` module

**Files:**
- Create: `lib/genai2/modules/s8/agent-frameworks.ts` (export `AGENT_FRAMEWORKS: GModule`)
- Create: `components/genai2/figures/s8/AgentStack.tsx` (export `AgentStack`; use `Glue.tsx` in the same folder as the style template)
- Modify: `lib/genai2/stages/s8.calc.ts` (add the helpers below)
- Modify: `lib/genai2/stages/s8.flows.ts` (add flow `s8-deploy` to `FLOWS_8`)
- Modify: `lib/genai2/stages/s8.play.ts` (add walk-through `s8-fanout` to `PLAY_8`)
- Modify: `lib/genai2/stages/s8.built.ts` (add `"agent-frameworks"` to `BUILT_8` and `"s8-agent-stack"` to `FIGURE_IDS_8`)
- Modify: `components/genai2/figures/s8.tsx` (register `"s8-agent-stack": AgentStack`)
- Modify: `lib/genai2/stages/s8.ts` (register `"agent-frameworks": AGENT_FRAMEWORKS`)
- Modify: `lib/genai2/roadmap.ts:36-38` (append the row `["agent-frameworks", "Agent frameworks and cloud deployment"]` after `agent-memory`, and change the Agents blurb to "Let a model call tools, loop, keep state and remember, then ship it on a cloud agent platform.")
- Modify: `lib/landingFacts.ts:7` (`genaiModules: 50`)
- Modify: `CLAUDE.md` (change "13 sections and 49 modules" to "13 sections and 50 modules")

**Interfaces:**
- Produces, in `s8.calc.ts`:
  - `seqLatency(steps: number[]): number`, the sum of the steps (sub-agents run one after another).
  - `parLatency(steps: number[]): number`, the maximum of the steps (sub-agents run at once).
  - `fanoutTokens(agents: number, perAgent: number, merge: number): number`, which is `agents * perAgent + merge`.
- Produces the flow id `s8-deploy`, the play id `s8-fanout` and the figure id `s8-agent-stack`.

**What the module teaches** (in this order; the implementer writes the text):
1. `figure` `s8-agent-stack` (first block). Four stacked layers, from bottom to top: the model, the agent (instructions and tools), the framework (the loop, sessions and state, multi-agent patterns), and the managed runtime (session isolation, scaling, memory, a tool gateway, identity and tracing). Beside the top two layers, three columns name each cloud's pieces: Google ADK on Vertex AI Agent Engine, Microsoft Agent Framework on Foundry Agent Service, and Strands Agents on Bedrock AgentCore.
2. `text`: generative AI (makes content when asked) vs an AI agent (a model in a loop with tools, working toward one goal) vs agentic AI (systems of one or more agents that plan and act over many steps with little supervision). Link [[agent-loop-react]].
3. `compare`: rows Agent, Tool, Multi-agent, Where it deploys; columns ADK, Microsoft Agent Framework, Strands. Verify each cell against the docs.
4. `code` (`run: true`, standard library only, no network). A tiny framework: a `@tool` decorator that builds a JSON schema from the type hints and the docstring, an `Agent` with instructions and tools, and a runner loop driven by a scripted fake model, with a per-session history dict. It shows what a framework saves you from writing. It must end with asserts.
5. `flow` `s8-deploy` (lanes: User, Runtime, Agent code, Model, Tool gateway). One request on a managed runtime: a session is started in isolation, memory is loaded, the model is called, a tool is called through the gateway with the user's identity, a trace span is recorded, and the answer is returned.
6. `predict`: a question whose answer follows from the module. For example: an agent built with Strands is moved to AgentCore Runtime; what changes? Verify the answer against the AgentCore docs.
7. `play` `s8-fanout`, with 2 or 3 knobs (number of sub-agents, seconds per sub-agent, tokens per sub-agent). It compares sequential and parallel latency with `seqLatency` and `parLatency`, and total tokens with `fanoutTokens`. Throw `PlayError` for combinations with no clean answer, if any.
8. `mermaid`: a phone-first decision ladder for choosing a framework. Your data and models already live on one cloud: use that cloud's stack. You need any framework hosted: AgentCore runs other frameworks too, such as LangGraph. You want no vendor tie: use a portable framework and plain containers (for example Cloud Run, or containers on any cloud).
9. Three `points` blocks. How it works: what a framework gives, what a runtime gives, sequential vs parallel vs loop sub-agents with numbers from calc, and tracing with OpenTelemetry if the docs confirm it. Where it breaks: abstractions hide the prompt and the loop; vendor lock-in through hosted memory and identity; parallel fan-out multiplies tokens (a number from `fanoutTokens`). Interview angle: framework vs a hand-written loop; how to pick a cloud.
10. `keyPoints`: 3 to 6 points.
11. 14 to 18 questions; at least one numeric question that uses calc.
12. `real`: 2 to 4 stories, each from a page you fetched. Candidates: the Google ADK launch post on the Google Developers Blog, Microsoft's Agent Framework announcement, the AWS Strands Agents launch post on the AWS open source blog, and the Bedrock AgentCore announcement. Keep each date and number to what the page says.

Docs to verify facts against: https://google.github.io/adk-docs/, https://google.github.io/adk-docs/deploy/, https://cloud.google.com/vertex-ai/generative-ai/docs/agent-engine/overview, https://learn.microsoft.com/en-us/agent-framework/, https://learn.microsoft.com/en-us/azure/ai-foundry/agents/overview, https://strandsagents.com/, https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html

- [ ] **Step 1: Add the calc helpers and their asserts.** Put the asserts at the end of `s8.calc.ts` as module-level checks that throw on failure: `seqLatency([2,3,4]) === 9`, `parLatency([2,3,4]) === 4`, `fanoutTokens(3, 1000, 500) === 3500`.
- [ ] **Step 2: Add the module, flow, play and figure, and register them** (the files above).
- [ ] **Step 3: Update the roadmap row, the blurb, `landingFacts` and CLAUDE.md.**
- [ ] **Step 4: Run the checks.**
  Run: `PATH=/Users/harsh/.venvs/ml/bin:$PATH npm run check:genai && npm run typecheck`
  Expected: the check prints `genai ok: 13 stages, 50 modules, 50 built`, and `tsc` reports no errors.
- [ ] **Step 5: Run the house checks.**
  Run: `grep -rn "—" lib/genai2 components/genai2 ; grep -rnE "#[0-9a-fA-F]{3,8}\b|rgb\(" components/genai2/figures/s8/AgentStack.tsx`
  Expected: no output.
- [ ] **Step 6: Commit.**
  `git add -A lib/genai2 components/genai2 lib/landingFacts.ts CLAUDE.md && git commit -m "Gen AI: agent frameworks and cloud deployment module"`

### Task 2: Agent framework links on the Resources page

**Files:**
- Modify: `lib/genai2/extras/data.ts`, the page with `"id": "resources"`. Append two sections after its last section, in the same shape as the existing `{ "tag", "title", "blocks": [], "links": [{title, url, note}] }`.

**Interfaces:**
- Consumes: the module id `agent-frameworks` from Task 1. A note may link it as `[[agent-frameworks]]` only if the existing notes on that page use module links; otherwise write "the Agent frameworks module".

Section 1: `"tag": "Agent frameworks"` with `"title": "Official docs for the three clouds"`. Links (titles as given; notes are original, one short sentence each, no em dash):
- ADK documentation: https://google.github.io/adk-docs/
- Deploying ADK agents: https://google.github.io/adk-docs/deploy/
- Vertex AI Agent Engine: https://cloud.google.com/vertex-ai/generative-ai/docs/agent-engine/overview
- ADK on GitHub: https://github.com/google/adk-python
- Microsoft Agent Framework docs: https://learn.microsoft.com/en-us/agent-framework/
- Foundry Agent Service: https://learn.microsoft.com/en-us/azure/ai-foundry/agents/overview
- Agent Framework on GitHub: https://github.com/microsoft/agent-framework
- AI Agents for Beginners: https://github.com/microsoft/ai-agents-for-beginners
- Strands Agents docs: https://strandsagents.com/
- Strands Agents on GitHub: https://github.com/strands-agents/sdk-python
- Amazon Bedrock AgentCore developer guide: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html
- AgentCore samples: https://github.com/awslabs/amazon-bedrock-agentcore-samples
- AWS guide to agentic AI frameworks: https://docs.aws.amazon.com/prescriptive-guidance/latest/agentic-ai-frameworks/introduction.html

Section 2: `"tag": "Agent frameworks"` with `"title": "Videos to start with (English and Hindi)"`. Each note gives the channel, the length and the language:
- Getting started with Agent Development Kit, Google for Developers, 18 min, English: https://www.youtube.com/watch?v=44C8u0CDtSo
- Google ADK Masterclass, CampusX, 45 min, Hindi: https://www.youtube.com/watch?v=d2VELpoPQzY
- Microsoft Agent Framework Tutorial, KodeKloud, 1 hr 25 min, English: https://www.youtube.com/watch?v=EAeUiipzCTE
- Complete Microsoft Agent Framework Course for Beginners, Yash Jain, 2 hr 57 min, Hindi: https://www.youtube.com/watch?v=YL9h0Yt6y0w
- Beginner-Friendly Amazon Bedrock AgentCore and Strands Agents Tutorial, AWS Developers, 44 min, English: https://www.youtube.com/watch?v=j2wYT6jqXZY
- Build and Deploy AI Agents on AWS AgentCore (EP1), AI with Ram Dewasi, 34 min, Hindi: https://www.youtube.com/watch?v=QC7lvFFfBgU
- What is Agentic AI and AI Agents, Chai aur Code, 24 min, Hindi: https://www.youtube.com/watch?v=hpc5DO2dC-4

- [ ] **Step 1: Append both sections.**
- [ ] **Step 2: Run the checks.**
  Run: `PATH=/Users/harsh/.venvs/ml/bin:$PATH npm run check:genai && npm run typecheck`
  Expected: both pass.
- [ ] **Step 3: Commit.**
  `git commit -am "Gen AI: agent framework docs and videos on the Resources page"`

### Final: verify the whole branch

- `npm run build` passes.
- `/genai/agent-frameworks`, `/genai` (Agents stage open) and `/genai/resources` are checked at 375px and 1280px, in light and dark, with no sideways scroll and no console errors.
