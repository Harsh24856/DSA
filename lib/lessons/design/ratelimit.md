One customer has a bug in their script. It calls your API 5,000 times per second. All **other** customers now wait. A rate limiter is the doorman who says: "You have had enough for this minute." We will build one. First three small habits that make an API good.

## A good API in four lines

- **Nouns** in the address: `GET /orders/17`, not `/getOrder?id=17`.
- **Honest codes:** 201 created, 400 your mistake, 404 not there, 429 too many, 500 our mistake.
- **Pages by cursor:** `?after=order_17`, not `?page=500`. With page numbers, a new entry shifts everything and you see one twice.
- **An idempotency key** on everything that costs money. The same key twice is charged once.

## Four ways to count

:::
#### Fixed window
100 per minute, start again at each full minute.

Simple. But 100 at 12:00:59 and 100 at 12:01:00 are 200 in two seconds.
#### Sliding window
Count the last 60 seconds, always.

Exact. Costs more memory.
#### Token bucket
A bucket holds tokens, and new ones drip in. Each request takes one.

Allows short bursts. The most popular.
#### Leaky bucket
Requests go into a bucket and leave at a steady speed.

Protects a weak service behind it.
:::

## The token bucket by hand

The bucket holds 10, and 2 per second drip in. It starts full.

| Second | Requests | Tokens before | Allowed | Left |
| 0 | 12 | 10 | 10 | 0 |
| 1 | 3 | 2 | 2 | 0 |
| 2 | 0 | 2 | 0 | 2 |
| 3 | 3 | 4 | 3 | 1 |

A burst of 10 is fine, after that 2 per second. In the first minute at most 10 + 2 × 60 = 130.

We do not need a clock that drips. When a request comes, calculate how much **would have** dripped since the last one:

$$ \text{tokens} = \min(\text{capacity}, \; \text{tokens} + \text{rate} \times \Delta t) $$

!lab

```js
class Bucket {
  constructor(capacity, rate) { this.cap = capacity; this.rate = rate; this.tokens = capacity; this.last = 0; }
  allow(now) {
    this.tokens = Math.min(this.cap, this.tokens + (now - this.last) * this.rate);
    this.last = now;
    if (this.tokens < 1) return false;
    this.tokens -= 1;
    return true;
  }
}
const b = new Bucket(10, 2);
for (const [sec, n] of [[0, 12], [1, 3], [2, 0], [3, 3]]) {
  let ok = 0;
  for (let i = 0; i < n; i++) ok += b.allow(sec);
  console.log(`second ${sec}: ${ok} of ${n}`);
}
```
```out
second 0: 10 of 12
second 1: 2 of 3
second 2: 0 of 0
second 3: 3 of 3
```

## Ten servers, one limit

If every server counts alone, a client gets ten times the limit. So the bucket lives in **Redis**, and all ask there.

Now a race: server A reads "1 token left". Server B reads "1 token left". Both allow. That was one too many. Reading and writing must be **one** step nobody can come between. In Redis you do it with a small Lua script.

And if Redis is down? You must decide:

- **Fail open:** let everybody through. For normal reads.
- **Fail closed:** let nobody through. For expensive or dangerous things, such as login tries.

?? A client sends 100 requests at 12:00:59 and 100 at 12:01:00. The limit is 100 per minute. Which limiter lets all through?
* Fixed window
- Sliding window
- Token bucket with capacity 100 and slow refill
= The counter starts again at the full minute, so both halves count as separate.

## Tell the client

Answer **429** with `Retry-After: 12`. A good client then waits. Without it, it tries again at once, and you made things worse.

## What to remember for interviews

"A token bucket per API key, stored in Redis, changed by one atomic script, checked at the gateway. Too much gives 429 with Retry-After. If Redis is down, reads fail open and logins fail closed."
