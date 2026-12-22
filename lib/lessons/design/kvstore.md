You have learned the parts: hashing, replication, quorums. Now we put them together into a real product. The whole interface is two lines, `put(key, value)` and `get(key)`. On one machine it is a hash map. So where is the difficulty? In the word **machines**.

## What must it do?

- Small values, under 10 KB.
- Billions of keys.
- Always answer, even when machines die.

The third point is a decision: we choose **availability** ([[consistency]]). We are building something like Dynamo or Cassandra, not a bank.

## How big?

1 billion keys of 1 KB are 1 TB. Three copies: 3 TB. A node with 0.5 TB usable: 3 / 0.5 = 6 nodes at least. So one machine is not enough, and we must split.

## Step 1: which node has my key?

Consistent hashing, with virtual nodes ([[data]]). Adding a machine moves only a few keys.

## Step 2: what if that node dies?

Do not only store the key on the next node clockwise, but on the next **three**. Three different real machines, and best in different buildings.

## Step 3: whom do we wait for?

N = 3, W = 2, R = 2. A write is done when two say yes. The node that receives your request does the asking. We call it the **coordinator**, and any node can play it. No boss, so nobody whose death stops everything.

!flow

## Step 4: two versions

During a network split, two people write the same key on different sides. Both copies are "newest". So each value carries a **vector clock**, a small list of who changed it how often:

- [A:2, B:1] against [A:1, B:1]: the first has seen everything the second has. It is newer.
- [A:2, B:1] against [A:1, B:2]: nobody is ahead. A **conflict**. Give both to the client, and let it merge.

## Step 5: a node is gone for ten minutes

- **Hinted handoff:** a neighbour takes its writes, with a note "belongs to C". When C returns, it gets them.
- And if it is gone for a day? Then compare the copies. Not key by key, that would be billions. A **Merkle tree** hashes blocks of keys, and hashes of hashes. Equal at the top: all equal. Different: go down only that branch.

How does everybody know who is dead? They **gossip**: each second, tell a random neighbour what you know. Like in a small town, soon everyone knows.

## Step 6: inside one node

How do we write fast? Never search a place on the disk. Always **append**.

1. Write to the commit log (survives a crash).
2. Write into a sorted table in memory.
3. When it is full, save it as one sorted file, an **SSTable**.

Reading: first memory, then the files, newest first. To avoid opening twenty files, each has a **Bloom filter** that says "surely not here" or "maybe".

A key was deleted? Files are never changed, so we write a **tombstone**, "this is dead". Compaction later merges the files and really removes it.

?? Why are writes in such a store so fast?
* They only append to a log and to memory
- They skip replication
- They compress the data
= No searching on disk. The sorting work is done later, in the background.

## Say what you gave up

| You get | You pay |
| always writable | conflicts that somebody must merge |
| fast writes | reads may look into several files |
| no boss | no transactions over several keys |

## What to remember for interviews

Ring, three copies, quorum 2 and 2, vector clocks for conflicts, hinted handoff for short failures, Merkle trees for long ones, append-only files on disk. Each of them answers one question: *what if ...?*
