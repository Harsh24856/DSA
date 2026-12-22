More parameters know more. But every parameter is used for **every** token, so twice the size means twice the work. Do you need your knowledge of French cooking to close a bracket in Python? A **mixture of experts** wakes up only the part that is needed.

## The idea

Two thirds of a block's weights sit in the FFN ([[transformer-block]]). Replace the one FFN by, say, 8 of them, the **experts**. Before them stands a small **router** that looks at each token and picks the best 2.

It is a hospital. There are 8 doctors, the reception sends you to 2. You profit from a big hospital, but only two doctors work on you.

!fig s10-moe-layer

$$ y = \sum_{i \in \text{top-}k} g_i \, E_i(x), \qquad g = \text{softmax}(\text{top-}k \text{ of } xW_r) $$

By hand: the router gives the scores (2, 0, 1, -1), $k = 2$. The best are expert 0 and 2 with 2 and 1. Softmax of (2, 1) is (0.73, 0.27). The output is 0.73 × expert 0 + 0.27 × expert 2. The other two do nothing.

!flow s10-moe-route

"Expert" is a big word. They are not a cooking expert and a maths expert. The model finds its own division, often by word types that mean nothing to us.

## Two numbers for one model

| | Counts for |
| **Total** parameters | memory: all experts must be loaded |
| **Active** parameters | speed: only the chosen ones work |

Mixtral 8x7B stores 46.7 billion and uses 12.9 billion per token. It knows like a big model, runs like a small one, and needs the memory of a big one.

> MoE saves compute. It does **not** save memory.

!play s10-moe

?? A MoE has 100B parameters in total, 20B active. How much memory in 8 bits?
* About 100 GB
- About 20 GB
- About 80 GB
= Any token may need any expert, so all of them must be ready.

## The problem: the popular doctor

At the start one expert is a little better by luck. It gets more tokens, learns more, gets even better. Soon everybody goes to the same doctor and seven sit idle.

Remedies:

- **Balancing loss:** a penalty when the load is uneven.
- **Bias:** lower the score of the busy ones a little. Needs no extra loss.
- **Capacity:** each expert takes only so many tokens per batch.

## Serving it

The experts are spread over many GPUs, so tokens must **travel** to their experts and back, in every layer. The network between the GPUs becomes important. That is why MoE pays off for large services with large batches, and less for your one GPU at home.

!mermaid 1

## Build it in PyTorch

```torch
import torch
import torch.nn as nn
import torch.nn.functional as F

class MoE(nn.Module):
    def __init__(self, d, n=8, k=2):
        super().__init__()
        self.k = k
        self.router = nn.Linear(d, n, bias=False)
        self.experts = nn.ModuleList(nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d)) for _ in range(n))

    def forward(self, x):                                  # (tokens, d)
        top, idx = self.router(x).topk(self.k, dim=-1)     # the best k for each token
        g = F.softmax(top, dim=-1)
        y = torch.zeros_like(x)
        for i, e in enumerate(self.experts):
            tok, slot = (idx == i).nonzero(as_tuple=True)  # who chose me?
            if len(tok):
                y[tok] += g[tok, slot, None] * e(x[tok])
        return y

torch.manual_seed(0)
m = MoE(64)
x = torch.randn(10, 64)
print(tuple(m(x).shape))

one = sum(p.numel() for p in m.experts[0].parameters())
print("stored:", 8 * one, " used per token:", 2 * one)
print([round(v, 2) for v in F.softmax(torch.tensor([2.0, 1.0]), -1).tolist()])
```
```out
(10, 64)
stored: 264704  used per token: 66176
[0.73, 0.27]
```

| Line | What it does |
| `topk(k)` | the reception: two doctors per token |
| `(idx == i).nonzero` | all tokens that chose expert i |
| `y[tok] += ...` | each expert adds its weighted part |

Four times fewer weights at work than in memory. In one sentence for the interview: **more knowledge at the same compute, paid with memory and communication**.
