The tokeniser gave us a list of ids, for example [464, 3797, 3332]. Two things are still missing. The ids carry **no meaning**, and later we will see that attention does **not know the order**. This lesson fixes both.

## Step 1: ids become vectors

Each id picks one row of a big learned table:

$$ x_t = E[\text{id}_t], \qquad E \in \mathbb{R}^{V \times D} $$

With a vocabulary of $V = 50000$ and $D = 768$ numbers per token, the table has 50000 × 768 = 38400000 numbers. They start random and are learned like every other weight.

Often the same table is used again at the very end, to turn the last vector back into word scores. That is **weight tying**, and it saves those 38 million numbers once.

## Step 2: why order gets lost

Take these two sentences:

- The dog bites the man.
- The man bites the dog.

Same words, very different day. Attention compares every token with every token, and in that comparison nothing says who came first. To pure attention both sentences are the **same bag of words**.

So we must write the position into the numbers ourselves. There are two families of ways.

## Way 1: add a position vector

$$ h_t = E[\text{id}_t] + P_t $$

$P_t$ is a second vector that depends only on the place $t$. It can be learned (GPT-2), or made of waves:

$$ P_{t, 2i} = \sin\left(\frac{t}{10000^{2i/D}}\right) \qquad\qquad P_{t, 2i+1} = \cos\left(\frac{t}{10000^{2i/D}}\right) $$

Do not be scared of it. Think of a **clock**. The second hand turns fast, the hour hand slowly. Together they give every moment its own picture. Here each pair of numbers is one hand, with its own speed.

!flow s4-embed-lookup

The weakness: it says "I am token 57". But language cares about **distance**: the adjective is one step before the noun, wherever in the text that is. And a learned table simply ends at its last position.

## Way 2: rotate, RoPE

RoPE is what Llama, Qwen and most new models use. The idea: do not add anything. Take the vectors that will be compared (query and key), and **turn** them by an angle that grows with the position.

- token at position 1: turn by 10 degrees
- token at position 2: turn by 20 degrees
- token at position 3: turn by 30 degrees

Now compare positions 1 and 3: the angle between them is 20 degrees. Compare 101 and 103: also 20 degrees. **Only the distance matters.** That is exactly what we wanted.

!fig s4-rope-dial

$$ \begin{pmatrix} x' \\ y' \end{pmatrix} = \begin{pmatrix} \cos t\theta & -\sin t\theta \\ \sin t\theta & \cos t\theta \end{pmatrix} \begin{pmatrix} x \\ y \end{pmatrix} $$

This is just the rotation matrix from school, applied to each pair of numbers with its own speed $\theta$.

!play s4-rope-shift

| | Added (sinusoidal, learned) | RoPE |
| Where | once, at the input | in every attention layer |
| What it says | "I am at place 57" | "we are 3 apart" |
| Extra weights | learned: one row per position | none |
| Longer texts than in training | bad | better, can be stretched |

## Build it from scratch

```python run
import numpy as np

def rope(x, t, base=10000.0):
    d = len(x)
    theta = 1 / base ** (np.arange(0, d, 2) / d)       # one speed per pair
    c, s = np.cos(t * theta), np.sin(t * theta)
    out = np.empty(d)
    out[0::2] = x[0::2] * c - x[1::2] * s
    out[1::2] = x[0::2] * s + x[1::2] * c
    return out

rng = np.random.default_rng(0)
q, k = rng.normal(size=8), rng.normal(size=8)
near = rope(q, 3) @ rope(k, 1)
far  = rope(q, 103) @ rope(k, 101)
print(np.isclose(near, far))
print(np.isclose(np.linalg.norm(rope(q, 57)), np.linalg.norm(q)))
```
```out
True
True
```

First line: distance 2 gives the same score at the start and 100 tokens later. Second line: turning does not change the length, so nothing blows up.

## The same in PyTorch

```torch
import torch
import torch.nn as nn

class Inputs(nn.Module):
    def __init__(self, vocab, max_len, d):
        super().__init__()
        self.tok = nn.Embedding(vocab, d)
        self.pos = nn.Embedding(max_len, d)

    def forward(self, ids):
        t = torch.arange(ids.shape[1])
        return self.tok(ids) + self.pos(t)

m = Inputs(vocab=1000, max_len=64, d=32)
print(tuple(m(torch.tensor([[5, 9, 5]])).shape))
x = m(torch.tensor([[5, 9, 5]]))
print(torch.equal(x[0, 0], x[0, 2]))
```
```out
(1, 3, 32)
False
```

Token 5 stands at place 0 and at place 2. Same word, but now two different vectors.

?? What does RoPE rotate?
* The queries and keys, in every attention layer
- The embedding table, once
- The values
= Position only has to change the score between two tokens, and that score is made from a query and a key.
