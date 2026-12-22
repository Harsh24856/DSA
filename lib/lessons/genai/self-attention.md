Read this: "The animal did not cross the street because **it** was too tired." What does "it" mean? You looked back at "animal". You did not even notice.

A model needs the same skill: let every word **look at the other words** and take what it needs. That is all attention is. It is the most important lesson of this course, so we go slowly.

## Why the vectors we have are not enough

From [[embeddings-positions]] each token has one vector. "bank" has the same one in "river bank" and in "bank account". The meaning depends on the neighbours, so the vector must **change** depending on the neighbours.

Simplest idea: replace each word by a mix of all the words in the sentence. But not an equal mix. "it" should take a lot from "animal" and almost nothing from "the". So we need **weights**, and we need them to come out of the words themselves.

## Query, key, value

Think of a library. You come with a question. Each book has a label on its back. You compare your question with the labels, and then you read the books that fit.

| Name | In the library | For a word |
| **Query** Q | your question | what am I looking for? |
| **Key** K | the label on the book | what do I offer? |
| **Value** V | the text inside | what do I give you if you pick me? |

Every word plays all three parts. So from its vector $x$ we make three new ones, with three learned matrices:

$$ Q = X W_Q \qquad\qquad K = X W_K \qquad\qquad V = X W_V $$

!fig s4-qkv

## The four steps

$$ \text{Attention}(Q, K, V) = \text{softmax}\left(\frac{Q K^T}{\sqrt{d_k}}\right) V $$

Read it from the inside out:

1. $QK^T$: compare every query with every key. A dot product, big when they fit. For $T$ words this is a $T \times T$ table.
2. Divide by $\sqrt{d_k}$, so the numbers do not get too big.
3. **Softmax** on each row: the scores become weights that add up to 1.
4. Multiply by $V$: mix the values with these weights.

### By hand

One query, $q = (1, 0)$, and three words:

| Word | Key | Value | Score $q \cdot k$ | e to the score | Weight |
| the | (0, 1) | (0, 0) | 0 | 1 | 0.09 |
| animal | (2, 0) | (10, 0) | 2 | 7.39 | 0.67 |
| street | (1, 1) | (0, 10) | 1 | 2.72 | 0.24 |

(I left out the division by $\sqrt 2$ to keep the numbers clean.)

New vector = 0.09 × "the" + 0.67 × "animal" + 0.24 × "street" = (6.7, 2.4). The word now carries mostly "animal". That is the whole trick.

!flow g-attn

### Why divide by the root?

A dot product adds up $d_k$ terms. With 512 terms the scores easily become 20 or 30. Softmax on (30, 20, 10) gives (1, 0, 0): one word takes everything, and the gradient is almost 0. Dividing by $\sqrt{d_k}$ brings the spread back to about 1. The root, because the *variance* grows with $d_k$, so the spread grows with its root.

?? What is the shape of the attention weights for 10 tokens?
* 10 × 10
- 10 × 1
- 10 × the embedding size
= Every token gives one weight to every token, itself included.

## See it on a sentence

!lab attention

## Build it from scratch

```python run
import numpy as np

def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

def attention(Q, K, V, scale=True):
    scores = Q @ K.T
    if scale:
        scores = scores / np.sqrt(K.shape[-1])
    w = softmax(scores)
    return w @ V, w

q = np.array([[1, 0]])
K = np.array([[0, 1], [2, 0], [1, 1]])
V = np.array([[0, 0], [10, 0], [0, 10]])
out, w = attention(q, K, V, scale=False)
print(np.round(w, 2), np.round(out, 1))
out, w = attention(q, K, V)
print(np.round(w, 2), np.round(out, 1))
```
```out
[[0.09 0.67 0.24]] [[6.7 2.4]]
[[0.14 0.58 0.28]] [[5.8 2.8]]
```

The first line is our table. The second, with the scaling, is a little softer. That is the point of the scaling.

## The same in PyTorch

```torch
import torch
import torch.nn as nn
import torch.nn.functional as F

class SelfAttention(nn.Module):
    def __init__(self, d_in, d_k):
        super().__init__()
        self.q = nn.Linear(d_in, d_k, bias=False)
        self.k = nn.Linear(d_in, d_k, bias=False)
        self.v = nn.Linear(d_in, d_k, bias=False)

    def forward(self, x):                              # (B, T, d_in)
        q, k, v = self.q(x), self.k(x), self.v(x)
        scores = q @ k.transpose(-2, -1) / k.shape[-1] ** 0.5
        w = F.softmax(scores, dim=-1)                  # (B, T, T)
        return w @ v                                   # (B, T, d_k)

torch.manual_seed(0)
att = SelfAttention(16, 8)
x = torch.randn(2, 5, 16)
y = att(x)
print(tuple(y.shape))
fast = F.scaled_dot_product_attention(att.q(x), att.k(x), att.v(x))
print(torch.allclose(y, fast, atol=1e-6))
```
```out
(2, 5, 8)
True
```

| Line | What it does |
| three `nn.Linear` | the three learned matrices |
| `k.transpose(-2, -1)` | swap tokens and features, so the shapes meet |
| `dim=-1` | softmax over the **keys**: each row adds up to 1 |
| `scaled_dot_product_attention` | PyTorch's own fast version, same result |

## What it costs

The table is $T \times T$. Twice the text means four times the work: 1000 tokens give 1 million scores, 2000 give 4 million. Remember this. Half of the tricks in the later lessons exist because of this square.

One thing is still wrong: a word can look at words that come **after** it. For a model that must guess the next word, that is cheating. [[multi-head-masks]] fixes it next.
