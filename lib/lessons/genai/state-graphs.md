The agent loop from [[agent-loop-react]] is a `while` loop in memory. Now real life arrives: a person must approve step 4 and is at lunch. The server restarts at step 6. The customer comes back tomorrow. A `while` loop cannot wait until tomorrow. A **state graph** can.

## The idea: write the program as a map

Three pieces:

- **State:** one dictionary with everything we know so far.
- **Nodes:** functions. They read the state and return **what changed**.
- **Edges:** where to go next. A normal edge is fixed, a **conditional** one asks a function.

!fig s8-state-graph

Your agent loop as a graph has two nodes: `agent` (call the model) and `tools` (run the tool). After `agent`, a small function looks at the last message: does it ask for a tool? Go to `tools`. If not, end. After `tools`, always go back to `agent`.

!mermaid 1

This is what the library **LangGraph** gives you. But the idea is older than any library.

## Updates and reducers

A node returns only the changed part, for example `{"count": 3}`. What if two nodes write to the same key? Each key has a rule, a **reducer**:

| Key | Reducer | Old and new | Result |
| `count` | replace (the default) | 2 and 3 | 3 |
| `messages` | append | [a] and [b] | [a, b] |

Forget the append rule on `messages`, and each step wipes the conversation. Everybody makes this mistake once.

## The real gain: checkpoints

After **every** node, save the whole state to a database, under a `thread_id`.

> The program can now die at any moment. Load the last state, go on from there.

!play s8-resume

And two things come for free: you can look at every step afterwards, and you can go back to step 3 and try something else.

## Waiting for a person

"Refund 200 euros?" should be approved. The node calls `interrupt()`. The state is saved and the program **ends**. No server waits. Three hours later someone clicks yes, you call the graph again with the same `thread_id`, and it goes on.

!flow g-interrupt

One trap: on resume, the paused node runs again **from its beginning**. If it sent an email before the `interrupt`, the email goes out twice. So put nothing with side effects before the pause.

?? Where do you put the code that charges the card?
* After the interrupt
- Before the interrupt
- It does not matter
= The node restarts from its first line on resume. What comes before runs twice.

## Two kinds of memory

| | Checkpointer | Store |
| Remembers | this conversation | the user, across all conversations |
| Key | thread id | user id |
| Example | "we are at step 4" | "is vegetarian" |

## Build it: a graph engine in 25 lines

```python run
import json

class Graph:
    def __init__(self, reducers): self.nodes, self.edges, self.red, self.db = {}, {}, reducers, {}
    def run(self, thread, update=None, start="agent"):
        saved = json.loads(self.db[thread]) if thread in self.db else {"at": start, "s": {}}
        s, at = saved["s"], saved["at"]
        s = self.merge(s, update or {})
        while at != "end":
            out = self.nodes[at](s)
            if out == "pause":
                self.save(thread, at, s); return "waiting"
            s = self.merge(s, out)
            nxt = self.edges[at]
            at = nxt(s) if callable(nxt) else nxt
            self.save(thread, at, s)                   # checkpoint after every node
        return s
    def merge(self, s, u):
        return {**s, **{k: self.red.get(k, lambda a, b: b)(s.get(k), v) for k, v in u.items()}}
    def save(self, t, at, s): self.db[t] = json.dumps({"at": at, "s": s})

g = Graph({"log": lambda a, b: (a or []) + b})
g.nodes = {
    "agent":  lambda s: {"log": ["wants refund 200"], "amount": 200},
    "ask":    lambda s: "pause" if "ok" not in s else {"log": ["approved" if s["ok"] else "refused"]},
    "refund": lambda s: {"log": [f"paid {s['amount']}"]},
}
g.edges = {"agent": lambda s: "ask" if s["amount"] > 50 else "refund", "ask": lambda s: "refund" if s["ok"] else "end", "refund": "end"}

print(g.run("t1"))
print(json.loads(g.db["t1"])["at"])        # the program could stop here for days
print(g.run("t1", {"ok": True})["log"])
```
```out
waiting
ask
['wants refund 200', 'approved', 'paid 200']
```

Between line one and line three the program could have been switched off. Everything it needs is in `db`.

## Do I need this?

For one question and one answer: no. As soon as something has to **wait, survive or be approved**: yes.
