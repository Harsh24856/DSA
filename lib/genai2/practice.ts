// NeetCode ML practice list: titles, levels and links only, no problem text. Client-safe: imports nothing.
export type NcProblem = { id: string; title: string; level: "easy" | "medium" | "hard"; group: string; url: string; module: string; also?: string[] };

export const NEETCODE: NcProblem[] = [
  { id: "gradient-descent", title: "Gradient Descent", level: "easy", group: "Math Foundations", url: "https://neetcode.io/problems/gradient-descent", module: "loss-gradient-descent" },
  { id: "sigmoid-and-relu", title: "Sigmoid & ReLU", level: "easy", group: "Math Foundations", url: "https://neetcode.io/problems/sigmoid-and-relu", module: "neuron-activations" },
  { id: "softmax", title: "Softmax", level: "easy", group: "Math Foundations", url: "https://neetcode.io/problems/softmax", module: "loss-gradient-descent" },
  { id: "cross-entropy-loss", title: "Cross-Entropy Loss", level: "easy", group: "Math Foundations", url: "https://neetcode.io/problems/cross-entropy-loss", module: "loss-gradient-descent" },
  { id: "linear-regression-forward", title: "Linear Regression (Forward)", level: "easy", group: "Math Foundations", url: "https://neetcode.io/problems/linear-regression-forward", module: "learning-as-fitting" },
  { id: "linear-regression-training", title: "Linear Regression (Training)", level: "medium", group: "Math Foundations", url: "https://neetcode.io/problems/linear-regression-training", module: "learning-as-fitting" },
  { id: "single-neuron", title: "Single Neuron", level: "easy", group: "Build a Neural Net", url: "https://neetcode.io/problems/single-neuron", module: "neuron-activations" },
  { id: "backpropagation", title: "Backpropagation", level: "medium", group: "Build a Neural Net", url: "https://neetcode.io/problems/backpropagation", module: "backprop-graph" },
  { id: "multi-layer-backpropagation", title: "Multi-Layer Backpropagation", level: "medium", group: "Build a Neural Net", url: "https://neetcode.io/problems/multi-layer-backpropagation", module: "backprop-graph" },
  { id: "mlp-from-scratch", title: "MLP from Scratch", level: "medium", group: "Build a Neural Net", url: "https://neetcode.io/problems/mlp-from-scratch", module: "mlp-forward" },
  { id: "weight-initialization", title: "Weight Initialization", level: "medium", group: "Build a Neural Net", url: "https://neetcode.io/problems/weight-initialization", module: "deep-nets-train" },
  { id: "basics-of-pytorch", title: "Pytorch Basics", level: "easy", group: "PyTorch", url: "https://neetcode.io/problems/basics-of-pytorch", module: "backprop-graph" },
  { id: "layer-normalization", title: "Layer Normalization", level: "easy", group: "PyTorch", url: "https://neetcode.io/problems/layer-normalization", module: "transformer-block" },
  { id: "batch-normalization", title: "Batch Normalization", level: "medium", group: "PyTorch", url: "https://neetcode.io/problems/batch-normalization", module: "deep-nets-train" },
  { id: "rms-normalization", title: "RMS Normalization", level: "easy", group: "PyTorch", url: "https://neetcode.io/problems/rms-normalization", module: "transformer-block" },
  { id: "training-loop", title: "Training Loop", level: "medium", group: "Training", url: "https://neetcode.io/problems/training-loop", module: "optimisers" },
  { id: "training-diagnostics", title: "Training Diagnostics", level: "medium", group: "Training", url: "https://neetcode.io/problems/training-diagnostics", module: "deep-nets-train" },
  { id: "dead-relu-detector", title: "Dead ReLU Detector", level: "medium", group: "Training", url: "https://neetcode.io/problems/dead-relu-detector", module: "neuron-activations" },
  { id: "handwritten-digit-classifier", title: "Digit Classifier", level: "medium", group: "Training", url: "https://neetcode.io/problems/handwritten-digit-classifier", module: "cnn" },
  { id: "word-embeddings", title: "Word Embeddings", level: "easy", group: "NLP", url: "https://neetcode.io/problems/word-embeddings", module: "text-as-numbers" },
  { id: "nlp-intro", title: "Intro to Natural Language Processing", level: "medium", group: "NLP", url: "https://neetcode.io/problems/nlp-intro", module: "text-as-numbers" },
  { id: "sentiment-analysis", title: "Sentiment Analysis", level: "medium", group: "NLP", url: "https://neetcode.io/problems/sentiment-analysis", module: "text-as-numbers" },
  { id: "positional-encoding", title: "Positional Encoding", level: "easy", group: "NLP", url: "https://neetcode.io/problems/positional-encoding", module: "embeddings-positions" },
  { id: "self-attention", title: "Self Attention", level: "hard", group: "Attention & Transformers", url: "https://neetcode.io/problems/self-attention", module: "self-attention" },
  { id: "multi-headed-self-attention", title: "Multi Headed Self Attention", level: "medium", group: "Attention & Transformers", url: "https://neetcode.io/problems/multi-headed-self-attention", module: "multi-head-masks" },
  { id: "transformer-block", title: "Transformer Block", level: "medium", group: "Attention & Transformers", url: "https://neetcode.io/problems/transformer-block", module: "transformer-block" },
  { id: "tokenizer-bpe", title: "Tokenizer (Byte Pair Encoding)", level: "medium", group: "Build GPT", url: "https://neetcode.io/problems/tokenizer-bpe", module: "tokenisation-bpe" },
  { id: "build-vocabulary", title: "Build Vocabulary", level: "easy", group: "Build GPT", url: "https://neetcode.io/problems/build-vocabulary", module: "tokenisation-bpe" },
  { id: "tokenization-edge-cases", title: "Tokenization Edge Cases", level: "easy", group: "Build GPT", url: "https://neetcode.io/problems/tokenization-edge-cases", module: "tokenisation-bpe" },
  { id: "gpt-data-loader", title: "GPT Data Loader", level: "medium", group: "Build GPT", url: "https://neetcode.io/problems/gpt-data-loader", module: "data-pipelines" },
  { id: "gpt-dataset", title: "GPT Dataset", level: "medium", group: "Build GPT", url: "https://neetcode.io/problems/gpt-dataset", module: "data-pipelines" },
  { id: "code-gpt", title: "Code GPT", level: "medium", group: "Build GPT", url: "https://neetcode.io/problems/code-gpt", module: "encoder-decoder" },
  { id: "train-your-gpt", title: "Train Your GPT", level: "medium", group: "Build GPT", url: "https://neetcode.io/problems/train-your-gpt", module: "pretraining-scaling" },
  { id: "make-gpt-talk-back", title: "Make GPT Talk Back", level: "hard", group: "Build GPT", url: "https://neetcode.io/problems/make-gpt-talk-back", module: "decoding" },
  { id: "kv-cache", title: "KV-Cache", level: "medium", group: "Build GPT", url: "https://neetcode.io/problems/kv-cache", module: "decoding", also: ["kv-cache-paged"] },
  { id: "grouped-query-attention", title: "Grouped Query Attention", level: "medium", group: "Build GPT", url: "https://neetcode.io/problems/grouped-query-attention", module: "multi-head-masks" },
];

export const NC_GROUPS: string[] = ["Math Foundations", "Build a Neural Net", "PyTorch", "Training", "NLP", "Attention & Transformers", "Build GPT"];

export const ncKey = (id: string) => "genainc:" + id;
