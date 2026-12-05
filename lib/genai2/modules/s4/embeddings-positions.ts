// Stage 4: embeddings and positions. Every number below is computed here, with the same sinusoid and rope used by the walk-throughs.
import type { GModule } from "../../types.ts";
import { dot, rope, sinusoid } from "../../stages/s4.flows.ts";
import { seededRng } from "../../rng.ts";

const n0 = (x: number) => x.toLocaleString("en-US");
const r2 = (x: number) => x.toFixed(2);
const vecOf = (seed: string, d: number) => { const r = seededRng(seed); return Array.from({ length: d }, () => r() * 2 - 1); };

// predict: a RoPE score before and after moving both tokens
const q = vecOf("emb:qc", 8), k = vecOf("emb:kc", 8), SHIFT = 100;
const before = dot(rope(q, 5), rope(k, 2)), after = dot(rope(q, 5 + SHIFT), rope(k, 2 + SHIFT));
// numeric: position 0; a RoPE angle; a learned position table
const pe0 = sinusoid(0, 4).map((x) => Math.round(x));
const [AP, AI, AD] = [3, 1, 8], angle = AP / 10000 ** ((2 * AI) / AD);
const [MAXPOS, DM] = [4096, 4096];
// explain: stretching 4K to 16K
const STRETCH = 16 / 4;
// output: lookup shape
const [V, D, IDS] = [1000, 64, [5, 7, 7, 2]];
// text and numeric: the embedding table's share of a small tied model (vocab, width, blocks of 12d^2 weights)
const [EV, ED, EL] = [50_000, 768, 12], embW = EV * ED, blockW = EL * 12 * ED * ED, pct = (x: number) => `${Math.round(100 * x)}%`;
const share = embW / (embW + blockW), untied = (2 * embW) / (2 * embW + blockW), overBlocks = embW / blockW;
const mil = (x: number) => `${(x / 1e6).toFixed(1)}M`;
// trap: same word, two positions
const [P1, P2] = [2, 9], pe1 = sinusoid(P1, 4), pe2 = sinusoid(P2, 4);

// points: rows a batch touches, sinusoids as rotations, wavelengths, interpolation, ALiBi, near-orthogonal vectors
const BT = 4096, rowShare = BT / EV;
const [SD, SP, SK, SQ] = [64, 3, 5, 50], pePair = (p: number) => sinusoid(p, SD), ang = (i: number) => 1 / 10000 ** ((2 * i) / SD);
const sinDot = (p: number, k: number) => dot(pePair(p), pePair(p + k));
const rotErr = Math.max(...Array.from({ length: SD / 2 }, (_, i) => {
  const [a, b] = [pePair(SP)[2 * i], pePair(SP)[2 * i + 1]], t = SK * ang(i), [c, e] = [pePair(SP + SK)[2 * i], pePair(SP + SK)[2 * i + 1]];
  return Math.abs(a * Math.cos(t) + b * Math.sin(t) - c) + Math.abs(-a * Math.sin(t) + b * Math.cos(t) - e);
}));
if (rotErr > 1e-9 || Math.abs(sinDot(SP, SK) - sinDot(SQ, SK)) > 1e-9) throw new Error("sinusoid rotation");
const [HD] = [128], waveFast = 2 * Math.PI, waveSlow = 2 * Math.PI * 10000 ** ((HD - 2) / HD);
const [ALM, ALD] = [0.25, 10], alPen = ALM * ALD;
const cosTypical = 1 / Math.sqrt(ED);

export const EMBEDDINGS_POSITIONS: GModule = {
  id: "embeddings-positions",
  stage: 4,
  title: "Embeddings and positions (sinusoidal, RoPE)",
  hook: "A token id is just a row number. The embedding table turns it into a vector of meaning, and a position scheme tells attention where in the sentence it sits. Builds on word vectors from [[text-as-numbers]] and the token ids from [[tokenisation-bpe]].",
  blocks: [
    { kind: "flow", id: "s4-embed-lookup" },
    { kind: "text", md: `**An embedding is a lookup.** The table has one learned row of d numbers per vocabulary token. Training moves the rows so tokens used in similar ways end up close together.\n\n**The same table can score the output.** The last layer gives each token a logit, the dot product of the final vector with that token's row. Tied models reuse the table there. With ${n0(EV)} tokens at d = ${ED} it holds ${mil(embW)} weights, ${pct(share)} of a ${EL}-block model.` },
    { kind: "text", md: "**Attention is blind to order.** It compares every pair of tokens the same way wherever they sit, so \"dog bites man\" and \"man bites dog\" look alike. Position must be added, to the input vectors or inside attention.\n\nAttention ([[self-attention]], next module) scores a query vector of one token against a key vector of another. RoPE turns both before that comparison." },
    { kind: "figure", id: "s4-rope-dial", caption: "RoPE in one picture. Each pair of numbers in q and k is an arrow, turned by an angle that grows with position. Moving both tokens later turns both arrows further, but the angle between them, and so their dot product, stays the same." },
    {
      kind: "predict",
      q: `With RoPE, a query at position 5 and a key at position 2 give a score of ${r2(before)}. Move both ${SHIFT} positions later, to ${5 + SHIFT} and ${2 + SHIFT}. What is the score now?`,
      answer: r2(after),
      wrong: [r2(before * SHIFT), r2(0), r2(before + SHIFT / 100)],
      why: `RoPE turns q by ${5 + SHIFT} times its angles and k by ${2 + SHIFT} times, so the turn between them is still 3 times the angles, exactly as at 5 and 2. The score is ${r2(after)} both times. Only the distance, 3, reaches the score.`,
    },
    { kind: "play", id: "s4-rope-shift" },
    {
      kind: "mermaid",
      caption: "Where each method puts position. Absolute schemes add it once at the input; RoPE and ALiBi act on the scores inside every attention layer.",
      src: `flowchart TB
  subgraph A["Learned or sinusoidal"]
    A1["token vector + position vector"] --> A2["every layer sees the sum"]
  end
  subgraph R["RoPE"]
    R1["rotate q and k by position"] --> R2["score depends on distance"]:::hot
  end
  subgraph L["ALiBi"]
    L1["raw score q . k"] --> L2["minus slope x distance"]
  end
  A ~~~ R ~~~ L`,
    },
    {
      kind: "compare",
      head: ["Scheme", "Where", "Past the training length"],
      rows: [
        ["Learned absolute", "Added to the input", "No vector exists for an unseen position"],
        ["Sinusoidal", "Added to the input", "Defined for any position, but quality drops"],
        ["RoPE", "Rotates q and k in every layer", "Defined; can be stretched with scaling and a short fine-tune"],
        ["ALiBi", "Subtracts a distance penalty from scores", "Defined; designed to carry to longer inputs"],
      ],
    },
    {
      kind: "code",
      run: true,
      src: `import numpy as np

def sinusoidal(n_pos, d):
    pos = np.arange(n_pos)[:, None]
    i = np.arange(d // 2)[None, :]
    ang = pos / 10000 ** (2 * i / d)       # pair i turns slower as i grows
    pe = np.zeros((n_pos, d))
    pe[:, 0::2], pe[:, 1::2] = np.sin(ang), np.cos(ang)
    return pe

def rope(x, pos, base=10000):
    d = x.shape[-1]
    ang = pos / base ** (np.arange(d // 2) * 2 / d)
    c, s = np.cos(ang), np.sin(ang)
    x1, x2 = x[0::2], x[1::2]
    out = np.empty_like(x)
    out[0::2], out[1::2] = x1 * c - x2 * s, x1 * s + x2 * c   # turn each pair
    return out

print("position 0:", np.round(sinusoidal(50, 8)[0], 2))
rng = np.random.default_rng(0)
q, k = rng.normal(size=8), rng.normal(size=8)
for m, n in [(5, 2), (105, 102), (1005, 1002)]:
    print(f"q at {m}, k at {n}: score {rope(q, m) @ rope(k, n):.4f}")

s = [rope(q, m) @ rope(k, n) for m, n in [(5, 2), (105, 102)]]
assert np.isclose(s[0], s[1])                                      # only the distance matters
assert np.isclose(np.linalg.norm(rope(q, 7)), np.linalg.norm(q))   # a rotation keeps length
`,
    },
    { kind: "text", md: "**Stretching RoPE.** A model trained on short text can read longer text by slowing the rotations, then fine-tuning briefly on long documents." },
    { kind: "points", title: "How it works", items: [
      `**Only the rows in the batch get a gradient.** A batch of ${n0(BT)} tokens touches at most ${n0(BT)} of the ${n0(EV)} rows, ${pct(rowShare)} of the table. Rare tokens appear in few batches, so their rows train slowly. This is the cost of a large vocabulary that [[tokenisation-bpe]] trades against short sequences.`,
      `**A sinusoid pair is an arrow, so a shift is a turn.** Position p + ${SK} is position p with each pair turned ${SK} times its speed. Two position vectors' dot product depends on the gap alone: at d = ${SD}, positions ${SP}, ${SP + SK} give ${sinDot(SP, SK).toFixed(2)} and ${SQ}, ${SQ + SK} give ${sinDot(SQ, SK).toFixed(2)}. RoPE does this to q and k.`,
      `**Base 10000 spans neighbours to tens of thousands of tokens.** A pair with speed w repeats every 2π / w positions. At head size ${HD} the fastest pair repeats every ${waveFast.toFixed(1)} positions and the slowest every ${n0(Math.round(waveSlow))}. Fast pairs separate neighbours, slow pairs separate far positions.`,
    ] },
    { kind: "points", title: "Where it breaks", items: [
      `**Stretching blurs neighbours.** Dividing positions by ${STRETCH} makes two adjacent tokens differ by ${(1 / STRETCH).toFixed(2)} radians in the fastest pair, not 1. Close words become harder to tell apart, which is why refinements slow the slow pairs more and leave the fast ones.`,
      `**An embedding row has no context.** The word "bank" enters the first layer as the same vector in "river bank" and "bank loan". Only the layers after it, through attention, make it mean one or the other. Reading the table alone as word meaning overstates what it holds.`,
    ] },
    { kind: "points", title: "Interview angle", items: [
      `**How does ALiBi differ from RoPE?** ALiBi adds nothing to the vectors and rotates nothing. It subtracts a penalty of slope times distance from each score, with a different slope per head. At slope ${ALM} and distance ${ALD} the score drops by ${alPen}, so that key's weight is multiplied by ${Math.exp(-alPen).toFixed(2)}.`,
      `**Why add position to the embedding instead of joining it on?** Adding keeps the width at d, so every later matrix is unchanged. It loses little because two random directions in ${ED} dimensions are nearly perpendicular, with a typical cosine of about ${cosTypical.toFixed(2)}, so the model can tell content from position.`,
    ] },
  ],
  keyPoints: [
    "The embedding layer is a vocab by d table of learned numbers; a token id selects one row, and tied models reuse the table to score every token at the output.",
    "Self-attention ignores order, so position information must be added.",
    "Sinusoidal encodings add sine and cosine waves of different speeds to the input; fast waves separate nearby positions, slow ones far positions.",
    "RoPE rotates each pair of numbers in q and k by an angle proportional to position, in every layer, so a score depends only on the distance between tokens.",
    "Learned absolute positions have no vector beyond the trained length; RoPE can be stretched with scaling and a short fine-tune.",
  ],
  questions: [
    { id: "emb-is", level: "easy", kind: "concept",
      q: "What does an embedding layer do with a token id?",
      answer: "Selects that row of a learned vocab by d table",
      wrong: ["Multiplies the id by a learned scalar", "Hashes the id into a random vector each time", "Runs the id through attention to find its meaning"],
      why: "It is a plain lookup, the same as multiplying a one-hot vector by the table. The rows are learned by backprop like any other weight." },
    { id: "order-blind", level: "easy", kind: "concept",
      q: "Why must a transformer add position information at all?",
      answer: "Self-attention treats the input as a set, so without it word order is invisible",
      wrong: ["Softmax needs positions to sum to 1", "The embedding table has no row for repeated words", "Positions make the KV cache smaller"],
      why: "Attention scores every pair the same way regardless of where it sits. Shuffle the tokens and each token's output just moves with it." },
    { id: "sin-speeds", level: "medium", kind: "concept",
      q: "In sinusoidal encodings, how do the first pairs of dimensions differ from the last?",
      answer: "The first pairs change quickly with position; the last change very slowly",
      wrong: ["The first pairs use cosine only, the last sine only", "The first pairs are learned, the last are fixed", "All pairs change at the same speed but start at different phases"],
      why: "Pair i uses angle pos / 10000^(2i/d). At i = 0 the angle is the position itself, a fast clock. As i grows the divisor grows towards 10000, so the clock ticks slowly. Together they work like the hands of a clock." },
    { id: "rope-where", level: "medium", kind: "concept",
      q: "Where is RoPE applied?",
      answer: "To the queries and keys, inside every attention layer",
      wrong: ["To the token embeddings, once, before the first layer", "To the values, so outputs carry position", "To the logits, just before sampling"],
      why: "Position should change who attends to whom, which is set by q . k. Values carry content and are left alone. Nothing is added to the embeddings." },
    { id: "rope-relative", level: "hard", kind: "concept",
      q: "With RoPE, a query at position m and a key at position n. Through what does position reach their score?",
      answer: "Only m - n, their distance",
      wrong: ["Only m + n", "Only m, the query's position", "The larger of m and n"],
      why: `Rotating q by m angles and k by n angles leaves a relative turn of (m - n) angles between them, and a dot product depends only on the relative angle. The walk-through above shows the same score at every start for a fixed gap.` },
    { id: "tying", level: "hard", kind: "concept",
      q: "Some models tie the output layer to the embedding table. What does that mean?",
      answer: "One vocab by d matrix both looks up input vectors and, transposed, scores every token at the output",
      wrong: ["The output layer is frozen at its initial values", "The embedding table is copied into every block", "Input and output use different vocabularies of the same size"],
      why: "The output layer maps a d wide vector to one logit per token, the same shape as the table turned on its side. Sharing it saves vocab x d parameters." },
    { id: "learned-limit", level: "medium", kind: "concept",
      q: `A model with learned absolute positions was trained on sequences of up to ${n0(2048)} tokens. What happens at position ${n0(3000)}?`,
      answer: "There is no trained vector for that position",
      wrong: ["The model reuses position 0, which works as well", "It interpolates smoothly with no loss of quality", "The position is computed by sine and cosine instead"],
      why: "A learned table has exactly as many rows as the longest training length. Formula-based schemes (sinusoidal, RoPE) at least give every position a value, though quality still needs work past the training length." },
    { id: "emb-share", level: "medium", kind: "numeric",
      q: `A model has a vocabulary of ${n0(EV)}, width ${ED} and ${EL} blocks holding ${mil(blockW)} weights in all. Its output layer is tied to the embedding table. Ignoring norms, what share of the weights is the table?`,
      answer: pct(share), wrong: [pct(overBlocks), pct(untied), pct(1 - share)],
      why: `The table is ${n0(EV)} x ${ED} = ${n0(embW)} weights, and tying means it is counted once: ${mil(embW)} / (${mil(embW)} + ${mil(blockW)}) = ${pct(share)}. Dividing by the blocks alone gives ${pct(overBlocks)}; an untied output layer would add a second table and make it ${pct(untied)}. In large models the blocks grow with d squared and the share falls.` },
    { id: "pe-zero", level: "easy", kind: "numeric",
      q: "What is the sinusoidal position vector for position 0, with d = 4?",
      answer: `[${pe0.join(", ")}]`, wrong: ["[0, 0, 0, 0]", "[1, 1, 1, 1]", "[1, 0, 1, 0]"],
      why: "Even dimensions are sin(angle), odd ones cos(angle), and every angle is 0 at position 0. sin 0 = 0 and cos 0 = 1." },
    { id: "rope-angle", level: "medium", kind: "numeric",
      q: `RoPE with base 10000 and head size d = ${AD}. What angle, in radians, turns pair i = ${AI} at position ${AP}?`,
      answer: r2(angle), wrong: [r2(AP), r2(AP / 10000), r2(AP / ((2 * AI) / AD))],
      why: `Angle = pos / 10000^(2i/d) = ${AP} / 10000^(${2 * AI}/${AD}) = ${AP} / ${10000 ** ((2 * AI) / AD)} = ${r2(angle)}.` },
    { id: "pos-table", level: "medium", kind: "numeric",
      q: `A learned absolute position table covers ${n0(MAXPOS)} positions at width d = ${n0(DM)}. How many parameters does it hold?`,
      answer: n0(MAXPOS * DM), wrong: [n0(MAXPOS + DM), n0(MAXPOS * DM * 2), "0"],
      why: `One learned row of d numbers per position: ${n0(MAXPOS)} x ${n0(DM)} = ${n0(MAXPOS * DM)}. Sinusoidal and RoPE have no parameters at all.` },
    { id: "lookup-shape", level: "easy", kind: "output",
      q: "What shape does this embedding lookup print?",
      code: `import numpy as np\nE = np.zeros((${V}, ${D}))\nids = [${IDS.join(", ")}]\nprint(E[ids].shape)`,
      answer: `(${IDS.length}, ${D})`, wrong: [`(${V}, ${D})`, `(${new Set(IDS).size}, ${D})`, `(${D}, ${IDS.length})`],
      why: `One row per id, repeats included: ${IDS.length} ids give ${IDS.length} rows of ${D}. The repeated id 7 simply returns the same row twice.` },
    { id: "explain-sin", level: "medium", kind: "explain",
      q: "How do sinusoidal position encodings work?",
      answer: "Each position gets a vector the same width as the embeddings. Pair i of it is sin and cos of pos / 10000^(2i/d), and it is added to the token's embedding before the first layer.\n\nThe pairs are clocks at different speeds. Fast pairs tell neighbours apart, slow pairs tell far positions apart, so together every position gets a distinct pattern. There is nothing to learn, and any position has a value, though quality still drops past the lengths seen in training." },
    { id: "explain-rope", level: "hard", kind: "explain",
      q: "Explain RoPE and why most recent LLMs prefer it to added positions.",
      answer: `- Split q and k into pairs of numbers. Turn each pair by an angle equal to the position times that pair's speed.\n- The score q . k then depends on the relative turn between q and k, which is (m - n) times the speeds: only the distance between the tokens.\n- It runs in every attention layer, has no parameters, and leaves the values untouched.\n\nWhy it is preferred: the same attention pattern works anywhere in the text, it does not crowd the embedding with position numbers, and the rotation speeds can be slowed to stretch the context with a short fine-tune.` },
    { id: "explain-stretch", level: "hard", kind: "explain",
      q: "A model uses RoPE and was trained on 4K tokens. How can it be stretched to 16K, and what does it cost?",
      answer: `Positions past 4K give rotation angles the model never saw, so attention degrades. Position interpolation divides every position by ${STRETCH}, so all angles fall back into the trained range, then a short fine-tune on long documents adapts the model. Refinements stretch the slow-turning pairs more than the fast ones, which keeps nearby detail sharp.\n\nThe cost: the KV cache grows ${STRETCH} times, attention compute grows about ${STRETCH ** 2} times, and a long window does not guarantee the model uses the middle of it well, so test it.` },
    { id: "trap-same-word", level: "easy", kind: "trap",
      claim: `With sinusoidal encodings, the same word at positions ${P1} and ${P2} enters the first layer as two different vectors.`,
      truth: true,
      why: `Its embedding row is the same, but the position vectors differ: [${pe1.map(r2).join(", ")}] against [${pe2.map(r2).join(", ")}] at d = 4. The sums differ, which is how the layers tell them apart.` },
    { id: "trap-rope-add", level: "medium", kind: "trap",
      claim: "RoPE adds a position vector to each token embedding before the first layer.",
      truth: false,
      why: "That describes sinusoidal or learned absolute encodings. RoPE adds nothing to the embeddings; it rotates q and k inside each attention layer." },
    { id: "trap-width", level: "medium", kind: "trap",
      claim: "A wider embedding (larger d) lets the model fit more tokens in its context window.",
      truth: false,
      why: "d is how many numbers describe each token. The context length is set by training and the position scheme, and limited in practice by memory for the KV cache, which grows with both d and length." },
  ],
  real: [
    { who: "Jianlin Su and co-authors", when: "2021",
      what: "The paper \"RoFormer: Enhanced Transformer with Rotary Position Embedding\" introduced RoPE. It encodes absolute position with a rotation matrix and brings an explicit relative position dependency into self-attention.",
      takeaway: "Among RoPE's properties the paper lists flexibility in sequence length and a dependency between tokens that decays as their distance grows.",
      url: "https://arxiv.org/abs/2104.09864" },
  ],
};
