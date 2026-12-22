Decode is slow because each token needs a full read of the big model ([[time-memory]]). Here is a surprising fact: **checking** five tokens costs almost the same as writing one. The weights are read once either way. Speculative decoding turns that fact into speed.

## The boss and the assistant

A slow, careful boss and a fast assistant write a letter.

1. The assistant quickly drafts the next 4 words.
2. The boss reads all 4 in **one** look.
3. He accepts them up to the first mistake and writes the right word there himself.

Many words are easy ("of the", closing brackets, names that were said before). For those you do not need the boss.

- **Draft model:** small, for example 1B.
- **Target model:** the big one, 70B.

!fig s9-spec-tokens

## One round by hand

Text so far: "The cat". The draft guesses: `sat`, `on`, `a`, `mat`.

| Place | Draft | Big model would say | |
| 1 | sat | sat | ok |
| 2 | on | on | ok |
| 3 | a | the | wrong, take "the" |
| 4 | mat | | thrown away |

After one big pass we have three tokens: sat, on, the. Without the trick: one.

And if all 4 are right, we even get a 5th for free, because the big model has already computed what comes next.

!flow s9-spec-rounds

## Does the quality suffer?

No. And that is the beauty. The big model checks each token against its own opinion, and with sampling there is a fair rule: accept a drafted token with probability

$$ \min\left(1, \frac{p_{\text{big}}(x)}{p_{\text{draft}}(x)}\right) $$

If refused, draw a new one from what is left over. One can prove that the result has **exactly** the same distribution as the big model alone. It is only faster.

## How much faster?

If each drafted token is accepted with probability $a$ and we draft $k$:

$$ E = \frac{1 - a^{k+1}}{1 - a} \qquad\qquad \text{speedup} = \frac{E}{1 + k c} $$

$c$ is the cost of one draft step compared with the big model.

By hand: $a = 0.8$, $k = 4$, $c = 0.05$. $E$ = (1 - 0.328) / 0.2 = 3.36 tokens per round. The round costs 1 + 4 × 0.05 = 1.2. The speedup is 3.36 / 1.2 = 2.8.

!lab speculative

Longer drafts are not always better. The 10th word is only right if the nine before it were, and you pay for all ten.

?? When does speculative decoding bring the least?
* With very large batches
- With one user
- With code
= In a large batch the GPU is already busy calculating, so checking extra tokens is no longer free.

## Where do the guesses come from?

| Source | Good because |
| A small model of the same family | flexible, needs the same tokeniser |
| Extra heads on the big model (Medusa, EAGLE) | no second model |
| The text itself | "summarise this" and code edits repeat a lot: just copy the next words. Costs nothing |

## Build it

```python run
import numpy as np
rng = np.random.default_rng(0)

p = np.array([0.6, 0.3, 0.1])          # the big model
q = np.array([0.4, 0.4, 0.2])          # the draft: different opinion

def one_token():
    x = rng.choice(3, p=q)
    if rng.random() < min(1, p[x] / q[x]):
        return x
    rest = np.maximum(p - q, 0)
    return rng.choice(3, p=rest / rest.sum())

got = np.bincount([one_token() for _ in range(40_000)], minlength=3) / 40_000
print("same as the big model:", np.allclose(got, p, atol=0.01))
print("accepted:", round(np.minimum(p, q).sum(), 2))

def speedup(a, k, c): return (1 - a ** (k + 1)) / (1 - a) / (1 + k * c)
print([round(speedup(0.8, k, 0.05), 2) for k in (1, 2, 4, 8, 16)])
print(round(speedup(0.3, 4, 0.05), 2))
```
```out
same as the big model: True
accepted: 0.8
[1.71, 2.22, 2.8, 3.09, 2.72]
1.19
```

The first line is the important one: the draft has a different opinion, and still the result is the big model's. The third line shows the peak near $k = 8$. The last: with a bad draft (30% accepted), you gain almost nothing.
