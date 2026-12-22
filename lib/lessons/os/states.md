A doctor has one room and twenty patients. One is inside. Some sit in the waiting room, ready to go in at once. Some are at the laboratory, waiting for a blood test. Calling those would be useless. A CPU treats processes exactly like this ([[process]]).

## The three states that matter

| State | Meaning | At the doctor |
| **Running** | is on the CPU now | in the room |
| **Ready** | could run, but the CPU is busy | in the waiting room |
| **Waiting** (blocked) | waits for something: disk, network, a key press | at the laboratory |

Plus two for the edges: **New** (just being created) and **Terminated** (finished).

!diagram

### Who moves where?

1. Ready to Running: the scheduler picks it.
2. Running to Ready: its time is over. This is called **preemption**.
3. Running to Waiting: it asks for something slow, for example a file.
4. Waiting to Ready: the file is there.

Look at number 4. It does **not** go directly to Running. Somebody else is in the room now. It goes back to the waiting room.

?? A process waits for the disk. The data has arrived. What is its next state?
* Ready
- Running
- Terminated
= From Waiting the way always leads through Ready. Only the scheduler gives out the CPU.

## The context switch

The CPU changes from process A to process B. Step by step:

1. A timer interrupt or a system call brings us into the kernel.
2. Save A's registers and program counter into A's PCB.
3. The scheduler chooses B.
4. Load B's registers from B's PCB.
5. Switch to B's memory (another page table).
6. Go back to user mode. B continues where it stopped.

!flow

### What does it cost?

The switch itself takes a few microseconds. In this time nobody does useful work.

But the bigger price comes afterwards. The caches are full of A's data. B starts with a cold cache, and its first memory accesses are slow. It is like coming back to your desk and finding the papers of a colleague on it.

Two **threads** of the same process are cheaper to switch: the memory stays the same, so step 5 falls away.

> A context switch is pure overhead: needed, but no work gets done.

## Zombies and orphans

Strange names, simple ideas. Both are about parents and children.

:::
#### Zombie
The child has finished, but the parent did not ask for its result yet (`wait()`). Its entry in the process table remains. It uses no memory and no CPU, only a number.
#### Orphan
The parent finished first, the child still runs. The process number 1 (init) adopts it and later asks for its result.
:::

A few zombies are harmless. Thousands use up all process numbers, and then no new process can start. The mistake is always in the **parent**.

## Three schedulers

- **Long-term**: which jobs may come into the system at all?
- **Short-term**: who gets the CPU next? Runs many times per second. This is the one we mean by "the scheduler", see [[scheduling]].
- **Medium-term**: memory is full, who is put out to the disk for a while?

## Simply remember

- Running has the CPU, Ready wants it, Waiting could not use it.
- Waiting always goes to Ready first.
- A context switch saves one PCB and loads another. The cold cache is the real cost.
