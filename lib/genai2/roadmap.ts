import type { RoadEntry, Stage } from "./types.ts";

// [id, title, old page]; needs default to the previous module in the section
type Row = [string, string, string?];
type Def = { title: string; blurb: string; part: 1 | 2; old?: string; rows: Row[] };

// Part 1 follows NeetCode's machine learning groups: each section teaches what its problems need (lib/genai2/practice.ts).
// Part 2 builds with LLMs; the big topics end in a graded project (lib/genai2/labs/).
const DEFS: Def[] = [
  { title: "Math foundations", part: 1, blurb: "NumPy arrays, then how a model learns: a loss, its gradient, and how to tell real learning from memorising.", rows: [
    ["arrays-broadcasting", "Arrays and broadcasting"], ["learning-as-fitting", "Learning as fitting"], ["loss-gradient-descent", "Loss and gradient descent"],
    ["overfitting-evaluation", "Overfitting and evaluation"]] },
  { title: "Build a neural net", part: 1, old: "m0", blurb: "One neuron, then a stack of them, then backprop to train it, all from scratch.", rows: [
    ["neuron-activations", "Neuron and activations"], ["mlp-forward", "MLP and the forward pass"], ["backprop-graph", "Backprop on a graph"]] },
  { title: "PyTorch and training", part: 1, blurb: "Optimisers, the habits that make deep nets train, and a convolutional net that reads digits.", rows: [
    ["optimisers", "Optimisers (SGD, Adam, AdamW, schedules)"], ["deep-nets-train", "Making deep nets train (init, normalisation, residuals, dropout)"],
    ["cnn", "Convolutional networks (convolution, pooling, feature maps)"]] },
  { title: "NLP", part: 1, blurb: "Turn text into numbers: word vectors, tokens, and positions.", rows: [
    ["text-as-numbers", "Text as numbers (one-hot, TF-IDF, word2vec)"], ["tokenisation-bpe", "Tokenisation and BPE"], ["embeddings-positions", "Embeddings and positions (sinusoidal, RoPE)"]] },
  { title: "Attention and transformers", part: 1, old: "m2", blurb: "Self-attention, many heads with masks, and the block every LLM stacks.", rows: [
    ["self-attention", "Self-attention"], ["multi-head-masks", "Multi-head and masks"], ["transformer-block", "The block (norm, FFN, residual)"]] },
  { title: "Build GPT", part: 1, old: "m6", blurb: "Feed it data, wire the decoder, pretrain it, and make it talk back.", rows: [
    ["data-pipelines", "Data pipelines"], ["encoder-decoder", "Encoder, decoder, encoder-decoder"], ["pretraining-scaling", "Pretraining and scaling laws"],
    ["decoding", "Decoding (greedy, temperature, top-k, top-p, beam)"]] },
  { title: "Using LLMs", part: 2, old: "m3", blurb: "Call models well: roles, streaming, prompts, structured output and context.", rows: [
    ["api-roles-streaming", "API calls, roles and streaming"], ["prompting-patterns", "Prompting patterns"], ["structured-output", "Structured output"],
    ["context-caching", "Context engineering and caching"]] },
  { title: "Fine-tuning", part: 2, blurb: "Shape a base model into an assistant: SFT, LoRA, preference tuning and RL with checkable rewards.", rows: [
    ["sft-chat-templates", "SFT and chat templates"], ["lora-qlora", "LoRA and QLoRA"], ["preference-tuning", "Preference tuning (RLHF, DPO)"],
    ["rl-verifiable", "RL with verifiable rewards (GRPO)"]] },
  { title: "RAG", part: 2, old: "m4", blurb: "Give a model your documents: ingest, embed, search, rerank, and measure the result.", rows: [
    ["rag-ingest", "Ingest (parse, chunk, embed)"], ["embedding-models", "Embedding models"], ["vector-search", "Vector search (cosine, ANN, HNSW)"],
    ["hybrid-rerank", "Hybrid search and reranking"], ["rag-evals", "RAG evals"]] },
  { title: "Evals and safety", part: 2, blurb: "Measure a model before you trust it, and keep attackers out of its prompts.", rows: [
    ["evals-judge", "Evals and LLM as judge", "m10"], ["security-guardrails", "Security (prompt injection, guardrails)", "m7"]] },
  { title: "Agents", part: 2, old: "m5", blurb: "Let a model call tools, loop, keep state and remember, then ship it on a cloud agent platform.", rows: [
    ["tool-calling", "Tool calling"], ["agent-loop-react", "The agent loop and ReAct"], ["state-graphs", "State graphs (LangGraph)"], ["mcp-a2a", "MCP and A2A"],
    ["agent-memory", "Memory"], ["agent-frameworks", "Agent frameworks and cloud deployment"]] },
  { title: "Serving", part: 2, old: "m7", blurb: "Make it fast and cheap once real users arrive, and watch how it behaves.", rows: [
    ["time-memory", "Where time and memory go", "m12"], ["kv-cache-paged", "KV cache and paged attention"], ["batching-engines", "Batching and serving engines"],
    ["quantisation", "Quantisation", "m12"], ["speculative-decoding", "Speculative decoding", "m12"], ["observability-rollouts", "Observability and rollouts"]] },
  { title: "Frontier essentials", part: 2, old: "m11", blurb: "What every team now uses: reasoning models, mixture of experts, and models that see.", rows: [
    ["reasoning-models", "Reasoning models and test-time compute"], ["mixture-of-experts", "Mixture of experts"], ["vision-language", "Vision language models", "m8"]] },
];

// Every module must come after the modules it needs; unknown ids fail too.
export function withNeeds(stages: Stage[]): Stage[] {
  const at = new Map<string, number>();
  let i = 0;
  for (const s of stages) for (const m of s.modules) at.set(m.id, i++);
  i = 0;
  for (const s of stages) for (const m of s.modules) {
    for (const n of m.needs) {
      const j = at.get(n);
      if (j === undefined) throw new Error(`${m.id} needs ${n}, which does not exist`);
      if (j >= i) throw new Error(`${m.id} needs ${n}, which comes later`);
    }
    i++;
  }
  return stages;
}

export const ROAD: Stage[] = withNeeds(DEFS.map((d, n, all) => ({
  n, title: d.title, blurb: d.blurb, part: d.part, builds: n > 0 ? [n - 1] : [],
  modules: d.rows.map(([id, title, old], k): RoadEntry => ({
    id, title, old: old ?? d.old, built: false,
    needs: k > 0 ? [d.rows[k - 1][0]] : n > 0 ? [all[n - 1].rows[all[n - 1].rows.length - 1][0]] : [],
  })),
})));
