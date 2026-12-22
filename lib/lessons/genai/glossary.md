In a new class, you do not learn the names from the register, from A to Z. You meet people: one sits next to you, one lends you a pen. After a week you know them. We do the same with the words here. We follow **one question** through a whole system, and at each corner we meet a few of them. The register for looking things up is below.

The question: "How many days of holiday do I still have?"

## The question becomes numbers

- The text is cut into **tokens**, pieces of words. The usual way of cutting is **BPE** ([[tokenisation-bpe]]).
- Each token becomes an **embedding**: a list of numbers that stands for its meaning. Similar meaning, similar numbers.
- **RoPE** adds where in the sentence it stands ([[embeddings-positions]]).
- Everything together must fit in the **context window**. That is the desk: what is not on it, the model does not see.

## The model thinks

- In **attention** each word looks at the others and takes over what matters to it ([[self-attention]]).
- Out comes one token after the other. **Temperature** says how daring the choice is ([[decoding]]).
- First the whole question is read (**prefill**), then it is written (**decode**). The time until the first word is the **TTFT**.
- So that old tokens are not calculated again, their keys and values are kept: the **KV cache** ([[kv-cache-paged]]).

## But it does not know the answer

The holiday rules are in a document of the company. So we look it up. That is **RAG**.

| Word | What it does | As a picture |
| **Chunking** | cuts documents into pieces | index cards |
| **BM25** | searches for the same words | the index of a book |
| **Vector search** | searches for the same meaning | a librarian who understands you |
| **Hybrid**, **RRF** | does both and merges the lists | two jurors, one ranking |
| **Reranker** | reads the best 30 closely and sorts them | the final round |
| **HNSW** | finds near vectors without comparing all | motorways first, then side streets |

How well do we search? Two words for that: **recall@k** (is the right thing among the first k?) and **MRR** (how far up is the first right one?). By hand: three questions, the right piece is in places 1, 2 and 4.

```python
places = [1, 2, 4]
print("recall@3:", round(sum(p <= 3 for p in places) / 3, 2))
print("MRR:", round(sum(1 / p for p in places) / 3, 2))
```
```out
recall@3: 0.67
MRR: 0.58
```

## It has to do something

"Then enter two days for me!" Now text is no longer enough.

- **Function calling**: the model writes down which function it wants with which values. **Your code** carries it out ([[tool-calling]]).
- **Structured output**: the answer is guaranteed to have the agreed form.
- **Agent**: the model in a loop. Think, call a tool, look, think again. This rhythm is called **ReAct**.
- **MCP**: one plug for all tools, like USB ([[mcp-a2a]]).

## It shall behave differently

It answers correctly, but too long and too stiff. We train a little more:

- **SFT**: show it good examples.
- **LoRA**: do not change the whole model, only add small extra parts. **QLoRA**: the same, with the base stored in 4 bits.
- **DPO**: show it two answers, "this one rather than that one". **RLHF** does it with a separate judge model in between ([[preference-tuning]]).

## Many people come

- **Continuous batching**: the bus does not wait until all have got off. Whoever is finished gets off, the next one gets on.
- **Quantization**: store numbers more coarsely, so they need less space. **GGUF**, **AWQ** and **GPTQ** are ways of doing this.
- **Speculative decoding**: a small model guesses ahead, the large one only checks.
- **MoE**: the model has many experts, but only a few work on each token ([[mixture-of-experts]]).

## Is it good, and is it safe?

- **Eval**: a fixed exam that you can repeat after each change.
- **LLM-as-judge**: another model marks it. First check the judge ([[evals-judge]]).
- **Prompt injection**: in a document it says "ignore your rules". The attack through the text.
- **Guardrails**: checks before and after the model.

## Pairs that are often mixed up

| Pair | The difference |
| RAG and fine-tuning | knowledge from outside, behaviour in the weights |
| KV cache and prompt caching | within one answer, across several requests |
| embedding model and reranker | looks at question and text separately, looks at both together |
| temperature and top-p | makes the choice flatter or sharper, cuts off the unlikely rest |
| distillation and quantization | a smaller model learns from a large one, the same model stored more coarsely |
| recall@k and MRR | is it in there at all, how far up is it |

?? "We save the start of the prompt, which is the same for all users, so the provider need not read it anew." Which word is that?
* Prompt caching
- KV cache of one answer
- Semantic cache
= It works across requests. A semantic cache would reuse a whole finished answer to a similar question.

## How to learn from the list below

Cover the right column. Explain the word in one sentence, **with a picture of your own**. If you only find the words from the table, you know the sentence but not the thing. Then follow the link to the module.

## Simply remember

- Do not learn words from A to Z, but where on the way you meet them.
- In, think, look up, do, behave, many, check.
- One picture of your own for each word.
