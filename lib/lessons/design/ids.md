Each photo, each tweet, each order needs a number. With one database that is one word: `AUTO_INCREMENT`. But you have ten databases now ([[data]]). Both the first and the second say: "the next one is 501". Two different photos, one number. How do ten machines invent numbers without asking each other?

## What we want

- **Unique.** Never the same twice.
- **Sorted by time**, roughly. Then "the newest 20" is easy, and the index stays fast.
- **Small.** 64 bits, a normal integer.
- **Fast**, and without a central office that can die.

## Four tries

| Way | How | Problem |
| Steps | DB 1 gives 1, 3, 5; DB 2 gives 2, 4, 6 | adding a third DB is a mess |
| Ticket server | one machine hands out numbers | that machine must never die |
| UUID v4 | 122 random bits | long, and in no order at all |
| **Snowflake** | time + machine + counter | needs good clocks |

## Snowflake: build the number from parts

The idea is beautiful. If the number contains **when** and **who** made it, two machines can never collide.

| Bits | What | How much fits |
| 1 | always 0 | |
| 41 | milliseconds since a start date | about 69.7 years |
| 10 | machine number | 2^10 = 1024 machines |
| 12 | counter within this millisecond | 2^12 = 4096 numbers |

- Two machines in the same millisecond? Different machine bits.
- One machine twice in the same millisecond? The counter goes up.

So each machine can make 4096 × 1000 = 4096000 ids per second. Without asking anybody.

!flow

And because the time stands **first**, a later number is a bigger number. Sorting by id is sorting by time. For free.

## In code

```js
const EPOCH = 1735689600000n;                 // 1 January 2025
function make(ms, machine, seq) {
  return ((BigInt(ms) - EPOCH) << 22n) | (BigInt(machine) << 12n) | BigInt(seq);
}
const read = (id) => ({ ms: Number((id >> 22n) + EPOCH), machine: Number((id >> 12n) & 1023n), seq: Number(id & 4095n) });

const t = 1766400000000;
const a = make(t, 7, 0), b = make(t, 7, 1), c = make(t + 1, 3, 0);
console.log(a < b, b < c);
console.log(read(b));
console.log((2 ** 41 / 1000 / 86400 / 365.25).toFixed(1), "years");
```
```out
true true
{ ms: 1766400000000, machine: 7, seq: 1 }
69.7 years
```

`<< 22n` pushes the time to the left, 10 + 12 = 22 places. That is all the magic. (In JavaScript, use BigInt or strings: normal numbers are exact only up to 53 bits. APIs that forget this send wrong ids.)

## What if ...

### ... the clock jumps back?

Computers correct their clocks. If yours goes back by 5 ms, you could make the same numbers again. So remember the last time you used. If the clock shows less, **wait**, or refuse.

### ... two machines are both number 7?

Then collisions are possible. So machine numbers are given out by a small coordination service, not typed into a file.

### ... 4096 are not enough in one millisecond?

Wait for the next one. It is one millisecond.

?? Why is a random UUID v4 a bad primary key for a big table?
* New rows land at random places in the index
- It can easily collide
- It is a secret
= The index is a sorted tree. Random keys touch pages everywhere; increasing keys only touch the end. UUID v7 repairs this by putting the time first.

## What to remember for interviews

"64 bits: time, machine, counter. Made locally, sorted by time, no coordination. The generator refuses to work when its clock runs backwards." One warning to add: such ids tell others **when** something was made and roughly how many there are. If that is a secret, show a random public id outside.
