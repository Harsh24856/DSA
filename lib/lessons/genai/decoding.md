The model does not write text. It gives you a **probability for every possible next token**, and that is all. Somebody has to pick one. That somebody is your decoding code, and the same model can sound boring, brilliant or drunk depending on it.

## The loop

1. Run the model on the text so far.
2. Get scores (logits) for the next token.
3. Pick one token.
4. Append it, go back to 1.

This is **autoregressive** generation. Everything below is only about step 3.

## Way 1: always the best, greedy

Take the token with the highest probability. Simple and repeatable. But the best step now can lead to a worse sentence later:

!fig s4-decode-tree

It also loves to repeat itself: "I think that I think that I think that". Good for extraction and classification, bad for stories.

## Way 2: keep several plans, beam search

Keep the best $k$ unfinished sentences, extend all, keep the best $k$ again. It finds more likely sentences. Good when there is **one** right answer (translation, speech). For open text it is bland, because the most likely text is the most boring one.

## Way 3: roll the dice, sampling

Pick at random, but according to the probabilities. A word with 60% is chosen 6 times out of 10. Now the text is alive. Two controls keep it sane.

### Temperature

$$ p_i = \frac{e^{z_i / T}}{\sum_j e^{z_j / T}} $$

Divide the scores by $T$ **before** softmax. Logits (2, 1, 0):

| T | Result | Effect |
| 0.5 | 0.87, 0.12, 0.02 | sharper, safer |
| 1 | 0.67, 0.24, 0.09 | as learned |
| 2 | 0.51, 0.31, 0.19 | flatter, wilder |

$T$ near 0 is greedy. High $T$ is chaos.

### Cut off the tail

Even at $T = 1$ there are 50,000 words, and thousands of silly ones with 0.001% each. Together they are chosen quite often. So we cut them.

:::
#### Top-k
Keep the $k$ best words, for example 40.

Problem: $k$ is fixed. Sometimes only 2 words make sense, sometimes 200.
#### Top-p (nucleus)
Keep the smallest group of words whose probabilities reach $p$, for example 0.9.

Small group when the model is sure, large when it is not.
:::

By hand, top-p 0.9 on (0.6, 0.25, 0.1, 0.05): 0.6, then 0.85, then 0.95, stop. Three words stay. Divide by 0.95 so they add up to 1 again: 0.63, 0.26, 0.11.

!flow s4-decode-pipeline

Turn the knobs:

!lab sampling

?? You extract an invoice number from a text. Which settings?
* Temperature 0
- Temperature 1, top-p 0.95
- Beam search with temperature 2
= There is one right answer and no need for variety.

## Build it from scratch

```python run
import numpy as np

def next_probs(logits, T=1.0, top_k=None, top_p=None):
    z = np.array(logits, float) / T
    if top_k:
        z[z < np.sort(z)[-top_k]] = -np.inf
    p = np.exp(z - z.max()); p /= p.sum()
    if top_p:
        order = np.argsort(-p)
        before = np.cumsum(p[order]) - p[order]        # mass before this word
        p[order[before >= top_p]] = 0
        p /= p.sum()
    return p

print(np.round(next_probs([2, 1, 0], T=0.5), 2))
print(np.round(next_probs([2, 1, 0], T=2), 2))
logits = np.log([0.6, 0.25, 0.1, 0.05])
print(np.round(next_probs(logits, top_p=0.9), 2))
print(np.round(next_probs(logits, top_k=2), 2))

rng = np.random.default_rng(0)
print(rng.choice(["mat", "sofa", "roof", "moon"], size=6, p=next_probs(logits, top_p=0.9)))
```
```out
[0.87 0.12 0.02]
[0.51 0.31 0.19]
[0.63 0.26 0.11 0.  ]
[0.71 0.29 0.   0.  ]
['sofa' 'mat' 'mat' 'mat' 'sofa' 'roof']
```

## Why it gets slow, and the fix

In step 1 we run the model on the whole text **again** for every new token. But the keys and values of the old tokens never change (causal mask!). So we store them: the **KV cache**. After the first pass, only the newest token goes through the model.

Without the cache, writing 1000 tokens means about 1000 × 1000 / 2 = 500000 token passes. With it: 1000. The price is memory, and that is a lesson of its own later, [[kv-cache-paged]].

## What to use

| Task | Setting |
| Extraction, classification, code with tests | temperature 0 |
| Chat, writing | T 0.7 to 1, top-p 0.9 to 0.95 |
| Brainstorming | T 1 to 1.2 |
| Translation | beam 4 or 5 |

Change **one** of temperature and top-p, not both, or you will not know what helped.
