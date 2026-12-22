Ana sends Ben 100 rupees. Take from A, give to B. Two lines of SQL in one transaction, finished. Now do that a **million times per second**. Suddenly Ana lives on machine 12 and Ben on machine 57, and there is no transaction that covers both. What now?

## Numbers

1 million transfers are 2 million changes per second. One database node can do about 10,000 with transactions: 200 nodes. So almost every transfer touches **two** of them.

The nightmare: machine 12 took 100 from Ana. Then the power goes off. Ben never got them. 100 rupees have disappeared from the world.

## Three ways to do two things as one

### Way 1: two-phase commit

A coordinator asks both: "**could** you?" Both lock their row and say yes. Then: "do it".

Correct. But all rows stay locked while messages travel. And if the coordinator dies between the two questions, both stand there and wait, locked. Slow and nervous.

### Way 2: try, confirm, cancel (TC/C)

1. **Try:** Ana's 100 are *put aside*. Not gone, not usable.
2. All good: **confirm**, Ben gets them.
3. Something failed: **cancel**, back to Ana.

Each step is a small normal transaction on one machine. No long locks.

### Way 3: saga

A chain of steps. Each step has an **undo**. If step 3 fails, undo step 2, then step 1. For Ana that means: 100 away, then 100 back.

| | Locks | Speed | In between you see |
| 2PC | long | slow | nothing |
| TC/C | short | good | money "reserved" |
| Saga | none | good | money away, not yet there |

Which order? **First take, then give.** If something breaks in the middle, we owe somebody money and can repair it. The other way round, Ben has already spent it.

?? In a saga, why do we debit the sender before crediting the receiver?
* If it stops in the middle, no money has been given away that we do not have
- It is faster
- The receiver must agree first
= The unfinished state must be the harmless one.

## Now the interviewer says: "Prove the balance."

Ana says: "I had 500 yesterday!" Our database says 320. A number has no memory.

### Event sourcing

So we turn it around. Do not store the balance. Store **everything that happened**:

| # | Event | Ana's balance |
| 1 | received 500 | 500 |
| 2 | sent 100 to Ben | 400 |
| 3 | paid 80 | 320 |

The balance is only the sum. You can recalculate it for any moment in the past. Yesterday at 4 o'clock? Add up until there.

> The events are the truth. The balance is an opinion about them.

It is a bank statement! Banks have always worked like that.

```js
const events = [];
const state = {};
const apply = (s, e) => { s[e.from] = (s[e.from] ?? 0) - e.amount; s[e.to] = (s[e.to] ?? 0) + e.amount; return s; };
function transfer(from, to, amount) {
  if (from !== "bank" && (state[from] ?? 0) < amount) return "refused";   // check first
  const e = { from, to, amount };
  events.push(e);                                                         // then write it down
  apply(state, e);
  return "ok";
}
console.log(transfer("bank", "ana", 500), transfer("ana", "ben", 100), transfer("ben", "ana", 900));
const again = events.reduce(apply, {});
console.log(state.ana, state.ben, JSON.stringify(again) === JSON.stringify(state));
console.log(Object.values(state).reduce((a, b) => a + b, 0));
```
```out
ok ok refused
400 100 true
0
```

Playing the events again gives the same state. And the sum of all accounts is 0: nothing was created, nothing lost.

!flow

And why is it **fast**? Writing at the end of a file is the fastest thing a disk can do, and the balances are in memory. If the machine dies, another one plays the events. For that it must have the file, so it is copied to three machines with **Raft**: an event counts when two of three have it.

A million events ago is long? Save the state from time to time (a **snapshot**) and play only from there.

Reading is separate: other machines follow the same events and build what the app shows. This is **CQRS**, one side writes, the other reads.

## What to remember for interviews

"On one shard a transaction, across shards TC/C or a saga, debit first. For audit and speed, event sourcing: an append-only log copied with Raft, balances in memory, snapshots, separate read side." Go up these stairs only as far as the numbers force you.
