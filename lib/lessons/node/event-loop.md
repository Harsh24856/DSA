A postman walks the same round every day: first the letters with a date (timers), then the big letter box (network and files), then the express box (`setImmediate`). And between any two letters he checks whether somebody has slipped him a note. This is the **event loop**.

## The round

| Stop | What is there |
| **timers** | `setTimeout`, `setInterval` whose time is up |
| **poll** | answers from the network and from files. Here he waits if nothing is going on |
| **check** | `setImmediate` |
| **close** | closed connections |

And the notes in between? There are two kinds, and they are **always** emptied before it goes on:

1. `process.nextTick`
2. promises (`then`, and everything after an `await`)

!diagram

> Notes before letters. nextTick before promises.

## Try to guess

```js
setTimeout(() => {
  console.log("A start");
  setTimeout(() => console.log("F timer"), 0);
  setImmediate(() => console.log("E immediate"));
  Promise.resolve().then(() => console.log("D promise"));
  process.nextTick(() => console.log("C nextTick"));
  console.log("B end");
}, 0);
```
```out
A start
B end
C nextTick
D promise
E immediate
F timer
```

Why?

1. First everything that stands there directly: A, B. Nothing interrupts it.
2. Then the notes: nextTick, then the promise.
3. We are at the stop "timers". The round goes on: check comes, so immediate.
4. The new timer has to wait for the next round.

!lab

### The question with a trap

`setTimeout(..., 0)` against `setImmediate`, directly in the main program: which is first? **It cannot be said.** It depends on whether 1 ms has already passed when the round begins. Only within a callback it is certain. Whoever knows that in an interview scores.

## What does await really do?

```js
async function work() {
  console.log("2");
  await null;
  console.log("4");
}
console.log("1");
work();
console.log("3");
```
```out
1
2
3
4
```

Up to the `await`, the function runs quite normally. At the `await` it steps aside and lets the others go on. The rest becomes a **note**.

So `async` does not make anything faster and does not start a thread. It only says where one may step aside.

## Blocking

```js
const start = Date.now();
setTimeout(() => {
  const late = Date.now() - start;
  console.log(late >= 100 ? "much too late" : "on time");
}, 10);
while (Date.now() - start < 100);
```
```out
much too late
```

The timer was ordered for 10 ms. But the loop kept the postman busy for 100 ms. A timer does not say "at 10 ms" but "**not before** 10 ms".

The usual culprits:

- large loops, sorting millions
- `JSON.parse` of huge texts
- everything ending in `Sync`: `readFileSync`
- a bad regular expression

How do you notice? Measure how late a timer comes. Node has `monitorEventLoopDelay` for that in `node:perf_hooks`. If the delay grows, somebody is peeling potatoes.

What to do? Cut it into pieces and call `setImmediate` in between, so that others get a turn. Or a worker thread.

?? A nextTick calls itself again and again. What happens?
* The loop never gets on, no request is answered any more
- Nothing, it runs in the background
- Node ends after 1,000 calls
= The notes must be empty before the round continues, and they never are.

## Simply remember

- Code, nextTick, promises, then the round.
- timers, poll, check.
- await steps aside.
- A timer only promises "not before".
