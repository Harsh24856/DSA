# Gen AI course: NeetCode path and build projects

**Goal:** Restructure the Gen AI course around the 36 NeetCode ML problems. Part 1 follows NeetCode's groups: each section teaches the modules a problem needs, then links the problem. Part 2 builds with LLMs and keeps only industry-standard topics. The five big topics get a graded project (A); the rest stay as lessons that end in runnable code (B).

**Decisions (user, 2026-12-06):**
- Path follows NeetCode's groups; teach first, then the problem.
- Keep only industry-standard modules; cut the rest.
- A (graded project) for RAG, agents, fine-tuning, evals and serving. B (module with runnable code) for the rest. Every module already has a runnable code block.

## Structure

Part 1, "Build GPT (NeetCode path)":
1. Math foundations: arrays-broadcasting, learning-as-fitting, loss-gradient-descent, overfitting-evaluation
2. Build a neural net: neuron-activations, mlp-forward, backprop-graph
3. PyTorch and training: optimisers, deep-nets-train, cnn
4. NLP: text-as-numbers, tokenisation-bpe, embeddings-positions
5. Attention and transformers: self-attention, multi-head-masks, transformer-block
6. Build GPT: data-pipelines, encoder-decoder, pretraining-scaling, decoding, plus the transformer code lab

Part 2, "Build with LLMs":
7. Using LLMs: api-roles-streaming, prompting-patterns, structured-output, context-caching
8. Fine-tuning: sft-chat-templates, lora-qlora, preference-tuning, rl-verifiable, plus project
9. RAG: rag-ingest, embedding-models, vector-search, hybrid-rerank, rag-evals, plus project
10. Evals and safety: evals-judge, security-guardrails, plus project
11. Agents: tool-calling, agent-loop-react, state-graphs, mcp-a2a, agent-memory, plus project
12. Serving: time-memory, kv-cache-paged, batching-engines, quantisation, speculative-decoding, observability-rollouts, plus project
13. Frontier essentials: reasoning-models, mixture-of-experts, vision-language

**Cut (20 modules):** data-pandas, vectorising-loops, decision-trees, classic-models, why-order-matters, rnn-bptt, lstm-gru, seq2seq-bottleneck, attention-fix, local-models, distillation-small, advanced-rag, computer-use, multi-agent, state-space-hybrids, long-context, voice-realtime, diffusion-flow, video-world, coding-agents.
- Their files, registry entries and any flows, plays, figures and labs that only they use are deleted.
- Their URLs redirect to /genai.
- [[links]] to them are removed or reworded.

**NeetCode remap:** sentiment-analysis moves from rnn-bptt to text-as-numbers. Every other problem's module is kept.

## Tasks

1. **Roadmap.**
   - Rewrite `DEFS` in `roadmap.ts` as the 13 sections, each with a `part` (1 or 2).
   - A module's `stage` field now means its source folder, not its position: drop the "stage matches the roadmap" assert, and keep the per-folder assert.
   - ModuleView finds its section from the roadmap.
   - Fix forward links that the new order creates.
2. **Cut.** Delete the 20 modules and whatever only they use. Add redirects. Fix dangling references until `check:genai`, `check:other` and typecheck pass.
3. **Hub and outline.**
   - Show the Part 1 and Part 2 headings.
   - Under each module, list its NeetCode problems inline (status tick plus a link to NeetCode).
   - Place each project card inside its section.
   - The practice page stays.
4. **Projects:** five NumPy labs in `lib/genai2/labs/`, graded in Pyodide. Each has 4 steps, a reference that passes, a starter that fails, and at least one known wrong answer that fails (`labs.check.ts`).
   - rag: chunk, embed (hashing trick), cosine top-k, prompt assembly with citations
   - agent: parse a tool call, dispatch with validation, a ReAct loop with a step cap, error recovery
   - finetune: a LoRA forward pass, its gradient, a training step on the adapters only, merging the weights
   - evals: exact match and F1, judge agreement (Cohen's kappa), a bootstrap confidence interval, a regression gate
   - serving: KV cache append, a paged block allocator, a continuous-batching scheduler step, a tokens/s and latency report
5. **Docs and gate.**
   - Update CLAUDE.md.
   - Run typecheck, build, `check:genai`, `check:other`, the Gen AI e2e specs and `ui.spec -g genai`.
