You have built 30 systems. Perhaps you have noticed: the same six or seven small problems come up everywhere. Each has a name and a trick. Whoever knows them recognises them after one sentence of the interviewer. This lesson collects them.

## One key is much too popular

The post of a star. All ask for one key, and one key lives on **one** cache machine.

Trick: make ten copies, `post#0` to `post#9`, and each reader picks one at random. Ten machines share the load. And a small cache of 1 second in the web server itself: 1000 requests become one.

!flow

## A counter that is hit 100,000 times per second

`UPDATE likes = likes + 1` locks the row, one after the other.

Trick: 100 small counters. Each like adds to a **random** one. Reading adds up all 100. Writes are 100 times easier, and reading a little harder.

It is the same thought as 1, once for reading, once for writing: **what is too hot, split up**.

## How many different visitors?

To count *different* ones you must remember all you have seen. 1 billion ids of 8 bytes: 8 GB, for one number.

Trick: **HyperLogLog**. Toss a coin until tails comes. If somebody says "I once had 10 heads in a row", you know that he has tossed very often, about 1,000 times. So: hash each visitor, look how many zeros it starts with, remember only the **record**. With many small records together, you get about 1% error in 12 KB.

12 KB instead of 8 GB, if "about 1,003,000" is good enough.

## What is trending?

The top 10 out of millions of different words, live. A counter for each word needs too much memory.

Trick: **Count-Min Sketch**. A small table with, say, 4 rows. Each word is hashed in each row to one cell, and that cell plus 1. Different words can share a cell, so a cell can be **too high**, never too low. So take the **smallest** of the 4.

```js
const W = 50, table = [0, 1, 2, 3].map(() => new Array(W).fill(0));
const h = (s, seed) => { let x = seed * 7919 + 17; for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0; return ((x ^ (x >>> 15)) >>> 0) % W; };
const add = (w) => table.forEach((row, i) => row[h(w, i)]++);
const count = (w) => Math.min(...table.map((row, i) => row[h(w, i)]));

for (let i = 0; i < 500; i++) add("cricket");
for (let i = 0; i < 60; i++) add("word" + i);
console.log(count("cricket") >= 500, count("cricket") < 510);
console.log("cells:", 4 * W, "instead of a growing list");
```
```out
true true
cells: 200 instead of a growing list
```

Beside it a small heap with the best 10. That is all.

## Have I seen this before?

Trick: a **Bloom filter**. It says "surely not" or "probably yes". You met it in [[crawler]]. It saves the way to the disk when the answer is no.

| Question | Structure | The error |
| Is it in there? | Bloom filter | sometimes a false yes |
| How many **different**? | HyperLogLog | about 1% |
| How **often** each? | Count-Min Sketch | sometimes too high |

> Three questions, three sketches. All of them give up a little exactness for a lot of memory.

## A number for each thing, without a boss

Time, machine, counter. See [[ids]].

## Do it once, although the message comes twice

The client sends a key, you save it with the result, and give the old result the second time. See [[payments]].

## What is near me?

Geohash, my box and the 8 around it. See [[proximity]].

?? You need the number of **unique** visitors per day, 1% error is fine, for a billion users. What do you take?
* HyperLogLog
- Bloom filter
- Count-Min Sketch
= It counts distinct things in about 12 KB. The sketches of several servers can even be merged.

## When may you be inexact?

"About 1.2 million views" is fine. "About 1,200 rupees in your account" is not. So always ask first: **does it have to be exact?** That one question often makes a hard problem easy, and interviewers love to hear it.

## What to remember for interviews

Hot: split it. Too many to remember: a sketch. Twice: a key. Near: boxes. When you recognise the problem, say its name first, then the trick, then what it costs.
