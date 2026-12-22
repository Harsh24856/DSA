The forward pass gives a prediction, and the loss says how wrong it is ([[mlp-forward]], [[loss-gradient-descent]]). To improve, every weight needs its own slope: *how much does the loss change if I change you?* With a million weights we cannot try them one at a time. **Backpropagation** gets all the slopes in one sweep.

## Everything is a graph of tiny steps

Take one neuron with one input and squared error. Written as small steps:

1. $u = w \cdot x$
2. $\hat y = u + b$
3. $e = \hat y - y$
4. $L = e^2$

Each step is so simple that you know its derivative by heart. That is the trick: we never differentiate the big formula, only the small steps.

## The chain rule, in words

Three gears touch each other. Turn the first and the last one moves. How much? Multiply the ratios.

$$ \frac{\partial L}{\partial w} = \frac{\partial L}{\partial e} \cdot \frac{\partial e}{\partial \hat y} \cdot \frac{\partial \hat y}{\partial u} \cdot \frac{\partial u}{\partial w} $$

> Gradient of a node = the gradient coming from above × the node's own small derivative.

## One example by hand

$w = 3$, $x = 2$, $b = 1$, and the right answer is $y = 5$.

**Forward**, left to right:

- u = 3 × 2 = 6
- guess = 6 + 1 = 7
- e = 7 - 5 = 2
- L = 2 × 2 = 4

**Backward**, right to left. Start with 1 at the loss.

| Node | Own derivative | From above | Gradient |
| e | 2e = 4 | 1 | 4 |
| guess | 1 | 4 | 4 |
| u | 1 | 4 | 4 |
| **w** | x = 2 | 4 | **8** |
| **b** | 1 | 4 | **4** |

So $w$ should go down, and it matters twice as much as $b$. Check it: with $w = 3.01$ the guess is 7.02 and the loss is 4.08. The loss rose by 0.08 for a change of 0.01, which is 8 per unit.

!fig s2-graph

!flow g-backprop

## Three rules cover everything

| Situation | Rule |
| One after another | multiply |
| One value used in two places | **add** the gradients that come back |
| A layer $Y = XW$ | $\frac{\partial L}{\partial W} = X^T \frac{\partial L}{\partial Y}$ |

For the last one you do not need a proof in the interview. Remember that **a gradient has the same shape as its weight**, and there is only one way to multiply that fits.

Watch the error split and travel back through a network:

!play s2-net-backward

### Why backwards and not forwards?

There is **one** loss and a million weights. Going backwards, one sweep answers for all of them. Going forwards, you would need one sweep per weight.

The price is memory. The backward pass needs the values from the forward pass (we used $x = 2$ and $e = 2$ above), so they must be kept. That is why training takes much more memory than using a model.

## Build it from scratch

```python run
w, x, b, y = 3.0, 2.0, 1.0, 5.0

# forward, keep every value
u = w * x
guess = u + b
e = guess - y
L = e ** 2

# backward
dL_de = 2 * e
dL_dguess = dL_de * 1
dL_du = dL_dguess * 1
dL_dw = dL_du * x
dL_db = dL_dguess * 1
print(L, dL_dw, dL_db)

# check: nudge w and look at the loss
h = 1e-6
loss = lambda w: (w * x + b - y) ** 2
print(round((loss(w + h) - loss(w - h)) / (2 * h), 4))
```
```out
4.0 8.0 4.0
8.0
```

The nudge at the end is a **gradient check**. Use it whenever you write a gradient yourself.

## The same in PyTorch

```torch
import torch

w = torch.tensor(3.0, requires_grad=True)
b = torch.tensor(1.0, requires_grad=True)
x, y = 2.0, 5.0

L = (w * x + b - y) ** 2
L.backward()
print(w.grad.item(), b.grad.item())

L = (w * x + b - y) ** 2
L.backward()
print(w.grad.item())
```
```out
8.0 4.0
16.0
```

| Line | What it does |
| `requires_grad=True` | record every operation on this tensor |
| `L.backward()` | walk the recorded graph from L back to w and b |
| `w.grad` | where the slope is stored |
| second `backward()` | 8 + 8 = 16: gradients are **added**, not replaced |

That last line is why every training loop calls `optimizer.zero_grad()`. In TensorFlow you opened a `GradientTape` to record; PyTorch records all the time, unless you say `with torch.no_grad():`.

!mermaid 1

?? You forgot zero_grad(). What happens?
* Each step uses the sum of all gradients so far
- PyTorch raises an error
- The gradients are always zero
= backward() adds into .grad, so old gradients pile up and the steps go wrong quietly.
