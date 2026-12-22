We learned that one read of the weights can serve many users ([[time-memory]]). So put requests into a batch. Easy? One user wants "yes", the next one wants a poem of 800 words. This lesson is about what happens then.

## Static batching: everybody waits for the slowest

Take 4 requests, run them together until **all** are finished.

| Request | Tokens | Done after | Seat empty for |
| A | 20 | 20 | 180 steps |
| B | 200 | 200 | 0 |
| C | 50 | 50 | 150 |
| D | 30 | 30 | 170 |

The batch takes 200 steps, so 4 × 200 = 800 seats, and only 20 + 200 + 50 + 30 = 300 are used: 38%. And a new guest at the door has to wait until B's poem is over.

It is a bus that only leaves again when the last passenger has arrived home.

## Continuous batching: a ski lift

After **every single token** the scheduler looks: is someone finished? Out. Is someone waiting? In. The seats are never empty.

!flow g-batching

!fig s9-batch-gantt

> The batch is not chosen per request. It is chosen again **for every step**.

The gain is often several times the throughput, with no change in the model. That is why every serious engine does it.

!play s9-batching

## The new problem: long prompts

Somebody joins with 30,000 tokens. Prefill reads them all at once, and that takes a second. Everyone else's text **freezes** for a second.

:::
#### Chunked prefill
Cut the long prompt into pieces of, say, 512 tokens. Each step does one piece **and** one token for all others. Nobody freezes.
#### Separate machines
Some GPUs only read, others only write. The KV cache is sent over. For very large services.
:::

## Who may enter?

A new request needs KV blocks ([[kv-cache-paged]]). The scheduler checks: are enough free? If not, it waits. If the memory gets full in the middle, the newest one is thrown out for a while.

!mermaid 1

?? Why does continuous batching also shorten the waiting time?
* New requests can start at the next step
- It makes the model smaller
- It skips the prefill
= They do not have to wait for a whole batch to end.

## Build it

```python run
from collections import deque

jobs = [20, 200, 50, 30, 40, 25, 60, 35]

def static(jobs, seats=4):
    t, waits = 0, []
    for i in range(0, len(jobs), seats):
        group = jobs[i:i + seats]
        waits += [t] * len(group)
        t += max(group)                       # until the slowest is done
    return t, sum(waits) / len(waits)

def continuous(jobs, seats=4):
    queue, run, t, waits = deque(jobs), [], 0, []
    while queue or run:
        while queue and len(run) < seats:     # fill empty seats at every step
            run.append(queue.popleft()); waits.append(t)
        run = [r - 1 for r in run]
        run = [r for r in run if r > 0]
        t += 1
    return t, sum(waits) / len(waits)

print("static     steps, average wait:", static(jobs))
print("continuous steps, average wait:", continuous(jobs))
```
```out
static     steps, average wait: (260, 100.0)
continuous steps, average wait: (200, 19.375)
```

Same work, same seats. The average wait falls from 100 steps to about 19.

## The engines

You do not write this for production. You choose:

| Engine | Known for |
| vLLM | paged attention, the usual first choice |
| SGLang | strong prefix sharing, structured output |
| TensorRT-LLM | fastest on NVIDIA, more work to set up |
| llama.cpp | laptops and phones |

All of them offer an HTTP server that looks like a normal chat API. Whatever you read in a blog: test with **your** prompt lengths and **your** number of users.

## The one trade to remember

Bigger batches: more tokens per second in total, cheaper. But each user gets slightly slower text. Decide first what you promise ("first token in 1 second for 95%"), then make the batch as large as that allows.
