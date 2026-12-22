One neuron makes one bend. That is not enough for anything interesting. Now we put many neurons side by side to make a **layer**, put layers one after another to make a **network**, and follow the numbers through it. This journey is called the **forward pass**.

## A layer is one matrix multiply

Three inputs go into two neurons. Each neuron has its own 3 weights and 1 bias.

You could compute the neurons one at a time. But look: "multiply and add, for every neuron" is exactly what a matrix multiply does.

$$ H = f(XW + b) $$

| Symbol | Shape | Meaning |
| $X$ | (B, 3) | B examples, 3 inputs each |
| $W$ | (3, 2) | one **column** per neuron |
| $b$ | (2,) | one bias per neuron |
| $H$ | (B, 2) | one output per neuron, for every example |

By hand, one example $x = (1, 2, 3)$, first neuron with weights (1, 0, 1) and bias -1:

1 × 1 + 2 × 0 + 3 × 1 - 1 = 3

The GPU loves this form: one big multiply for the whole batch.

## Read the network as shapes

A digit classifier: an image of 784 pixels, 128 hidden neurons, 10 classes.

| Step | Shape |
| input X | (32, 784) |
| after the first layer | (32, 128) |
| after ReLU | (32, 128) |
| after the second layer | (32, 10) |

The inner sizes meet and vanish. The batch size, 32, rides along untouched. If you can write this table, you can debug almost any model.

!fig s2-shapes

### Counting parameters

$$ \text{Linear}(a, b): \quad a \times b + b $$

- first layer: 784 × 128 + 128 = 100480
- second layer: 128 × 10 + 10 = 1290

Together 100480 + 1290 = 101770. Almost all of it sits in the first, widest connection.

?? How many parameters has a layer from 10 inputs to 5 neurons?
* 55
- 50
- 15
= 10 × 5 weights and 5 biases: 50 + 5.

## Follow the numbers

Change the inputs and watch each layer react:

!play s2-net-forward

## Why depth: the XOR problem

XOR says yes when **exactly one** input is 1.

| a | b | XOR |
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

Draw the four points on paper. No single straight line can put the two 1s on one side. So no single neuron can do it.

Two hidden neurons solve it. One notices "at least one is on", the other notices "both are on", and the output takes the first minus twice the second.

!flow s2-xor

The hidden layer built **new features** that made the problem easy. That is what depth is for.

## From scores to probabilities

The last layer gives raw scores, called **logits**. They can be any number. Softmax turns them into probabilities:

$$ p_i = \frac{e^{z_i}}{\sum_j e^{z_j}} $$

Logits (2, 1, 0) become (0.67, 0.24, 0.09). They are positive, they add up to 1, and the order is kept.

!mermaid 1

## Build it from scratch

```python run
import numpy as np

def relu(z): return np.maximum(0, z)
def softmax(z):
    e = np.exp(z - z.max(axis=1, keepdims=True))     # subtract the max so e^z cannot overflow
    return e / e.sum(axis=1, keepdims=True)

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
W1, b1 = np.array([[1, 1], [1, 1]]), np.array([0, -1])
W2 = np.array([[1], [-2]])

H = relu(X @ W1 + b1)
print(H.tolist())
print((H @ W2).ravel().tolist())
print(np.round(softmax(np.array([[2.0, 1.0, 0.0]])), 2))
```
```out
[[0, 0], [1, 0], [1, 0], [2, 1]]
[0, 1, 1, 0]
[[0.67 0.24 0.09]]
```

XOR, solved with six weights and two biases.

## The same in PyTorch

```torch
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(784, 128),
    nn.ReLU(),
    nn.Linear(128, 10),
)
x = torch.randn(32, 784)
print(tuple(model(x).shape))
print(sum(p.numel() for p in model.parameters()))
```
```out
(32, 10)
101770
```

The same 101,770 we counted by hand.

| Keras | PyTorch |
| `Sequential([...])` | `nn.Sequential(...)` |
| `Dense(128, activation="relu")` | `nn.Linear(784, 128)` then `nn.ReLU()` |
| input size guessed for you | you write it: 784 |
| `Dense(10, activation="softmax")` | `nn.Linear(128, 10)` only: `CrossEntropyLoss` does the softmax |

The last row catches everyone who moves from Keras. In PyTorch, give the loss the **logits**, not the probabilities.
