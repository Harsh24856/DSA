After pretraining the model knows a lot, but it only **continues** text ([[pretraining-scaling]]). Ask "What is the capital of France?" and it may go on: "What is the capital of Spain? What is ...", like a quiz sheet. It never learned that a question wants an answer. Teaching it that is **supervised fine-tuning**, SFT.

## The idea: show it good answers

Collect pairs: a prompt, and the answer you wish it had given. Then train exactly as before: guess the next token, cross-entropy, backprop. Nothing new in the maths. Only the **data** is new.

But we need two tricks.

## Trick 1: the chat template

A model reads one long line of tokens. How does it know where the user stops and where it should begin? We mark it with special tokens:

```text
<|user|> What is 2 + 2? <|end|>
<|assistant|> 4 <|end|>
```

This pattern is the **chat template**. Every model family has its own.

> Use the same template in training and in use. With a wrong one the model does not crash. It just becomes quietly stupid, and that is much harder to find.

!flow s5-chat-template

## Trick 2: learn only from the answer

Should the model learn to write the **question** too? No. It is not its job, and it would waste training on it.

So we mark all prompt tokens with the label **-100**. The loss function skips them.

| Token | user | What | is | 2+2 | end | assistant | 4 | end |
| Label | -100 | -100 | -100 | -100 | -100 | -100 | 4 | end |

!fig s5-loss-mask

Look at the last token. We **do** train on `<|end|>`. That is how the model learns to stop. Forget it, and your model talks forever.

?? Your fine-tuned model answers well and then keeps on talking. What is likely wrong?
* The end token was not trained
- The learning rate was too small
- The prompts were not masked
= If the end token has the label -100, nothing ever taught the model to produce it.

## How much data?

Less than you think. A thousand careful, varied examples can beat fifty thousand sloppy ones, because the model already knows the facts. You only teach it **how to behave**.

| Mistake | What you see |
| Same style in all examples | every answer sounds the same |
| Too many epochs | it repeats the training answers word for word |
| New facts in the data | it learns to invent confidently |

The last one is important: SFT is for **style and format**, not for knowledge. For knowledge use RAG (later, [[rag-ingest]]).

Examples have different lengths. Padding short ones wastes the GPU, so we **pack** several into one row:

!play s5-packing

## Build it

```torch
import torch
import torch.nn.functional as F

IGNORE = -100
prompt = [1, 10, 11, 12, 2, 3]        # <user> what is 2+2 <end> <assistant>
answer = [42, 2]                      # 4 <end>

ids = torch.tensor(prompt + answer)
labels = torch.tensor([IGNORE] * len(prompt) + answer)

x, y = ids[:-1], labels[1:]           # guess the NEXT token
print(y.tolist())

torch.manual_seed(0)
logits = torch.randn(len(x), 50)      # what a model would give
loss = F.cross_entropy(logits, y, ignore_index=IGNORE)
by_hand = -(F.log_softmax(logits[5], -1)[42] + F.log_softmax(logits[6], -1)[2]) / 2
print(torch.allclose(loss, by_hand))
```
```out
[-100, -100, -100, -100, -100, 42, 2]
True
```

Seven places, but only two count: "4" and "end".

| Line | What it does |
| `ids[:-1]`, `labels[1:]` | the shift by one: at each place, the label is the next token |
| `ignore_index=-100` | these places give no loss and no gradient |

In practice, the Hugging Face tokeniser has `apply_chat_template`, and the `trl` library has a ready trainer. But now you know what they do.
