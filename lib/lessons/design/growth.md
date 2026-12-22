Every big system was once one machine under a desk. In this lesson we start there, and grow. At each step something breaks, we repair exactly that, and the next thing breaks. If you know this story, you can **explain** every box in a big architecture, because you know what went wrong before it was there.

## Step 0: one server

Web app, database and files, all on one machine. DNS sends people to its address.

For 100 users this is **perfect**. Say so in the interview. But if it dies, everything dies.

## Step 1: split the database off

The web code wants CPU, the database wants memory and disk. On one machine they fight. Separated, each can grow in its own way.

## Step 2: more web servers, a load balancer

One web server is full. Buy a second one. Who decides where a visitor goes? The **load balancer**. If a server dies, it simply stops sending people there.

What it fixed: capacity and failure of web servers. What is still alone: the database.

## Step 3: copies of the database

One **primary** takes all writes. It sends them to **replicas**, and those answer reads. Most sites read ten times more than they write, so this helps a lot.

The price: a replica is a little behind. You change your name, reload, and see the old one. That is **replication lag**.

## Step 4: cache and CDN

The same popular items are read again and again. Keep them in memory: a **cache**. Pictures and videos go to a **CDN**, servers all over the world, so a user in Delhi loads them from Delhi.

The price: the cache can be out of date.

## Step 5: stateless web servers

You log in on server 1. The next click lands on server 2, and it does not know you. So put the sessions into a shared store. Now **any** server can serve **anyone**, and you can add and remove servers as you like.

## Step 6: queues

Somebody uploads a photo and we make five sizes. Should they wait? No. Write "resize photo 17" on a list, say "thank you", and let **workers** do it. The list is a **queue**.

## Step 7: shard the database

Copies help with reads. But all writes still go to one primary. When that is full, split the **data**: users A to M here, N to Z there. That is **sharding**, and it is the hardest step. So it comes last.

Press play and watch it grow:

!flow

## The whole table

| Problem | Repair | New price |
| CPU and database fight | separate machines | network between them |
| Web server full | load balancer, more servers | must be stateless |
| Too many reads | replicas | lag |
| Same reads again | cache, CDN | old data |
| Slow work in a request | queue | finished "soon", not now |
| Too many writes | sharding | joins across shards |

> Never add a box before its problem exists. That is what the interviewer is checking.

?? Reads are fine, but the primary cannot keep up with writes. What helps?
* Sharding
- More replicas
- A CDN
= Replicas only take reads. Every write still goes to the primary, unless you split the data.

## What to remember for interviews

One server, then split the database, load balancer, replicas, cache and CDN, stateless, queue, shards. For each step say three things: what broke, what I add, what it costs me.
