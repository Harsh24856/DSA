"Your parcel is here." A small message on your phone. Behind it stand Apple, Google, a mail service and an SMS company, none of them under your control. The system looks easy until, one night, it sends the same message four times to a million people at 3 o'clock.

## What must it do?

- Push, SMS, mail.
- Ask: does this person **want** it?
- Never twice, and if possible never lost.
- Bursts: a big sale sends millions in minutes.

Numbers: 10 million push a day are only 116 per second on average. But the burst is what counts. So we need something that takes bursts, and you know what that is: a queue ([[queues]]).

## The way of one message

1. A service says: "order 17 was sent, tell user 5".
2. Have we done this already? (idempotency key)
3. Does the user want it? Which address? What language?
4. Has he had too many today?
5. Fill in the text template.
6. Put it in the queue of its **channel**.
7. A worker sends it to Apple, Google, or the SMS company, and writes down the result.

!flow

## Why one queue per channel?

The SMS company is slow today. With one common queue, the SMS stand in front and the push messages behind them wait. With separate queues, only SMS is late.

For the same reason: **important** and **unimportant** apart. A login code must arrive in 5 seconds. "New shoes!" can wait.

## Not twice

Where could a double come from? The order service did not get our answer and calls again. Or a worker sent it and died before the ack.

Fix: each event has a key, for example `order-17-sent`. We save it **before** we put it in the queue. If it exists already, we do nothing.

> You can get "at least once" and "remember what you did". Together it looks like "exactly once".

A tiny gap remains: a worker dies exactly between sending and writing it down. Then it is sent twice. Say so. For a push that is fine.

## When sending fails

| Answer | What it means | What we do |
| Timeout, 500 | it is their problem, now | retry, 1, 2, 4 minutes |
| 429 | too fast | slow down |
| "Token unknown" | app was deleted | **delete** the token, never again |

The last one is often forgotten. Without cleaning, you talk to a million dead phones each day.

?? The SMS provider is down. What happens to push messages?
* Nothing, they have their own queue and workers
- They wait
- They are lost
= Separate queues per channel keep one broken provider from blocking the others.

## Respect people

- **Settings** per type: orders yes, advertising no. And check them at the moment of **sending**.
- **Quiet hours** in the user's own time zone. At 3 o'clock, a scheduler holds it until 9.
- **Limit:** at most 3 advertisements a day.
- **Bundle:** not "Ana likes it", "Ben likes it", but "Ana and 12 others like it".

Annoy people, and they switch off **everything**, also the important ones.

## Do you know whether it arrived?

Each message has a state: created, queued, sent, delivered, opened. Count them. When suddenly only 60% are delivered, an alarm should ring.

## What to remember for interviews

"Check the key, the settings and the limits, then one queue per channel, with a fast lane for login codes. Workers retry with backoff, dead tokens are removed." The interesting sentence is about what happens when something goes **wrong**.
