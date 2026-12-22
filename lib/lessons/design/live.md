India plays, last over. 20 million people watch. Then the last ball, and half of them press "back" in the same ten seconds, and all land on the **home page**. The video was never the problem. The home page was. This lesson is about waves that no autoscaler can follow.

## Live is not like Netflix

In [[video]] a film lies on the CDN long before. Here nothing exists before it happens.

1. The camera sends one stream.
2. The encoder makes pieces of a few seconds, each in several qualities.
3. The CDN machines fetch each piece **once** and give it to thousands.
4. The player always asks for the newest one.

!flow

20 million with 2 Mbit per second: 40 Tbit per second. No company sends this from its own building. Several CDNs together do.

### The delay

You hear the neighbours shout, and 10 seconds later you see the goal. Why? Pieces of 4 seconds, and the player keeps 2 or 3 as reserve.

Shorter pieces: less delay, but more requests, and it stops more easily. It is a choice, not a mistake.

## The real problem: everything beside the video

20 million open the app in 5 minutes. 20000000 / 300 seconds: about 67,000 logins per second. On a normal evening it is a few hundred.

"We have autoscaling." Think it through:

- The wave comes in 30 seconds.
- Autoscaling measures (1 minute), starts machines (2 minutes), they warm up (1 minute).
- After 4 minutes help arrives, for a system that has been dead for 3.

> Autoscaling is for the tide. Against a wave you need a wall that is already standing.

And here we are lucky. The match is in the **calendar**. So:

1. Start the machines hours before, for the number we expect, plus reserve.
2. During the match: more people? Add by the **number of viewers**, not by CPU. It rises earlier.
3. Before: practise. Send artificial load, find what breaks first.

?? Why does reactive autoscaling fail at the end of the match?
* The wave is faster than new machines can start
- There are no more machines
- The CPU is too low
= Millions move in seconds, while new servers need minutes.

## What if it is still too much?

Decide **before** what you switch off first. A list, agreed with the bosses, each with its own switch:

| First off | Recommendations |
| Then | "continue watching", comments |
| Then | exact personal home page: show everybody the same |
| Never | playing the video, and login |

People forgive a boring home page. They do not forgive a black screen in the last over. This is **graceful degradation**.

## Make the requests smaller

- The home page is nearly the same for everyone? Make it once, put it on the CDN.
- "May this person watch?" Do not ask the database for each piece, but once, and give a signed token for some hours.
- All apps want the score each second? Put it as a small file on the CDN, instead of 20 million connections.
- An error? Do not try again at once, all together. Backoff and jitter, from [[reliability]]. Otherwise 20 million apps become your own attack.

## Numbers to say

"20 million at once, 2 Mbit each, 40 Tbit from the CDN. 67,000 logins per second in the first minutes. So the CDN takes the video, and I spend my time on login and home page."

## What to remember for interviews

"Video through several CDNs. The danger is the APIs when millions move at once. Scale before the match, by viewers. A list of features to switch off. Cache what is the same for all." The surprising sentence, that the **end** of the match is the worst moment, shows that you have understood it.
