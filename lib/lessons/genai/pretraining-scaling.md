You have a model ([[transformer-block]]) and clean data ([[data-pipelines]]). Pretraining is now one sentence: **guess the next token, trillions of times**. But it costs millions, and you can do it only once. So before pressing start, you must decide: how big a model, and how much text?

## The task and its loss

At each place the model gives a probability to every word. The loss looks only at the right one ([[loss-gradient-descent]]):

$$ L = -\frac{1}{T} \sum_{t=1}^{T} \ln p(\text{right token}_t) $$

By hand, for "the cat sat": the model gave "cat" 0.5 and "sat" 0.25.

- -ln 0.5 = 0.69
- -ln 0.25 = 1.39
- average: 1.04

**Perplexity** says the same in a friendlier way: $e^{1.04} \approx 2.83$. The model is as unsure as if it had to choose between about 3 words. A fresh model with 50,000 words has loss $\ln 50000 \approx 10.8$. If your first loss is not near that, there is a bug.

!flow s5-next-token

Why does such a silly game make a clever model? Because to guess the last word of "The capital of Punjab is ..." you must know it. To guess the next line of code you must understand the code.

## Two numbers you should be able to estimate

$$ \text{compute} \approx 6 \times N \times D $$

- $N$ is the number of parameters, $D$ the number of training tokens.
- 2 for the forward pass, 4 for the backward pass: 6 operations per weight and token.

A 1 billion model on 20 billion tokens: 6 × 1 × 20 = 120, that is $1.2 \times 10^{20}$ operations. A GPU that really does $3 \times 10^{14}$ per second needs 400000 seconds, about 4.6 days.

## Scaling laws

People trained many models of different sizes and saw something surprising: the loss falls along a **smooth, predictable curve** when you add parameters, data or compute. So you can train small models, draw the line, and predict the big one before paying for it.

!fig s5-scaling

The curve also flattens. Each further step down costs about ten times more.

### Big model or more data?

You have a fixed budget. A huge model that sees little text, or a small one that reads a lot?

**Chinchilla** (2022) answered: grow both together, about

> 20 training tokens for every parameter.

A 7 billion model: 7 × 20 = 140 billion tokens. GPT-3 had 175 billion parameters and read only 300 billion tokens, less than 2 per parameter. It was much too big for its food.

!play s5-compute-budget

### Why Llama broke the rule

Llama 3 8B read 15 trillion tokens: 15000 / 8 = 1875 per parameter. A mistake? No. Chinchilla makes **training** cheap. But you train once and use the model a billion times, and a small model is cheaper **every time**. So companies overtrain small models on purpose.

?? You will serve the model to millions of users. What do you choose?
* A smaller model, trained on much more than 20 tokens per parameter
- The biggest model the budget allows
- Exactly the Chinchilla size
= Training cost is paid once. Serving cost is paid on every request.

## The training loop, for real

```torch
import math
import torch
import torch.nn as nn
import torch.nn.functional as F

torch.manual_seed(0)
text = "the cat sat on the mat. the dog sat on the log. " * 40
chars = sorted(set(text))
ids = torch.tensor([chars.index(c) for c in text])

V, T = len(chars), 16
model = nn.Sequential(nn.Embedding(V, 32), nn.Flatten(), nn.Linear(32 * T, 64), nn.GELU(), nn.Linear(64, V))
opt = torch.optim.AdamW(model.parameters(), lr=3e-3)

def batch():
    i = torch.randint(0, len(ids) - T - 1, (32,))
    return torch.stack([ids[j:j+T] for j in i]), ids[i + T]

x, y = batch()
print(abs(F.cross_entropy(model(x), y).item() - math.log(V)) < 0.5)
for step in range(300):
    x, y = batch()
    loss = F.cross_entropy(model(x), y)
    opt.zero_grad()
    loss.backward()
    nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    opt.step()
print(loss.item() < 0.1)
```
```out
True
True
```

The first True is the sanity check from above: a new model starts near $\ln V$. (This toy uses an MLP instead of attention so it runs in a second. The loop is the same for GPT.)

| Line | What it does |
| `F.cross_entropy(model(x), y)` | softmax and -ln in one, takes logits |
| `clip_grad_norm_` | cuts gradients that are too big, one bad batch cannot ruin days of training |

After pretraining the model can **continue** text. It cannot yet answer you. Ask it a question and it may answer with three more questions. That is repaired later in [[sft-chat-templates]].
