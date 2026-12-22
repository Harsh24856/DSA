A person can read "Sure! The total is about 42 euros." Your program cannot. It wants `{"total": 42.0}`. This lesson is about getting data out of a model that only knows how to write text.

## Step by step to something reliable

| Approach | What you get | What still breaks |
| "Answer in JSON" | mostly JSON | "Here is your JSON:" in front of it |
| JSON mode | always valid JSON | wrong field names, missing fields |
| Strict schema | always **your** shape | values can still be wrong |

A **schema** describes the shape: which fields, which types, which values are allowed.

```json
{ "type": "object",
  "properties": {
    "category": { "type": "string", "enum": ["card", "loan", "login", "other"] },
    "amount":   { "type": ["number", "null"] } },
  "required": ["category", "amount"] }
```

- `enum`: only these four words are possible.
- `["number", "null"]`: "not in the text" is a legal answer. Without it the model must invent a number.

## How can a model be *forced*?

You know that decoding picks from probabilities ([[decoding]]). So before picking, the server asks: which tokens would still fit the schema? All others get probability 0.

After `"category": "` only four continuations are allowed. The model can want to write "unknown" as much as it likes. It cannot.

!fig s6-json-mask

This is **constrained decoding**.

> A schema guarantees the **shape**, never the **truth**. `{"amount": 999}` is perfectly valid and perfectly wrong.

## So you still check

Some rules no schema can say: the end date must be after the start date, the sum must match the lines. These go into your code. And when a check fails, do not just ask again. **Tell the model what was wrong:**

"amount must be positive, you sent -5. Correct it."

!flow s6-retry

How often do you need that? If one try fails 10% of the time, two tries both fail in 0.1 × 0.1 = 0.01 of the cases, three in 0.001. So two or three tries are enough. Then stop and report an error. Never loop forever.

!play s6-retry-odds

## Build it

```python run
import json

def validate(text):
    try:
        d = json.loads(text)
    except json.JSONDecodeError:
        return None, "not valid JSON"
    if d.get("category") not in ("card", "loan", "login", "other"):
        return None, f"category must be card, loan, login or other, got {d.get('category')!r}"
    if d.get("amount") is not None and d["amount"] <= 0:
        return None, "amount must be positive or null"
    return d, None

replies = iter(['Sure! {"category": "card"}', '{"category": "cards", "amount": 5}', '{"category": "card", "amount": 5}'])

def extract(prompt, tries=3):
    for i in range(tries):
        data, err = validate(next(replies))        # here you would call the model
        if data:
            return data
        print("try", i + 1, "->", err)
        prompt += f"\nYour last answer was wrong: {err}. Send only the corrected JSON."
    raise ValueError("gave up")

print(extract("..."))
```
```out
try 1 -> not valid JSON
try 2 -> category must be card, loan, login or other, got 'cards'
{'category': 'card', 'amount': 5}
```

In real projects **Pydantic** does the `validate` part: you write a class with types, and it checks and explains the errors for you.

## Designing a good schema

- Few fields. Every field is a chance to be wrong.
- `enum` instead of free text wherever you can.
- `null` or a `not_found` field for missing data.
- Put a `reasoning` field **before** the `answer` field. The model writes from left to right, so it thinks first. The other way round it would only defend its guess.

?? You use a strict schema. What can still go wrong?
* The values can be false
- The JSON can be broken
- A field can be missing
= The mask controls the form of the text, not whether it is true. (Broken JSON can still happen if the answer is cut off at the token limit.)
