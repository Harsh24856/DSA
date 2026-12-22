Your shop runs on one database. Then comes the big sale. The machine is at 100%. You buy a bigger one. At the next sale it is full again, and there is no bigger one any more. Now you need **several** machines.

## Two different problems

Ask first: what exactly is full?

:::
#### Too much reading
Thousands look at products. Make **copies**, and distribute the readers. That is **replication**.
#### Too much writing, or too much data
Copies do not help here, because every write must go to every copy. **Split** the data. That is **sharding**.
:::

## Replication: copies

One machine is the **leader**. All writes go there. It passes them on to the **followers**. Reading is possible everywhere.

!flow

Extra benefit: if the leader dies, a follower takes over.

### Wait or not?

:::
#### Synchronous
The leader waits until a follower has it too. Nothing is lost, but every write is slower.
#### Asynchronous
The leader says "done" at once and sends it later. Fast. But if it dies in this moment, the last writes are lost.
:::

### The strange effect

You change your profile picture and reload the page. The old picture! Your write went to the leader, your read to a follower that is half a second behind. This is **replication lag**.

Medicine: for a few seconds after a write, let this user read from the leader.

## Sharding: splitting

Users 1 to 1 million on machine A, the next million on machine B. Each part is a **shard**. Now writing is distributed too.

!diagram

The important question is: split by **what**? This is the **shard key**.

| Key | Problem |
| country | India is huge, Malta is empty |
| date | all new orders hit the newest shard |
| hash of user_id | evenly spread, and one user's data is together |

A good key has many values, spreads evenly, and fits your most common question. If you always ask "the orders of this user", split by user.

### The price

- A question about all users must go to all shards.
- A join over two shards is painful.
- A transaction over two shards too.

> Shard as late as possible. First indexes, then a cache, then copies, and only then split.

?? A news site: a few authors write, millions read. The database is full. What first?
* Read replicas (and a cache)
- Sharding by article
- Sharding by author
= The problem is reading. Copies solve it, without the pain of sharding.

## CAP: when the cable breaks

Two machines, and the network between them breaks. A customer writes on the left. Another one asks on the right. The right one has two possibilities:

- **C, consistent:** "I cannot answer now, I might be outdated."
- **A, available:** it answers, perhaps with an old value.

Both at the same time is not possible. This is the **CAP theorem**. The P (partition, the broken cable) is not a choice. Cables break.

- Bank: rather no answer than a wrong one. CP.
- Number of likes: rather an old number than an error. AP.

And as long as the cable is whole, you have both. CAP speaks only about the bad moment.

## Simply remember

- Reading full: copies. Writing or space full: split.
- A follower can be a little behind.
- The shard key decides everything.
- If the network breaks: right or reachable, choose one.
