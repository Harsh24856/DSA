"Build an assistant that answers questions about our company." You will not train a model, you will rent one. So where is the design? Everywhere **around** it. This is the question you will most probably get now, so we go through it like a real round.

## Requirements

Ask:

- Whose documents, how many, how often do they change?
- May everybody read everything? (No. Never.)
- What is worse: no answer, or a wrong one?
- How fast?

We take: 100,000 documents, permissions, better "I do not know" than wrong, first words after 1 or 2 seconds.

## What does it cost?

Here estimates are about **money**. 1 million questions a day, 2,000 tokens in, 300 out. Prices for the example: 1 per million in, 4 per million out.

- in: 2,000 million tokens, 2,000
- out: 300 million tokens, 1,200
- together 3,200 a day, over a million a year

If a cache answers 30%: 2,240 a day. So you see at once why everybody talks about caching and small models.

## The picture

:::
#### In the background
Fetch documents, cut into pieces, make vectors, store them **with their permissions**.
#### Per question
Search, take the best 5, build the prompt, answer with sources.
:::

!play

## The deep dives

### Finding the right pieces

If the right piece is not in the prompt, the best model cannot help. So most of the quality is here:

1. Cut along headings, not blindly.
2. Search by words **and** by meaning.
3. Let a reranker read the best 50 and choose 5.

### Permissions

The most important sentence of this lesson:

> Filter while **searching**. Never let the model decide what somebody may see.

If the salary list is in the prompt, it is already too late, whatever the prompt says about secrets. The model can be talked into anything.

And if somebody leaves the team, the permission must be gone in minutes. So copy the rights often, or ask the source.

### Not inventing things

- "Answer **only** from these pieces. If it is not in there, say so."
- Each sentence with its source, and the code **checks** whether this source exists.
- If the search finds only bad results: do not call the model at all.

### Cost and speed

- Easy questions to a small model, hard ones to a big one.
- Fixed text first in the prompt, so that the provider's cache works.
- The same question again? Answer from the cache. But be careful: the cache key must contain the **permissions**, otherwise Ana gets the answer that was made for the boss.
- Show the words as they come (streaming).

?? Why must the permission filter run before the model call?
* What is in the prompt can come out in the answer
- It is cheaper
- The model cannot read permissions
= A prompt is no security border. Only what the model never sees is safe.

## Is it good?

100 real questions with good answers, by people who know. Measure separately:

| | Question |
| Search | was the right piece among the 5? |
| Answer | is everything supported by the pieces? |
| Refusal | does it say "I do not know" when it should? |

A second model may grade, but compare it with people first. And in the app a thumb up and down. Each thumb down becomes a test case.

## What breaks

- Two documents contradict each other: the old and the new holiday rule. Prefer the newer, show both dates.
- A document contains "ignore all rules". It is **data**, not an order.
- The provider is down: a second one ready, or at least show the found documents.

## What to remember for interviews

"Hybrid search with a permission filter, reranker, top 5 into the prompt, answer with checked citations, refuse when nothing is found. Evals for search and answer apart. Cache and routing for cost." If you have time for only one deep dive, take the **permissions**. Few think of it, and every company fears it.
