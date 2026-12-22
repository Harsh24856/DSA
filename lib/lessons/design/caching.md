You have many stateless servers now ([[scaling]]). They all ask the same database, and mostly for the same things: the same famous profile, the same front page. The database works hard to give the same answer a million times. A **cache** remembers the answer.

## Why is it so much faster?

Memory is about a thousand times faster than disk, and a cache lookup is simple: give me the value for this key. No joins, no sorting.

You do the same. The phone number you use daily is in your head. The others are in the phone.

How much does it help? It depends on how often we find something there. That share is the **hit rate** $h$:

$$ t = h \cdot t_{\text{cache}} + (1 - h) \cdot t_{\text{database}} $$

Cache 1 ms, database 10 ms, hit rate 90%: 0.9 × 1 + 0.1 × 10 = 1.9 ms. And, often more important: the database gets only 10% of the reads.

| Hit rate | Average | The database gets |
| 0% | 10 ms | everything |
| 50% | 5.5 ms | half |
| 90% | 1.9 ms | a tenth |
| 99% | 1.09 ms | a hundredth |

From 90 to 99 looks small. For the database it is **ten times** less work.

!play

## The normal way: cache-aside

**Reading:**

1. Look into the cache.
2. Found (**hit**)? Return it.
3. Not found (**miss**)? Read the database, put it into the cache, return it.

**Writing:**

1. Write to the database.
2. **Delete** the key from the cache.

!flow

### Why delete and not update?

Two people change the same price at the same time. A writes 10, B writes 20. In the database B is last: 20. But the messages to the cache can overtake each other: first 20, then 10. Now the cache says 10, for hours.

If both only **delete**, the order does not matter. The next reader loads the truth.

> Write the database, then delete the key.

And always give a key an end date, a **TTL**. If a delete is ever lost, the mistake lives 5 minutes and not for ever.

## Other ways to write

| Way | How | Good | Bad |
| Cache-aside | app writes the DB, deletes the key | simple, the default | first read is slow |
| Write-through | write both together | always fresh | every write is slower |
| Write-back | write the cache, the DB later | very fast | a crash loses data |

## When the cache is full

Something must go. **LRU** throws out what was not used for the longest time. It is what you want in most cases. (You will build one yourself in the linked list patterns.)

## Three things that go wrong

### Stampede

A very popular key ends at 12:00:00. In that second 5,000 requests miss **together**, and all run to the database. It falls over.

Fix: only **one** may load, the others wait a moment for its result. Or refresh a little before the end.

### Hot key

One key gets half of all requests, a cricket final for example. All of them hit the one cache node that owns it. Fix: keep a copy for a few seconds in each web server's own memory.

### Asking for nothing

An attacker asks for user 999999999, who does not exist. Never in the cache, so always the database. Fix: cache the "does not exist" too, for a short time.

?? The database just restarted together with an empty cache. What is the danger?
* Every read is a miss and the database gets the full load
- Old data is shown
- The cache is too big
= A cold cache protects nobody. Warm it up, or let traffic back slowly.

## Where can a cache live?

In the browser, in the CDN, inside the web server, in a shared Redis. The closer to the user, the faster, and the harder to delete.

## What to remember for interviews

"Cache-aside in Redis with a TTL. Writes go to the database and delete the key. For very hot keys I add a short in-process cache, and only one request may reload an expired key." Then say what may be stale, and for how long that is all right.
