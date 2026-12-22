Two people share one bank account with 100. Both look at the same moment: 100. One adds 50 and writes 150. The other takes 30 and writes 70. In the end there is 70, and 50 are gone. Nobody made a mistake, only the timing was bad. This is a **race condition**.

## Why does it happen?

`count++` looks like one step. For the CPU it is three:

1. **Load** count from memory.
2. **Add** 1.
3. **Store** it back.

Between any two of them, another thread may run. Count is 5, two threads add 1:

| Time | Thread A | Thread B | count |
| 1 | loads 5 | | 5 |
| 2 | | loads 5 | 5 |
| 3 | stores 6 | | 6 |
| 4 | | stores 6 | 6 |

Two additions, but only 6. The nasty part: mostly it goes well. It breaks once in a thousand runs, and never when you are looking.

!play

## The critical section

The lines that touch the shared data are the **critical section**. The rule: only one thread may be inside at a time. Like a toilet in a train.

A good solution must keep three promises:

- **Mutual exclusion**: never two inside.
- **Progress**: if it is free and somebody wants to go in, somebody gets in.
- **Bounded waiting**: nobody waits for ever.

!diagram

## Mutex: one key

A **mutex** is a lock with one key. Take it, work, give it back.

```cpp
#include <mutex>
#include <thread>
int main() {
    int count = 0;
    mutex m;
    auto work = [&] {
        for (int i = 0; i < 100000; i++) {
            lock_guard<mutex> key(m);
            count++;
        }
    };
    thread a(work), b(work);
    a.join();
    b.join();
    cout << count << "\n";
}
```
```out
200000
```

| Line | What it does |
| `lock_guard key(m)` | takes the key, or waits until it is free |
| `}` of the loop | the guard dies and gives the key back by itself |
| `a.join()` | wait until thread a has finished |

Without the `lock_guard` line you get some number below 200000, a different one each time.

> Whoever locks must also unlock. Let the language do it: `lock_guard` in C++, `synchronized` in Java.

## Semaphore: a counter of free places

A car park with 3 places has a counter at the entrance. It says 3. Every car that enters: minus 1. At 0 the gate stays closed. Every car that leaves: plus 1.

That is a **semaphore**. Two operations: **wait** (minus 1, or sleep if it is 0) and **signal** (plus 1, wake somebody).

:::
#### Mutex
One key. Only who has locked may unlock. For protecting.
#### Semaphore
A number. Anyone may signal. For counting places, or for telling another thread "it is ready".
:::

### The classic: producer and consumer

A baker puts bread on a shelf with 5 places, a customer takes it. The baker must stop when the shelf is full, the customer when it is empty.

Three helpers: `empty = 5` (free places), `full = 0` (breads), and a mutex for the shelf.

| Baker | Customer |
| wait(empty) | wait(full) |
| lock | lock |
| put bread | take bread |
| unlock | unlock |
| signal(full) | signal(empty) |

Look at the order: **first** wait for the place, **then** lock. The other way round, the baker holds the lock while waiting for a place, and the customer can never come in to make one. Both wait for ever ([[deadlock]]).

?? The baker calls lock first and wait(empty) afterwards. The shelf is full. What happens?
* Both wait for ever
- The bread falls on the floor
- The customer waits a moment and then goes on
= The baker sleeps with the key in the pocket. The customer needs that key to take a bread.

## Spinlock

Normally a waiting thread sleeps. A **spinlock** does not sleep, it asks again and again: free? free? free?

Sounds stupid, but going to sleep and waking up costs two context switches. If the lock is free again after a few nanoseconds, asking is cheaper. Only useful with several cores and very short sections.

## Simply remember

- `count++` is three steps. That is where races come from.
- Mutex: one key, one owner. Semaphore: a counter.
- First wait for the place, then take the lock.
