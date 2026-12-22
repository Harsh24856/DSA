The API forgets everything, so each request must carry **all** the model needs: rules, documents, history, question ([[api-roles-streaming]]). That space, the **context window**, is limited and you pay for every token in it. So the real skill is not writing prompts. It is deciding **what goes in, and in which order**.

## The window is a suitcase

Suppose it holds 8000 tokens.

| What | Tokens |
| Room for the answer | 1000 |
| System prompt and tools | 1500 |
| Documents | 3000 |
| History | 2000 |
| Question | 100 |

Together 7600. It fits. After three more turns it will not. Then something has to stay at home, and **you** choose what.

!fig s6-context-window

> Reserve the room for the answer **first**. If you forget it, the answer is cut off.

## What to throw out

1. **Trim tool results.** An API returned 200 fields and you need 4.
2. **Fewer, better documents.** 5 good pieces beat 20 mediocre ones.
3. **Old turns.** Drop the oldest, or ask a model to **summarise** them. That is called compaction.

!flow s6-budget

### More is not better

Even if a million tokens fit, the model does not read them all equally well. Facts at the beginning and at the end are found more often than those in the middle ("lost in the middle"). So put the important rule early and the question last.

## Caching: do not pay twice

Look at two requests of the same chat. The first 95% is identical: same rules, same documents, same history. The server could keep the KV cache of that part instead of computing it again. That is **prompt caching**, and reading from it often costs only about a tenth of the normal price.

But there is one strict rule:

> Only an **identical beginning** can be reused. At the first different token, the reuse ends.

So look at these two prompts:

:::
#### Bad
"Today is 14:03:22. You are ..."

The time changes on every call. Everything after it is new. Nothing is ever cached.
#### Good
"You are ... [rules] [documents] [history] Today is 14:03:22. Question: ..."

Everything before the time is reused.
:::

Sort by how often it changes: tools, system prompt, documents, history, question.

!mermaid 1

### Is it worth it?

10,000 tokens of fixed text at 3 dollars per million is 0.03 dollars per call. 1000 calls: 30 dollars. With the cache at a tenth: about 3 dollars. (The first write costs a little extra, and the cache lives only for some minutes.)

!lab cost

## Build it

```python run
def fit(system, docs, history, question, window=8000, answer=1000):
    left = window - answer - system - question
    keep_docs = []
    for score, size in sorted(docs, reverse=True):          # best documents first
        if size <= min(left, 3000 - sum(s for _, s in keep_docs)):
            keep_docs.append((score, size)); left -= size
    keep_hist = []
    for size in reversed(history):                           # newest turns first
        if size > left: break
        keep_hist.append(size); left -= size
    return len(keep_docs), len(keep_hist), left

docs = [(0.9, 1200), (0.8, 1500), (0.5, 900)]
history = [800] * 6
print(fit(system=1500, docs=docs, history=history, question=100))

def cached_prefix(a, b):
    n = 0
    for x, y in zip(a, b):
        if x != y: break
        n += 1
    return n

rules = ["rule"] * 900
print(cached_prefix(["14:03"] + rules, ["14:04"] + rules), cached_prefix(rules + ["14:03"], rules + ["14:04"]))
```
```out
(2, 3, 300)
0 900
```

Two documents and the newest three turns fit, 300 tokens are left. And the second line is the whole caching lesson: the clock in front gives 0 reusable tokens, the clock at the end 900.

?? Your cache hit rate is 0. What do you check first?
* Whether something at the start changes on every call
- Whether the model is too small
- Whether the temperature is 0
= A timestamp, a user name or a random id near the top ends the shared prefix at once.
