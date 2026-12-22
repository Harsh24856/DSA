You can call a model. Now: what do you write to it? Forget "magic words". A prompt is an **instruction for a smart new colleague who knows nothing about your company**. If a stranger could misunderstand it, the model will too.

## A bad prompt and a good one

Bad: "Classify this ticket: {text}"

What are the classes? What if none fits? In what form should the answer come? The model must guess, and it guesses differently each time.

The good one has six parts:

1. **Role and goal:** "You sort support tickets for a bank."
2. **Rules:** "Choose exactly one of: card, loan, login."
3. **Output format:** "Answer with the one word only."
4. **A way out:** "If none fits, answer other."
5. **Examples:** two or three, including a hard one.
6. **The data, in tags, last:** `<ticket>...</ticket>`

!fig s6-prompt-parts

> The way out is the part people forget. Without it, you **force** the model to invent something.

## Patterns, from cheap to expensive

:::
#### Zero-shot
Just ask. Always try this first.
#### Few-shot
Show 2 to 5 examples. They teach format and edge cases better than long rules.
#### Chain of thought
"Think step by step, then answer." The model writes its way to the result.
#### Self-consistency
Ask 5 times, take the majority.
:::

### Why does thinking aloud help?

Each token is one pass through the network. If the answer must come at once, the model has one pass to solve the whole problem. If it may write intermediate steps, each step can use the ones before it. The text is its scratch paper.

It costs more output tokens and time. For "is this email spam?" it is a waste.

### When does voting help?

If one answer is right 70% of the time and mistakes are independent, a vote of 3 is right in this many cases:

$$ P = 0.7^3 + 3 \times 0.7^2 \times 0.3 = 0.343 + 0.441 = 0.784 $$

70% became 78%, for three times the price. Whether that is worth it, you decide:

!play s6-vote

If a single answer is right less than half the time, voting can make it **worse**.

## Split the task

One giant prompt that reads, decides, writes and checks is impossible to debug. Cut it:

- **Chaining:** extract the facts, then write the answer from the facts. Each step can be tested alone.
- **Routing:** a small cheap model sorts the requests; only hard ones go to the big one.
- **Evaluator loop:** one call writes, another criticises, the first repairs.

!flow s6-chain

!mermaid 1

## Hallucination

The model was trained to write **likely** text, not **true** text. A made-up reference looks just as likely as a real one. You cannot switch that off, but you can fight it:

| Fix | Why it helps |
| Allow "I do not know" | guessing is no longer the only way out |
| Give it the source text | copying is easier than remembering |
| Ask for a quote | you can check in code whether it is there |
| Check numbers and names in code | code does not hallucinate |

## Measure, do not feel

```python run
def model(prompt):                       # a stand-in for a real model
    t = prompt.split("<ticket>")[1].lower()
    if "card" in t: return "card"
    if "password" in t: return "login"
    return "other" if "other" in prompt.split("<ticket>")[0] else "loan"   # forced to guess

tests = [("My card was stolen", "card"), ("Forgot my password", "login"), ("Your office is cold", "other")]
A = "Choose one of: card, loan, login.\n<ticket>{}"
B = "Choose one of: card, loan, login. If none fits answer other.\n<ticket>{}"

for name, p in [("A", A), ("B", B)]:
    right = sum(model(p.format(t)) == want for t, want in tests)
    print(name, f"{right}/{len(tests)}")
```
```out
A 2/3
B 3/3
```

A small list of examples with the right answers beats any opinion about prompts. Change one thing, run it again, keep it only if the number goes up. More on this later in [[evals-judge]].

?? The model invents an order number when the email has none. What do you change first?
* Allow a "not found" answer
- Raise the temperature
- Write "do not hallucinate"
= It invents because the prompt left it no other way to finish the task.
