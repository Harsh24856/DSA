You cook. The rice needs 20 minutes. Do you stand next to it and stare into the pot? No, meanwhile you cut the vegetables. One cook, two dishes, because one of them only **waits**. That is async. If instead you call a second cook, that is a **thread**.

## Two different problems

:::
#### Waiting
For the network, the disk, a database. The CPU is idle. Solution: **async**, one cook is enough.
#### Calculating
Compress a video, find primes. The CPU is glowing. Solution: **several cores**, more cooks.
:::

- **Concurrency**: several things are in progress. One cook, two pots.
- **Parallelism**: several things happen at the **same** moment. Two cooks.

> Waiting: async. Calculating: more cores.

## Waiting in JavaScript

```js
const wait = (ms, name) => new Promise((done) => setTimeout(() => done(name), ms));

async function main() {
  const start = Date.now();
  const all = await Promise.all([wait(100, "rice"), wait(100, "soup"), wait(100, "tea")]);
  const time = Date.now() - start;
  console.log(all, time < 200 ? "about 100 ms" : "300 ms");
}
main();
```
```out
[ 'rice', 'soup', 'tea' ] about 100 ms
```

- A **promise** is a receipt: "you will get it later".
- `await` means: wait here until the receipt is redeemed. Meanwhile others may work.
- `Promise.all`: start all, then wait for **all together**.

The most common mistake: three times `await` one after the other, although none depends on the other. Then it takes 300 ms.

### Four ways to wait for several

| | Finished when | If one fails |
| `all` | all are done | fails at once |
| `allSettled` | all are done | tells you for each |
| `race` | the first one is through, good or bad | counts too |
| `any` | the first **good** one | ignores it |

## In which order?

```js
console.log("1");
setTimeout(() => console.log("4"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("2");
```
```out
1
2
3
4
```

Why does 4 come last, even with 0 ms? JavaScript has one cook and a notebook:

1. First everything that is on the table (1, 2).
2. Then the urgent notes: promises (3).
3. Then the normal ones: timers (4).

This is the **event loop**. Put in your own order here:

!lab

## Python: the same with asyncio

```python
import asyncio

async def cook(name, seconds):
    await asyncio.sleep(seconds)
    return name

async def main():
    print(await asyncio.gather(cook("rice", 0.02), cook("tea", 0.01)))

asyncio.run(main())
```
```out
['rice', 'tea']
```

`gather` is `Promise.all`. The order stays as you wrote it, although the tea was ready first.

### The GIL

In normal Python there is one talking stick, the **GIL**. Only who has it may calculate. So two threads do not calculate faster than one. For waiting it does not matter, because whoever waits passes the stick on.

For real calculating: several **processes** (`multiprocessing`), each with its own stick. NumPy also puts the stick down while it calculates.

## Threads in Java and C++

Real cooks, on several cores at once. But they share the kitchen, so two may reach for the same knife. That is a race condition, and it needs a lock (see the synchronization chapter in Operating systems).

In Java you do not create threads by hand but use a pool: `ExecutorService`. Since Java 21 there are **virtual threads**: so light that you may have a million of them.

?? A script fetches 100 web pages. What makes it faster?
* async, or several threads
- a faster CPU
- multiprocessing with 100 processes
= Almost all of the time is waiting for the network. One cook can watch 100 pots.

## Simply remember

- Waiting: async. Calculating: cores.
- Independent things: `Promise.all`, not one after the other.
- First the code, then promises, then timers.
