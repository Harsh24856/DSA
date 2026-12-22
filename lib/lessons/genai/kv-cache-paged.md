In [[decoding]] we met the KV cache in one paragraph: store the keys and values of old tokens, do not compute them again. In [[time-memory]] we saw that it eats more memory than the model. So now we look at it properly: how big is it, and how do we stop wasting it?

## Why it works at all

To write token 501, attention needs the query of the **new** token and the keys and values of **all** old ones. Because of the causal mask, an old token never looks at a newer one. So its K and V are finished and will never change.

| | Without cache | With cache |
| Per step | all tokens go through the model | only the newest |
| 1000 tokens written | about 500000 token passes | 1000 |
| Price | time | memory |

## How big?

$$ \text{bytes per token} = 2 \times L \times H_{kv} \times d_{head} \times b $$

- 2: one key and one value
- $L$ layers, $H_{kv}$ key-value heads, $d_{head}$ numbers per head, $b$ bytes per number

For 32 layers, 8 KV heads, 128 numbers, 2 bytes: 2 × 32 × 8 × 128 × 2 = 131072 bytes, 128 KB. For **one** token of **one** user.

A chat of 8000 tokens: about 1 GB. Now you see why GQA ([[multi-head-masks]]) exists: with 32 KV heads instead of 8 it would be 4 GB.

## The waste

How long will an answer be? Nobody knows. So the first engines reserved the **maximum** for everybody: room for 8192 tokens, even if the chat ends after 300.

It is like a restaurant that keeps a table for 20 for every guest, just in case. It is full with four people in it.

!fig s9-kv-blocks

## Paged attention: small blocks

Operating systems solved this 60 years ago with **paging**. Copy the idea:

- Cut the memory into small **blocks**, for example 16 tokens each.
- Give a request a new block only when the last one is full.
- The blocks may lie anywhere. A **block table** remembers where.

By hand, block size 16: a request with 50 tokens needs 4 blocks (64 places). Wasted: 64 - 50 = 14. Never more than one block, whatever the length.

!lab paging

> Waste drops from "most of the memory" to "less than one block per request". That means several times more users on the same GPU.

## Sharing: the second gift

A thousand users have the same system prompt. Its keys and values are identical. With a block table, a thousand tables can point to the **same** blocks. Store once, use a thousand times.

!flow s9-block-table

And not only memory is saved. The prefill of that part is skipped as well, so the first token comes sooner. This is **prefix caching**, and it is exactly what the "prompt caching" on your API bill is ([[context-caching]]).

What if one user continues differently? Their new tokens go into new blocks. The shared ones are never changed, only read.

!mermaid 1

?? Two requests share the first 40 tokens. Blocks hold 16. How many blocks can they share?
* 2
- 3
- 40
= Only full, identical blocks: 2 × 16 = 32 tokens. The third block already contains different tokens.

## When the memory is full

The engine throws one request out (preemption): it drops its blocks and computes them again later, or moves them to the normal memory. It is slow, but nobody crashes.

## Build it

```python run
import math
BLOCK = 16

class Pool:
    def __init__(self, n): self.free, self.refs, self.index = list(range(n)), {}, {}
    def add(self, tokens):
        table = []
        for i in range(0, len(tokens), BLOCK):
            key = tuple(tokens[:i + BLOCK]) if i + BLOCK <= len(tokens) else None    # full blocks only
            b = self.index.get(key) if key else None
            if b is None:
                b = self.free.pop(0); self.refs[b] = 0
                if key: self.index[key] = b
            self.refs[b] += 1
            table.append(b)
        return table

pool = Pool(100)
system = list(range(40))
a = pool.add(system + [1] * 10)
b = pool.add(system + [2] * 10)
print(a, b)
print("shared:", len(set(a) & set(b)), "used:", len(pool.refs), "of", len(a) + len(b))

lengths = [300, 50, 1200, 700]
print("reserve the maximum:", f"{sum(lengths) / (8192 * 4):.0%}")
used = sum(math.ceil(n / BLOCK) * BLOCK for n in lengths)
print("blocks:             ", f"{sum(lengths) / used:.0%}")
```
```out
[0, 1, 2, 3] [0, 1, 4, 5]
shared: 2 used: 6 of 8
reserve the maximum: 7%
blocks:              99%
```

The key of a block is **all tokens up to its end**, not just its own 16. The same words after a different beginning have different keys and values, so they must not be shared.
