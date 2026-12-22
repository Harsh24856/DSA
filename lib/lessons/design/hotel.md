One room is left. Two people press "Book" in the same second. Only one may get it. The traffic of a hotel site is tiny, a few bookings per second. So this question is not about size at all. It is about being **right**.

## Numbers, to show that size is no problem

1 million rooms, 70% full, 3 nights on average: 1 million × 0.7 / 3 is about 233,333 bookings a day, about 3 per second. One normal SQL database is enough. Say so! We want its **transactions**.

## What do we store?

First thought: a table of rooms, "room 214 is taken from 3 to 5 May". But guests do not book room 214. They book "a double room", and get the key on arrival.

So we count per **type and night**:

| Hotel | Type | Date | Total | Reserved |
| 7 | double | 3 May | 100 | 99 |
| 7 | double | 4 May | 100 | 80 |

A stay of three nights changes three rows. **All or none.** That is what a transaction is for.

!flow

## Danger 1: two people, the last room

1. Ana reads: 99 of 100. Free!
2. Ben reads: 99 of 100. Free!
3. Ana writes 100.
4. Ben writes 100.

Both have a confirmation, one room. This is a **race condition**. Three cures:

:::
#### Pessimistic
`SELECT ... FOR UPDATE`

Ana locks the row, Ben waits. Safe. Slow if many want the same.
#### Optimistic
A version number. "Write, but only if the version is still 8."

Ben fails and tries again. Good when fights are rare, as here.
#### A rule in the database
`CHECK (reserved <= total)`

The second write fails. Simple, and always a good safety net.
:::

The shortest version needs only one statement:

```text
UPDATE inventory SET reserved = reserved + 1
WHERE hotel = 7 AND type = 'double' AND date = '2027-05-03' AND reserved < total;
-- 0 rows changed? Then it was full.
```

> Check and change in **one** step. Every gap between them is a place for a race.

?? Why does "first read, then write" fail here?
* Both can read the old value before either writes
- Reads are too slow
- The database forgets the row
= Between your read and your write somebody else can change it. The check must be part of the write.

## Danger 2: the double click

The page is slow, Ana clicks twice. Two bookings, paid twice. The cure: the page gets a booking number **before** the click, and that number is the primary key. The second insert with the same key fails. The same idea is behind every payment ([[payments]]).

## Danger 3: payment in the middle

You cannot hold a database lock while the bank thinks for 20 seconds. So:

1. Reserve the room, status **pending**, for 10 minutes.
2. Pay.
3. Paid: **confirmed**. Failed or time over: give the room back.

## Overbooking, on purpose

Some guests never come. So hotels sell 110 of 100 rooms, and rarely get into trouble. In our design it is one number: `reserved < total * 1.1`. If you mention that yourself, the interviewer smiles.

## Search is something else

A thousand people look for each one who books. Searching goes to a cache or a search index, and may be a few seconds old. The **booking** always asks the real database.

> Show from the cache, decide in the database.

And if we grow? Shard by hotel. A booking touches only one hotel, so the transaction stays on one machine.

## What to remember for interviews

"It is a correctness problem, so SQL with transactions. Inventory per type and night. A conditional update or optimistic lock against the race, a booking id against double clicks, pending with a timeout for payment. Search from a cache."
