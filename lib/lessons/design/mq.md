In [[queues]] you used a log like Kafka. Now the interviewer says: "Build it." It sounds frightening. But inside there is one very simple data structure, and you have used it since your first program: a file to which you only **append**.

## What must it do?

- Many producers write to a **topic**, for example "orders".
- Many groups read it, each at its own speed, even yesterday's messages.
- A million messages per second of 1 KB: 1 GB per second.
- Keep 7 days, three copies: 1 × 86400 × 7 × 3 = 1814400 GB, about 1,814 TB.

So: many machines, and disks, not memory.

## The log

Every message gets the next number, its **offset**.

| Offset | 0 | 1 | 2 | 3 | 4 |
| Message | A | B | C | D | E |

The reader remembers one number: "I am at 3". That is all. The broker does not need to know who has read what. To read again from yesterday, set the number back.

### Isn't disk slow?

Jumping around on a disk is slow. Writing **one after the other** is fast, hundreds of MB per second. The log never jumps. That is the secret of Kafka's speed, together with two tricks: send in **batches**, and let the operating system copy from disk to network directly.

## One log is not enough: partitions

One file lives on one machine. For a million messages per second we cut the topic into **partitions**, each its own log, spread over the brokers.

Which partition? hash(key). All messages of order 17 have the same key, so they land in the same partition, in order.

> Order is guaranteed inside one partition. Never across the whole topic.

!flow

## Many readers: consumer groups

Rule: inside a group, each partition belongs to exactly **one** consumer.

- 6 partitions, 3 consumers: 2 each.
- 6 partitions, 6 consumers: 1 each.
- 6 partitions, 8 consumers: 2 have nothing to do.

So the number of partitions is the limit of your parallel work. Choose generously at the start. When a consumer dies, its partitions are given to the others. This is a **rebalance**.

?? A topic has 4 partitions. You start 10 consumers in one group. How many work?
* 4
- 10
- 1
= A partition is read by only one consumer of the group. The other 6 wait as spares.

## What if a broker dies?

Each partition has a **leader** and followers on other machines. Producers choose how careful they are:

| acks | Waits for | Speed | Can lose data? |
| 0 | nobody | fastest | yes |
| 1 | the leader | fast | yes, if it dies before copying |
| all | all in-sync copies | slower | only if all die |

A copy that is too slow is taken out of the "in-sync" list, so it cannot hold everybody up.

## Pull, not push

Who decides the speed? If the broker pushes, a slow consumer drowns. Here the consumer **asks**: "give me what comes after 3, at most 1 MB". A slow one simply falls behind and catches up at night.

## When do you save the offset?

:::
#### Before the work
Crash in the middle: the message is never done. **At most once.**
#### After the work
Crash in the middle: it is done again. **At least once.** Take this one, and make the work idempotent.
:::

## What to remember for interviews

"A topic is split into partitions, each an append-only log with a leader and followers. The key picks the partition, so one order stays in order. Consumers pull and commit their offset after the work. `acks=all` for payments, `acks=1` for clicks."
