Your model works. Now a thousand people want it, and somebody asks: how many GPUs? How fast will it feel? You can answer both with a pencil, if you understand **one** thing: writing one token means reading the whole model once.

## Two phases

You send 2000 tokens and get 300 back.

:::
#### Prefill: read
All 2000 tokens go through **at once**. The GPU has a lot to calculate and is happy.

You feel it as: how long until something appears? **TTFT**, time to first token.
#### Decode: write
One token at a time, 300 rounds.

You feel it as: how fast does it write? **TPOT**, time per output token.
:::

$$ \text{latency} \approx \text{wait} + TTFT + \text{output tokens} \times TPOT $$

By hand: TTFT 0.4 s, 20 ms per token, 300 tokens: 0.4 + 300 × 0.02 = 6.4 seconds.

!flow s9-request

## Why decode is slow

For each new token, **every** weight must be brought from memory to the calculator, once, and is used for just 2 operations (multiply, add). A GPU could do hundreds of operations in the time it takes to fetch that weight. So it waits. We say decode is **memory bound**.

Imagine a cook who cuts an onion in a second but walks a minute to the cellar for each one.

$$ \text{tokens per second} \le \frac{\text{memory bandwidth}}{\text{size of the weights}} $$

An 8 billion model in 16 bits is 16 GB. A GPU with 3200 GB per second: 3200 / 16 = 200 tokens per second at most, for **one** user. A faster calculator would change nothing. **Smaller weights** would ([[quantisation]], later).

!fig s9-roofline

## Why batching is nearly free

The cook walks to the cellar anyway. So let him bring onions for 32 people. The weights are read once and used for all 32 users. The speed per user stays almost the same, the total grows 32 times.

> Weights are read once per step, no matter how many users share the step.

Until when? Until the calculator is finally busy, or until the memory is full. And memory is the next question.

?? One user gets 100 tokens per second. With 8 users in the batch, about how many tokens per second in total?
* Close to 800
- 100
- 12
= The weights are read once for all eight, so the total grows almost eight times.

## What fills the memory?

$$ \text{memory} = \text{weights} + \text{KV cache} $$

**Weights:** parameters times bytes. 8 billion × 2 = 16 GB. Fixed.

**KV cache:** keys and values of all past tokens, for all users. It grows with every token and every user. For our 8B model it is about 128 KB per token. 32 users with 8000 tokens each: 32 × 8000 × 128 KB is about 33 GB. **Twice** as much as the model!

!lab memory

So on an 80 GB card: 80 - 16 = 64 GB are left for the cache, about 60 users at full length. That is how you answer the GPU question.

## Build it

```python run
def plan(params_b, bytes_per, layers, kv_heads, head_dim, gpu_gb, bw_gbs, ctx):
    weights = params_b * bytes_per                                   # GB
    kv_per_token = 2 * layers * kv_heads * head_dim * 2 / 1e9        # GB, 16-bit
    users = (gpu_gb * 0.9 - weights) / (kv_per_token * ctx)
    return weights, round(kv_per_token * 1e6), int(users), bw_gbs / weights

w, kv, users, tps = plan(8, 2, 32, 8, 128, gpu_gb=80, bw_gbs=3200, ctx=8000)
print(w, "GB weights,", kv, "KB per token")
print(users, "users at 8000 tokens,", tps, "tokens/s each at most")

w, kv, users, tps = plan(8, 0.5, 32, 8, 128, gpu_gb=80, bw_gbs=3200, ctx=8000)
print("4-bit:", w, "GB,", users, "users,", tps, "tokens/s")
print(round(0.4 + 300 * 0.02, 1), "s")
```
```out
16 GB weights, 131 KB per token
53 users at 8000 tokens, 200.0 tokens/s each at most
4-bit: 4.0 GB, 64 users, 800.0 tokens/s
6.4 s
```

(I kept 10% of the memory free, as every engine does.)

## Which number is bad, and what helps

| Users complain | Look at | Try |
| "Nothing happens" | TTFT | shorter prompts, prompt caching, less waiting |
| "It writes slowly" | TPOT | smaller weights, speculative decoding |
| "It hangs sometimes" | p95, not the average | smaller batches, chunked prefill |

Always look at **p95**, the time that 95 of 100 requests beat. The average hides the angry users.
