Your RAG system is running ([[hybrid-rerank]]). A colleague says: "I think it got better." **Think** is not a number. This lesson gives you the numbers, and more important: it tells you **which half is broken** when the answer is wrong.

## Two halves, two questions

An answer can be wrong for two completely different reasons:

1. The right chunk was **never found**. The model had no chance.
2. The chunk was in the prompt, and the model **did not use it**.

Fixing the prompt does not help in case 1. A better embedding does not help in case 2. So always measure both apart.

!fig s7-diagnose

!mermaid 1

## Measuring the search

You need a list of questions, and for each one the chunks that contain the answer.

| Metric | Question it answers |
| Recall@k | did the right chunks make it into the top k? |
| Precision@k | how much of the top k is useful? |
| MRR | how high is the **first** right one? |
| nDCG | is the whole order good? |

By hand: the right chunks are 3 and 7. The search returns 5, 3, 9, 7, 1.

- recall@3: one of two found, 1 / 2 = 0.5
- recall@5: both, 1.0
- the first right one is at place 2, so its reciprocal rank is 1 / 2 = 0.5

**nDCG** gives every place a discount, because users and models look at the top more:

$$ DCG = \sum_i \frac{\text{rel}_i}{\log_2(i + 1)} \qquad\qquad nDCG = \frac{DCG}{DCG \text{ of the best order}} $$

Here: right ones at 2 and 4 give 1/1.585 + 1/2.322 = 1.06. The best order (1 and 2) gives 1 + 0.63 = 1.63. nDCG = 1.06 / 1.63 = 0.65.

!flow s7-ndcg

> For RAG, watch recall@k first. What is not found cannot be answered.

## Measuring the answer

:::
#### Faithful
Is every sentence supported by the chunks?

Catches invented things.
#### Correct
Does it match the right answer?

Catches everything else.
#### Relevant
Does it answer **this** question?
:::

Faithful and correct are not the same. If the document is out of date, the answer can be faithful and wrong. Then your documents are the problem.

How do you check faithfulness automatically? Cut the answer into single claims and ask a second model for each one: "Is this supported by this text?" 4 of 5 claims supported is 0.8.

## The test set

50 to 200 real questions. Write them from real user logs, not from the documents: if you look at the text while writing, your question will use its words, and the search looks better than it is. Include

- questions with **no** answer in the documents (it should say so)
- exact codes and names
- questions that need two chunks

### Is the difference real?

You had 40 of 50 right, now 43. Better? With 50 questions the uncertainty is about

$$ \pm 1.96 \sqrt{\frac{0.8 \times 0.2}{50}} \approx \pm 0.11 $$

So 80% means "between 69 and 91". 86% is inside. You cannot tell yet.

!play s7-eval-ci

?? Recall@10 is 0.95, but answers are often wrong. What do you work on?
* The generation: prompt, order of chunks, the model
- The embedding model
- The chunk size of the index
= The right chunk is almost always in the prompt. The model does not make use of it.

## Build it

```python run
import math

def recall(got, right, k):  return len(set(got[:k]) & right) / len(right)
def rr(got, right):         return next((1 / i for i, d in enumerate(got, 1) if d in right), 0)
def ndcg(got, right, k):
    dcg  = sum(1 / math.log2(i + 1) for i, d in enumerate(got[:k], 1) if d in right)
    best = sum(1 / math.log2(i + 1) for i in range(1, min(len(right), k) + 1))
    return dcg / best

got, right = [5, 3, 9, 7, 1], {3, 7}
print(recall(got, right, 3), recall(got, right, 5), rr(got, right), round(ndcg(got, right, 5), 2))

p, n = 0.8, 50
print(round(1.96 * math.sqrt(p * (1 - p) / n), 2))
```
```out
0.5 1.0 0.5 0.65
0.11
```

Run this on every change, like unit tests. Then "I think it got better" becomes "recall@5 went from 0.71 to 0.82".
