Hungry, one tap, and 30 minutes later the bell rings. Behind it are three people who do not know each other: you, a cook, a rider. All three move. The program that brings them together at the right second is the interesting part of this lesson.

## Follow one order

Placed, accepted, cooking, picked up, delivered. That is a **state machine**: from each state only certain steps are allowed. A delivered order cannot go back to "cooking".

One service owns this state. All others only **hear** about it through events. If two services could change it, one day the app would say "delivered" while the food is still in the oven.

!flow

## Numbers

2 million orders a day, a quarter of them between 8 and 9 in the evening: 500,000 in 3,600 seconds is about 139 per second. Not much.

200,000 riders send their position every 5 seconds: 40,000 per second. That is the real traffic, and it goes into memory (Redis, by geohash), not into the order database.

## Which rider gets the order?

### The first idea: the nearest

Order A comes in. Rider 1 is 1 km away: take him. Two seconds later order B comes. Rider 1 was 200 m from B. Now rider 2 has to ride 5 km.

| | A | B | Together |
| One after the other | rider 1: 1 km | rider 2: 5 km | 6 km |
| Look at both | rider 2: 2 km | rider 1: 0.2 km | 2.2 km |

> Who decides at once decides badly. Wait a few seconds, collect, and solve for all together.

This is **batching**: every few seconds take all open orders and all free riders and find the best total. It is a known problem (assignment), and you do not have to write the algorithm in the interview, only name it.

### The second idea: when?

The food needs 15 minutes, the rider 5. If we send him now, he waits 10 minutes at the door, and could have delivered another order in that time. If we send him too late, the food gets cold.

So we need a **guess** of the cooking time. From history: this restaurant, this dish, Friday evening: 18 minutes. Then send the rider after 13.

?? Why is assigning each order at once to the nearest rider not optimal?
* A slightly later order may have needed exactly that rider
- The nearest is often the slowest
- Riders move too fast
= Looking at several orders together finds a better total than choosing greedily one by one.

### Two at once

Two orders from neighbouring restaurants, to the same street? One rider. But only if neither gets cold. So a limit: at most 8 minutes longer for the first one.

## The promise

"30 minutes." It is a sum: cooking + rider arrives + waiting + riding + the lift. Each part is predicted.

- Too optimistic: many orders today, angry people tomorrow.
- Too careful: they order from the competition.

So better promise 35 and be there after 32.

## Where is my rider?

Your app holds a line, the rider's position comes every few seconds, and the app **draws the movement between them** smoothly. You know that from [[nearby]], only simpler: one looks at one.

## Splitting is a present

No order goes from Delhi to Mumbai. So split by **city**. Each city is its own small world. If one breaks, the others eat.

## What goes wrong

- The restaurant does not answer: ask again after 3 minutes, then call, then cancel and pay back.
- The rider's phone is dead: no position for 2 minutes, give the order to somebody else.
- It rains: everybody orders, no one rides. Promise longer times and show fewer restaurants. That is better than breaking the promise.

## What to remember for interviews

"One service owns the order state, everyone else gets events. Positions in memory. Dispatch in small batches, with predicted cooking times. Split by city." And the sentence with the cold food and the waiting rider, which shows you understand the **business**.
