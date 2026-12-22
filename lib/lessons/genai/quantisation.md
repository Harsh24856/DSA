Decode speed is bandwidth divided by the **size of the weights** ([[time-memory]]). So the simplest way to a faster model is: make the weights smaller. Not fewer of them. Just **less precise** ones. Is 0.4837261 really better than 0.48?

## The idea: a ruler with few marks

A 16-bit number has 65,536 possible values. An 8-bit integer has 256. A 4-bit one has 16. We lay a ruler over the weights and round each one to the nearest mark. We store the **number of the mark**, and once the distance between marks:

$$ q = \text{round}\left(\frac{x}{s}\right) \qquad\qquad \hat x = q \cdot s \qquad\qquad s = \frac{\max|x|}{127} $$

- $s$ is the **scale**, the distance between two marks.
- 127 is the largest 8-bit value (for 4 bits it is 7).

By hand, 4 bits, weights (0.7, -0.33, 0.12):

- s = 0.7 / 7 = 0.1
- q = (7, -3, 1)
- back: (0.7, -0.3, 0.1)

The errors are 0, 0.03 and 0.02. Never more than half a mark.

!flow g-quant

## What you win

| 70B model | Bytes per weight | Size |
| 16 bit | 2 | 140 GB |
| 8 bit | 1 | 70 GB |
| 4 bit | 0.5 | 35 GB |

From two big GPUs to one. And decode becomes up to 4 times faster, because 4 times fewer bytes are read.

!fig s9-quant-sizes

!play s9-quant

## The enemy: one big weight

Weights (0.1, -0.2, 0.15) and one outlier: 7.0. Now in 4 bits s = 7 / 7 = 1. Now 0.1, -0.2 and 0.15 all round to mark 0. **One** large number wiped out all the others.

The cure: do not use one ruler for everything.

:::
#### Per tensor
One scale for the whole matrix. Outliers hurt everybody.
#### Per channel
One scale per row.
#### Per group
One scale for every 32 or 128 weights. What the good 4-bit formats do.
:::

A scale per 128 weights costs 16 / 128 = 0.125 extra bits per weight. Cheap insurance.

## Smarter methods

Not all weights are equally important. **GPTQ** and **AWQ** run a few hundred sample texts, see which weights matter for the result, and protect those. No training needed. If quality is still too low, there is quantisation-aware training: the model practises with the rounded weights.

| | What is rounded | Helps |
| Weight only | the weights | decode, memory |
| Weights and activations (FP8) | also the numbers flowing through | prefill and big batches too |

The **KV cache** can be quantised as well: 8 bits instead of 16 means twice as many users.

?? One very large weight sits in your matrix. What do you do?
* Use a scale per small group
- Use one scale for everything
- Remove the weight
= The outlier then spoils only its own group.

## Build it

```python run
import numpy as np

def quant(x, bits, group=None):
    top = 2 ** (bits - 1) - 1
    g = x.reshape(-1, group or x.size)
    s = np.abs(g).max(axis=1, keepdims=True) / top
    return (np.round(g / s) * s).reshape(x.shape)

print(np.round(quant(np.array([0.7, -0.33, 0.12]), 4), 2))
print(np.round(quant(np.array([0.1, -0.2, 0.15, 7.0]), 4), 2))

rng = np.random.default_rng(0)
W = rng.normal(0, 0.05, 128 * 256)
W[::5000] = 3.0                                   # a few outliers
err = lambda b, g=None: np.sqrt(np.mean((quant(W, b, g) - W) ** 2))
print("8 bit better than 4 bit:", err(8, 128) < err(4, 128))
print("groups much better than one scale:", err(4, 128) < err(4) / 2)
print("GB for 70B:", 70 * 2, 70 * 1, 70 * (4 + 16 / 128) / 8)
```
```out
[ 0.7 -0.3  0.1]
[ 0. -0.  0.  7.]
8 bit better than 4 bit: True
groups much better than one scale: True
GB for 70B: 140 70 36.09375
```

## In practice

- 8 bits: you will hardly see a difference. Take it.
- 4 bits with groups: a small loss, often fine. Bigger models suffer less.
- Below 4 bits: test carefully.

And always run **your** evals again after quantising ([[evals-judge]]). A model can chat as nicely as before and have lost its maths.
