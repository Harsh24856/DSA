Disks break. Cables are cut by diggers. Somebody releases a bug on Friday evening. You cannot stop that. But you can decide what happens **next**: a small part is missing for a minute, or the whole site is down. This lesson is about building for the bad day.

## What does 99.9% mean?

| Availability | Down per year |
| 99% | 3.65 days |
| 99.9% | 8.8 hours |
| 99.99% | 53 minutes |
| 99.999% | 5 minutes |

Each nine costs about ten times more. So ask first: which one do we need?

### Chains and pairs

If **all** must work, multiply. Three services with 99.9%:

$$ 0.999^3 \approx 0.997 $$

More parts in a row, worse result. If **one of two** is enough, multiply the failures. Two copies with 99%: both fail in 0.01 × 0.01 = 0.0001 of the time. So 99.99%.

> In a row it gets worse, side by side it gets better.

!lab

That only holds if they fail **independently**. Two copies on the same power cable, or with the same bug, are one copy.

## Slow is worse than dead

If a service is dead, you get an error at once. If it is **slow**, every caller stands there and waits. All your threads wait. Now **you** are slow, and those who call you wait as well. The whole house falls, because of one slow recommendation service. This is a **cascading failure**.

Four tools, in the order in which you should add them:

### Timeout

Never wait for ever. If answers normally come in 50 ms, stop after 500.

### Retry, but politely

Many errors are gone after a moment. But:

- wait longer each time: 1, 2, 4 seconds (**backoff**)
- and a bit randomly (**jitter**), so that not all come back together
- at most 2 or 3 times
- only if doing it twice is harmless

What happens without limits: three layers, each tries 3 times. One click becomes 3 × 3 × 3 = 27 calls to a service that is already on its knees. A **retry storm**.

### Circuit breaker

Like the fuse at home. It counts failures.

- **Closed:** all normal.
- Too many failures: **open**. Do not even try, fail at once. The sick service gets rest.
- After 30 seconds: **half-open**. Let one through. Works? Close. Fails? Open again.

### Fallback

The recommendations are down. Show a fixed list of popular items. Nobody notices. The shop still sells.

?? A payment call timed out. Retry?
* Only with an idempotency key
- Always, at once
- Never
= A timeout does not tell you whether it worked. With a key, the second try cannot charge twice.

## Copies in different places

- **Active-passive:** one works, one waits. Simple, but the switch takes a moment, and does the waiting one really work? Test it.
- **Active-active:** both work all the time. No switch, but both must have the data.

Put them in different availability zones, which are separate buildings with separate power.

And **bulkheads**, as on a ship: give each dependency its own small pool of connections. If one is flooded, the others stay dry.

## What to remember for interviews

"Every call has a timeout. Retries back off with jitter, at most three, only when safe. A circuit breaker protects a sick service, and the page still loads without recommendations." Then name your single points of failure yourself, before they ask.
