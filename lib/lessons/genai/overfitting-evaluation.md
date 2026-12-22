You can now push the training loss as low as you like. Here is the uncomfortable question: **does a low training loss mean the model is good?** No. This lesson is about how to find out honestly.

## Memorising is not learning

A student gets last year's paper with the answers and learns it by heart. They score 100 on last year's paper. On this year's paper they fail.

A model does the same. If it has enough knobs, it can bend through every training point, including the random noise in each one. That is **overfitting**.

| | Error on training data | Error on new data | What it means |
| Underfitting | high | high | too simple, it missed the pattern |
| Good fit | low | low | it learned the pattern |
| Overfitting | very low | high | it learned the noise |

> Never look at one number. Look at the **gap** between training error and validation error.

Raise the degree of the curve and watch it start to wiggle:

!play s1-degree

!fig s1-curves

The training error only ever goes down. The validation error goes down and then **up**. The bottom of that second curve is the model you want.

## Three piles of data

So we need data the model has not seen. In fact we need two such piles.

:::
#### Train, 80%
The model learns its weights here.
#### Validation, 10%
**You** choose here: which degree, which learning rate, when to stop.
#### Test, 10%
Opened once, at the very end. The honest score.
:::

Why not choose on the test set? Because if you try 50 settings and keep the one with the best test score, you have fitted the test set too, just with your own hands.

!flow s1-split

## Fixing it

| Problem | What to try |
| Underfitting | a bigger model, more features, train longer |
| Overfitting | more data, a simpler model, weight decay, early stopping |

**Weight decay (L2)** adds the size of the weights to the loss, so a big weight has to earn its place:

$$ L_{\text{total}} = L + \lambda \sum w^2 $$

**Early stopping** is even simpler: save the model whenever validation loss improves, and stop when it has not improved for a while.

## When accuracy lies

1000 emails, 10 are spam. A "model" that always answers "not spam" is right 990 times: **99% accuracy**, and completely useless.

So we count four things:

| | It is spam | It is fine |
| Model says spam | TP, caught | FP, a good mail lost |
| Model says fine | FN, slipped through | TN |

$$ \text{precision} = \frac{TP}{TP + FP} \qquad\qquad \text{recall} = \frac{TP}{TP + FN} $$

- **Precision:** when it says spam, how often is it right?
- **Recall:** of all the spam, how much did it find?

By hand: the filter flags 10 emails, 8 of them really spam, and there were 16 spam emails in all.

- precision = 8 / 10 = 0.8
- recall = 8 / 16 = 0.5

It is careful, but it misses half. **F1** joins the two into one number, and it is only high when both are:

$$ F_1 = \frac{2 P R}{P + R} = \frac{2 \times 0.8 \times 0.5}{0.8 + 0.5} \approx 0.62 $$

### The threshold decides

A model gives a score, such as 0.73. **You** decide above which score to say yes. Raise the bar: fewer false alarms, more misses. Lower it: the opposite.

!play s1-threshold

Which side do you want? Ask what each mistake costs. Losing a real email is worse than seeing spam, so a spam filter wants precision. Missing a tumour is worse than one extra scan, so a cancer screen wants recall.

## Build it from scratch

```python run
import numpy as np

y    = np.array([1, 1, 1, 0, 1, 0, 0, 0])                    # truth
s    = np.array([.9, .8, .7, .6, .4, .3, .2, .1])            # scores

def report(t):
    p = s >= t
    tp, fp, fn = np.sum(p & (y == 1)), np.sum(p & (y == 0)), np.sum(~p & (y == 1))
    pr, rc = tp / (tp + fp), tp / (tp + fn)
    print(t, "precision", round(pr, 2), "recall", round(rc, 2), "F1", round(2 * pr * rc / (pr + rc), 2))

for t in (0.35, 0.5, 0.75):
    report(t)
```
```out
0.35 precision 0.8 recall 1.0 F1 0.89
0.5 precision 0.75 recall 0.75 F1 0.75
0.75 precision 1.0 recall 0.5 F1 0.67
```

Same model, same scores. Only the threshold moved.

In scikit-learn you will write `precision_score(y, p)`, `recall_score(y, p)` and `f1_score(y, p)`. In PyTorch, validation is the training loop with two changes: `model.eval()` and `with torch.no_grad():`.

?? Training accuracy 99%, validation accuracy 71%. What is happening?
* Overfitting
- Underfitting
- The learning rate is too small
= Low error on data it saw and high error on data it did not see: it memorised.
