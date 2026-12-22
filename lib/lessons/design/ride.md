You open the app, and little cars move on the map. You tap once, and two minutes later one of them stands in front of you. You already know how to find restaurants nearby ([[proximity]]). Now the restaurants **drive around**, and each can be given to only one person. These two differences are the whole lesson.

## First the numbers

1 million drivers send their position every 4 seconds:

$$ \frac{1{,}000{,}000}{4} = 250{,}000 \text{ writes per second} $$

And trips? 10 million a day, about 116 per second.

So positions are two thousand times more than trips. They are two different systems, and we should build them separately.

| | Positions | Trips |
| How many | 250,000 per second | 116 per second |
| Losing one | does not matter, the next comes in 4 s | a disaster |
| Where | memory | a SQL database |

> Ask of all data: what happens if I lose one? The answer chooses the store.

## Part 1: where are the drivers?

Divide the city into cells, with geohash or hexagons. In memory we keep for each cell the list of drivers in it.

A driver sends a position:

- still the same cell? Only change the point.
- new cell? Out of the old list, into the new one.

Someone wants a car: look into the cell and its neighbours, and you have perhaps 30 cars. No database was asked.

If a driver sends nothing for 30 seconds, the entry expires. The phone is dead or in a tunnel, so do not offer that car.

!flow

## Part 2: which driver?

The nearest one? As the crow flies, this one is 300 m away. But there is a river between you, and the bridge is 4 km away.

So:

1. Take 30 candidates from the cells. Cheap and rough.
2. Calculate the real **driving time** for them ([[maps]]). Expensive and exact.
3. Offer the trip to the best one.

First rough, then exact. You see this order for the third or fourth time now.

## Part 3: never the same driver twice

Ana and Ben stand next to each other. Both tap. For both, driver 7 is the best.

1. Ana's request reads: driver 7 is free.
2. Ben's request reads: driver 7 is free.
3. Both send an offer.

It is the hotel room from [[hotel]]. And the same cure, check and change in **one** step:

```text
UPDATE drivers SET state = 'offered', trip = 501
WHERE id = 7 AND state = 'free';
-- 1 row: Ana has the car. 0 rows: take the next candidate.
```

The driver gets 10 seconds. No answer? Back to "free", and the next one is asked.

?? Why offer the trip to one driver at a time and not to ten at once?
* Ten would accept and nine would be disappointed
- It is faster
- The network could not do it
= Broadcasting is quicker, but it causes races and annoys drivers. One at a time is slower and fair.

## The trip

Requested, matched, arriving, driving, finished. Or cancelled. A state machine, in a real database, because it is about money. Each change is written down. The payment at the end works as in [[payments]].

During the trip your app and the driver's app hold an open line, and the position comes every few seconds.

## Special places

### The airport

One cell with 500 requests per minute. Cut it into smaller cells. And here a real **queue** makes sense: who has waited longest gets the next trip.

### It rains

300 people want a car, 40 are free. If nothing happens, chance decides. So the price rises in this zone: some people wait, some drivers come. This is **surge pricing**. We calculate it per zone every minute: requests against free cars.

## Growing

Split by city. Nobody in Delhi needs a car from Chennai. If one city's system breaks, the others drive on.

## What if ...

- **the position server dies?** The memory is empty. After 4 seconds all drivers have sent again. It heals itself. That is the reward for "losing one does not matter".
- **the matching dies in the middle?** The offer has an end time, so the driver becomes free again.

## What to remember for interviews

"Positions in memory by cell, 250,000 writes per second. Trips in SQL. Candidates from the cells, then sorted by driving time. A conditional update reserves the driver. Split by city." And begin by saying that these are **two** systems. That sorts everything that follows.
