Your desk has space for three books. You need ten. So you keep three on the desk and fetch the others from the shelf when you need them. Each trip to the shelf takes time, and before it you must decide which book goes away. The desk is the RAM, the shelf is the disk ([[memory]]).

## Load only when needed

A program has 200 MB, but at the start it uses 5 MB of it. So why load everything? **Demand paging** loads a page only when it is touched for the first time.

If it is touched and not there, a **page fault** happens. This is not an error. It is the OS saying: one moment, I will fetch it.

1. The program touches a page. The page table says: not here.
2. The CPU jumps into the kernel.
3. Is the address allowed at all? If not: segmentation fault, the program dies.
4. Find a free frame. None free? Then one page must go.
5. Was that page changed (**dirty**)? Then first write it to the disk.
6. Read the wanted page from the disk, update the page table.
7. Repeat the instruction. The program noticed nothing.

!diagram

### Why it must be rare

RAM takes about 100 ns, a page from a hard disk about 10 ms. That is 100,000 times slower. One fault in a thousand accesses already makes everything about a hundred times slower.

## Which page goes?

Three frames, and the pages are asked for in this order: 1, 2, 3, 1, 4, 1.

**FIFO** throws out the oldest. At 4 the oldest is 1. Next is 1, just thrown out. Fault again.

**LRU** throws out what was not used for the longest time. At 4 that is page 2, because 1 was used just before. Next is 1, and it is there.

| Asked | FIFO holds | LRU holds |
| 1, 2, 3 | 1 2 3 (3 faults) | 1 2 3 (3 faults) |
| 1 | hit | hit |
| 4 | 2 3 4 (fault) | 1 3 4 (fault) |
| 1 | 3 4 1 (fault) | hit |

FIFO: 5 faults. LRU: 4.

**Optimal** throws out what will be needed latest in the **future**. Nobody can see the future, so it only serves as a ruler: how close do we come to it?

!lab

> LRU says: what was used recently will be used again soon.

## Belady's surprise

More frames, fewer faults. Obviously? Not with FIFO. For the order 1 2 3 4 1 2 5 1 2 3 4 5 it makes 9 faults with 3 frames and **10** with 4. This is **Belady's anomaly**.

It cannot happen with LRU: with 4 frames it always holds the 3 pages it would hold with 3 frames, plus one more.

## LRU in reality

Writing down the time of every access would be much too slow. So one cheats, with the **clock**:

- Each page has a small flag. When touched, it goes up.
- A hand goes around in a circle. Flag up? Take it down and go on. Second chance.
- Flag down? This one was not used for a whole round. Out.

Not exactly LRU, but almost, and practically free.

## Thrashing

Now four people share your small desk. Each needs three books. All of them only run to the shelf, and nobody reads. The CPU is almost idle, the disk is glowing. This is **thrashing**.

The pages a program needs right now are its **working set**. If all working sets together do not fit into the RAM, it starts. A faster CPU does not help. Fewer programs, or more RAM.

?? The CPU is at 5%, the disk at 100%, and the machine is slow. What do you try?
* Run fewer programs or add memory
- Start more programs, the CPU has free time
- Buy a faster CPU
= Typical for thrashing. More programs would make it even worse.

## Simply remember

- A page fault is normal, but it costs about 100,000 times a memory access.
- LRU is good, the clock is LRU for poor people.
- Belady: FIFO can get worse with more memory.
- Thrashing: all fetch, nobody works.
