A straight line can only say "more hours, more score". Real patterns bend. In this lesson we meet the small part every network is made of: a **neuron**, which is a line with a bend at the end.

## A neuron does two things

$$ z = w_1 x_1 + w_2 x_2 + b \qquad\qquad y = f(z) $$

1. **Weighted sum.** Multiply each input by its weight, add them, add the bias. This is the line you already know, with more inputs.
2. **Activation.** Push the total through a function $f$ that bends it.

- $w$ says how much each input matters, and in which direction.
- $b$, the bias, moves the point where the neuron wakes up.

By hand: inputs (2, 1), weights (3, -4), bias 1, and ReLU, which turns negatives into 0.

- z = 2 × 3 - 1 × 4 + 1 = 3, and ReLU(3) = 3
- with inputs (1, 2): z = 1 × 3 - 2 × 4 + 1 = -4, and ReLU(-4) = 0

The first input woke it up. The second left it silent.

!fig s2-neuron

!flow s2-neuron

## Why do we need the bend?

This is a favourite interview question, so let us do it properly. Stack two neurons **without** a bend:

$$ h = 2x + 1 \qquad\qquad y = 3h + 4 $$

Put one into the other:

$$ y = 3(2x + 1) + 4 = 6x + 7 $$

That is one line again. A hundred layers without a bend collapse into **one** layer. You paid for a hundred and got one.

Now put ReLU between them. For $x = -1$, $h = \max(0, -1) = 0$ and $y = 4$. The line $6x + 7$ would say 1. The function now has a corner, and many corners together can follow any curve.

> No activation, no deep learning. The bend is what makes depth worth something.

## The four you will meet

:::
#### Sigmoid
$\sigma(z) = \frac{1}{1 + e^{-z}}$, from 0 to 1.

Use it for one yes or no probability at the **output**.
#### Tanh
From -1 to 1, centred on 0.

Mostly inside older recurrent networks.
#### ReLU
$\max(0, z)$. Cheap, and never flat for positive z.

The default for **hidden** layers.
#### GELU, SiLU
Like ReLU with a soft corner.

What transformers use.
:::

Move z and look at two things: the output, and the **slope**.

!lab activation

## Why the slope matters

When the network learns, the error travels backwards and is multiplied by the slope of every activation on the way. Now look at sigmoid: its slope is **0.25 at most**.

Five sigmoid layers: 0.25 × 0.25 × 0.25 × 0.25 × 0.25 is about 0.001. The first layer hears almost nothing. That is the **vanishing gradient**, and it is why sigmoid left the hidden layers.

ReLU's slope is 1 for positive z, so nothing shrinks. Its own weak spot: for negative z the slope is 0. A neuron stuck there gets no signal and never recovers. We call it a **dead ReLU**. GELU and SiLU keep a little slope there, which helps.

| | Slope at most | Trouble |
| Sigmoid | 0.25 | gradients vanish |
| Tanh | 1 | still flat at both ends |
| ReLU | 1 | can die at negative z |
| GELU, SiLU | about 1.1 | slightly more to compute |

## Build it from scratch

```python run
import numpy as np

relu    = lambda z: np.maximum(0, z)
sigmoid = lambda z: 1 / (1 + np.exp(-z))

def neuron(x, w, b, f):
    return f(np.dot(w, x) + b)

w, b = np.array([3, -4]), 1
print(neuron(np.array([2, 1]), w, b, relu), neuron(np.array([1, 2]), w, b, relu))
print(round(neuron(np.array([2, 1]), w, b, sigmoid), 3))

x = np.array([-1.0, 0.0, 1.0])
print(3 * (2 * x + 1) + 4)            # two layers, no bend: still the line 6x + 7
print(3 * relu(2 * x + 1) + 4)        # with ReLU: a corner
```
```out
3 0
0.953
[ 1.  7. 13.]
[ 4.  7. 13.]
```

In PyTorch the two halves are two objects: `nn.Linear(2, 1)` is the weighted sum and `nn.ReLU()` is the bend. In Keras you wrote both at once: `Dense(1, activation="relu")`.

?? Which activation for the hidden layers of a plain network?
* ReLU
- Sigmoid
- None
= It is cheap and its slope does not shrink the gradient. Sigmoid belongs at a yes or no output.
