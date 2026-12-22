SFT taught the model to copy good answers ([[sft-chat-templates]]). But somebody has to write them, and that is hard. Try to write the *perfect* apology email. Now look at two emails and say which is **better**. Easy. This lesson builds training on that second, easy task.

## The data: pairs

| Prompt | Chosen | Rejected |
| Explain DNS to a child | "It is a phone book for ..." | "DNS is a hierarchical ..." |

For each prompt two answers and one vote. Thousands of such votes describe taste better than any rule could.

## Way 1: RLHF

It takes three steps.

**Step 1: SFT.** You have that already.

**Step 2: a reward model.** Train a second model that gives a number to an answer, so that the chosen one gets more than the rejected one:

$$ P(\text{chosen wins}) = \sigma(r_{\text{chosen}} - r_{\text{rejected}}) $$

By hand: rewards 2 and 1. The difference is 1, and $\sigma(1) = 0.73$. The model believes with 73% that the first is better. The loss is $-\ln 0.73 = 0.31$.

**Step 3: reinforcement learning (PPO).** The model writes answers, the reward model scores them, and the model is moved toward higher scores.

### It will cheat

If you only chase the score, the model finds holes in the reward model: endless flattery, very long answers. This is **reward hacking**. So we hold it on a rope: it may not move far from the SFT model.

$$ \text{maximise} \quad r(y) - \beta \, \text{KL}(\pi \, \| \, \pi_{\text{ref}}) $$

The KL term measures how far it has moved. $\beta$ is how short the rope is.

!mermaid 1

RLHF works. It made ChatGPT. But it keeps **four** models in memory: the policy, the reference, the reward model and a value model. And it is hard to keep stable.

## Way 2: DPO

Somebody asked: do we need the reward model at all? With some algebra, one can show that the best policy already **contains** a reward: how much more likely it makes an answer than the reference does. So train on the pairs directly:

$$ L = -\ln \sigma\left(\beta \left[ \ln\frac{\pi(y_c)}{\pi_{ref}(y_c)} - \ln\frac{\pi(y_r)}{\pi_{ref}(y_r)} \right] \right) $$

It looks bad, but read it slowly:

- first fraction: did the chosen answer become **more** likely than before? Good.
- second fraction: did the rejected one become more likely? Bad.
- make the difference big.

!fig s5-rlhf-dpo

By hand, with $\beta = 0.1$: the chosen answer went up by 2 (in log), the rejected one went down by 3. The difference is 2 + 3 = 5, times 0.1 is 0.5, and $-\ln \sigma(0.5) = 0.47$. At the very start both are 0, and the loss is $-\ln 0.5 = 0.69$. So it is learning.

!flow s5-dpo-step

!play s5-dpo-beta

| | RLHF | DPO |
| Models in memory | 4 | 2 |
| Writes new answers in training | yes | no |
| Difficulty | high | like SFT |
| Can discover new answers | yes | no, only learns from the pairs |

?? What does DPO not need?
* A reward model
- A reference model
- Preference pairs
= The reward is hidden in the ratio of the two models' probabilities.

## Build it in PyTorch

```torch
import torch
import torch.nn.functional as F

def dpo_loss(pi_c, pi_r, ref_c, ref_r, beta=0.1):
    """each argument: log probability of the whole answer, one per example"""
    gain = (pi_c - ref_c) - (pi_r - ref_r)
    return -F.logsigmoid(beta * gain).mean()

ref_c, ref_r = torch.tensor([-20.0]), torch.tensor([-18.0])
print(round(dpo_loss(ref_c, ref_r, ref_c, ref_r).item(), 2))
print(round(dpo_loss(ref_c + 2, ref_r - 3, ref_c, ref_r).item(), 2))

pi_c, pi_r = ref_c.clone().requires_grad_(), ref_r.clone().requires_grad_()
dpo_loss(pi_c, pi_r, ref_c, ref_r).backward()
print(pi_c.grad.item() < 0, pi_r.grad.item() > 0)
```
```out
0.69
0.47
True True
```

The last line: gradient descent goes against the gradient. So it raises the chosen answer (negative gradient) and lowers the rejected one.

`logsigmoid` instead of `log(sigmoid(x))`, because the second one breaks when sigmoid becomes 0.
