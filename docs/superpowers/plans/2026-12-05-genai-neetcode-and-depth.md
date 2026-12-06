# Gen AI course: NeetCode practice and deeper module content

**Status:** draft for Harsh to review. Nothing is built until he approves it.

## Why

All 69 modules have their visualizers, but the written teaching inside many modules is thin. Harsh bought NeetCode Pro. Its Machine Learning track has coding problems that match the course, so each module should link straight to the matching problems in the NeetCode editor, the same way the daily plan opens LeetCode.

## Goals

1. Every NeetCode ML problem appears in the course, inside the module that teaches it. Clicking a problem opens it in the NeetCode editor in a new tab. Each problem has a done tick.
2. A "Practice" view lists all the NeetCode ML problems in NeetCode's own groups, with status and difficulty, like the NeetCode problem list.
3. Modules that are thin get more teaching. Each module should explain the idea fully enough to answer an interview question on it without reading another source.
4. The pending block redesign (prose, labelled diagrams, code header with Copy, predict card, comparison tables, numbered key points, question headers) is finished and shipped.

## Non-goals

- Copying NeetCode's problem statements, solutions or explanations. The site stores only the title, difficulty, group and link.
- Grading NeetCode problems on this site. NeetCode's editor runs and grades them.
- Changing module ids, ticks, or the roadmap order.

## 1. The NeetCode problems and where each one goes

These are the 36 problems in the screenshots, in NeetCode's groups. "Module" is where the problem is listed. A problem can also appear as a "see also" link in a second module.

| NeetCode group | Problem | Level | Module |
|---|---|---|---|
| Math Foundations | Gradient Descent | Easy | loss-gradient-descent |
| Math Foundations | Sigmoid & ReLU | Easy | neuron-activations |
| Math Foundations | Softmax | Easy | loss-gradient-descent |
| Math Foundations | Cross-Entropy Loss | Easy | loss-gradient-descent |
| Math Foundations | Linear Regression (Forward) | Easy | learning-as-fitting |
| Math Foundations | Linear Regression (Training) | Medium | learning-as-fitting |
| Build a Neural Net | Single Neuron | Easy | neuron-activations |
| Build a Neural Net | Backpropagation | Medium | backprop-graph |
| Build a Neural Net | Multi-Layer Backpropagation | Medium | backprop-graph |
| Build a Neural Net | MLP from Scratch | Medium | mlp-forward |
| Build a Neural Net | Weight Initialization | Medium | deep-nets-train |
| PyTorch | Pytorch Basics | Easy | backprop-graph (autograd) |
| PyTorch | Layer Normalization | Easy | transformer-block |
| PyTorch | Batch Normalization | Medium | deep-nets-train |
| PyTorch | RMS Normalization | Easy | transformer-block |
| Training | Training Loop | Medium | optimisers |
| Training | Training Diagnostics | Medium | deep-nets-train |
| Training | Dead ReLU Detector | Medium | neuron-activations |
| Training | Digit Classifier | Medium | cnn |
| NLP | Word Embeddings | Easy | text-as-numbers |
| NLP | Intro to Natural Language Processing | Medium | text-as-numbers |
| NLP | Sentiment Analysis | Medium | rnn-bptt |
| NLP | Positional Encoding | Easy | embeddings-positions |
| Attention & Transformers | Self Attention | Hard | self-attention |
| Attention & Transformers | Multi Headed Self Attention | Medium | multi-head-masks |
| Attention & Transformers | Transformer Block | Medium | transformer-block |
| Build GPT | Tokenizer (Byte Pair Encoding) | Medium | tokenisation-bpe |
| Build GPT | Build Vocabulary | Easy | tokenisation-bpe |
| Build GPT | Tokenization Edge Cases | Easy | tokenisation-bpe |
| Build GPT | GPT Data Loader | Medium | data-pipelines |
| Build GPT | GPT Dataset | Medium | data-pipelines |
| Build GPT | Code GPT | Medium | encoder-decoder (decoder-only GPT) |
| Build GPT | Train Your GPT | Medium | pretraining-scaling |
| Build GPT | Make GPT Talk Back | Hard | decoding |
| Build GPT | KV-Cache | Medium | decoding (see also kv-cache-paged) |
| Build GPT | Grouped Query Attention | Medium | multi-head-masks |

**Links.** Each problem's NeetCode URL is fetched and checked before it is added; no slug is guessed. If a problem's page cannot be reached, it is left out and listed in the report. The screenshots may not show the whole ML list, so I will also check NeetCode's ML problem list for problems the screenshots missed.

## 2. How it works on the site

- **Data:** a new file `lib/genai2/practice.ts` (client-safe) holds the list: `{ id, title, level, group, url, module, also?: string[] }`. Titles and links only.
- **In a module:** a "Practice on NeetCode" card after the key points. It lists that module's problems as rows: tick, title, difficulty, and an "Open in NeetCode" link with a new-tab icon. Problems linked as "see also" are shown under a smaller "Also useful" line.
- **Practice page:** a new route `/genai/practice` with all problems in NeetCode's groups. Each group is a card with its count and progress bar, and rows showing status, problem, difficulty and module. It is linked from the Gen AI hub (next to the code lab) and from the course outline.
- **Ticks:** `genainc:<id>` in the patterns store, so they sync like every other Gen AI tick. The module card, the practice page and the hub progress all read the same ticks.
- **Checks:** `check:genai` fails if a problem names a module that does not exist, if two problems share an id, or if a URL is not `https://neetcode.io/`.

## 3. Deeper module content

**Audit first.** A script counts, per module: words of teaching text, text blocks, worked examples, and explain questions. The output is a table in this plan's report, which ranks modules from thinnest to fullest.

**Bar for every module** (checked by `check:genai` once all modules reach it):
- A "How it works" part of 3 to 6 short numbered points: the idea, the mechanism step by step, and the maths written out, each point with a bold lead line, like the Patterns pages.
- One worked example with real numbers computed in code. A predict check or flowchart can count if it already does this.
- "Where it breaks": the common failure modes and what fixes them.
- "Interview angle": what interviewers ask about it and the one-line answer to give first.
- Text blocks still stay short (80 words each). Depth comes from more points, not longer paragraphs.

**Order:** thinnest modules first, stage by stage, with one commit per stage. Every new number is computed in code, every claim about a model, paper or year has a source fetched, and nothing is copied from NeetCode, the course notes or anywhere else.

## 4. Order of work

1. Commit the pending block redesign after checking it in light, dark and at 375px, with the contrast fix.
2. Fetch and verify every NeetCode URL, then build `practice.ts` and the checks.
3. Build the module "Practice on NeetCode" card and the `/genai/practice` page, then link them from the hub and the outline.
4. Run the content audit and add the table here.
5. Deepen modules, thinnest first, one commit per stage.
6. Gate: `typecheck`, `build`, `check:genai`, `check:other`, and the Gen AI e2e and UI specs. Then push and open one pull request.

I do all of this myself in this session, with no subagents. The only exception is the web-fetch tool, used to read NeetCode pages.

## Questions for Harsh

1. **"Instead of the TensorFlow editor, use this."** I read this as: for these topics, practise in NeetCode's editor instead of an editor on this site. Should the site's own "Build a GPT from scratch" lab stay, since it is graded and already works, with NeetCode added beside it? Or should the lab be removed and NeetCode used instead? My default is to keep the lab and add NeetCode.
2. **Practice page:** add the new `/genai/practice` page that lists all problems like NeetCode does? My default is yes.
3. **Missing problems:** if NeetCode's ML list has more problems than the screenshots show, add them all? My default is yes.

## Decisions (approved 2026-12-05)
Harsh approved the defaults: keep the site's own transformer lab and add NeetCode beside it; add `/genai/practice`; add any NeetCode ML problems the screenshots missed.

## Global constraints
- Follow `CLAUDE.md`: tokens only (no hex or rgb), no em dashes, spacing scale, Phosphor icons, `.card`/`.tile`/`.chip`/`.pill` classes, light and dark and 375px checked.
- Never copy NeetCode text. Store only title, difficulty, group, URL and module.
- Python env for checks: `PATH=/Users/harsh/.venvs/ml/bin:$PATH`.
- Gate per task: `npm run typecheck`, `npm run check:genai`; and `npm run build` for UI tasks.
- Commit with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push. Never commit `.superpowers/`.

## Tasks

### Task 1: Ship the pending block redesign
Files: already modified in the worktree: `app/globals.css`, `components/genai2/Blocks.tsx`, `ModuleView.tsx`, `Questions.tsx`, `RoadmapHub.tsx`, `figures/s2/Receptive.tsx`.
- Do not redesign further. Check the diff: labelled diagrams, code header with Copy, predict card, comparison tables, prose spacing, numbered key points, question headers (Q number, kind, level), progress bar.
- Run `E2E_PORT=4177 npx playwright test e2e/ui.spec.ts -g genai` (install chromium first if missing). Fix every contrast, sideways-scroll or console failure in these files.
- Run typecheck, check:genai, build. Commit "Gen AI: clearer module content blocks and questions".

### Task 2: NeetCode practice data
Files: create `lib/genai2/practice.ts`; modify `lib/genai2/genai.check.ts`.
- Use the web-fetch tool to read NeetCode's ML problem list (start at https://neetcode.io/practice and the problem pages) and record each problem's exact URL. Never guess a slug. Include problems the table in section 1 misses, placing each in the closest module.
- Type: `export type NcProblem = { id: string; title: string; level: "easy" | "medium" | "hard"; group: string; url: string; module: string; also?: string[] }` and `export const NEETCODE: NcProblem[]` in NeetCode's group order, plus `export const NC_GROUPS: string[]` and `export const ncKey = (id: string) => "genainc:" + id`. Client-safe: no imports from modules or the index.
- check:genai: unique ids, every `module` and `also` id exists in the roadmap, every URL starts with `https://neetcode.io/`, every group is in `NC_GROUPS`.
- Report which URLs were verified and any problem left out.

### Task 3: Practice card and practice page
Files: modify `components/genai2/ModuleView.tsx`; create `components/genai2/PracticeList.tsx` and `app/genai/practice/page.tsx`; modify `components/genai2/RoadmapHub.tsx` and `components/genai2/CourseOutline.tsx` (link); add an e2e test in `e2e/genai-lab.spec.ts` or a new `e2e/genai-practice.spec.ts`; add `/genai/practice` to `e2e/navigation.spec.ts` ROUTES if it fits the click path.
- Module card "Practice on NeetCode" after Key points, when the module has problems: rows with tick (`ncKey`, patterns store `toggle`), title, difficulty pill (`lv-easy|medium|hard`), and an external link "Open in NeetCode" (new tab, `rel="noreferrer"`, sr-only "(opens in a new tab)"). "Also useful" for problems whose `also` lists this module.
- `/genai/practice`: one card per group with count `n/total` and a `Bar`; rows: tick, title (external link), difficulty, module link. Phone-first; no table sideways scroll at 375px.
- Hub: a "Practice on NeetCode" link card near "Build it from scratch" with done count. Add an add a jump chip "Practice" in ModuleView when the module has problems.
- Run typecheck, check:genai, build, the new e2e test, and the ui spec for genai pages. Commit.

### Task 4: Depth audit
Files: create `tools/genai_audit.ts` (or a scratchpad script; commit only the table) and append the table to this plan.
- Per module: words in text blocks, number of text blocks, explain questions, whether it has a worked example with numbers (predict or code). Rank thinnest first. Commit the plan update.

### Task 5: Deepen modules, thinnest first
Files: `lib/genai2/modules/s<N>/*.ts` (and `stages/s<N>.calc.ts` for new numbers).
- For each module below the bar in section 3, add: "How it works" (3 to 6 text blocks, each starting with a bold lead line, at most 80 words each), "Where it breaks", "Interview angle", and one worked example with numbers computed in code. Keep the question count at 12 to 20.
- One commit per stage. Run check:genai and typecheck after each stage.
- Then add a check in check:genai that every module has at least 5 text blocks and one worked example.

### Task 6: Gate
- typecheck, build, check:genai, check:other, Gen AI e2e specs (flows -g genai, genai-lab, practice, navigation), ui spec -g genai. Fix failures. No push.

## Depth audit (Task 4)

Generated by `node --experimental-strip-types tools/genai_audit.ts`. Sorted thinnest first by words in text blocks. Bar: at least 5 text blocks and one worked example with numbers. **67 of 69 modules are below the bar**; only `decision-trees` and `classic-models` pass.

| Rank | Module | Stage | Text words | Text blocks | Explain q | Example with numbers | Below bar |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | seq2seq-bottleneck | 3 | 35 | 1 | 3 | yes | yes |
| 2 | rag-evals | 7 | 48 | 1 | 3 | yes | yes |
| 3 | batching-engines | 9 | 56 | 1 | 3 | yes | yes |
| 4 | context-caching | 6 | 56 | 1 | 3 | yes | yes |
| 5 | security-guardrails | 8 | 56 | 1 | 3 | yes | yes |
| 6 | distillation-small | 5 | 58 | 1 | 3 | yes | yes |
| 7 | rnn-bptt | 3 | 60 | 1 | 3 | yes | yes |
| 8 | rl-verifiable | 5 | 61 | 1 | 3 | yes | yes |
| 9 | encoder-decoder | 4 | 63 | 1 | 3 | yes | yes |
| 10 | local-models | 6 | 64 | 1 | 3 | yes | yes |
| 11 | learning-as-fitting | 1 | 66 | 1 | 3 | yes | yes |
| 12 | lora-qlora | 5 | 66 | 1 | 3 | yes | yes |
| 13 | long-context | 10 | 94 | 2 | 3 | yes | yes |
| 14 | hybrid-rerank | 7 | 96 | 2 | 2 | yes | yes |
| 15 | transformer-block | 4 | 97 | 2 | 3 | yes | yes |
| 16 | data-pandas | 0 | 100 | 2 | 4 | yes | yes |
| 17 | api-roles-streaming | 6 | 101 | 2 | 4 | yes | yes |
| 18 | vision-language | 10 | 107 | 2 | 3 | yes | yes |
| 19 | kv-cache-paged | 9 | 108 | 2 | 3 | yes | yes |
| 20 | sft-chat-templates | 5 | 108 | 2 | 3 | yes | yes |
| 21 | advanced-rag | 7 | 109 | 2 | 3 | yes | yes |
| 22 | voice-realtime | 10 | 109 | 2 | 3 | yes | yes |
| 23 | embedding-models | 7 | 110 | 2 | 3 | yes | yes |
| 24 | coding-agents | 10 | 111 | 2 | 3 | yes | yes |
| 25 | observability-rollouts | 9 | 112 | 2 | 3 | yes | yes |
| 26 | video-world | 10 | 112 | 2 | 3 | yes | yes |
| 27 | optimisers | 2 | 113 | 2 | 3 | yes | yes |
| 28 | rag-ingest | 7 | 115 | 2 | 3 | yes | yes |
| 29 | vector-search | 7 | 115 | 2 | 3 | yes | yes |
| 30 | data-pipelines | 5 | 117 | 2 | 3 | yes | yes |
| 31 | multi-head-masks | 4 | 117 | 2 | 3 | yes | yes |
| 32 | reasoning-models | 10 | 117 | 2 | 3 | yes | yes |
| 33 | why-order-matters | 3 | 120 | 2 | 3 | yes | yes |
| 34 | agent-memory | 8 | 122 | 2 | 3 | yes | yes |
| 35 | arrays-broadcasting | 0 | 122 | 2 | 4 | yes | yes |
| 36 | mixture-of-experts | 10 | 122 | 2 | 3 | yes | yes |
| 37 | neuron-activations | 2 | 122 | 2 | 3 | yes | yes |
| 38 | diffusion-flow | 10 | 123 | 2 | 3 | yes | yes |
| 39 | structured-output | 6 | 123 | 2 | 3 | yes | yes |
| 40 | multi-agent | 8 | 125 | 2 | 3 | yes | yes |
| 41 | mlp-forward | 2 | 129 | 2 | 3 | yes | yes |
| 42 | time-memory | 9 | 129 | 2 | 3 | yes | yes |
| 43 | mcp-a2a | 8 | 130 | 2 | 3 | yes | yes |
| 44 | attention-fix | 3 | 131 | 2 | 2 | yes | yes |
| 45 | preference-tuning | 5 | 132 | 2 | 3 | yes | yes |
| 46 | tokenisation-bpe | 4 | 132 | 2 | 3 | yes | yes |
| 47 | state-graphs | 8 | 134 | 2 | 3 | yes | yes |
| 48 | quantisation | 9 | 135 | 2 | 3 | yes | yes |
| 49 | computer-use | 8 | 136 | 2 | 3 | yes | yes |
| 50 | speculative-decoding | 9 | 136 | 2 | 3 | yes | yes |
| 51 | state-space-hybrids | 10 | 136 | 2 | 3 | yes | yes |
| 52 | vectorising-loops | 0 | 138 | 2 | 4 | yes | yes |
| 53 | text-as-numbers | 1 | 139 | 2 | 2 | yes | yes |
| 54 | lstm-gru | 3 | 144 | 2 | 3 | yes | yes |
| 55 | embeddings-positions | 4 | 162 | 3 | 3 | yes | yes |
| 56 | prompting-patterns | 6 | 162 | 3 | 4 | yes | yes |
| 57 | evals-judge | 6 | 171 | 3 | 3 | yes | yes |
| 58 | backprop-graph | 2 | 178 | 3 | 3 | yes | yes |
| 59 | tool-calling | 8 | 182 | 3 | 4 | yes | yes |
| 60 | agent-loop-react | 8 | 185 | 3 | 3 | yes | yes |
| 61 | cnn | 2 | 185 | 3 | 3 | yes | yes |
| 62 | deep-nets-train | 2 | 191 | 3 | 4 | yes | yes |
| 63 | decoding | 4 | 197 | 3 | 3 | yes | yes |
| 64 | loss-gradient-descent | 1 | 219 | 3 | 2 | yes | yes |
| 65 | pretraining-scaling | 5 | 219 | 4 | 3 | yes | yes |
| 66 | self-attention | 4 | 228 | 3 | 3 | yes | yes |
| 67 | overfitting-evaluation | 1 | 240 | 4 | 3 | yes | yes |
| 68 | decision-trees | 1 | 340 | 5 | 4 | yes | no |
| 69 | classic-models | 1 | 356 | 5 | 4 | yes | no |

