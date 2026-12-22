You already know NumPy a little: you make an array, you add numbers to it. In model code the arrays have three or four axes, and almost every bug is a shape bug. So in this lesson we learn to **read shapes** the way you read words.

## An array is numbers plus a shape

An array is one block of numbers of the same type. The **shape** tells you how to read the block.

$$ x \in \mathbb{R}^{B \times T \times D} $$

| Axis | Name | Example |
| $B$ | batch | 2 sentences at once |
| $T$ | tokens | 5 words in each |
| $D$ | features | 8 numbers for each word |

So the shape (2, 5, 8) holds 2 × 5 × 8 = 80 numbers. Say it out loud: "2 sentences, 5 tokens, 8 numbers per token". That sentence is what you should hear every time you see a shape.

## Axes: the one you name disappears

`x.sum(axis=0)` is the line that confuses everybody. The rule is short:

> The axis you name is the axis that disappears.

Take a (2, 3) array:

| | col 0 | col 1 | col 2 |
| row 0 | 1 | 2 | 3 |
| row 1 | 4 | 5 | 6 |

:::
#### sum(axis=0)
The rows disappear. We add **down**.

[5, 7, 9], shape (3,)
#### sum(axis=1)
The columns disappear. We add **across**.

[6, 15], shape (2,)
:::

!fig s0-axes

With `keepdims=True` the axis stays with size 1. (2, 3) becomes (2, 1) and not (2,). You will need that in a moment.

## Broadcasting: adding shapes that do not match

You want to add one row of 3 numbers to every row of a (2, 3) array. You could write a loop. NumPy does it for you, by **reusing** the row.

But which shapes are allowed? Line them up **from the right** and compare pair by pair.

1. The two sizes are equal: fine.
2. One of them is 1, or missing: fine, it is stretched.
3. Anything else: error.

| A | B | From the right | Result |
| (2, 3) | (3,) | 3 and 3 equal, 2 and nothing | (2, 3) |
| (2, 1) | (1, 3) | 1 and 3 stretch, 2 and 1 stretch | (2, 3) |
| (2, 3) | (2,) | 3 against 2 | error |

The last row is the classic trap. You wanted one number per row, so you must say so: reshape (2,) to (2, 1).

!fig s0-stretch

Step through it slowly once:

!flow s0-broadcast

### Reduce, then broadcast back

This pair of moves is everywhere: normalisation, softmax, attention. Take the mean of each row, then subtract it from that row.

`x - x.mean(axis=1, keepdims=True)`

Without `keepdims` the mean has shape (2,) and the subtraction fails or, worse, lines up with the wrong axis.

!play s0-reduce

?? A has shape (4, 3) and b has shape (4,). Does A + b work?
* No: 3 is compared with 4
- Yes: 4 matches 4
- Yes: b is stretched to (4, 3)
= Shapes line up from the right, so 3 meets 4. Use b[:, None], shape (4, 1).

## Matrix multiply in one line

$$ (B, T, D) \; @ \; (D, K) \rightarrow (B, T, K) $$

The two **inner** sizes must match, and they disappear. Everything in front rides along. A model layer is exactly this: 8 numbers per token go in, 16 come out, and it happens for every token of every sentence at once.

## Try it in code

```python run
import numpy as np

x = np.arange(1, 7).reshape(2, 3)          # [[1 2 3] [4 5 6]]
print(x.sum(axis=0), x.sum(axis=1))

centred = x - x.mean(axis=1, keepdims=True)
print(centred)

batch = np.ones((2, 5, 8))
W = np.ones((8, 16))
print((batch @ W).shape)

try:
    x + np.array([10, 20])
except ValueError:
    print("shapes (2,3) and (2,) do not line up")
print((x + np.array([10, 20])[:, None])[1])
```
```out
[5 7 9] [ 6 15]
[[-1.  0.  1.]
 [-1.  0.  1.]]
(2, 5, 16)
shapes (2,3) and (2,) do not line up
[24 25 26]
```

PyTorch tensors follow the same rules. Only a few names change:

| NumPy | PyTorch |
| `np.array(x)` | `torch.tensor(x)` |
| `axis=1, keepdims=True` | `dim=1, keepdim=True` |
| `x[:, None]` | `x.unsqueeze(1)` |
| `x.transpose(0, 2, 1)` | `x.transpose(1, 2)` |
| `x.astype(np.float32)` | `x.float()` |

## Two things that bite later

**Views.** A slice is not a copy. It is a window on the same memory, so changing the slice changes the original. Use `.copy()` when you want your own.

**Memory.** Size is count times bytes per number. float64 takes 8 bytes and float32 takes 4. NumPy makes float64 by default, so model arrays are often twice as big as they need to be. Pass `dtype=np.float32`.
