In [[tool-calling]] you wrote a loop: ask the model, run the tool, ask again. That loop has a name. It is an **agent**. There is no more secret to it than that, but there are three ways it goes wrong, and those are worth a lesson.

## Workflow or agent?

| | Workflow | Agent |
| Who chooses the next step | you, in code | the model |
| Steps | always the same | different every time |
| Cost | known | open |
| Good for | "read, extract, save" | "find out why the test fails" |

> If you can write the steps down, write them down. Use an agent only when you cannot know them before.

## ReAct: think, act, look

If the model only acts, it runs around without a plan. If it only thinks, it invents facts. **ReAct** mixes both:

- **Thought:** "I need the population of Chandigarh first."
- **Action:** `search("population Chandigarh")`
- **Observation:** "about 1.06 million (2011)"
- **Thought:** "Now the area."

Each look at the real world corrects the next thought.

!fig s8-react-trace

!flow s8-react

!lab agent

## Trouble 1: it gets expensive

At each step the model reads **everything** so far. Suppose the start is 1000 tokens and each step adds 500:

$$ \text{input}(n) = \sum_{i=0}^{n-1} (1000 + 500 i) $$

- 5 steps: 5000 + 500 × 10 = 10000 tokens
- 20 steps: 20000 + 500 × 190 = 115000 tokens

Four times the steps, more than eleven times the cost. Trimming tool results and caching ([[context-caching]]) matter here more than anywhere.

## Trouble 2: small mistakes multiply

Each step is right 95% of the time. Great? For ten steps in a row:

$$ 0.95^{10} \approx 0.60 $$

Only 60% of the tasks succeed. With 20 steps 36%. So: fewer steps, and **checks** in between. An agent that can run the tests notices its own mistake.

## Trouble 3: it does not stop

It searches, finds nothing, searches the same again. And again. The bill arrives in the morning. Every agent needs:

- a maximum number of steps
- a budget in tokens or money
- a check for repetition: same tool, same arguments, stop
- a log

!mermaid 1

?? Why does the input cost grow faster than the number of steps?
* Every step reads the whole history again
- Tools become slower
- The answers get longer
= Step 10 pays for steps 1 to 9 once more.

## Build it

```python run
def agent(model, tools, question, max_steps=6, budget=20_000):
    log, seen, spent = [question], set(), 0
    for step in range(max_steps):
        spent += sum(len(str(x)) for x in log)            # it rereads everything
        if spent > budget:
            return "stopped: budget"
        thought, action, arg = model(log)
        if action == "finish":
            return arg
        if (action, arg) in seen:
            return "stopped: repeating itself"
        seen.add((action, arg))
        log += [thought, f"{action}({arg})", tools[action](arg)]
    return "stopped: too many steps"

facts = {"people": "1060000", "km2": "114"}
tools = {"look": lambda k: facts.get(k, "nothing found"), "calc": lambda e: str(round(eval(e, {"__builtins__": {}})))}

def good(log):
    if "look(people)" not in log: return "I need the people", "look", "people"
    if "look(km2)" not in log:    return "and the area", "look", "km2"
    if len(log) < 10:             return "divide", "calc", "1060000 / 114"
    return "done", "finish", log[-1] + " people per km2"

def lost(log): return "maybe here", "look", "population"

print(agent(good, tools, "How dense is Chandigarh?"))
print(agent(lost, tools, "How dense is Chandigarh?"))
print(round(0.95 ** 10, 2), sum(1000 + 500 * i for i in range(20)))
```
```out
9298 people per km2
stopped: repeating itself
0.6 115000
```

(`eval` is acceptable here only because this toy writes its own input. Never do that with a real model's text.)

## When is it an agent worth having?

Ask three questions. Can I not know the steps before? Can the agent **check** its result? Is a mistake cheap to undo? Three times yes: go. Coding agents are successful for exactly these reasons: the tests check, and git undoes.
