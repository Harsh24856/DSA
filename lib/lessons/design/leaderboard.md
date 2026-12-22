A game with 5 million players a day. Everybody wants two things: the **top 10**, and "**where am I?**". The first is easy. The second one breaks the normal database, and it is interesting to see why.

## Numbers

5 million players, 10 games each: 50 million results a day. About 579 per second, 2,894 at peak. Not frightening.

## The first try: SQL

```text
SELECT * FROM scores ORDER BY score DESC LIMIT 10;                      -- the top 10
SELECT COUNT(*) + 1 FROM scores WHERE score > 8300;                     -- my rank
```

With an index on `score`, the first is quick: walk ten steps at the end of the index.

The second one: you are number 2,417,338. The database **counts 2.4 million rows**. For you. And for the next one again.

> Finding the best is easy. Finding out **how many** are better is hard.

## The right data structure: a sorted set

Redis has one: every member with a score, always in order. Inside it is a **skip list**.

Imagine a railway. The slow train stops everywhere. Above it is a fast one that stops at every second station, above it an express. You take the express as far as you can, then the fast one, then the slow one.

And the trick for the rank: each piece of rail has a sign "this skips 512 stations". Add up the signs on your way, and you know your **number**.

| Question | Command | Steps |
| I won, plus 5 | `ZINCRBY board 5 ana` | about log n |
| Top 10 | `ZREVRANGE board 0 9` | about log n |
| My rank | `ZREVRANK board ana` | about log n |

With 25 million players log n is about 25. Not 25 million.

!flow

Does it fit? 25 million × about 26 bytes is 650 MB, in reality several times that. One machine, still.

?? Why is the rank of a player slow in SQL, even with an index on the score?
* It must count all entries above him
- The index is not sorted
- Scores change too often
= A normal index finds a place quickly, but it does not know how many entries lie before it.

## Is Redis the truth?

No. It is fast, but the results belong in a database too. If Redis dies, build it again from there. So: save the result, then `ZINCRBY`.

And please: **the server** decides who has won, not the player's phone. Otherwise number 1 is a hacker by tomorrow.

## Same score, who is first?

Redis sorts ties by name. Unfair for Zara. Who reached it **first** should be higher. So hide the time in the score:

$$ \text{score} \times 10^{10} + (\text{end of month} - \text{now}) $$

Earlier means more seconds left, so slightly more.

## Every month a new board

A key per month: `board:2027-05`. On the first of the month a new, empty one simply begins. The old one gets an end date.

## What if there are 500 million?

One machine is not enough. Split, but **how**?

:::
#### By player (hash)
Even. But the rank: ask every shard "how many are above 8300?" and add up.
#### By score
Shard 1: 0 to 1000, shard 2: 1001 to 2000. My rank = my place in my shard + the **sizes** of the shards above. Two small reads. But I move when I win.
:::

And honestly: does number 217,338,112 need the exact number? "You are in the top 40%" is enough. Exact only for the best ten thousand. Asking such a question shows more than any data structure.

## What to remember for interviews

"SQL cannot count ranks cheaply, a sorted set can, in log n. One key per month, the database stays the truth, ties by time. For very many players shard by score, and give percentiles to the lower ones."
