Vector search understands meaning: "money back" finds "refund" ([[vector-search]]). Now a customer writes: "Error **E-4021** when paying". The vector for that is roughly "some payment error", and you get ten chunks about payment errors, but not the one that says E-4021. For **exact words** we need the old way too.

## Two searches, two blind spots

| Question | Keyword search | Vector search |
| "E-4021" | perfect | blind |
| "I want my money back" | blind, if the text says refund | perfect |
| a person's name | perfect | weak |

The plan: run both, merge the lists, then let a careful reader sort the best ones.

## BM25: keyword search done right

It is TF-IDF ([[text-as-numbers]]) with two repairs:

$$ \text{score} = \sum_{w \in q} \text{idf}(w) \cdot \frac{tf \cdot (k_1 + 1)}{tf + k_1 \left(1 - b + b \frac{\text{len}}{\text{avg len}}\right)} $$

1. **Saturation.** A word that occurs 20 times is not 20 times better than once. With $k_1 = 1.5$ and an average length: once gives 1, twice 1.43, twenty times 2.33. It can never pass 2.5.
2. **Length.** Long texts contain more words by chance, so they are held back.

And idf does the main job: "E-4021" is rare, so it counts a lot. "When" counts nothing.

!flow s7-bm25

## Merging the lists

BM25 says 14.2, the cosine says 0.83. You cannot add them, they are different units. So we throw the scores away and use only the **rank**:

$$ \text{RRF}(d) = \sum_{\text{lists}} \frac{1}{60 + \text{rank}(d)} $$

By hand:

| Chunk | BM25 rank | Vector rank | Sum |
| A | 1 | not found | 1/61 = 0.0164 |
| B | 3 | 2 | 1/63 + 1/62 = 0.0320 |

B wins. Two good places beat one first place. **Both searches agree** is strong evidence. The 60 makes sure that rank 1 is not too much better than rank 2.

!play s7-rrf

## Reranking: read the best ones properly

So far question and chunk were turned into vectors **separately**. That is fast, because the chunk vectors are ready. But the model never saw the two together.

A **cross-encoder** reads both in one text: "Question: ... Passage: ..." and gives one score. It can see that "not refundable" is the opposite of what was asked. A vector often cannot.

!fig s7-bi-cross

| | Bi-encoder | Cross-encoder |
| Sees both texts together | no | yes |
| Chunk side prepared before | yes | no |
| Cost per question | one search | one model run **per chunk** |

So we never run it on everything. We build a funnel:

- 10 million chunks, cheap searches: 50 from each
- merge: about 80
- rerank: the best 5
- into the prompt

!mermaid 1

?? Why not rerank all chunks?
* It needs one model run per chunk
- It is less accurate
- It cannot read long texts
= Nothing can be prepared in advance, so the cost grows with the number of candidates.

## Build it

```python run
import math
from collections import Counter

docs = {"A": "error e-4021 means the card was declined",
        "B": "a declined card is often a bank problem try another card",
        "C": "how to change your email address"}
toks = {d: t.split() for d, t in docs.items()}
avg = sum(map(len, toks.values())) / len(toks)

def bm25(q, k1=1.5, b=0.75):
    out = {}
    for d, w in toks.items():
        tf, s = Counter(w), 0
        for t in q.split():
            df = sum(t in x for x in toks.values())
            if tf[t]:
                idf = math.log(1 + (len(toks) - df + 0.5) / (df + 0.5))
                s += idf * tf[t] * (k1 + 1) / (tf[t] + k1 * (1 - b + b * len(w) / avg))
        out[d] = s
    return sorted((d for d in out if out[d] > 0), key=lambda d: -out[d])

def rrf(*lists, k=60):
    s = Counter()
    for l in lists:
        for r, d in enumerate(l, 1):
            s[d] += 1 / (k + r)
    return [(d, round(v, 4)) for d, v in s.most_common()]

words = bm25("card declined e-4021")
vectors = ["B", "A", "C"]                 # what a vector search might say
print(words)
print(rrf(words, vectors))
```
```out
['A', 'B']
[('A', 0.0325), ('B', 0.0325), ('C', 0.0159)]
```

A and B are tied: each was first once and second once. This is the moment where the reranker earns its money.
