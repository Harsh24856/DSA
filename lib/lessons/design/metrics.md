It is 3 o'clock at night, the site is slow. Which of the 100,000 machines is it? Without numbers you are blind. A monitoring system collects them, keeps them, and **wakes you up**. Let us build one.

## What is a metric?

```text
cpu_usage{host="web-17", region="in"}  12:00:10  0.83
```

A name, some **labels**, a time, a value. One name with one set of labels over time is a **series**.

1,000 groups of 100 machines with 100 metrics each: 10 million series. A value every 10 seconds: 1 million values per second. Day and night.

And who reads? A few engineers and the alarm rules. So **writes, writes, writes**. That is unusual, and it shapes everything.

## Why not MySQL?

A row per value: 86 billion rows a day. And the typical question is "average of the last hour, per minute". Databases made for this (time-series databases) know two things:

1. New values always come at the **end**. So append.
2. Neighbours are **almost equal**.

### Watch the second one

Times: 12:00:10, 12:00:20, 12:00:30. Do not store the time. Store the distance: 10, 10, 10. Or even the change of the distance: 0, 0, 0. One bit each.

Values: 0.83, 0.83, 0.84. Store only what changed.

16 bytes become about 2. So 1 TB a day becomes about 170 GB.

## The way of a value

!flow

Why Kafka in the middle? If the database is down for ten minutes, we would lose exactly the ten minutes you will want to look at tomorrow.

### Who starts: pull or push?

:::
#### Pull
The collector asks each machine: "your numbers, please."

No answer? Then the machine is dead, and you know it for free. (Prometheus)
#### Push
Each machine sends.

Good for short jobs that are gone before anyone asks, and behind firewalls.
:::

## Forget on purpose

Nobody asks for the exact second eleven months ago. So:

| Age | Keep |
| 7 days | every value |
| 30 days | one per minute |
| 1 year | one per hour |

3,600 seconds with a value every 10: 360 values become 1. This is **downsampling**.

## The mistake that kills

Someone adds a label `user_id`. 10 million users, 10 million new series, for **one** metric. The memory of the database is full, and monitoring dies first.

> A label must have few possible values. Region, yes. User id, never. That belongs in the logs.

?? Which label is dangerous?
* The email address of the user
- The data centre
- The HTTP status code
= Every new value makes a new series. Emails have no upper limit.

## The alarm

"CPU above 90% **for 5 minutes**." The last part is important: a short peak is normal.

When 200 machines lose the network together, you do not want 200 messages. So the alert manager **groups** them into one, removes doubles, and decides: phone call or just chat.

And be strict: an alarm at night must mean "do something now". If people learn to ignore alarms, they will also ignore the real one. Watch what users feel (errors, latency), more than causes (CPU).

## What to remember for interviews

"Mostly writes. Collectors to Kafka to a time-series database, with delta compression and downsampling. Queries through a cache. Alert rules with a duration, then grouping." And warn about high cardinality before they ask.
