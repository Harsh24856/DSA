You know the trick "think step by step" ([[prompting-patterns]]). And you know how to train with a checker instead of a teacher ([[rl-verifiable]]). Put them together, and you get models that think **by themselves**, for as long as needed. These are the reasoning models.

## A second knob

For years there was one way to a better answer: a bigger model, trained longer. Now there is a second one: the same model, **more time per question**. That is called **test-time compute**.

| | Pay when | Pay |
| Bigger model | training, and on every token | always |
| More thinking | only on this question | only when needed |

A person does the same. 2 + 2 needs no thought. A proof needs an hour.

## What does it write while it thinks?

Before the answer it writes **thinking tokens**: a plan, a first try, "wait, that is wrong", a second try, a check. Nobody taught it these words. In training, attempts that checked themselves were right more often, and what was right was strengthened.

!flow s10-think

You pay for those tokens like for any others, and you wait for them. At 60 tokens per second, 3000 thinking tokens are 3000 / 60 = 50 seconds before the first word of the answer.

## Three ways to spend compute

:::
#### Think longer
One long attempt. Needs a model that was trained for it.
#### Vote
Many attempts, take the most common answer.
#### Check
Many attempts, a **program** picks one that passes.
:::

### When does voting help?

If wrong answers all agree with each other (yes or no questions), it depends on one number: is a single attempt right **more than half** the time?

- right 70%: with 5 votes 84%, with 15 votes 95%
- right 40%: with 5 votes 32%, and it gets **worse** with more

!fig s10-vote-curves

A crowd of people who are wrong becomes more sure of the wrong thing. (If the wrong answers are all different, the right one can win with less.)

!lab voting

### Why a checker beats everything

With a checker, **one** good attempt is enough:

$$ P = 1 - (1 - p)^n $$

Even at $p = 0.2$: ten attempts give 1 - 0.107 = 0.893. That is why code and maths moved so fast: there is something that can check.

?? One attempt is right 30% of the time, and unit tests exist. What do you do?
* Try several times and keep one that passes the tests
- Take a majority vote
- Raise the temperature
= Voting needs a strong single attempt. With tests, one success among many is enough.

## When not to use it

| Task | Thinking? |
| Sort an email, extract a date | no, just slow and expensive |
| Write a friendly answer | little |
| Hard bug, maths, a plan with many rules | yes |

Most APIs have a knob: effort, or a budget. Set it **per task**, and let your evals decide.

!mermaid 1

Prompts change too. Do not write "think step by step" for a reasoning model, it does that already. Give the goal, the limits, and what a good result looks like.

And careful: the visible thoughts are not always the real reason for the answer. They are a useful trace, not a proof.

## Build it

```python run
from math import comb

def vote(p, n):                      # wrong answers all agree
    return sum(comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(n // 2 + 1, n + 1))
def check(p, n): return 1 - (1 - p) ** n

for p in (0.7, 0.4):
    print(p, "vote", [round(vote(p, n), 2) for n in (1, 5, 15)], "checker", [round(check(p, n), 2) for n in (1, 5, 15)])
print(round(check(0.2, 10), 3), 3000 / 60)
```
```out
0.7 vote [0.7, 0.84, 0.95] checker [0.7, 1.0, 1.0]
0.4 vote [0.4, 0.32, 0.21] checker [0.4, 0.92, 1.0]
0.893 50.0
```

Look at the row for 0.4. The same model, the same 15 attempts: voting gives 21%, a checker nearly 100%.
