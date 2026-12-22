You have all the pieces: attention with a causal mask ([[multi-head-masks]]), normalisation, residuals and dropout ([[deep-nets-train]]). Now we put them together in the right order. The result is **one block**, and GPT is nothing but this block, many times.

## What is still missing: thinking

Attention lets words **collect** information from each other. But look at the formula: it is a weighted average. An average cannot decide anything new. After collecting, each word needs time to **think** about what it got.

That is the job of the **feed-forward network** (FFN): a small MLP applied to every token on its own.

$$ \text{FFN}(x) = W_2 \, \text{GELU}(W_1 x) $$

First it makes the vector 4 times wider, then bends, then brings it back.

| | Attention | FFN |
| Job | tokens talk to each other | each token thinks alone |
| Mixes | along the text | along the features |

> Talk, think. Talk, think. That is a transformer.

## The block

$$ x = x + \text{Attn}(\text{Norm}(x)) \qquad\qquad x = x + \text{FFN}(\text{Norm}(x)) $$

Look at the shape of both lines: take $x$, normalise a **copy**, do the work, **add** the answer.

!fig s4-block

Think of $x$ as a notebook that travels down through the building. On each floor someone reads it and adds a note. Nobody ever tears out a page. This running $x$ is called the **residual stream**.

!flow s4-block-pass

### Norm before or after?

The first transformer had the norm after the addition (**post-norm**). Then the main road itself is changed on every floor, and deep models were hard to train. Today everybody normalises before the work (**pre-norm**), so the road stays free from top to bottom.

?? The input of a block is (2, 10, 512). What is the output shape?
* (2, 10, 512)
- (2, 10, 2048)
- (2, 512)
= The answer is added to x, so the shape must stay. That is also why you can stack as many blocks as you like.

## Where are the weights?

For width $D$, without biases:

- attention: $4 D^2$ (Q, K, V and the output matrix)
- FFN: $D \times 4D + 4D \times D = 8 D^2$

So two thirds of the block sit in the FFN. With $D = 768$: 12 × 768 × 768 = 7077888 weights per block, and 12 blocks give about 85 million. Add the embedding table (about 38 million) and you are at GPT-2 small, 124 million.

!play s4-ffn-share

## What modern models changed

The block is still the same. The parts were swapped for better ones:

| Part | GPT-2 | Llama and friends | Why |
| Norm | LayerNorm | RMSNorm | cheaper, just as good |
| Activation | GELU | SwiGLU | better quality for the same size |
| Position | learned table | RoPE | only distance matters |
| Heads | MHA | GQA | smaller KV store |

SwiGLU has a second branch that acts as a gate and decides how much of each feature goes through:

$$ \text{SwiGLU}(x) = W_2 \left( \text{SiLU}(W_1 x) \odot W_3 x \right) $$

## Build it in PyTorch

```torch
import torch
import torch.nn as nn
import torch.nn.functional as F

class Attention(nn.Module):
    def __init__(self, d, h):
        super().__init__()
        self.h, self.qkv, self.out = h, nn.Linear(d, 3 * d, bias=False), nn.Linear(d, d, bias=False)
    def forward(self, x):
        B, T, D = x.shape
        q, k, v = [t.view(B, T, self.h, -1).transpose(1, 2) for t in self.qkv(x).chunk(3, -1)]
        y = F.scaled_dot_product_attention(q, k, v, is_causal=True)
        return self.out(y.transpose(1, 2).reshape(B, T, D))

class Block(nn.Module):
    def __init__(self, d, h):
        super().__init__()
        self.n1, self.n2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.attn = Attention(d, h)
        self.ffn = nn.Sequential(nn.Linear(d, 4 * d, bias=False), nn.GELU(), nn.Linear(4 * d, d, bias=False))
    def forward(self, x):
        x = x + self.attn(self.n1(x))       # talk
        return x + self.ffn(self.n2(x))     # think

class GPT(nn.Module):
    def __init__(self, vocab, max_len, d, h, layers):
        super().__init__()
        self.tok, self.pos = nn.Embedding(vocab, d), nn.Embedding(max_len, d)
        self.blocks = nn.Sequential(*[Block(d, h) for _ in range(layers)])
        self.norm, self.head = nn.LayerNorm(d), nn.Linear(d, vocab, bias=False)
    def forward(self, ids):
        x = self.tok(ids) + self.pos(torch.arange(ids.shape[1]))
        return self.head(self.norm(self.blocks(x)))

count = lambda m: sum(p.numel() for p in m.parameters())
b = Block(768, 12)
print(count(b.attn), count(b.ffn))
print(tuple(GPT(1000, 64, 128, 4, 2)(torch.randint(0, 1000, (2, 10))).shape))
```
```out
2359296 4718592
(2, 10, 1000)
```

Read the last shape aloud: for each of 2 texts, at each of 10 places, one score for each of 1000 possible next words. That is GPT, in 30 lines.

| Line | What it does |
| `self.attn(self.n1(x))` | normalise a copy, then attention |
| `x + ...` | add the note to the notebook |
| `self.norm` | one last norm before the scores |
| `self.head` | from vector to word scores |
