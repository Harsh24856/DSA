In [[learning-as-fitting]] you turned the knobs by hand until the squares were small. With two knobs that is fun. With a billion it is impossible. We need a rule that tells every knob **which way to turn and how far**. That rule is gradient descent.

## The loss is a landscape

For every setting of the knobs there is a loss. Think of it as height:

- high ground: bad knobs
- the lowest valley: the best knobs

Training starts somewhere random on this landscape and wants to reach the bottom. There is fog, so we cannot see the valley. But we can feel the **slope under our feet**.

!fig s1-bowl

## The gradient is the slope

The slope of the loss for one weight is $\frac{dL}{dw}$. It answers: if I increase $w$ a tiny bit, how much does the loss change?

| Gradient | Meaning | So we should |
| positive | increasing w makes it worse | decrease w |
| negative | increasing w makes it better | increase w |
| zero | flat | stop, this is a bottom |

Both rows say the same thing: **go against the gradient**.

$$ w \leftarrow w - \eta \, \frac{dL}{dw} $$

$\eta$ is the learning rate, the size of the step. With many weights, each has its own slope and they all step at once.

## One step by hand

One example: $x = 2$, $y = 10$. The model is $\hat y = w x$, starting at $w = 1$.

1. **Guess:** 1 × 2 = 2.
2. **Loss:** the error is 2 - 10 = -8, squared it is 64.
3. **Gradient:** by the chain rule,

$$ \frac{dL}{dw} = 2(\hat y - y) \cdot x = 2 \times (-8) \times 2 = -32 $$

4. **Step** with $\eta = 0.1$: 1 + 3.2 = 4.2.

New guess: 4.2 × 2 = 8.4. The error went from -8 to -1.6. One step, and most of the mistake is gone.

Look inside the gradient: there is $(\hat y - y)$. That is how the right answer $y$ reaches the weight. The model never sees $y$; the loss does.

!flow s1-gd

## The learning rate

:::
#### Too small
Tiny steps. It works, but takes forever.
#### Just right
Big steps while the slope is steep, small ones near the bottom.
#### Too large
Each step jumps over the valley and lands higher than before. The loss explodes.
:::

Roll the ball yourself. Push the rate up until it breaks: that is the best way to remember it.

!play s1-roll

?? The loss prints 2.1, 5.8, 40, NaN. What do you try first?
* A smaller learning rate
- More epochs
- A bigger model
= The steps overshoot and the loss grows. Shrink the step before anything else.

## Which loss?

Squared error is for numbers. For classes we use **cross-entropy**. The model gives a probability to every class, and the loss looks only at the probability of the right one:

$$ L = -\ln(p_{\text{right}}) $$

| Probability given to the right class | Loss |
| 1.0 | 0 |
| 0.5 | 0.69 |
| 0.1 | 2.30 |
| 0.01 | 4.61 |

Confident and right costs nothing. Confident and wrong costs a lot. An LLM is trained with exactly this, on the next token.

## Build it from scratch

```python run
import numpy as np

x = np.array([1.0, 2.0, 3.0])
y = np.array([3.0, 5.0, 7.0])          # the hidden rule is 2x + 1
w, b, lr = 0.0, 0.0, 0.1

for step in range(1, 501):
    guess = w * x + b                  # 1. predict
    err = guess - y
    loss = np.mean(err ** 2)           # 2. how wrong
    dw = np.mean(2 * err * x)          # 3. slope for each knob
    db = np.mean(2 * err)
    w -= lr * dw                       # 4. step downhill
    b -= lr * db
    if step in (1, 10, 500):
        print(step, round(loss, 3))
print(round(w, 2), round(b, 2))
```
```out
1 27.667
10 0.001
500 0.0
2.0 1.0
```

Nobody told it "2 and 1". It walked there.

## The same in PyTorch

```torch
import torch

x = torch.tensor([1.0, 2.0, 3.0])
y = torch.tensor([3.0, 5.0, 7.0])
w = torch.tensor(0.0, requires_grad=True)
b = torch.tensor(0.0, requires_grad=True)

for step in range(500):
    loss = ((w * x + b - y) ** 2).mean()
    loss.backward()
    with torch.no_grad():
        w -= 0.1 * w.grad
        b -= 0.1 * b.grad
        w.grad.zero_()
        b.grad.zero_()

print(round(w.item(), 2), round(b.item(), 2))
```
```out
2.0 1.0
```

| Line | What it does |
| `requires_grad=True` | "please track this, I will want its slope" |
| `loss.backward()` | works out the slopes, no formulas by hand |
| `w.grad` | the slope of the loss for w |
| `torch.no_grad()` | the update itself must not be tracked |
| `w.grad.zero_()` | PyTorch adds gradients up, so clear them each time |

## Batches and epochs

The real gradient averages over **all** examples. With a million of them, one step would take minutes. So we estimate it from a small random handful, a **mini-batch**.

- One **step**: one mini-batch, one update.
- One **epoch**: every example seen once.

10,000 examples in batches of 100: 10000 / 100 = 100 steps per epoch.
