You already know how backprop finds the gradient of every weight ([[backprop-graph]]). A gradient is only information: it says which way the loss goes up. Now we need something that **uses** it to change the weights. That something is the optimiser.

Every optimiser in this lesson is the same idea with one more fix added. So we go in order: SGD, momentum, Adam, AdamW. Each one exists because the one before it had a problem.

## The one equation behind all of them

$$ w_{\text{new}} = w_{\text{old}} - \eta \, g $$

- $w$ is a weight.
- $g$ is its gradient, the slope of the loss for that weight.
- $\eta$ (eta) is the learning rate, how big a step we take.

The minus sign is there because the gradient points **uphill** and we want to go down.

Take a tiny loss, $L = w^2$. Its gradient is $g = 2w$. Start at $w = 4$ with $\eta = 0.1$.

| Step | w | gradient 2w | step 0.1 × g | new w |
| 1 | 4 | 8 | 0.8 | 3.2 |
| 2 | 3.2 | 6.4 | 0.64 | 2.56 |
| 3 | 2.56 | 5.12 | 0.512 | 2.048 |

The weight walks toward 0, where the loss is smallest. The steps shrink on their own, because the slope gets flatter.

## Batch, SGD and mini-batch

The equation needs one gradient. The question is: **how many examples do we look at before taking a step?** Suppose we have 12 training examples.

:::
#### Batch gradient descent
Look at all 12, average, step once.

**1 update** per pass over the data. Smooth but slow.
#### Stochastic (SGD)
Look at 1 example, step. Repeat.

**12 updates** per pass. Fast but noisy.
#### Mini-batch
Look at 4 examples, average, step.

12 / 4 = 3, so **3 updates** per pass. The one everybody uses.
:::

With batch size $B$ and dataset size $N$:

$$ g = \frac{1}{B} \sum_{i=1}^{B} \nabla_w L_i \qquad \text{updates per epoch} = \left\lceil \frac{N}{B} \right\rceil $$

10,000 examples in batches of 32 give 10000 / 32 = 312.5, rounded up to **313 updates** per epoch.

> In PyTorch the batch size lives in the `DataLoader`, not in the optimiser. `torch.optim.SGD` does not know which of the three you are doing.

## Why plain SGD is not enough

Picture a long, narrow valley: steep walls left and right, a gentle slope along the floor. SGD has two troubles there.

- It **bounces between the steep walls**, because the gradient across the valley is large and keeps flipping sign.
- It **crawls along the floor**, because the gradient in the useful direction is small.

And one learning rate must serve both directions. Turn it up and the walls throw you out. Turn it down and you never arrive.

## Momentum: remember where you were going

A ball rolling down that valley does not stop and rethink at every point. It keeps its speed. Momentum gives each weight a **velocity** $v$:

$$ v \leftarrow \beta v + g \qquad\qquad w \leftarrow w - \eta \, v $$

$\beta$ is how much of the old speed is kept, usually 0.9.

Work both cases by hand with $\beta = 0.9$:

| Gradients that arrive | v after 1 | v after 2 | v after 3 | What happened |
| +1, +1, +1 (floor) | 1 | 1.9 | 2.71 | same direction adds up, we speed up |
| +1, -1, +1 (walls) | 1 | -0.1 | 0.91 | opposite directions cancel |

That is exactly what we wanted: faster along the floor, calmer across the walls. Try it yourself. Switch between SGD and momentum and watch the path.

!lab descent

### What is still wrong

Momentum fixed the direction. But every weight still shares **one** learning rate. A weight whose gradients are around 1000 and a weight whose gradients are around 0.001 need very different step sizes.

## Adam: a step size for every weight

Adam keeps two running averages per weight.

$$ m \leftarrow \beta_1 m + (1-\beta_1)\, g \qquad\qquad v \leftarrow \beta_2 v + (1-\beta_2)\, g^2 $$

- $m$ is the average **gradient**. That is momentum: which way have we been going?
- $v$ is the average **squared** gradient: how big are this weight's gradients usually?

Then it divides one by the root of the other:

$$ w \leftarrow w - \eta \, \frac{\hat m}{\sqrt{\hat v} + \epsilon} $$

If a weight's gradients are huge, $\sqrt{v}$ is huge too and the division cancels it. Same for tiny ones. So **every weight moves about $\eta$ per step**, whatever the size of its gradients.

### What are the hats?

Both averages start at 0, so at first they are far too small. After one step with $g = 1$ and $\beta_1 = 0.9$, $m$ is only 0.1. Adam divides that bias out:

$$ \hat m = \frac{m}{1-\beta_1^t} \qquad\qquad \hat v = \frac{v}{1-\beta_2^t} $$

At step 1: 0.1 / 0.1 = 1. The true gradient is back. As $t$ grows, $\beta^t$ goes to 0 and the correction disappears.

### Step 1 by hand

Two weights, $\eta = 0.01$. One has gradient 1000, the other 0.001.

| | big gradient | tiny gradient |
| g | 1000 | 0.001 |
| corrected m | 1000 | 0.001 |
| root of corrected v | 1000 | 0.001 |
| Adam step | 0.01 × 1000 / 1000 = 0.01 | 0.01 |
| SGD step would be | 0.01 × 1000 = 10 | 0.00001 |

SGD would throw the first weight off a cliff and leave the second one asleep. Adam moves both by 0.01.

!flow s2-adam

?? A weight's gradients all become 100 times larger. What happens to its Adam step?
* It stays about the same
- It becomes about 100 times larger
- It becomes about 100 times smaller
= m grows 100 times and the root of v grows 100 times, so the ratio does not change.

## AdamW: weight decay done properly

We often want weights to stay small, so the model does not overfit. The old way (L2) adds $\lambda w$ to the gradient. In SGD that works. In Adam, that extra term goes through the division by $\sqrt{v}$ as well, so the decay you asked for is not the decay you get.

AdamW takes the decay **out** of the gradient:

$$ w \leftarrow w - \eta \, \frac{\hat m}{\sqrt{\hat v} + \epsilon} - \eta \lambda w $$

First the normal Adam step, then shrink the weight a little. That separation is the whole difference, and it is why AdamW is the default for transformers.

## Build it from scratch

The equations become seven lines of NumPy. We minimise $L = w^2$ from $w = 4$.

```python run
import numpy as np

def adamw(w, steps, lr=0.1, b1=0.9, b2=0.999, eps=1e-8, decay=0.0):
    m = v = 0.0
    for t in range(1, steps + 1):
        g = 2 * w                          # gradient of w squared
        m = b1 * m + (1 - b1) * g          # average gradient
        v = b2 * v + (1 - b2) * g * g      # average squared gradient
        m_hat = m / (1 - b1 ** t)          # undo the start at zero
        v_hat = v / (1 - b2 ** t)
        w -= lr * m_hat / (np.sqrt(v_hat) + eps)
        w -= lr * decay * w                # the W in AdamW
    return w

print(round(adamw(4.0, 1), 3))
print(round(adamw(4.0, 10), 3))
print(abs(adamw(4.0, 200)) < 0.05)
```
```out
3.9
3.01
True
```

Look at the first line: 4 - 0.1 = 3.9. The gradient was 8, yet the step was exactly the learning rate. That is Adam.

## The same in PyTorch

```torch
import torch
import torch.nn as nn

torch.manual_seed(0)
X = torch.randn(256, 5)
y = X @ torch.tensor([[1.0], [2.0], [3.0], [4.0], [5.0]])

model = nn.Linear(5, 1)
criterion = nn.MSELoss()
optimizer = torch.optim.AdamW(model.parameters(), lr=0.1, weight_decay=0.01)

for epoch in range(200):
    optimizer.zero_grad()
    pred = model(X)
    loss = criterion(pred, y)
    loss.backward()
    optimizer.step()

print(loss.item() < 0.01)
```
```out
True
```

Now line by line:

| Line | What it does |
| `model.parameters()` | hands the optimiser every weight it may change |
| `optimizer.zero_grad()` | clears old gradients, because PyTorch **adds** new ones to them |
| `loss.backward()` | backprop: fills `.grad` of every weight |
| `optimizer.step()` | reads `.grad`, updates m and v, moves the weights |

`step()` never sees `y` or the loss. Everything about the error is already inside the gradients.

If you come from Keras, nothing is new, it is only written out:

| Keras | PyTorch |
| `model.compile(optimizer="adam")` | `optimizer = torch.optim.Adam(model.parameters())` |
| `model.fit(X, y, batch_size=32)` | your own loop over a `DataLoader` |
| hidden inside `fit` | `zero_grad()`, `backward()`, `step()` |

## The learning rate should change while you train

One more habit. Transformers do not use a fixed $\eta$.

1. **Warmup.** Start near 0 and climb for the first steps. The weights are random and Adam's averages have seen almost nothing, so big steps now are guesses.
2. **Peak.** Do most of the learning here.
3. **Cosine decay.** Fall smoothly, so the model settles into the minimum instead of jumping around it.

!fig s2-schedule

In code it is one more object, stepped right after the optimiser: `scheduler.step()`.

## Which one do I pick?

| Optimiser | New idea | Extra memory per weight | Use it for |
| SGD | step against the gradient | none | simple models, a baseline |
| Momentum | remember direction | 1 number | image CNNs, with tuning |
| Adam | remember size too | 2 numbers | fast start, little tuning |
| AdamW | decay outside the gradient | 2 numbers | transformers, the default |
