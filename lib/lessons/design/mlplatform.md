One team builds one model: a notebook, a script, a server. Now there are 30 teams. Each writes its own scripts, each calculates "orders of the last 7 days" a little differently, and nobody knows which model is running. A **platform** builds the boring parts once, for everybody.

## What does every model need?

1. Features.
2. Training.
3. A place where finished models lie.
4. Serving.
5. Someone who watches.

Most of the mistakes are in number 1. So we begin there.

## The feature store

The feature "orders in the last 7 days" is needed twice:

:::
#### Training (offline)
A million old examples. May take an hour. Files, SQL.
#### Use (online)
One user, now, in 5 ms. A key-value store.
:::

If two people write it twice, once in SQL and once in Java, small differences appear. One counts cancelled orders, the other does not. The model learns with one number and gets another. It becomes worse, and **nothing crashes**. This is **training-serving skew**, the most common silent bug in ML.

> One definition, two stores. That is the reason for a feature store.

Size: 200 million users × 50 features × 8 bytes is 80 GB, three copies 240 GB. In memory, on some machines.

### The trap with the time

You train: "did Ana buy on 5 March?" with "orders of the last 7 days". If you take the value of **today**, it contains the order of 5 March. The model sees the answer! Offline wonderful, in real life useless.

So for each example take the value **as it was at that moment**. It is called a point-in-time join. If a model is suspiciously good, look here first.

?? A fraud model has 99.9% offline and is useless live. What do you suspect first?
* A feature contains information from the future
- The model is too small
- The servers are too slow
= Leakage. The feature was calculated after the event it should predict.

## The model registry

A shelf for finished models. On each stands: which data, which code, which numbers, who built it, and is it running? So you can answer "why did it decide this in March?" and go back to the previous one **in a minute**.

## Letting it out

| Step | What it proves | Risk |
| Shadow | it runs, it is fast enough | none, nobody sees it |
| Canary, 1% | nothing breaks | small |
| A/B test | it is **better** | half of the users |
| Everybody | | the old one stays ready |

A model can be technically perfect and bad for the business. Only the A/B test shows that.

## Watching

A model does not break with an error message. The world moves away from it. We compare: how were the inputs in training, how are they today?

$$ PSI = \sum_i (\text{now}_i - \text{then}_i) \times \ln \frac{\text{now}_i}{\text{then}_i} $$

By hand, two groups, before 50% and 50%, now 70% and 30%:

- (0.7 - 0.5) × ln(1.4) = 0.067
- (0.3 - 0.5) × ln(0.6) = 0.102

Together about 0.17. Below 0.1 is quiet, above 0.25 is an alarm. So: keep an eye on it.

!play

```python run
import math
def psi(then, now): return sum((n - t) * math.log(n / t) for t, n in zip(then, now))
print(round(psi([0.5, 0.5], [0.7, 0.3]), 2), round(psi([0.5, 0.5], [0.5, 0.5]), 2), round(psi([0.5, 0.5], [0.85, 0.15]), 2))
```
```out
0.17 0.0 0.61
```

And before you call it "drift": often a colleague changed a field yesterday, and it is now always empty. So check simple things first: missing values, ranges.

## Do you need all this?

With one model: no. A script and a good friend are enough. A platform costs a team. It pays when the fifth team builds the same thing again. Say this, it shows judgement.

## What to remember for interviews

"One feature definition for both worlds, point-in-time joins against leakage, a registry with versions, shadow then canary then A/B, drift with PSI and simple checks." The two words they want to hear are **skew** and **leakage**.
