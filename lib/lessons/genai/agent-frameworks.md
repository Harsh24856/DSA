You have written the loop, the tools, the memory and the checkpoints by hand. Good, because now you can judge the frameworks, and not just believe them. In this lesson we ask two separate questions: **what do I write my agent with**, and **where does it run**?

## Four layers

1. **Your agent:** instructions, tools, rules.
2. **The framework:** runs the loop, keeps the session.
3. **The runtime:** a cloud service that hosts it, isolates it, scales it.
4. **The model.**

!fig s8-agent-stack

People mix up layers 2 and 3 in interviews all the time. A framework is a **library** in your code. A runtime is a **place**.

## What a framework gives you

| You wrote it yourself in | The framework calls it |
| [[agent-loop-react]] | runner, agent |
| [[tool-calling]] | a decorated function |
| [[state-graphs]] | session, checkpoint |
| [[agent-memory]] | memory service |

The big clouds each have one: Google has ADK, Microsoft has the Agent Framework, AWS has Strands. LangGraph belongs to nobody's cloud. In all of them an agent looks nearly the same: a name, a model, instructions, a list of functions.

## What a runtime gives you

Your agent runs in a terminal. Now 10,000 people want it, and it may run for an hour. You need:

- **Isolation:** user A's session never touches user B's.
- **Scaling:** from 0 to many and back.
- **Identity:** in whose name does the agent call the calendar?
- **Traces:** what did it do at 3 at night?

You can build it with containers. Or take the managed one.

!flow s8-deploy

## Several agents

One agent with 40 tools and three jobs gets confused. Split it:

:::
#### Supervisor
One boss gives work to specialists and joins the results. The most common.
#### Handoff
The chat moves to another agent, like being connected in a call centre.
#### Pipeline
A, then B, then C. Really a workflow.
:::

**Parallel sub-agents.** Three searches that take 8, 5 and 12 seconds: one after another 8 + 5 + 12 = 25 seconds, all at once 12, the slowest one. But the tokens are the same. In fact more, because the boss must read all the results.

!play s8-fanout

> Splitting buys time and clean contexts. It never saves money.

?? Three sub-agents run in parallel. What gets smaller?
* The waiting time
- The number of tokens
- The number of model calls
= Each one still does all its work; only the clock runs once.

## Agentic AI?

You will be asked. An **agent** is one model in a loop with tools. **Agentic AI** is the bigger picture: systems of agents that plan and act over many steps with little supervision.

## How to choose

Do not begin with the framework. Begin with: where are my data, my logins, my models? If the company lives in one cloud, use that runtime. And keep your tools as plain functions behind a thin layer, so you can move.

!mermaid 1

## Build it: a supervisor

```python run
import asyncio, time

async def specialist(name, seconds):
    await asyncio.sleep(seconds / 100)            # stands for model calls
    return f"{name} done"

async def one_by_one(jobs): return [await specialist(*j) for j in jobs]
async def together(jobs):   return await asyncio.gather(*(specialist(*j) for j in jobs))

jobs = [("flights", 8), ("hotels", 5), ("visa", 12)]
def clock(f):
    t = time.perf_counter(); r = asyncio.run(f(jobs)); return (time.perf_counter() - t) * 100, r

a, _ = clock(one_by_one)
b, result = clock(together)
print("in a row at least 25:", a >= 25)
print("together clearly faster:", b < a * 0.7)
print(result)
```
```out
in a row at least 25: True
together clearly faster: True
['flights done', 'hotels done', 'visa done']
```

## The honest advice

Write the first version without a framework. It is 50 lines, you have seen it. Take one when you need what it does well: checkpoints, tracing, hosting. If you cannot explain what it does for you, you do not need it yet.
