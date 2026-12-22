You want to fine-tune a 7 billion model ([[sft-chat-templates]]). Let us first count the memory. Every weight needs: itself, a gradient, and two Adam averages ([[optimisers]]). In the usual mixed precision that is about 16 bytes per weight.

7 × 16 = 112 GB. Your GPU has 24. End of story? No. This lesson is the trick that made fine-tuning possible for everybody.

## The idea: do not touch the big matrix

Keep the trained matrix $W$ **frozen**. Learn only the small **change** next to it:

$$ W' = W + \Delta W $$

But $\Delta W$ is just as big as $W$. So where is the gain? Here is the observation: fine-tuning changes little. The change is a simple one, and a simple matrix can be written as a tall thin one times a short wide one:

$$ \Delta W = B A, \qquad B: d \times r, \quad A: r \times d $$

$r$ is the **rank**, and it is small, for example 8 or 16.

!fig s5-lora

### Count it

$d = 4096$, $r = 8$:

- full matrix: 4096 × 4096 = 16777216
- LoRA: 4096 × 8 + 8 × 4096 = 65536

That is 256 times less, for the same shape at the end.

!flow g-lora

!lab lora

## Three details they ask about

**The start.** $A$ starts random, $B$ starts at **zero**. Then $BA = 0$, and on step 1 the model is exactly the old one. If both were random, you would begin by damaging a good model. If both were zero, neither would get a gradient, and nothing would ever move.

**The scale.** The update is multiplied by $\alpha / r$, so you can change $r$ without changing the learning rate again.

$$ y = xW + \frac{\alpha}{r} \, x A^T B^T $$

**After training.** Two choices:

:::
#### Merge
Compute $W + \frac{\alpha}{r} BA$ once and store it. No slower than before.
#### Keep apart
One base model and many small adapters: one per customer, per language. Swap them per request.
:::

## QLoRA: squeeze the frozen part too

With LoRA only the small matrices need gradients and Adam. The frozen 7 billion weights still take 2 bytes each: 14 GB. Since they never change, we can store them in **4 bits**: 7 × 0.5 = 3.5 GB. The small matrices stay in 16 bits, because they must learn small steps.

| 7B model | Full | LoRA | QLoRA |
| Trained weights | 7 billion | tens of millions | same as LoRA |
| Weights in memory | 112 GB with Adam | about 14 GB | about 4 GB |
| Fits on | several big GPUs | one 24 GB GPU | a laptop GPU |

?? Why does B start at zero?
* So the model starts unchanged
- To save memory
- Because A is also zero
= With B = 0 the product BA is 0, so training begins from exactly the pretrained model.

## Build it in PyTorch

```torch
import torch
import torch.nn as nn

class LoRA(nn.Module):
    def __init__(self, base: nn.Linear, r=8, alpha=16):
        super().__init__()
        self.base = base
        for p in self.base.parameters():
            p.requires_grad = False                       # frozen
        self.A = nn.Parameter(torch.randn(r, base.in_features) * 0.01)
        self.B = nn.Parameter(torch.zeros(base.out_features, r))
        self.scale = alpha / r

    def forward(self, x):
        return self.base(x) + (x @ self.A.T @ self.B.T) * self.scale

torch.manual_seed(0)
base = nn.Linear(4096, 4096, bias=False)
m = LoRA(base)
x = torch.randn(2, 4096)
print(torch.equal(m(x), base(x)))
print(sum(p.numel() for p in m.parameters() if p.requires_grad))

m(x).pow(2).sum().backward()
print(m.base.weight.grad is None, m.B.grad.abs().sum().item() > 0)
```
```out
True
65536
True True
```

| Line | What it does |
| `requires_grad = False` | the big matrix gets no gradient and no Adam memory |
| `x @ A.T @ B.T` | go through the narrow middle; never build the big product |
| first `True` | on step 0 nothing has changed |

The ready-made version is the `peft` library: you give it `r`, `alpha` and the names of the layers (usually Q, K, V and the output of attention).

## When to use what

- **LoRA** first, almost always. $r = 8$ to 16 for style, more for hard new skills.
- **QLoRA** when it does not fit.
- **Full** fine-tuning when you change a lot (a new language) and have the hardware.
