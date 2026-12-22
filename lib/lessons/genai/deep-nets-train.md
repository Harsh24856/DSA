You have the forward pass, backprop and an optimiser. In theory you can now stack 100 layers. In practice, for years, nobody could: such networks simply did not learn. This lesson is the four tricks that fixed it.

## The problem: 100 multiplications in a row

On the way back, the gradient is multiplied by one factor **per layer**.

$$ 0.5^{20} \approx 0.000001 \qquad\qquad 1.5^{20} \approx 3325 $$

- Factor below 1: the gradient **vanishes**. The first layers hear nothing.
- Factor above 1: the gradient **explodes**. The weights jump to nonsense, the loss becomes NaN.

> The whole lesson in one sentence: keep that factor close to 1.

!flow s2-vanish

## Trick 1: start with the right size of weights

Each neuron adds up $n$ inputs. If the weights are too big, the sum grows from layer to layer; too small, and it dies. The right spread depends on $n$:

$$ \text{Xavier: } \text{Var}(w) = \frac{1}{n} \qquad\qquad \text{He: } \text{Var}(w) = \frac{2}{n} $$

Why the 2? ReLU sets about half of the values to zero, so half of the signal is lost. He init doubles the variance to pay it back.

| Activation | Use |
| tanh, sigmoid | Xavier (also called Glorot) |
| ReLU, GELU | He (also called Kaiming) |

!fig s2-init

## Trick 2: normalise on the way

Good weights at the start do not stay good. So after each layer we **force** the numbers back to mean 0 and spread 1:

$$ \hat x = \frac{x - \mu}{\sqrt{\sigma^2 + \epsilon}} \qquad\qquad y = \gamma \hat x + \beta $$

$\gamma$ and $\beta$ are learned, so the network can undo it where that helps.

By hand, for (2, 4, 6): the mean is 4, the variance is (4 + 0 + 4) / 3 = 2.67, its root is 1.63. The result is (-1.22, 0, 1.22).

The only real question is: **the mean of what?**

:::
#### BatchNorm
One feature, across all examples of the batch.

Good for CNNs. Needs a big batch, and behaves differently at test time.
#### LayerNorm
One example, across all its features.

Does not care about the batch. Made for transformers.
#### RMSNorm
Like LayerNorm, but does not subtract the mean. It only divides by the size.

Cheaper. Used in Llama and most new LLMs.
:::

!fig s2-norms

## Trick 3: a road around the layer

Instead of asking a layer for the whole answer, ask only for the **change**:

$$ y = x + F(x) $$

The slope of this is $1 + F'(x)$. Even if the layer's own slope $F'$ is almost 0, there is still that 1. The gradient always has an open road back to the first layer. This is a **residual** (or skip) connection, and it is why networks with 100 layers work.

!mermaid 1

?? Why does y = x + F(x) help gradients?
* Its slope is 1 + F'(x), so it does not die when F'(x) is small
- It makes F(x) larger
- It removes the need for an activation
= The added x gives the gradient a direct path with factor 1.

## Trick 4: dropout

This one is against overfitting. While training, each neuron is switched off at random with probability $p$. Nobody can rely on one partner, so everybody must be useful.

With $p = 0.5$, only half the neurons speak, so the sum is half as big. We divide the survivors by 1 - p = 0.5 to fix it. At test time everything is on and nothing is scaled.

!play s2-dropout

## Build it from scratch

```python run
import numpy as np
rng = np.random.default_rng(0)

def spread_after(layers, scale, n=512):
    x = rng.normal(size=n)
    for _ in range(layers):
        W = rng.normal(size=(n, n)) * scale
        x = np.maximum(0, W @ x)               # a linear layer and ReLU
    return x.std()

n = 512
print("too small:", spread_after(20, 0.01) < 1e-8)
print("too big:  ", spread_after(20, 0.2) > 1e8)
print("He init:  ", 0.1 < spread_after(20, np.sqrt(2 / n)) < 10)

x = np.array([2.0, 4.0, 6.0])
print(np.round((x - x.mean()) / np.sqrt(x.var() + 1e-5), 2))
```
```out
too small: True
too big:   True
He init:   True
[-1.22  0.    1.22]
```

## The same in PyTorch

```torch
import torch
import torch.nn as nn

class Block(nn.Module):
    def __init__(self, d, p=0.1):
        super().__init__()
        self.norm = nn.LayerNorm(d)
        self.ff = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d))
        self.drop = nn.Dropout(p)

    def forward(self, x):
        return x + self.drop(self.ff(self.norm(x)))

net = nn.Sequential(*[Block(64) for _ in range(50)])
x = torch.randn(8, 64)
net(x).sum().backward()
print(net[0].ff[0].weight.grad.abs().mean().item() > 0)

net.eval()
with torch.no_grad():
    print(torch.equal(net(x), net(x)))
```
```out
True
True
```

| Line | What it does |
| `nn.LayerNorm(d)` | trick 2, with learned scale and shift |
| `x + ...` | trick 3, the skip road |
| `nn.Dropout(p)` | trick 4, on only in training |
| `net.eval()` | dropout off, BatchNorm uses its saved averages |

`net.train()` turns the training behaviour back on. In Keras, `fit` and `predict` switched this for you. Forgetting `eval()` before testing is one of the most common PyTorch bugs.

These 50 blocks are, line for line, half of a transformer. You will meet the other half in [[self-attention]] later.

## What each trick fixes

| Trick | Fixes | Active when |
| He / Xavier init | bad start | before step 1 |
| Normalisation | drift during training | always |
| Residual | dying gradients in deep stacks | always |
| Dropout | overfitting | training only |
