"I am vegetarian", says the user on Monday. On Friday the agent recommends a steak house. The model did not forget. It never remembered: between two calls it keeps **nothing** ([[api-roles-streaming]]). So if we want memory, we have to build it.

## Memory is text you put back

There is only one place the model can see: the context window. So all memory works like this:

1. **Write** something down in a store.
2. Later, **find** the right notes.
3. **Put** them in the prompt.

> The model has no memory. Your code has one, and shows the model a page of it.

!fig s8-memory-tiers

## Short and long

**Short-term** is this conversation. Keep the last turns word for word. When it grows, replace the old ones by a summary: "The user plans a trip to Goa in March, budget 30,000."

**Long-term** survives the conversation. It helps to separate three kinds, and people have the same three:

:::
#### Episodic
What happened. "On Monday we booked a flight."
#### Semantic
What is true. "Is vegetarian. Lives in Chandigarh."
#### Procedural
How to do things. "This user wants short answers, in a table."
:::

## Finding the right notes

After a year there are 5000 notes, and you can show 5. Which? Closeness of meaning alone is not enough. Three signals:

$$ \text{score} = \text{relevance} + \text{importance} + \text{recency} $$

- **Relevance:** cosine similarity with the question.
- **Importance:** "has a nut allergy" counts more than "said hello".
- **Recency:** newer is better. For example $0.99^{\text{hours}}$: after one day 0.79, after a week 0.18.

By hand, for "Book dinner for me tonight":

| Note | Relevance | Importance | Recency | Sum |
| Is vegetarian | 0.8 | 0.9 | 0.2 | 1.9 |
| Asked about the weather | 0.1 | 0.1 | 1.0 | 1.2 |
| Liked the Thai place | 0.9 | 0.5 | 0.3 | 1.7 |

Take the best two: vegetarian, Thai place. Exactly what a good waiter would remember.

!flow s8-mem-rank

!play s8-mem-decay

## Writing is harder than reading

Most memory systems fail when they write:

| Mistake | Result |
| Save everything | noise hides the important notes |
| Never update | "lives in Delhi" and "lives in Pune" both exist |
| Save what a web page said | an attacker writes into your memory, for ever |

So after a conversation, ask a model: "Which lasting facts about the user are new?" Then compare with the old notes: **add, update, or ignore**. And the user must be able to see and delete them.

!mermaid 1

?? The user moved from Delhi to Pune. What should the memory do?
* Replace the old fact
- Add a second fact
- Wait until the old one fades
= Two contradicting facts can both be found, and the model picks one by luck.

## Build it

```python run
import re

class Memory:
    def __init__(self): self.notes = {}
    def write(self, key, text, importance, hour):
        action = "update" if key in self.notes else "add"
        self.notes[key] = (text, importance, hour)                   # same key: replace
        return action
    def find(self, question, now, k=2):
        q = set(re.findall(r"\w+", question.lower()))
        def score(n):
            text, imp, hour = n
            rel = len(q & set(text.lower().split())) / len(q)         # stand-in for cosine
            return rel + imp + 0.99 ** (now - hour)
        return [n[0] for n in sorted(self.notes.values(), key=score, reverse=True)[:k]]

m = Memory()
print(m.write("city", "lives in Delhi", 0.6, hour=0), m.write("city", "lives in Pune", 0.6, hour=100))
m.write("food", "no meat for dinner", 0.9, hour=5)
m.write("chat", "asked about the weather", 0.1, hour=165)
print(m.find("Book dinner for me tonight", now=168))
print(round(0.99 ** 24, 2), round(0.99 ** 168, 2))
```
```out
add update
['no meat for dinner', 'lives in Pune']
0.79 0.18
```

The newest note (the weather) did not win, because it is neither relevant nor important.

## Start small

First a summary and the last ten turns. Then a short list of facts per user that you **always** put in the prompt. Only when that list becomes too long do you need search. Many good products never get that far.
