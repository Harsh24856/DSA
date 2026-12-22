So far you built the model. From here on you **use** one that somebody else runs. You send a request, you get text back. It looks simple, and still most beginner bugs live right here. So let us open that one request and look inside.

## One request

You do not send "a question". You send a **list of messages**, and every message says who is speaking.

| Role | Who | What goes in |
| `system` | you, the developer | rules, tone, output format |
| `user` | the person | the question, documents |
| `assistant` | the model | its earlier answers |

Why separate them? Because the model was trained to trust them differently. "Always answer in English" belongs in `system`. What a stranger types belongs in `user`.

!fig s6-api-call

You already know what happens behind it: the chat template turns this list into one long token sequence, and the model continues it ([[decoding]]).

## The API has no memory

This surprises everybody once. You ask "Who wrote Hamlet?", then "When was he born?". If you send only the second message, the model asks: who?

> The server forgets you after every answer. Your app keeps the conversation and sends **all of it, every time**.

So the bill grows with each turn. Suppose every message has 100 tokens:

| Turn | Messages sent | Input tokens |
| 1 | 1 | 100 |
| 2 | 3 | 300 |
| 3 | 5 | 500 |

Three short turns, and you already paid for 100 + 300 + 500 = 900 input tokens.

!flow s6-roles

## Read the whole reply, not only the text

| Field | What it tells you |
| text | the answer |
| stop reason | `end_turn`: finished. `max_tokens`: **cut off** in the middle |
| usage | tokens in and out, this is your bill |

The classic bug: your JSON is broken "sometimes". The stop reason would have told you: the answer was cut off.

## When it fails

| Code | Meaning | What you do |
| 400, 401 | your request is wrong | fix it, never retry |
| 429 | too many requests | wait, retry |
| 500, 529 | their problem | wait, retry |

Do not retry at once. Wait 1 second, then 2, then 4: **exponential backoff**. And add a little randomness (**jitter**). Otherwise 1000 clients that failed together come back together, and it fails again.

!mermaid 1

## Streaming

The model writes one token after another. Without streaming you wait for the last one. With streaming you show each piece as it comes.

Suppose the first token takes 0.5 seconds and then 50 tokens come per second, for 400 tokens. The whole answer needs 0.5 + 8 = 8.5 seconds. The blocking user stares at nothing for 8.5 seconds. The streaming user starts reading after 0.5.

!play s6-stream

> Streaming does not make the answer faster. It makes the waiting shorter.

## The client you should write

A fake server that fails twice, so you can run it here:

```python run
import random

calls = {"n": 0}
def fake_api(messages):
    calls["n"] += 1
    if calls["n"] <= 2:
        return {"status": 429}
    return {"status": 200, "text": f"answer {len(messages)}", "stop": "end_turn", "usage": {"in": 100 * len(messages), "out": 20}}

def ask(messages, tries=5, sleep=lambda s: None):
    for i in range(tries):
        r = fake_api(messages)
        if r["status"] == 200:
            if r["stop"] == "max_tokens":
                raise ValueError("cut off: raise the limit")
            return r
        if r["status"] not in (429, 500, 529):
            raise ValueError("fix the request")
        sleep(2 ** i + random.random())        # 1, 2, 4 seconds and a bit
    raise TimeoutError("gave up")

history, spent = [], 0
for q in ["Who wrote Hamlet?", "When was he born?", "Where?"]:
    history.append({"role": "user", "content": q})
    r = ask(history)
    history.append({"role": "assistant", "content": r["text"]})
    spent += r["usage"]["in"]
print(calls["n"], len(history), spent)
```
```out
5 6 900
```

5 calls for 3 questions (two failures), 6 messages in the history, 900 input tokens. Exactly the table from above.

?? Your chatbot forgets the user's name after one message. Why?
* You did not send the earlier messages again
- The model's memory is full
- The temperature is too high
= The API keeps nothing between calls.
