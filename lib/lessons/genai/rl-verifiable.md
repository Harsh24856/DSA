In [[preference-tuning]] people said which answer is better. For taste that is the only way. But "What is 17 × 23?" needs no vote. A **program** can check it. That small difference opened the door to today's reasoning models.

## A checker instead of a judge

| Task | Checker |
| Maths | compare with the known result |
| Code | run the unit tests |
| Format | does it parse? |

The reward is 1 or 0. It is cheap, it never gets tired, and it cannot be flattered. We call it a **verifiable reward**.

## Learning from your own attempts

We do not show the model a solution. We let it **try**, many times, and strengthen what worked. Like practising free throws: nobody explains every muscle, you just repeat what went in.

The question is only: how strongly should each attempt push?

## GRPO: compare with your brothers

Take one question. Let the model write a **group** of answers, say 4. Check them:

| Answer | Reward |
| A | 1 |
| B | 0 |
| C | 0 |
| D | 1 |

The average is 0.5. An answer **above** the average should become more likely, one **below** less likely:

$$ A_i = \frac{r_i - \text{mean}(r)}{\text{std}(r)} $$

The spread here is 0.5. So A and D get (1 - 0.5) / 0.5 = 1, and B and C get (0 - 0.5) / 0.5 = -1.

This number is the **advantage**. "Group Relative Policy Optimization" is just that sentence in capital letters.

!fig s5-grpo-group

!flow g-grpo

### Why subtract the mean?

A reward of 1 on an easy question is nothing special if all answers were right. A reward of 1 where the others failed is gold. The mean tells the two apart. PPO needs a whole extra network (the value model) to guess this mean. GRPO simply measures it in the group, and saves that network.

### When it learns nothing

All 4 right: all advantages are 0. All 4 wrong: also 0. **Too easy and too hard questions teach nothing.** You want questions that the model solves sometimes.

!play s5-grpo-group

?? All 8 answers to a question are wrong. What does GRPO learn from it?
* Nothing, all advantages are 0
- To avoid all 8 answers
- It lowers the learning rate
= Every reward equals the group mean, so no answer is pushed up or down.

## Small steps

One lucky group should not turn the model upside down. Two brakes, both known from PPO:

- **Clipping:** the probability of an answer may change only by about 20% per update.
- **KL term:** stay close to a reference model, as before.

$$ L = -\min\left( \rho A, \; \text{clip}(\rho, 0.8, 1.2) A \right), \qquad \rho = \frac{\pi_{new}(y)}{\pi_{old}(y)} $$

## What appears by itself

Nobody told the model to think long. But longer attempts with checking were right more often, so they were strengthened. After a while the model writes "wait, let me check that again" on its own. We meet the result later in [[reasoning-models]].

And the danger: it will use every hole in the checker. If the tests only look at one input, it will hard-code that input. **Your checker is your specification.**

## Build it

```python run
import numpy as np

def advantages(r):
    r = np.array(r, float)
    return (r - r.mean()) / (r.std() + 1e-8)

print(np.round(advantages([1, 0, 0, 1]), 2))
print(np.round(advantages([1, 0, 0, 0]), 2))
print(np.round(advantages([1, 1, 1, 1]), 2))

# a tiny model: 4 possible answers, only number 2 is right
rng = np.random.default_rng(0)
logits = np.zeros(4)
for step in range(200):
    p = np.exp(logits) / np.exp(logits).sum()
    group = rng.choice(4, size=8, p=p)
    for a, adv in zip(group, advantages(group == 2)):
        logits += 0.05 * adv * (np.eye(4)[a] - p)      # push up or down
p = np.exp(logits) / np.exp(logits).sum()
print(p[2] > 0.9)
```
```out
[ 1. -1. -1.  1.]
[ 1.73 -0.58 -0.58 -0.58]
[0. 0. 0. 0.]
True
```

It started with a 25% chance of the right answer and ended above 90%. No one ever showed it the solution.
