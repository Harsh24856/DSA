A normal program that breaks throws an error. A model that breaks answers politely, quickly, and wrongly. No alarm rings. So in production we need two habits: **see everything**, and **change things slowly**.

## Trace every request

A trace is the diary of one request. Each step is a **span**: what went in, what came out, how long, how many tokens.

| Span | Time | Tokens |
| search documents | 120 ms | |
| model call 1: choose tool | 600 ms | 1800 in, 40 out |
| run tool | 300 ms | |
| model call 2: write answer | 1500 ms | 2400 in, 350 out |

Together 120 + 600 + 300 + 1500 = 2520 ms. Now "it is slow" has an answer: the last call.

!fig s9-trace-spans

Save the versions too: which prompt, which model, which index. A trace without versions cannot be replayed.

> If you cannot replay a bad answer, you cannot fix it.

Traces contain what people typed. So remove personal data, and delete old ones.

## What belongs on the dashboard

| Signal | Why |
| TTFT and latency, p50 and **p95** | the average hides the slow ones |
| Errors, timeouts, refusals | something is broken |
| Tokens and cost **per user** | one loop can eat the budget |
| Quality of a sample, by a judge | the only alarm for wrong answers |
| Input length, languages | the users changed, not you |

The last one is **drift**. You changed nothing, and still it gets worse, because people suddenly ask other things.

## Changing a prompt is a release

A prompt is code. Put it in git, give it a number, review it. Then go up the stairs:

1. **Offline evals.** Your test cases, automatically on every change.
2. **Shadow.** The new version gets a copy of real questions, but nobody sees its answers.
3. **Canary.** 5% of the users get it. Watch.
4. **Everybody.** Slowly: 25, 50, 100%.

On every step: one switch that goes back **at once**.

!flow s9-canary

!mermaid 1

?? The new prompt is much better in your evals. What next?
* Shadow or a small canary
- Release to everybody
- Delete the old prompt
= Your test cases are not your users. A small share shows you what you did not think of.

## How long must a canary run?

To see a small change you need many cases. A rule of thumb per group, for a rate $p$ and a change $d$:

$$ n \approx \frac{16 \, p (1 - p)}{d^2} $$

By hand: 20% of the answers get a thumbs down, and you want to notice 2 points. n = 16 × 0.2 × 0.8 / 0.0004 = 6400 per group. If the canary is 5% of 10,000 requests a day, that is 500 a day, so 6400 / 500 = 12.8 days. For a difference of 5 points: 1024, two days.

!play s9-rollout

So look at the loud signals (errors, latency) after minutes, and give the quiet ones (quality) their time.

## Build it

```python run
import hashlib, time

def bucket(user, share):                      # the same user always gets the same version
    h = int(hashlib.sha256(user.encode()).hexdigest(), 16) % 100
    return "new" if h < share else "old"

users = [f"u{i}" for i in range(10_000)]
at5 = {u for u in users if bucket(u, 5) == "new"}
at25 = {u for u in users if bucket(u, 25) == "new"}
print("about 5%:", abs(len(at5) / 10_000 - 0.05) < 0.01, " nobody drops out:", at5 <= at25)

def p95(xs): return sorted(xs)[int(0.95 * len(xs))]
lat = [500] * 90 + [6000] * 10
print("average", sum(lat) / len(lat), "p95", p95(lat))

def needed(p, d): return round(16 * p * (1 - p) / d ** 2)
print(needed(0.2, 0.02), needed(0.2, 0.05))
```
```out
about 5%: True  nobody drops out: True
average 1050.0 p95 6000
6400 1024
```

The average says one second, "all fine". One user in ten waits six.

Two details in `bucket`: a user does not jump between versions, and everyone who had the new version at 5% still has it at 25%.

## Close the circle

Every bad answer in production goes into your eval set ([[evals-judge]]). Next time, step 1 catches it. That circle is what "improving an AI product" really means.
