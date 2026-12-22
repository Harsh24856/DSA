The web servers scale, the cache takes most of the reads ([[caching]]). One thing is still a single machine: the database. It has two problems, and people mix up the two answers. So let us keep them apart from the first minute.

## Two problems, two answers

:::
#### "What if it dies? What if too many read?"
**Replication:** several copies of the **same** data.
#### "What if it is too big, or too many write?"
**Sharding:** split the data. Each machine has a **different** part.
:::

A library: replication is three copies of the same book. Sharding is A to M in one building and N to Z in the other. Big systems do both: split into parts, and copy each part.

## Replication

One **leader** takes all writes. It sends each change to its **followers**. Everybody may read from followers.

When does the leader say "saved"?

| | Waits for followers? | Good | Bad |
| Synchronous | yes | nothing is lost | slower, stops if a follower hangs |
| Asynchronous | no | fast | the last writes are lost if the leader dies |

Common middle way: wait for **one** follower.

### The lag

You change your name and reload. The read goes to a follower that is half a second behind, and you see the old name. You think: it did not save! Fix: for a short time after **your** write, read **your** data from the leader.

## Sharding

Which row goes where? We choose a **shard key**, for example the user id, and a rule.

- **By range:** ids 1 to 1 million here, the next million there. Good for "all between X and Y". Bad: the newest users are the most active, and they are all in the last shard.
- **By hash:** hash(id) mod N. Spreads evenly. Range questions must ask everybody.

### The trap in "mod N"

4 servers. Key with hash 10: 10 mod 4 = 2, server 2. Now we add a fifth: 10 mod 5 = 0, server 0. It has to move. And so do most others:

| Hash | mod 4 | mod 5 | Moves? |
| 10 | 2 | 0 | yes |
| 11 | 3 | 1 | yes |
| 20 | 0 | 0 | no |
| 23 | 3 | 3 | no |
| 26 | 2 | 1 | yes |

Over many keys, about **80%** move. You wanted to add one machine and you move nearly the whole database.

## Consistent hashing

Draw a circle. Put the servers on it by their hash. Put the keys on it by their hash. A key belongs to the **next server clockwise**.

Now add a server. It lands somewhere on the circle and takes over only the piece just before it. Everybody else keeps their keys. With 5 servers that is about 1 / 5 = 0.2, so 20% instead of 80%.

One more trick: with few servers the pieces are very uneven. So put each server on the circle 100 times, at different places. These are **virtual nodes**.

!lab

?? You add a server to a consistent hashing ring. Which keys move?
* Only those in the piece the new server takes over
- All keys
- No keys
= The other servers still have the same next neighbour for their keys.

## What sharding costs

- **Joins** across shards: you must do them in your code.
- **Transactions** across shards: slow and hard.
- **A celebrity** makes one shard hot, however good your hash is.
- **Changing the shard key** later: a project of months.

So choose the key by this question: *by what do we almost always read?* For a chat it is the conversation, for a shop the customer.

> Shard as late as you can. A cache, replicas and a bigger machine carry you further than you think.

## What to remember for interviews

"I shard by user id with consistent hashing, so growth moves few keys. Each shard has a leader and two followers. Users read their own fresh writes from the leader." Replication for **reads and survival**, sharding for **writes and size**.
