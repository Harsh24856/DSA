An advertiser pays 10 rupees per click. You count a million clicks a day for him. If you count 1% too many, he pays 100,000 rupees too much, **every day**. So here it is not enough to be fast. We must be right, on a stream that never stops.

## What do we want to know?

- Clicks per ad, per minute.
- The 100 most clicked ads of the last minutes.

Numbers: 1 billion clicks a day, about 11,600 per second, five times that at peak.

## Why not simply `COUNT(*)`?

Because a billion rows take minutes, and the dashboard asks all the time. So we count **while** they come in, and save only the results.

By hand:

| Click arrives | Ad | Minute 12:00 |
| 12:00:05 | A | A: 1 |
| 12:00:20 | B | A: 1, B: 1 |
| 12:00:41 | A | A: 2, B: 1 |

At the end of the minute we write two rows and not three. With a thousand clicks per ad and minute, a thousand times fewer.

!flow

And we keep the **raw** clicks as well, in cheap storage. Why, you will see at the end.

## Problem 1: which time?

A click happens at 12:00:58. The phone is in a tunnel. It arrives at 12:02:10. Which minute?

- by arrival: 12:02. Easy, and wrong.
- by event: 12:00. Right. But that minute is already closed!

So we wait a little. A **watermark** says: "I believe that everything before 12:00 has arrived." For example 15 seconds behind. Longer waiting is more exact, and later. What arrives even later is corrected at night.

## Problem 2: exactly once

The counting machine crashes. It starts again and reads the last clicks from Kafka again. Counted twice!

The idea: save the **result** and the **position in Kafka** together, in one transaction. "A has 2 clicks, and I have read up to offset 4711." Either both are saved or none. After the crash, go on at 4711.

> Exactly once is not magic. It is "result and position saved together".

And if the phone itself sends twice? Each click has an id. Seen in the last minutes? Ignore.

## Problem 3: the famous ad

We split by ad id, so all clicks of an ad go to one machine. During the World Cup final one ad gets 100 times more than the others. This machine is drowning.

Split it: `ad7#1`, `ad7#2`, `ad7#3`, chosen at random. Three machines count, a last step adds up.

?? Why count by event time and not by arrival time?
* A late click must be charged to the minute it happened
- It is faster
- Clocks on phones are more exact
= Networks delay events. The bill has to show when people clicked, not when we noticed.

## The top 100

Each machine sends its own best 100, and one more step merges the lists. Is that correct? Yes, because each ad is counted completely on one machine, so a global winner is also in the list of its own machine.

## Problem 4: trust is good

At night, a slow and simple job counts all the raw clicks of the day again. Is the result the same as the stream's? This is **reconciliation**. Small difference: correct it. Large difference: alarm, there is a bug.

That is why we kept the raw data. With it, you can also repair a week of wrong counting.

## What to remember for interviews

"Kafka, then a stream job that counts in one-minute windows by event time with a watermark. Results and offsets are saved together. Hot ads are split. Raw events are kept, and a nightly batch checks everything." As soon as money is involved, say **reconciliation**.
