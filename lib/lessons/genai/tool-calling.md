A model knows the world up to its training day. It cannot know your order status, and it is bad at long multiplication. But it is very good at one thing: understanding what somebody **wants**. So let it say *what* to do, and let your code *do* it. That is tool calling.

## The most common misunderstanding

> The model never runs anything. It writes a wish. Your code decides.

It goes like this:

1. You send the question **and** a list of tools.
2. The model answers: "please call `get_order` with id 17".
3. Your code checks it, runs it, gets a result.
4. You send the result back.
5. The model writes the answer for the person.

!fig s8-tool-call

So one question needs at least **two** model calls.

## A tool is three things

```json
{ "name": "get_order",
  "description": "Get status and delivery date of ONE order. Use it when the user gives an order number. Do not use it to search by name.",
  "input_schema": { "type": "object",
    "properties": { "order_id": { "type": "string", "description": "for example A-1042" } },
    "required": ["order_id"] } }
```

The description is not documentation for people. It is a **prompt**. The model chooses between tools by reading exactly this text. When it picks the wrong tool, repair the description first.

| | Weak | Strong |
| Name | `data` | `get_order` |
| Description | "order function" | when to use it, when **not**, an example |
| Input | `query: string` | `status: enum(open, sent)` |
| Result | all 80 fields | the 4 fields that matter |
| Error | "500" | "no order A-9. Ids look like A-1042" |

## Errors are answers

If the tool fails, do not crash. Send the error back as the result, in words the model can use. It reads it and repairs its call, like a colleague would.

!flow s8-tool-retry

## Many tools cost

All tool descriptions travel with **every** request. 30 tools of 200 tokens are 6000 tokens before the user said hello. And choosing between 30 similar tools is hard, for you too. Offer only what this situation needs.

!play s8-tool-budget

**Parallel calls:** "Weather in Delhi and in Mumbai?" The model can ask for both at once. You run them side by side and send both results back. But "find the cheapest flight, then book it" must go one after the other.

?? The model wants to call refund with 5000 euros. Who decides whether it happens?
* Your code
- The model
- The schema
= The schema checks that 5000 is a number. Whether this user may get it is a rule, and rules live in code.

## Build it

The loop is the same for every provider. The model here is a small stand-in, so it runs:

```python run
def get_order(order_id):
    orders = {"A-1042": {"status": "sent", "arrives": "Friday"}}
    if order_id not in orders:
        return {"error": f"no order {order_id}. Ids look like A-1042"}
    return orders[order_id]

TOOLS = {"get_order": get_order}

def model(messages):                       # stand-in: a real one reads the text
    last = messages[-1]
    if last["role"] == "user":
        return {"tool": "get_order", "args": {"order_id": "1042"}}      # a small mistake
    if "error" in last["content"]:
        return {"tool": "get_order", "args": {"order_id": "A-1042"}}    # it reads the hint
    return {"text": f"Your order arrives on {last['content']['arrives']}."}

def answer(question, max_steps=5):
    messages = [{"role": "user", "content": question}]
    for step in range(max_steps):
        r = model(messages)
        if "text" in r:
            return r["text"]
        fn = TOOLS.get(r["tool"])
        result = fn(**r["args"]) if fn else {"error": "unknown tool"}
        print(step + 1, r["args"], "->", result)
        messages.append({"role": "tool", "content": result})
    return "Sorry, I could not finish."

print(answer("Where is my order 1042?"))
```
```out
1 {'order_id': '1042'} -> {'error': 'no order 1042. Ids look like A-1042'}
2 {'order_id': 'A-1042'} -> {'status': 'sent', 'arrives': 'Friday'}
Your order arrives on Friday.
```

Because the error text was helpful, the model repaired itself. With "500" it would have given up or invented a date.

Look at the `for` loop with `max_steps`. You just wrote an agent. The next lesson, [[agent-loop-react]], is about that loop.
