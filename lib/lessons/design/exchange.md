In all our designs we said: "a few milliseconds do not matter". On a stock exchange, others earn money in a **microsecond**. And everybody must be treated fairly: who came first is served first. This turns almost everything around. We will build a fast system by **removing** boxes.

## What does an exchange do?

Buyers and sellers. The **order book** of one share:

| Buy | Price | | Sell | Price |
| 100 shares | 99 | | 50 shares | 101 |
| 200 shares | 98 | | 300 shares | 102 |

Now someone comes: "buy 80 at up to 102". Who sells? The cheapest first: 50 at 101. Then 30 at 102. Two trades.

The rule: **best price first, and at the same price the earlier one**.

```js
const sells = [{ id: 1, price: 101, qty: 50 }, { id: 2, price: 102, qty: 300 }];
function buy(limit, qty) {
  const trades = [];
  while (qty > 0 && sells.length && sells[0].price <= limit) {
    const s = sells[0], n = Math.min(qty, s.qty);
    trades.push(`${n} at ${s.price}`);
    qty -= n; s.qty -= n;
    if (!s.qty) sells.shift();
  }
  return { trades, rest: qty };
}
console.log(buy(102, 80));
console.log(sells[0]);
```
```out
{ trades: [ '50 at 101', '30 at 102' ], rest: 0 }
{ id: 2, price: 102, qty: 270 }
```

This is the **matching engine**, the heart. In reality each price has a queue, and a map finds each order by its id, so that cancelling is quick. (More orders are cancelled than traded.)

## Numbers

1 billion orders in 6.5 hours: about 42,700 per second, five times that at the opening.

Now count the time. One trip through the network in the data centre is about 0.5 ms, that is 500 microseconds. With 5 services in a row, 2.5 ms are gone before anybody has calculated anything.

> The network is the slow part. So do not use it.

## Everything on one machine

Gateway, risk check, engine: all on **one** computer, and they talk through shared memory. Each part has its own processor core that does nothing else. No database in the path, no locks, no garbage collection.

!flow

And one book is worked on by exactly **one** thread. Does that not limit us? One thread that only changes memory does millions of steps per second. And with one thread there is no fight, so no locks are needed.

## The sequencer: a stamp

Before the engine stands a small part that gives each order a number: 1, 2, 3. It is so simple that one overlooks it, but it solves three problems:

1. **Fair:** the number says who came first. No discussion.
2. **Repeatable:** same orders in the same order always give the same trades.
3. **Safe:** see below.

?? Why must the matching engine be deterministic?
* So that a second machine replaying the same input reaches the same state
- To be faster
- So that prices do not change
= Then a standby is always up to date, and after an incident you can replay the day exactly.

## And if this one machine dies?

"Everything on one machine" sounds dangerous. But a second machine gets the **same numbered list** and calculates everything too, only it keeps quiet. The same input, the same state. If the first is silent, the second begins to speak. The list itself is copied with Raft, as in [[wallet]].

It is event sourcing again. The same idea, once for proof, once for speed.

## Fairness in the last metre

Prices must reach all at the same time. So they are sent once, to all together, by **multicast**. Big exchanges even give every customer in the building a cable of the same **length**.

Only this core is so extreme. Reports, account pages, statistics: normal services that read the list of events, calmly, behind it.

## What to remember for interviews

"The critical path is one machine: gateway, sequencer, matching engine, single thread per book, shared memory. The sequence makes it fair and repeatable, so a hot standby replays it. Everything else reads the event log." It is a good example that the best design sometimes has **fewer** boxes.
