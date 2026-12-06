import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // sign-in is a dialog on every page now; keep old /login links working
  async redirects() {
    return [
      { source: "/login", destination: "/", permanent: true },
      { source: "/roadmap", destination: "/other", permanent: false },   // Roadmap was replaced by Other
      // the old Gen AI playbook pages, now replaced by the stage modules
      ...Object.entries({ start: "", m0: "neuron-activations", m1: "self-attention", m2: "self-attention", m3: "api-roles-streaming", m4: "rag-ingest", m5: "tool-calling",
        m6: "sft-chat-templates", m7: "batching-engines", m8: "vision-language", m9: "capstone", m10: "evals-judge", m11: "reasoning-models", m12: "speculative-decoding" })
        .map(([from, to]) => ({ source: `/genai/${from}`, destination: to ? `/genai/${to}` : "/genai", permanent: true })),
      // modules cut when the course moved to the NeetCode path (2026-12-06)
      ...["data-pandas", "vectorising-loops", "decision-trees", "classic-models", "why-order-matters", "rnn-bptt", "lstm-gru", "seq2seq-bottleneck", "attention-fix",
        "local-models", "distillation-small", "advanced-rag", "computer-use", "multi-agent", "state-space-hybrids", "long-context", "voice-realtime", "diffusion-flow",
        "video-world", "coding-agents"].map((from) => ({ source: `/genai/${from}`, destination: "/genai", permanent: false })),
    ];
  },
};

export default nextConfig;
