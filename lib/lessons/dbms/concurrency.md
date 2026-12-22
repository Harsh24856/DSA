One counter, one clerk: everything goes in order, but the queue is long. Ten clerks: fast, but two of them may write on the same form. A database has hundreds of clerks. How do we get speed **without** chaos?

## What are we aiming for?

If all transactions ran one after the other, everything would be right. This is a **serial** schedule. Right, but slow.

So we mix them, and demand only one thing: the result must be **as if** they had run one after the other, in some order. That is **serializable**.

## When does the order matter?

Two operations **conflict** if all three are true:

- they are from different transactions
- they touch the same thing
- at least one is a **write**

Two people reading the same page do not disturb each other. As soon as one writes, the order matters.

| T1 | T2 | Conflict? |
| read A | read A | no |
| read A | write A | yes |
| write A | write A | yes |
| write A | write B | no, different things |

!flow

## The test with the arrows

For every conflict, draw an arrow from the one who was **first** to the one who came later. Then look: is there a circle?

Example 1: T1 reads A, T1 writes A, T2 reads A, T2 writes A. All arrows go from T1 to T2. No circle: it is the same as T1, then T2.

Example 2: T1 reads A, T2 writes A, T1 writes A.

1. T1 reads A before T2 writes A: arrow T1 → T2.
2. T2 writes A before T1 writes A: arrow T2 → T1.

A circle! T1 would have to be before T2 **and** after it. Not serializable.

!diagram

> No circle, no problem.

?? T1 writes A. T2 reads A. T2 writes B. T1 reads B. Is it serializable?
* No, there is an arrow in both directions
- Yes, they touch different things
- Yes, T1 began first
= On A the arrow goes from T1 to T2. On B it goes from T2 to T1. A circle.

## How to get it: locks

Before touching something, take a lock:

- **Shared** lock for reading: many at once.
- **Exclusive** lock for writing: only one, and no readers.

That alone is not enough. If you give a lock back and then take another one, somebody can slip in between. So the rule of **two-phase locking (2PL)**:

1. Growing: only take locks, give none back.
2. Shrinking: only give back, take none any more.

As soon as you have given back the first one, you may not take a new one.

**Strict 2PL** keeps the write locks until COMMIT. So nobody reads something that may still be taken back. This is what real databases do.

### The price

With locks, two can wait for each other: a deadlock. 2PL does **not** prevent it. The database notices the circle, throws one transaction out, and you must repeat it.

## The other way: keep old versions

With locks, readers wait for writers. Annoying, because most people only read.

**MVCC** has a different idea: the writer does not overwrite. It writes a **new version** next to the old one. The reader continues to see the old one, a photo from the moment it started.

> Readers do not block writers, writers do not block readers.

PostgreSQL and MySQL work this way. The price: old versions take up space and must be cleaned up some time.

## Careful or brave?

:::
#### Pessimistic
"There will surely be trouble." First lock, then work. Good if many fight for the same thing, the last concert ticket for example.
#### Optimistic
"It will go well." Work without a lock, and check at the end if somebody changed it. If yes, start again. Good if conflicts are rare.
:::

The optimistic way with a version number: `UPDATE item SET stock = 4, version = 8 WHERE id = 1 AND version = 7`. If 0 rows were changed, somebody was faster.

## Simply remember

- Serializable: as if one after the other.
- Conflict: same thing, different transactions, one of them writes.
- 2PL: first only take, then only give back. MVCC: keep old versions for the readers.
