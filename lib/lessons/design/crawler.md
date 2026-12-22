A search engine must know the web before you ask. So a program walks through it, page by page, and follows every link. The basic loop is five lines. The hard part: the web is endless, full of copies, and full of owners who get angry when you visit too fast.

## The loop

1. Take a URL from the list.
2. Download the page.
3. Save it.
4. Find all links in it.
5. New ones go on the list. Back to 1.

You know this: it is **breadth first search** on a graph. Pages are nodes, links are edges.

```js
const web = { a: ["b", "c"], b: ["a", "d"], c: ["d"], d: ["a"] };
const seen = new Set(["a"]), list = ["a"], order = [];
while (list.length) {
  const page = list.shift();
  order.push(page);
  for (const link of web[page]) if (!seen.has(link)) { seen.add(link); list.push(link); }
}
console.log(order.join(" "));
```
```out
a b c d
```

Without `seen`, it would run in circles for ever. Everything that follows is this loop, for a billion pages.

## How big?

1 billion pages a month: about 386 per second, double at peak. A page of 500 KB: 500 TB a month. Many downloaders, and object storage.

!flow

## Problem 1: be polite

If 100 workers all take pages from the same small blog, it goes down. For the owner that looks like an attack.

- Read `robots.txt` first. There the owner says what you may visit.
- Only **one** request at a time per website, with a pause.

How do we build that? Not one list but many: **one queue per website**, and one worker per queue. So it cannot happen that two hit the same site.

## Problem 2: important first

The front page of a newspaper changes every hour. A blog post from 2009 never. So a second set of queues stands before the first, sorted by **importance** and by how often the page changes. The whole construction is called the **URL frontier**:

- front queues: what is important?
- back queues: who may be asked now?

## Problem 3: seen before?

Two different questions, do not mix them up:

:::
#### Have I seen this **URL**?
Billions of URLs do not fit in memory. A **Bloom filter** needs about 10 bits each. It says "surely new" or "probably known". Rarely it is wrong, and we miss a page. Acceptable.
#### Have I seen this **content**?
The same article stands on five addresses. Hash the text. Same hash, throw it away. For almost equal ones, use MinHash or SimHash.
:::

?? The Bloom filter says "known", but the URL is new. What happens?
* We skip that page
- We download it twice
- The crawler stops
= A Bloom filter can wrongly say yes, never wrongly say no. For a crawler, missing one page in a hundred is fine.

## Problem 4: traps

A calendar with a link "next month". You can follow it until the year 9999. So: a maximum depth, a maximum URL length, a maximum number of pages per site.

## Problem 5: DNS is slow

Before each download, a name must become an address. This can take 100 ms. Keep the answers in a cache.

## Growing

Give each crawler machine its own **websites**, by hash of the host name. Then politeness needs no talking between machines. When a machine dies, consistent hashing gives its sites to the others.

## What to remember for interviews

"It is BFS on the web. The frontier has front queues for priority and back queues per host for politeness. A Bloom filter for URLs, a hash for content. Limits against traps." And say **why** politeness comes first: without it you are blocked, and then nothing else matters.
