In [[proximity]] we looked for restaurants. They do not walk away. Now we want to see which **friends** are near, live. Everybody moves, all the time. The index we built would be out of date before it is finished. So we turn the question around.

## Think again

You have 40 friends online. Not 200 million places. So there is nothing to search. When you move, simply **tell** your 40 friends. They calculate the distance themselves.

> It is not a search problem. It is a messaging problem.

## How many messages?

100 million daily users, 10% online: 10 million. Each sends its position every 30 seconds:

10 million / 30 = 333,333 updates per second. Each to 40 friends: about 13 million messages per second.

The first number is all right. The second one decides the design.

## The way of one update

Each phone has an open line, a WebSocket, to one of many servers. Ana's friends hang on **other** servers. How does the update find them?

With **publish and subscribe**. Every user has a channel, like a small radio station.

1. Ben goes online. His server **subscribes** to the channels of his 40 friends.
2. Ana moves. Her server **publishes** on Ana's channel.
3. Redis passes it to all who listen.
4. Ben's server calculates: 3 km? Send it to his phone. 80 km? Throw it away.

!flow

Ana's server does not need to know who listens. Ben's does not need to know where Ana is connected. That is the beauty of pub/sub.

## What else do we store?

- **Last position**, in Redis with an end date of a few minutes. When you open the app you want to see everyone at once and not wait 30 seconds. No update for some time? The key disappears, and so does the friend. "Offline" for free.
- **History**, in a store made for many writes, if the company wants it.

?? A friend's app crashes. How does he disappear from your map?
* His stored position expires
- His server sends "offline"
- You must reload
= No update refreshes the key, so its TTL runs out. Nothing special has to happen.

## The bottleneck

13 million messages per second. One Redis can pass on about 100,000: we need about 134 of them. So the channels are split with consistent hashing ([[data]]).

Note: it is the **messages** that cost, not the channels. 100 million quiet channels are cheap.

## Three questions they will ask

### WebSocket servers have state. How do you release a new version?

Do not kill them. Take no new lines, wait until the old ones move away ("draining"), then stop.

### Somebody has 5,000 friends?

Limit it, or send less often. For friends far away, every 5 minutes is enough: they cannot be here in 30 seconds.

### What about strangers nearby?

Then the friends list does not help. Make a channel per **geohash box** and listen to yours and the 8 around it. Both lessons in one sentence.

## Save battery

Do not send if the person has not moved. That is a check of one line in the app, and it saves perhaps half of the load.

## What to remember for interviews

"One pub/sub channel per user. Friends subscribe, positions are published every 30 seconds, and the receiver's server filters by distance. The last position sits in Redis with a TTL." And: static points need an index, moving points need messages.
