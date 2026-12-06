// The Part 2 projects: one graded build per big topic (RAG, agents, fine-tuning, evals, serving).
// NumPy only, so every step runs in the browser. The references of earlier steps run before the learner's code.
import type { Lab, LabStep } from "./types.ts";

const raise = (sig: string, doc: string) => `def ${sig}:\n    """${doc}"""\n    raise NotImplementedError\n`;
const step = (s: Omit<LabStep, "starter" | "reference"> & { doc: string; ref: string; starter?: string }): LabStep => ({
  id: s.id, title: s.title, goal: s.goal, signature: s.signature, tests: s.tests, hints: s.hints,
  starter: { numpy: s.starter ?? raise(s.signature, s.doc) }, reference: { numpy: s.ref },
});

// ---------- RAG: search your own notes ----------
const RAG_DOC = "Paged attention stores the KV cache in fixed blocks . Each request keeps a block table that maps its tokens to blocks . "
  + "Free blocks go back to a shared pool when a request ends . Prefix caching lets requests with the same system prompt share blocks";

export const RAG: Lab = {
  id: "rag", title: "Build a RAG search", module: "rag-ingest",
  blurb: "Chunk a document, embed the chunks, find the closest ones to a question, and build a prompt that cites them.",
  steps: [
    step({
      id: "chunk", title: "Chunk with overlap", signature: "chunk(text, size, overlap)",
      doc: "Split text on whitespace into chunks of `size` words that share `overlap` words with the chunk before.",
      goal: "Split the text on whitespace into words. Each chunk is `size` words joined by single spaces. The next chunk starts `size - overlap` words later, so neighbours share `overlap` words. Stop after the chunk that reaches the last word. Raise ValueError if overlap is not smaller than size.",
      ref: `def chunk(text, size, overlap):
    if overlap >= size:
        raise ValueError("overlap must be smaller than size")
    words, out, start = text.split(), [], 0
    while start < len(words):
        out.append(" ".join(words[start:start + size]))
        if start + size >= len(words):
            break
        start += size - overlap
    return out
`,
      tests: `@test
def test_ten_words_size_four_overlap_one():
    got = chunk("a b c d e f g h i j", 4, 1)
    assert got == ["a b c d", "d e f g", "g h i j"], f"got {got}"

@test
def test_last_chunk_may_be_short():
    got = chunk("a b c d e f", 4, 2)
    assert got == ["a b c d", "c d e f"], f"got {got}"
    got = chunk("a b c d e", 4, 0)
    assert got == ["a b c d", "e"], f"got {got}"

@test
def test_short_text_is_one_chunk():
    assert chunk("only three words", 10, 2) == ["only three words"]

@test
def test_overlap_must_be_smaller():
    try:
        chunk("a b c", 3, 3)
    except ValueError:
        return
    assert False, "overlap 3 with size 3 never moves forward: raise ValueError"
`,
      hints: ["Move the start by size - overlap words each time.", "Break as soon as a chunk reaches the end, or the last words come out twice."],
    }),
    step({
      id: "embed", title: "Embed with the hashing trick", signature: "embed(texts, dim=64)",
      doc: "One unit-length bag-of-words vector per text, with each word hashed to a slot by zlib.crc32.",
      goal: "For each text, take its words with re.findall(r\"[a-z0-9]+\", text.lower()). Add 1 at slot zlib.crc32(word.encode()) % dim for every word. Divide each row by its length so it has unit length; a text with no words stays all zeros. Return an array of shape (len(texts), dim). Real systems use a trained model here; the hashing trick keeps the pipeline the same with no model.",
      ref: `import re, zlib
def embed(texts, dim=64):
    out = np.zeros((len(texts), dim))
    for i, t in enumerate(texts):
        for w in re.findall(r"[a-z0-9]+", t.lower()):
            out[i, zlib.crc32(w.encode()) % dim] += 1
    n = np.linalg.norm(out, axis=1, keepdims=True)
    return np.divide(out, n, out=np.zeros_like(out), where=n > 0)
`,
      tests: `import re as _re, zlib as _zlib
def _slot(w, dim):
    return _zlib.crc32(w.encode()) % dim

@test
def test_shape_and_unit_rows():
    e = embed(["Blocks and pools", "the KV cache"], 64)
    check_shape(e, (2, 64), "embed")
    assert np.allclose(np.linalg.norm(e, axis=1), 1), "each row needs length 1"

@test
def test_counts_go_to_crc32_slots():
    e = embed(["cache cache block"], 32)
    want = np.zeros(32)
    want[_slot("cache", 32)] += 2
    want[_slot("block", 32)] += 1
    close(e[0], want / np.linalg.norm(want), 1e-9, "embed row")

@test
def test_lowercase_and_punctuation():
    a, b = embed(["KV-cache, Blocks!", "kv cache blocks"], 64)
    close(a, b, 1e-12, "same words, different case and punctuation")

@test
def test_empty_text_is_zero():
    e = embed(["", "..."], 16)
    assert not np.isnan(e).any(), "a text with no words divided by 0: keep it all zeros"
    close(e, np.zeros((2, 16)), 0, "empty texts")
`,
      hints: ["zlib.crc32 gives the same number on every run; Python's hash() changes between runs.", "np.linalg.norm(out, axis=1, keepdims=True) is each row's length; guard the zero rows."],
    }),
    step({
      id: "top-k", title: "Find the closest chunks", signature: "top_k(query, docs, k)",
      doc: "Indices of the k rows of docs with the highest cosine similarity to query, best first.",
      goal: "query is one vector, docs is a matrix with one row per chunk, all of unit length (or zero). Cosine similarity is then the dot product. Return a list of the k best row indices, best first; on a tie the lower index comes first. If k is larger than the number of rows, return them all.",
      ref: `def top_k(query, docs, k):
    scores = docs @ query
    return [int(i) for i in np.argsort(-scores, kind="stable")[:k]]
`,
      tests: `@test
def test_picks_highest_dot_products():
    d = np.array([[1, 0], [0.6, 0.8], [0, 1], [-1, 0]], dtype=float)
    assert top_k(np.array([0.8, 0.6]), d, 2) == [1, 0], top_k(np.array([0.8, 0.6]), d, 2)

@test
def test_ties_keep_lower_index_first():
    d = np.array([[0, 1], [1, 0], [1, 0], [0, 1]], dtype=float)
    assert top_k(np.array([1.0, 0]), d, 3) == [1, 2, 0], top_k(np.array([1.0, 0]), d, 3)

@test
def test_k_larger_than_rows():
    d = np.eye(3)
    assert top_k(np.array([0, 0, 1.0]), d, 10) == [2, 0, 1]

@test
def test_returns_plain_ints():
    got = top_k(np.array([1.0, 0]), np.eye(2), 1)
    assert isinstance(got, list) and type(got[0]) is int, f"return a list of int, got {got!r}"
`,
      hints: ["Sort by -score so the best comes first.", "np.argsort(..., kind=\"stable\") keeps equal scores in index order."],
    }),
    step({
      id: "prompt", title: "Answer with citations", signature: "rag_prompt(question, text, size=12, overlap=3, k=2)",
      doc: "Chunk text, embed chunks and question, take the top k chunks, and return the prompt.",
      goal: "Use your chunk, embed and top_k (64 slots). Return exactly: the line \"Answer using only the sources below. Cite them like [1].\", a blank line, one line per retrieved chunk \"[n] chunk\" numbered from 1 in rank order, a blank line, then \"Question: \" and the question. Lines end with \\n and there is no newline at the very end.",
      ref: `def rag_prompt(question, text, size=12, overlap=3, k=2):
    chunks = chunk(text, size, overlap)
    vecs = embed(chunks + [question], 64)
    ids = top_k(vecs[-1], vecs[:-1], k)
    sources = "\\n".join(f"[{n}] {chunks[i]}" for n, i in enumerate(ids, 1))
    return f"Answer using only the sources below. Cite them like [1].\\n\\n{sources}\\n\\nQuestion: {question}"
`,
      tests: `_DOC = ${JSON.stringify(RAG_DOC)}

@test
def test_format():
    p = rag_prompt("What does a block table map?", _DOC)
    lines = p.split("\\n")
    assert lines[0] == "Answer using only the sources below. Cite them like [1].", lines[0]
    assert lines[1] == "" and lines[-2] == "", "blank lines around the sources"
    assert lines[2].startswith("[1] ") and lines[3].startswith("[2] "), lines[2:4]
    assert lines[-1] == "Question: What does a block table map?", lines[-1]
    assert not p.endswith("\\n"), "no newline at the very end"

@test
def test_best_chunk_first():
    p = rag_prompt("Which blocks go back to the shared pool?", _DOC, k=1)
    assert "go back" in p.split("\\n")[2], p.split("\\n")[2]

@test
def test_k_sources():
    p = rag_prompt("prefix caching", _DOC, k=3)
    assert sum(l.startswith("[") for l in p.split("\\n")) == 3, p
`,
      hints: ["Embed the chunks and the question in one call so they share the same slots.", "enumerate(ids, 1) numbers the sources from 1."],
    }),
  ],
};

// ---------- Agents: a tool-calling loop ----------
const ADD_TOOLS = `def _add(a, b):
    return a + b
def _boom():
    raise RuntimeError("disk full")
_TOOLS = {"add": (_add, ["a", "b"]), "boom": (_boom, [])}
`;

export const AGENT: Lab = {
  id: "agent", title: "Build a tool-calling agent", module: "tool-calling",
  blurb: "Parse the model's tool calls, run them safely, loop until it answers, and keep the history inside a budget.",
  steps: [
    step({
      id: "parse-call", title: "Parse a tool call", signature: "parse_call(text)",
      doc: "Return {\"tool\": name, \"args\": dict} from the JSON object in text, or None.",
      goal: "A model asks for a tool by writing a JSON object like {\"tool\": \"add\", \"args\": {\"a\": 1, \"b\": 2}}, sometimes with words around it. Take the text from the first { to the last } and parse it with json.loads. Return a dict with keys tool (a string) and args (a dict, {} if missing). Return None if there are no braces, the JSON is invalid, or tool is missing or not a string. Never raise.",
      ref: `import json
def parse_call(text):
    a, b = text.find("{"), text.rfind("}")
    if a < 0 or b < a:
        return None
    try:
        obj = json.loads(text[a:b + 1])
    except ValueError:
        return None
    if not isinstance(obj, dict) or not isinstance(obj.get("tool"), str):
        return None
    args = obj.get("args", {})
    return {"tool": obj["tool"], "args": args if isinstance(args, dict) else {}}
`,
      tests: `@test
def test_plain_json():
    assert parse_call('{"tool": "add", "args": {"a": 1, "b": 2}}') == {"tool": "add", "args": {"a": 1, "b": 2}}

@test
def test_words_around_the_json():
    got = parse_call('Sure, calling it: {"tool": "search", "args": {"q": "kv"}} now.')
    assert got == {"tool": "search", "args": {"q": "kv"}}, got

@test
def test_missing_args_is_empty():
    assert parse_call('{"tool": "time"}') == {"tool": "time", "args": {}}

@test
def test_not_a_call():
    for t in ["The answer is 4.", '{"tool": 3}', '{"tool": "add", "args": {"a": 1,}}', '{"args": {}}']:
        assert parse_call(t) is None, f"{t!r} should give None"
`,
      hints: ["text.find(\"{\") and text.rfind(\"}\") bound the object.", "json.loads raises ValueError on bad JSON: catch it and return None."],
    }),
    step({
      id: "dispatch", title: "Run a tool safely", signature: "dispatch(call, tools)",
      doc: "Run tools[name] with the call's args and return a string; errors become strings too.",
      goal: "tools maps a name to (function, list of required argument names). Return \"error: unknown tool NAME\" for a name not in tools, \"error: missing argument ARG\" for the first required argument not in args, \"error: \" plus the exception text if the function raises, and otherwise str(result). The model reads these strings, so a failure never crashes the loop.",
      ref: `def dispatch(call, tools):
    name, args = call["tool"], call["args"]
    if name not in tools:
        return f"error: unknown tool {name}"
    fn, required = tools[name]
    for r in required:
        if r not in args:
            return f"error: missing argument {r}"
    try:
        return str(fn(**args))
    except Exception as e:
        return f"error: {e}"
`,
      tests: `${ADD_TOOLS}
@test
def test_runs_the_tool():
    assert dispatch({"tool": "add", "args": {"a": 2, "b": 3}}, _TOOLS) == "5"

@test
def test_unknown_tool():
    assert dispatch({"tool": "rm", "args": {}}, _TOOLS) == "error: unknown tool rm"

@test
def test_missing_argument():
    assert dispatch({"tool": "add", "args": {"a": 1}}, _TOOLS) == "error: missing argument b"

@test
def test_tool_error_is_returned():
    assert dispatch({"tool": "boom", "args": {}}, _TOOLS) == "error: disk full"
`,
      hints: ["Check the name, then each required argument, before calling.", "fn(**args) passes the dict as keyword arguments; wrap it in try/except Exception."],
    }),
    step({
      id: "loop", title: "The agent loop", signature: "run_agent(model, tools, question, max_steps=5)",
      doc: "Call the model until it answers without a tool call; return (answer, messages).",
      goal: "Start messages with {\"role\": \"user\", \"content\": question}. Each step: text = model(messages). If parse_call(text) is None, append {\"role\": \"assistant\", \"content\": text} and return (text, messages). Otherwise append that assistant message, run dispatch, and append {\"role\": \"tool\", \"content\": result}. After max_steps model calls with no answer, return (\"stopped: step limit\", messages).",
      ref: `def run_agent(model, tools, question, max_steps=5):
    messages = [{"role": "user", "content": question}]
    for _ in range(max_steps):
        text = model(messages)
        messages.append({"role": "assistant", "content": text})
        call = parse_call(text)
        if call is None:
            return text, messages
        messages.append({"role": "tool", "content": dispatch(call, tools)})
    return "stopped: step limit", messages
`,
      tests: `${ADD_TOOLS}
def _scripted(replies):
    seen = []
    def model(messages):
        seen.append([m["content"] for m in messages])
        return replies[len(seen) - 1]
    return model, seen

@test
def test_one_tool_then_answer():
    model, seen = _scripted(['{"tool": "add", "args": {"a": 2, "b": 3}}', "2 + 3 = 5"])
    ans, msgs = run_agent(model, _TOOLS, "What is 2 + 3?")
    assert ans == "2 + 3 = 5", ans
    assert [m["role"] for m in msgs] == ["user", "assistant", "tool", "assistant"], [m["role"] for m in msgs]
    assert seen[1][-1] == "5", "the model must see the tool result on its next call"

@test
def test_errors_go_back_to_the_model():
    model, seen = _scripted(['{"tool": "add", "args": {"a": 2}}', "I need both numbers."])
    ans, msgs = run_agent(model, _TOOLS, "add")
    assert msgs[2] == {"role": "tool", "content": "error: missing argument b"}, msgs[2]

@test
def test_step_limit():
    model, seen = _scripted(['{"tool": "add", "args": {"a": 1, "b": 1}}'] * 10)
    ans, msgs = run_agent(model, _TOOLS, "loop forever", max_steps=3)
    assert ans == "stopped: step limit" and len(seen) == 3, (ans, len(seen))
`,
      hints: ["Append the assistant text before checking for a call, so the history is complete either way.", "The loop runs at most max_steps model calls; the return after it is the guard."],
    }),
    step({
      id: "trim", title: "Keep the history in budget", signature: "trim(messages, max_chars)",
      doc: "Keep the first message and as many of the latest messages as fit in max_chars.",
      goal: "Long agent runs overflow the context. Always keep messages[0] (the task). Then walk back from the newest message, keeping each while the total characters of all kept contents stay within max_chars; stop at the first one that does not fit. Return the kept messages in their original order. If the first message alone is over budget, return just it.",
      ref: `def trim(messages, max_chars):
    first, kept = messages[0], []
    used = len(first["content"])
    for m in reversed(messages[1:]):
        if used + len(m["content"]) > max_chars:
            break
        kept.append(m)
        used += len(m["content"])
    return [first] + kept[::-1]
`,
      tests: `def _m(*cs):
    return [{"role": "user" if i == 0 else "tool", "content": c} for i, c in enumerate(cs)]

@test
def test_keeps_task_and_newest():
    got = trim(_m("task", "aaaa", "bbbb", "cc"), 9)
    assert [m["content"] for m in got] == ["task", "cc"], [m["content"] for m in got]

@test
def test_stops_at_first_that_does_not_fit():
    got = trim(_m("t", "x" * 3, "y" * 20, "z" * 3), 8)
    assert [m["content"] for m in got] == ["t", "zzz"], "stop at the 20-char message; do not skip over it"

@test
def test_everything_fits():
    ms = _m("t", "a", "b")
    assert trim(ms, 100) == ms

@test
def test_first_alone_over_budget():
    assert trim(_m("a long task", "x"), 3) == _m("a long task")
`,
      hints: ["Walk reversed(messages[1:]) and count characters as you go.", "Reverse the kept list at the end to restore the order."],
    }),
  ],
};

// ---------- Fine-tuning: LoRA from scratch ----------
const LORA_DATA = `_r = np.random.default_rng(3)
_x = _r.normal(size=(6, 5)); _W = _r.normal(size=(4, 5)); _A = _r.normal(size=(2, 5)) * 0.1; _B = _r.normal(size=(4, 2)) * 0.1
`;

export const LORA: Lab = {
  id: "lora", title: "Fine-tune with LoRA", module: "lora-qlora",
  blurb: "Add a low-rank adapter to a frozen layer, derive its gradients, train only the adapter, then merge it back.",
  steps: [
    step({
      id: "forward", title: "The LoRA forward pass", signature: "lora_forward(x, W, A, B, alpha, r)",
      doc: "y = x W^T + (alpha / r) (x A^T) B^T.",
      goal: "W (out, in) is the frozen weight. The adapter is A (r, in) and B (out, r). Return x @ W.T plus (alpha / r) times x @ A.T @ B.T. x has shape (n, in) and the result (n, out).",
      ref: `def lora_forward(x, W, A, B, alpha, r):
    return x @ W.T + (alpha / r) * (x @ A.T) @ B.T
`,
      tests: `${LORA_DATA}
@test
def test_matches_formula():
    close(lora_forward(_x, _W, _A, _B, 8, 2), _x @ (_W + 4 * _B @ _A).T, 1e-10)

@test
def test_zero_B_is_the_base_model():
    close(lora_forward(_x, _W, _A, np.zeros_like(_B), 8, 2), _x @ _W.T, 1e-12, "B = 0 at the start")

@test
def test_scale_is_alpha_over_r():
    a = lora_forward(_x, np.zeros_like(_W), _A, _B, 16, 2)
    b = lora_forward(_x, np.zeros_like(_W), _A, _B, 8, 2)
    close(a, 2 * b, 1e-10, "doubling alpha doubles the adapter's output")
`,
      hints: ["Multiply x by A first: (n, in) @ (in, r) is cheap.", "B starts at zero in real training, so the model begins exactly where the base model was."],
    }),
    step({
      id: "grads", title: "Gradients for A and B", signature: "lora_grads(x, A, B, alpha, r, gy)",
      doc: "Return (dA, dB), the gradients of the loss for A and B, given gy = dLoss/dy.",
      goal: "Let s = alpha / r and h = x @ A.T, shape (n, r). The adapter's output is s h B^T. Given gy (n, out), the gradient for B is s gy^T h, shape (out, r), and for A it is s (gy B)^T x, shape (r, in). W gets no gradient: it is frozen.",
      ref: `def lora_grads(x, A, B, alpha, r, gy):
    s = alpha / r
    h = x @ A.T
    return s * (gy @ B).T @ x, s * gy.T @ h
`,
      tests: `${LORA_DATA}
_gy = _r.normal(size=(6, 4))

def _loss(A, B):
    return float(np.sum(lora_forward(_x, _W, A, B, 8, 2) * _gy))

def _num(f, P, eps=1e-6):
    g = np.zeros_like(P)
    for i in np.ndindex(P.shape):
        d = np.zeros_like(P); d[i] = eps
        g[i] = (f(P + d) - f(P - d)) / (2 * eps)
    return g

@test
def test_shapes():
    dA, dB = lora_grads(_x, _A, _B, 8, 2, _gy)
    check_shape(dA, _A.shape, "dA"); check_shape(dB, _B.shape, "dB")

@test
def test_dB_matches_finite_differences():
    close(lora_grads(_x, _A, _B, 8, 2, _gy)[1], _num(lambda B: _loss(_A, B), _B), 1e-5, "dB")

@test
def test_dA_matches_finite_differences():
    close(lora_grads(_x, _A, _B, 8, 2, _gy)[0], _num(lambda A: _loss(A, _B), _A), 1e-5, "dA")
`,
      hints: ["Match the shapes: dB must be (out, r), so it is gy^T (out, n) times h (n, r).", "For A, the signal reaching h is gy @ B, shape (n, r)."],
    }),
    step({
      id: "train-step", title: "Train only the adapter", signature: "train_step(x, y, W, A, B, alpha, r, lr)",
      doc: "One gradient step on mean squared error; return (loss, new_A, new_B).",
      goal: "Predict with lora_forward. The loss is the mean of (pred - y) squared over every entry, so gy = 2 (pred - y) / pred.size. Use lora_grads and return (loss as a float, A - lr dA, B - lr dB). Do not change W or modify A and B in place.",
      ref: `def train_step(x, y, W, A, B, alpha, r, lr):
    pred = lora_forward(x, W, A, B, alpha, r)
    loss = float(np.mean((pred - y) ** 2))
    dA, dB = lora_grads(x, A, B, alpha, r, 2 * (pred - y) / pred.size)
    return loss, A - lr * dA, B - lr * dB
`,
      tests: `${LORA_DATA}
_y = _x @ (_W + _r.normal(size=(4, 2)) @ _r.normal(size=(2, 5))).T

@test
def test_loss_value():
    loss, _, _ = train_step(_x, _y, _W, _A, _B, 8, 2, 0.0)
    want = float(np.mean((lora_forward(_x, _W, _A, _B, 8, 2) - _y) ** 2))
    assert abs(loss - want) < 1e-10 and isinstance(loss, float), (loss, want)

@test
def test_loss_falls_and_W_is_frozen():
    W0, A, B = _W.copy(), _A.copy(), _B.copy()
    first = None
    for _ in range(200):
        loss, A, B = train_step(_x, _y, _W, A, B, 8, 2, 0.01)
        first = loss if first is None else first
    assert loss < 0.5 * first, f"loss went from {first:.3f} to {loss:.3f}"
    close(_W, W0, 0, "W must not change")

@test
def test_no_in_place_update():
    A, B = _A.copy(), _B.copy()
    train_step(_x, _y, _W, A, B, 8, 2, 0.1)
    close(A, _A, 0, "A was changed in place"); close(B, _B, 0, "B was changed in place")
`,
      hints: ["Divide by pred.size, the number of entries, because the loss is a mean over all of them.", "Return new arrays (A - lr * dA); A -= ... changes the caller's array."],
    }),
    step({
      id: "merge", title: "Merge for serving", signature: "merge(W, A, B, alpha, r)",
      doc: "Fold the adapter into the weight: W + (alpha / r) B A.",
      goal: "For serving, fold the adapter into the base weight so inference costs exactly what the base model costs. Return W + (alpha / r) B @ A, a new array of W's shape.",
      ref: `def merge(W, A, B, alpha, r):
    return W + (alpha / r) * B @ A
`,
      tests: `${LORA_DATA}
@test
def test_same_output_as_adapter():
    close(_x @ merge(_W, _A, _B, 8, 2).T, lora_forward(_x, _W, _A, _B, 8, 2), 1e-10)

@test
def test_shape_and_copy():
    M = merge(_W, _A, _B, 8, 2)
    check_shape(M, _W.shape, "merged W")
    assert M is not _W, "return a new array"

@test
def test_rank_of_the_change():
    d = merge(_W, _A, _B, 8, 2) - _W
    assert np.linalg.matrix_rank(d) <= 2, "the change B @ A has rank at most r"
`,
      hints: ["B @ A has shape (out, in), the same as W.", "The scale alpha / r must match the forward pass."],
    }),
  ],
};

// ---------- Evals: score a model honestly ----------
export const EVALS: Lab = {
  id: "evals", title: "Build an eval harness", module: "evals-judge",
  blurb: "Score answers with exact match and F1, check a judge against people with kappa, and put a confidence interval on the result.",
  steps: [
    step({
      id: "exact-match", title: "Normalised exact match", signature: "exact_match(pred, gold)",
      doc: "1.0 if pred and gold are equal after normalising, else 0.0.",
      goal: "Normalise both strings: lowercase, drop every character in string.punctuation, split on whitespace, drop the words a, an and the, and join with single spaces. Return 1.0 if the results are equal and 0.0 if not. Also write normalize(s), which the next step uses.",
      ref: `import string
def normalize(s):
    s = "".join(c for c in s.lower() if c not in string.punctuation)
    return " ".join(w for w in s.split() if w not in ("a", "an", "the"))

def exact_match(pred, gold):
    return 1.0 if normalize(pred) == normalize(gold) else 0.0
`,
      tests: `@test
def test_case_punctuation_articles():
    assert exact_match("The  Eiffel Tower!", "eiffel tower") == 1.0

@test
def test_different_answers():
    assert exact_match("Paris, France", "Paris") == 0.0

@test
def test_normalize():
    assert normalize("An apple, a DAY.") == "apple day", normalize("An apple, a DAY.")

@test
def test_returns_float():
    assert isinstance(exact_match("a", "a"), float)
`,
      hints: ["string.punctuation lists the characters to drop.", "Drop the articles after splitting into words, so \"theory\" stays."],
    }),
    step({
      id: "f1", title: "Token F1", signature: "token_f1(pred, gold)",
      doc: "F1 of the overlap between the normalised words of pred and gold.",
      goal: "Split normalize(pred) and normalize(gold) into words. The overlap counts each shared word as many times as it appears in both (collections.Counter &). Precision is overlap / pred words, recall is overlap / gold words, F1 = 2PR / (P + R). Return 0.0 if there is no overlap, and 1.0 if both are empty.",
      ref: `from collections import Counter
def token_f1(pred, gold):
    p, g = normalize(pred).split(), normalize(gold).split()
    if not p and not g:
        return 1.0
    same = sum((Counter(p) & Counter(g)).values())
    if same == 0:
        return 0.0
    prec, rec = same / len(p), same / len(g)
    return 2 * prec * rec / (prec + rec)
`,
      tests: `@test
def test_partial_credit():
    assert abs(token_f1("Paris France", "Paris") - 2 / 3) < 1e-12, token_f1("Paris France", "Paris")

@test
def test_repeated_words_count_once_each():
    assert abs(token_f1("cat cat", "cat cat dog") - 0.8) < 1e-12, token_f1("cat cat", "cat cat dog")
    assert abs(token_f1("cat cat cat", "cat dog") - 0.4) < 1e-12, token_f1("cat cat cat", "cat dog")

@test
def test_no_overlap_and_both_empty():
    assert token_f1("blue", "red") == 0.0
    assert token_f1("the", "a") == 1.0
`,
      hints: ["Counter(p) & Counter(g) keeps the smaller count of each shared word.", "Handle the empty cases before dividing."],
    }),
    step({
      id: "kappa", title: "Does the judge agree with people?", signature: "cohen_kappa(a, b)",
      doc: "Cohen's kappa between two equal-length lists of labels.",
      goal: "Raw agreement hides chance: two raters who both say pass 90% of the time agree a lot by luck. Observed agreement p_o is the share of items with a[i] == b[i]. Chance agreement p_e sums, over every label, (share of a with that label) times (share of b with it). Return (p_o - p_e) / (1 - p_e), or 1.0 when p_e is 1.",
      ref: `def cohen_kappa(a, b):
    n = len(a)
    po = sum(x == y for x, y in zip(a, b)) / n
    labels = set(a) | set(b)
    pe = sum((list(a).count(l) / n) * (list(b).count(l) / n) for l in labels)
    return 1.0 if pe == 1 else (po - pe) / (1 - pe)
`,
      tests: `@test
def test_textbook_value():
    a = ["y"] * 20 + ["y"] * 5 + ["n"] * 10 + ["n"] * 15
    b = ["y"] * 20 + ["n"] * 5 + ["y"] * 10 + ["n"] * 15
    assert abs(cohen_kappa(a, b) - 0.4) < 1e-12, cohen_kappa(a, b)

@test
def test_high_agreement_low_kappa():
    a = ["pass"] * 18 + ["fail", "pass"]
    b = ["pass"] * 18 + ["pass", "fail"]
    k = cohen_kappa(a, b)
    assert k < 0, f"90% raw agreement but kappa {k:.3f}: agreement here is luck"

@test
def test_perfect_and_constant():
    assert cohen_kappa([1, 0, 1], [1, 0, 1]) == 1.0
    assert cohen_kappa(["ok"] * 4, ["ok"] * 4) == 1.0
`,
      hints: ["p_e uses each rater's own label shares.", "Guard p_e == 1 (both raters always give the same one label) before dividing."],
    }),
    step({
      id: "bootstrap", title: "A confidence interval", signature: "bootstrap_ci(scores, n_boot=2000, seed=0)",
      doc: "95% bootstrap interval for the mean score, as (low, high).",
      goal: "With rng = np.random.default_rng(seed), draw idx = rng.integers(0, n, size=(n_boot, n)) where n = len(scores). Each row is a resample; take the mean of scores[idx] along axis 1. Return the 2.5th and 97.5th percentiles of those means (np.percentile) as a tuple of two floats.",
      ref: `def bootstrap_ci(scores, n_boot=2000, seed=0):
    s = np.asarray(scores, dtype=float)
    idx = np.random.default_rng(seed).integers(0, len(s), size=(n_boot, len(s)))
    lo, hi = np.percentile(s[idx].mean(axis=1), [2.5, 97.5])
    return float(lo), float(hi)
`,
      tests: `_s = np.random.default_rng(7).random(200) < 0.7

@test
def test_matches_procedure():
    idx = np.random.default_rng(0).integers(0, 200, size=(2000, 200))
    want = np.percentile(_s.astype(float)[idx].mean(axis=1), [2.5, 97.5])
    close(np.array(bootstrap_ci(_s)), want, 1e-12, "interval")

@test
def test_contains_the_mean_and_narrows():
    lo, hi = bootstrap_ci(_s)
    assert lo < _s.mean() < hi, (lo, _s.mean(), hi)
    big = np.tile(_s, 16)
    lo2, hi2 = bootstrap_ci(big)
    assert hi2 - lo2 < (hi - lo) / 2, "16 times the data should make the interval about 4 times narrower"

@test
def test_plain_floats():
    lo, hi = bootstrap_ci([1, 0, 1, 1])
    assert type(lo) is float and type(hi) is float
`,
      hints: ["scores[idx] with a 2-D idx gives one resample per row.", "np.percentile(means, [2.5, 97.5]) returns both ends at once."],
    }),
  ],
};

// ---------- Serving: the parts of an inference engine ----------
export const SERVING: Lab = {
  id: "serving", title: "Build an inference scheduler", module: "kv-cache-paged",
  blurb: "Decode with a KV cache, hand out cache blocks, compare static and continuous batching, and report latency.",
  steps: [
    step({
      id: "cached-attention", title: "Attend with a KV cache", signature: "attend_cached(q, K, V)",
      doc: "Attention output for one new query against the cached keys and values.",
      goal: "During decoding only the newest token's query is new; the keys and values of earlier tokens are cached. q has shape (d,), K and V have shape (t, d). Return softmax(K q / sqrt(d)) @ V, shape (d,). Subtract the max score before exp.",
      ref: `def attend_cached(q, K, V):
    s = K @ q / np.sqrt(q.shape[0])
    w = np.exp(s - s.max())
    return (w / w.sum()) @ V
`,
      tests: `_r = np.random.default_rng(5)
_X = _r.normal(size=(6, 8))

def _full_causal(Q, K, V):
    s = Q @ K.T / np.sqrt(Q.shape[1])
    s = np.where(np.tril(np.ones_like(s)) > 0, s, -np.inf)
    w = np.exp(s - s.max(axis=1, keepdims=True))
    return (w / w.sum(axis=1, keepdims=True)) @ V

@test
def test_equals_last_row_of_full_attention():
    full = _full_causal(_X, _X, _X)
    for t in range(1, 7):
        close(attend_cached(_X[t - 1], _X[:t], _X[:t]), full[t - 1], 1e-10, f"token {t}")

@test
def test_large_scores_stay_finite():
    out = attend_cached(np.array([100.0, 0]), np.array([[100.0, 0], [99.0, 0]]), np.eye(2))
    assert not np.isnan(out).any(), "subtract the max score before exp"
`,
      hints: ["K @ q gives one score per cached token.", "The cached result must equal row t of full causal attention: the cache changes the cost, not the answer."],
    }),
    step({
      id: "allocator", title: "Hand out cache blocks", signature: "class BlockAllocator",
      doc: "",
      starter: `class BlockAllocator:
    """A pool of KV cache blocks: alloc(n) hands out the lowest free ids, free(ids) returns them."""
    def __init__(self, num_blocks):
        raise NotImplementedError
`,
      goal: "Write class BlockAllocator with __init__(self, num_blocks), alloc(self, n) and free(self, ids). alloc returns a list of n free block ids, lowest ids first, and marks them used; if fewer than n are free it raises MemoryError and changes nothing. free returns ids to the pool; freeing an id that is not in use raises ValueError. Also give it a property free_count.",
      ref: `class BlockAllocator:
    def __init__(self, num_blocks):
        self.free_ids = set(range(num_blocks))
    @property
    def free_count(self):
        return len(self.free_ids)
    def alloc(self, n):
        if n > len(self.free_ids):
            raise MemoryError(f"need {n} blocks, {len(self.free_ids)} free")
        got = sorted(self.free_ids)[:n]
        self.free_ids -= set(got)
        return got
    def free(self, ids):
        for i in ids:
            if i in self.free_ids:
                raise ValueError(f"block {i} is not in use")
        self.free_ids |= set(ids)
`,
      tests: `@test
def test_lowest_first_and_reuse():
    a = BlockAllocator(6)
    assert a.alloc(2) == [0, 1] and a.alloc(3) == [2, 3, 4]
    a.free([0, 3])
    assert a.free_count == 3 and a.alloc(2) == [0, 3]

@test
def test_out_of_memory_changes_nothing():
    a = BlockAllocator(3)
    a.alloc(2)
    try:
        a.alloc(2)
    except MemoryError:
        assert a.free_count == 1, "a failed alloc must not take blocks"
        return
    assert False, "alloc(2) with 1 free block must raise MemoryError"

@test
def test_double_free():
    a = BlockAllocator(2)
    ids = a.alloc(1)
    a.free(ids)
    try:
        a.free(ids)
    except ValueError:
        return
    assert False, "freeing a free block must raise ValueError"
`,
      hints: ["A set of free ids makes alloc and free simple.", "Check the count before taking anything, so a failure leaves the pool as it was."],
    }),
    step({
      id: "batching", title: "Static against continuous batching", signature: "batch_steps(lengths, slots, continuous)",
      doc: "Decode steps to finish every request, with `slots` requests decoding at once.",
      goal: "lengths[i] is how many tokens request i must generate, one token per step, and requests start in list order. Static batching takes the next `slots` requests, runs until the longest of them finishes, then takes the next group. Continuous batching refills a slot as soon as its request finishes, at the next step. Return the total number of steps either way.",
      ref: `def batch_steps(lengths, slots, continuous):
    if not continuous:
        return sum(max(lengths[i:i + slots]) for i in range(0, len(lengths), slots))
    queue, running, steps = list(lengths), [], 0
    while queue or running:
        while queue and len(running) < slots:
            running.append(queue.pop(0))
        steps += 1
        running = [n - 1 for n in running if n > 1]
    return steps
`,
      tests: `@test
def test_static():
    assert batch_steps([10, 2, 2, 2], 2, False) == 12

@test
def test_continuous_refills():
    assert batch_steps([10, 2, 2, 2], 2, True) == 10

@test
def test_continuous_never_slower():
    r = np.random.default_rng(2)
    for _ in range(20):
        L = [int(x) for x in r.integers(1, 30, size=9)]
        assert batch_steps(L, 3, True) <= batch_steps(L, 3, False), L

@test
def test_one_slot_is_the_sum():
    assert batch_steps([3, 4, 5], 1, True) == 12 == batch_steps([3, 4, 5], 1, False)
`,
      hints: ["Static: one group per slots requests, each costing its longest length.", "Continuous: each step, top up the running list from the queue, then take one token off every running request."],
    }),
    step({
      id: "latency", title: "Report latency", signature: "latency_report(times)",
      doc: "TTFT percentiles and mean time per output token from token timestamps.",
      goal: "times[i] lists the moments (seconds after request i arrived) when each of its tokens came out. Time to first token (TTFT) is times[i][0]. Time per output token (TPOT) is (last - first) / (count - 1), only for requests with at least 2 tokens. Return {\"ttft_p50\": ..., \"ttft_p95\": ..., \"tpot_mean\": ...} as floats, with np.percentile for the percentiles.",
      ref: `def latency_report(times):
    ttft = [t[0] for t in times]
    tpot = [(t[-1] - t[0]) / (len(t) - 1) for t in times if len(t) > 1]
    return {"ttft_p50": float(np.percentile(ttft, 50)), "ttft_p95": float(np.percentile(ttft, 95)), "tpot_mean": float(np.mean(tpot))}
`,
      tests: `@test
def test_values():
    r = latency_report([[0.2, 0.25, 0.30], [0.4, 0.5], [1.0]])
    assert abs(r["ttft_p50"] - 0.4) < 1e-12, r
    assert abs(r["ttft_p95"] - float(np.percentile([0.2, 0.4, 1.0], 95))) < 1e-12, r
    assert abs(r["tpot_mean"] - 0.075) < 1e-12, r

@test
def test_one_token_requests_skip_tpot():
    r = latency_report([[0.1], [0.3, 0.4]])
    assert abs(r["tpot_mean"] - 0.1) < 1e-12, "a request with one token has no time per output token"

@test
def test_keys_and_floats():
    r = latency_report([[0.1, 0.2]])
    assert set(r) == {"ttft_p50", "ttft_p95", "tpot_mean"} and all(type(v) is float for v in r.values()), r
`,
      hints: ["The first token's time is TTFT; the gaps after it are TPOT.", "Skip one-token requests when averaging TPOT."],
    }),
  ],
};

export const PROJECTS: Lab[] = [LORA, RAG, EVALS, AGENT, SERVING];
