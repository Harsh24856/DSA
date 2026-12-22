You can now compute attention ([[self-attention]]). Two problems are left before we can build GPT:

1. A word needs to look for **several things at once**.
2. A word must not look at the **future**.

The first is solved by heads, the second by a mask.

## Problem 1: one look is not enough

"The tired animal that crossed the street slept." For "slept" you want to know *who* slept (animal), *when* (past), *what kind* of animal (tired). One softmax gives one set of weights that adds up to 1. If it points at "animal", it cannot also point strongly at "tired".

Solution: do attention several times side by side, each with its own Q, K and V. Each one is a **head**, and each head learns to look for something else.

### Cut, attend, glue

The clever part: it costs almost nothing extra. We do not give each head the full width. We **cut** the vector.

With $D = 512$ and 8 heads, each head works on 512 / 8 = 64 numbers.

| Step | Shape |
| input | (B, T, 512) |
| Q, K, V | (B, T, 512) each |
| cut into heads | (B, 8, T, 64) |
| attention in each head | (B, 8, T, 64) |
| glue together | (B, T, 512) |
| mix with $W_O$ | (B, T, 512) |

The last matrix $W_O$ matters. Without it the heads would never talk to each other.

!fig s4-heads

> More heads do not mean more weights. The same width is only cut into more pieces.

## Problem 2: no peeking

We train on "The cat sat on the mat" and ask at every place: what comes next? At "cat", the answer is "sat". But attention lets "cat" look at "sat". The model would copy the answer and learn nothing.

So we forbid it. Before the softmax, set every score that points **to the right** to minus infinity:

$$ \text{score}_{ij} = -\infty \quad \text{if } j > i $$

Why minus infinity and not 0? Because $e^0 = 1$: a zero still gets weight. $e^{-\infty} = 0$: gone.

| | The | cat | sat |
| The | ok | no | no |
| cat | ok | ok | no |
| sat | ok | ok | ok |

This triangle is the **causal mask**.

!flow g-mask

There is a second kind, the **padding mask**: short sentences in a batch are filled up with empty tokens, and nobody should look at those.

?? Why is the mask applied before softmax and not after?
* So that the remaining weights still add up to 1
- It is faster
- Softmax cannot take zeros
= If you delete weights after softmax, the rest adds up to less than 1. Removing the scores first lets softmax share the full 1 among the allowed words.

## Sharing keys and values

When a model writes text, it stores the keys and values of all old words, so it does not compute them again. This store is big, and every head has its own.

:::
#### MHA
Each query head has its own K and V. The original.
#### MQA
All heads share **one** K and V. Tiny store, a bit less quality.
#### GQA
Groups of heads share. The middle way, and what most new models use.
:::

!play s4-gqa-cache

With 32 query heads and 8 KV heads the store is 32 / 8 = 4 times smaller.

## Build it from scratch

```python run
import numpy as np

def softmax(z):
    e = np.exp(z - z.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)

def multi_head(X, Wq, Wk, Wv, Wo, h):
    T, D = X.shape
    cut = lambda A: A.reshape(T, h, D // h).transpose(1, 0, 2)      # (h, T, d)
    Q, K, V = cut(X @ Wq), cut(X @ Wk), cut(X @ Wv)
    s = Q @ K.transpose(0, 2, 1) / np.sqrt(D // h)
    s[:, np.triu(np.ones((T, T), bool), k=1)] = -np.inf             # no future
    w = softmax(s)
    out = (w @ V).transpose(1, 0, 2).reshape(T, D)                  # glue
    return out @ Wo, w

rng = np.random.default_rng(0)
D, h, T = 8, 2, 4
Ws = [rng.normal(size=(D, D)) for _ in range(4)]
X = rng.normal(size=(T, D))
out, w = multi_head(X, *Ws, h)
print(out.shape, w.shape)
print(np.round(w[0], 2)[0], np.allclose(w.sum(-1), 1))

X2 = X.copy(); X2[3] = 99                                           # change the last word
print(np.allclose(multi_head(X2, *Ws, h)[0][:3], out[:3]))
```
```out
(4, 8) (2, 4, 4)
[1. 0. 0. 0.] True
True
```

The last line is the real test: we changed word 4, and the first three outputs did not move. No peeking.

## The same in PyTorch

```torch
import torch
import torch.nn as nn
import torch.nn.functional as F

class CausalAttention(nn.Module):
    def __init__(self, d, h):
        super().__init__()
        self.h = h
        self.qkv = nn.Linear(d, 3 * d, bias=False)
        self.out = nn.Linear(d, d, bias=False)

    def forward(self, x):
        B, T, D = x.shape
        q, k, v = self.qkv(x).chunk(3, dim=-1)
        q, k, v = [t.view(B, T, self.h, D // self.h).transpose(1, 2) for t in (q, k, v)]
        y = F.scaled_dot_product_attention(q, k, v, is_causal=True)
        return self.out(y.transpose(1, 2).reshape(B, T, D))

m = CausalAttention(512, 8)
print(tuple(m(torch.randn(2, 10, 512)).shape))
print(sum(p.numel() for p in m.parameters()))
```
```out
(2, 10, 512)
1048576
```

| Line | What it does |
| `qkv` | one big matrix makes Q, K and V at once |
| `.view(B, T, h, D // h)` | cut the last axis into heads |
| `.transpose(1, 2)` | heads go next to the batch, so they run side by side |
| `is_causal=True` | the triangle mask |

4 × 512 × 512 = 1048576 weights, and that number is the same for 1 head or 16.
