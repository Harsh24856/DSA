One cash desk, five customers. One has a full trolley, four have a single chocolate bar. In which order do you serve them? There is no perfect answer, only different goals. The CPU has the same question a hundred times per second.

## Three times to know

Every job has an **arrival** (when it came) and a **burst** (how long it needs the CPU). From these we calculate:

$$ \text{turnaround} = \text{finish} - \text{arrival} $$

$$ \text{waiting} = \text{turnaround} - \text{burst} $$

$$ \text{response} = \text{first start} - \text{arrival} $$

In words: turnaround is the whole time in the shop. Waiting is the part in which nothing happened to you. Response is the time until somebody said hello.

## First come, first served

Three jobs, all here at time 0: P1 needs 24, P2 needs 3, P3 needs 3.

**FCFS** takes them in order:

| Job | Starts | Ends | Waits |
| P1 | 0 | 24 | 0 |
| P2 | 24 | 27 | 24 |
| P3 | 27 | 30 | 27 |

The waits together: 0 + 24 + 27 = 51. Divided by 3 jobs: 51 / 3 = 17.

Now serve the small ones first: P2, P3, P1. The waits are 0, 3 and 6. Together 0 + 3 + 6 = 9, and 9 / 3 = 3.

From 17 to 3, only by changing the order! Short jobs stuck behind a long one: that is the **convoy effect**, a truck on a road without overtaking.

## Shortest job first

**SJF** does exactly this: always take the shortest. It gives the smallest average waiting time that is possible.

Why? If a long job stands before a short one, swap them. The short one gains a lot, the long one loses little. Repeat until everything is sorted.

Two problems:

- Nobody knows in advance how long a job will take. The OS can only **guess** from the past.
- If short jobs keep coming, the long one never gets its turn. That is **starvation**.

**SRTF** is the same with interruption: if a new job is shorter than what is **left** of the current one, it takes over.

## Round robin

Everybody gets a small slice, the **quantum**, then goes to the end of the queue.

Same jobs, quantum 4: P1 runs from 0 to 4, P2 from 4 to 7, P3 from 7 to 10, then P1 again until 30.

P2 is finished at 7, although a giant was before it. Nobody waits long for the first hello. That is why it feels good when you click around.

### How big is the quantum?

:::
#### Too small
You switch all the time. Every switch costs ([[states]]), so more management than work.
#### Too big
Everybody finishes within one slice. It becomes FCFS again.
:::

Rule of thumb: big enough that most jobs finish their short burst in one slice, usually 10 to 100 ms.

Now try it yourself. Give all algorithms the same jobs and compare the averages:

!lab

## Priority, and the real thing

With **priorities** the important job goes first. Danger: the unimportant one starves. The medicine is **aging**: whoever waits long rises slowly in priority. At some point everybody is important.

Real systems mix it. A **multilevel feedback queue** has several queues:

1. Every new job starts at the top.
2. Does it use up its whole slice? Then it calculates a lot. Move it down.
3. Does it give the CPU back early? Then it probably talks to a person. It stays at the top.
4. From time to time, everybody goes back to the top, so nobody starves.

The beautiful part: nobody had to say how long the jobs are. The OS **watched**.

?? A job arrives at 2, starts at 5 for the first time and ends at 20. Its burst is 8. How long did it wait?
* 10
- 3
- 18
= Turnaround 20 - 2 = 18. Minus the burst: 18 - 8 = 10. The 3 is only the response time.

## Simply remember

- FCFS: simple, convoy effect. SJF: best average, starvation. Round robin: best response.
- Waiting = turnaround minus burst.
- Aging heals starvation.
