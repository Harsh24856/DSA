With normal code you write `assert add(2, 2) == 4`. With a model, the same question gives a different text every time, and "good" is not one exact string. So how do you test? This lesson is the answer, and it is what separates a demo from a product.

## An eval is a small exam

1. A list of real inputs.
2. For each one, what a **good** answer must fulfil.
3. A grader that says pass or fail.
4. One number at the end.

Start with 20 to 50 cases. Every bug a user reports becomes a new case. After half a year you have a treasure no competitor can copy.

## Who grades? Always the cheapest that works

| Grader | Good for | Problem |
| Code | JSON valid? number right? tests pass? | only for things code can see |
| Comparison with a reference | short facts | other wording fails |
| An LLM as judge | tone, helpfulness, faithfulness | has its own faults |
| People | the truth | slow, expensive |

> If code can check it, never ask a model.

For code generation there is a nice metric: **pass@k**, the chance that at least one of $k$ attempts passes the tests. If one attempt passes with 30%, then pass@3 is $1 - 0.7^3 = 0.66$.

## The LLM as a judge

You give a strong model the question, the answer and a clear rule, and ask: pass or fail? It works, but know its habits:

- **Position:** in a comparison it likes the first one more.
- **Length:** longer looks better.
- **Family:** it likes texts that sound like itself.
- **Kindness:** it says "good" too often.

What to do: show each pair **twice**, in both orders, and count a win only if both agree. Ask for pass or fail instead of 1 to 10. Ask for the reason **before** the verdict.

### Can you trust it? Kappa

Let a person and the judge grade the same 100 answers. They agree on 85. Sounds good? Careful. If almost everything is "good", two **blind** graders agree often too. **Cohen's kappa** removes that luck:

$$ \kappa = \frac{p_o - p_e}{1 - p_e} $$

- $p_o$: how often they really agree
- $p_e$: how often they would agree by chance

By hand: both say "good" in 80% of the cases. By chance they agree 0.8 × 0.8 + 0.2 × 0.2 = 0.68. So kappa is 0.17 / 0.32, about 0.53. Only medium. 85% was mostly luck.

!flow g-kappa

Above 0.6 is usable, above 0.8 is very good.

## Is the new version better?

78% before, 82% now. Is it real or noise? It depends on **how many** cases:

!fig s6-ci-bars

On 200 cases it can be luck. On 2000 it is clear. One trick makes small sets stronger: compare **case by case**. Do not ask "82 against 78?". Ask: which cases changed? If 10 became right and 2 became wrong, that tells you more than two averages.

!lab significance

?? Two prompts score 80% and 83% on 60 cases. What do you say?
* The difference may be chance
- The second is better
- The first is better
= The uncertainty on 60 cases is about 10 points, much more than the 3 you see.

## Build it

```python run
import math

def kappa(a, b):
    n = len(a)
    po = sum(x == y for x, y in zip(a, b)) / n
    pa, pb = sum(a) / n, sum(b) / n
    pe = pa * pb + (1 - pa) * (1 - pb)
    return (po - pe) / (1 - pe)

human = [1] * 80 + [0] * 20
judge = [1] * 72 + [0] * 8 + [1] * 8 + [0] * 12         # agrees on 72 + 12
print(sum(x == y for x, y in zip(human, judge)) / 100, round(kappa(human, judge), 2))
always_good = [1] * 100
print(sum(x == y for x, y in zip(human, always_good)) / 100, round(kappa(human, always_good), 2))

def sign_test(better, worse):                             # only the cases that changed
    n = better + worse
    return min(1, 2 * sum(math.comb(n, i) for i in range(max(better, worse), n + 1)) / 2 ** n)
print(round(sign_test(10, 2), 3), round(sign_test(7, 5), 3))
```
```out
0.84 0.5
0.8 0.0
0.039 0.774
```

Look at the second line. A judge that **always** says "good" agrees with the human 80% of the time. Kappa sees through it: 0.

Last line: 10 better and 2 worse happens by luck in only 4% of the cases, so it is probably real. 7 against 5 is nothing.

## Traps

- **Teaching to the test.** If you look at the same 50 cases every day, you will fit them. Keep some hidden.
- **Contamination.** Public benchmarks are in the training data of new models. Your own cases are not.
- **One big average.** Tag your cases, and look at each group. "+2 points" can hide that Hindi got 15 points worse.
