Two people want to draw. There is one pencil and one ruler. Anna takes the pencil, Ben takes the ruler. Anna waits for the ruler, Ben waits for the pencil. Both are polite, both wait. For ever. This is a **deadlock**.

## Four conditions, all at once

A deadlock needs **all four** at the same time:

| Condition | Meaning | Anna and Ben |
| Mutual exclusion | only one can use it | one pencil |
| Hold and wait | keeps one, wants another | Anna keeps the pencil |
| No preemption | nobody can take it away | Ben does not grab it |
| Circular wait | the waiting forms a circle | Anna waits for Ben, Ben for Anna |

The good news is hidden in "all four": break **one**, and there can be no deadlock.

!diagram

The picture says it: arrows from who waits to what they want, and from the thing to who has it. If you can walk in a circle, there is danger.

Careful with one detail: with **one** pencil, a circle means deadlock. With two pencils, a circle is only a warning. Somebody outside of the circle may give one back.

## Breaking a condition

- **Hold and wait:** take everything at once or nothing. Works, but you hold things you do not need yet.
- **No preemption:** if you do not get the second one, put the first one back and try again.
- **Circular wait:** give all things a number. Everybody takes them in rising order.

The last one is what people really do. Pencil is 1, ruler is 2. Anna takes 1. Ben also wants 1 first, so he waits **with empty hands**. Anna gets 2, draws, gives both back. No circle can form.

> Always take locks in the same order. That one habit prevents most deadlocks.

?? Thread 1 locks A, then B. Thread 2 locks B, then A. What is the smallest fix?
* Thread 2 also locks A first, then B
- Add a third lock C
- Give thread 1 a higher priority
= With the same order for everybody there is no circle. Priorities do not help, both are waiting.

## Avoiding: the banker

A careful bank lends money only if it could still pay everybody afterwards **in some order**. The OS can do the same with resources. A state in which such an order exists is **safe**.

Example: 12 tape drives.

| Process | Has | Will need at most | Still needs |
| P0 | 5 | 10 | 5 |
| P1 | 2 | 4 | 2 |
| P2 | 2 | 9 | 7 |

In use: 5 + 2 + 2 = 9. So 12 - 9 = 3 are free.

1. With 3 free, only P1 (needs 2) can finish. It gives back its own 2: now 3 + 2 = 5 free.
2. P0 needs 5. Good. It finishes and gives back 5: now 5 + 5 = 10 free.
3. P2 needs 7. Good.

The order P1, P0, P2 works, so the state is **safe**. If P2 gets one more drive now, only 2 are free. P1 finishes and we have 4, but P0 needs 5 and P2 needs 6. No order works. So the banker says: not now.

Do it yourself with several kinds of resources:

!lab

In real systems nobody uses it, because no program knows its maximum in advance. But interviewers love it.

## Three things that look alike

:::
#### Deadlock
Nobody moves, and nobody ever will. All are asleep.
#### Livelock
All move, nobody gets on. Two people in a corridor who always step aside to the same side.
#### Starvation
The others get on, only you never do. No circle, just bad luck with priorities.
:::

## What do real systems do?

Mostly: nothing. Desktop systems pretend that deadlocks do not exist, because they are rare. You kill the program that hangs.

Databases do more. They look for a circle in the waiting graph, choose a victim and roll it back. That is why your program must be ready to **repeat** a transaction.

## Simply remember

- Four conditions, all needed. Break one.
- Same lock order everywhere.
- Safe state: there is an order in which all can finish.
