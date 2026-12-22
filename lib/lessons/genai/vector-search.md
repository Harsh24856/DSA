Your chunks are vectors now ([[embedding-models]]). A question comes in and becomes a vector too. The search is one sentence: **find the closest vectors**. With a thousand it is trivial. With a hundred million it is a real problem. Let us see why, and how to solve it.

## The simple way: compare with all

With length 1 vectors, closeness is the dot product.

By hand, question (0.6, 0.8):

| Chunk | Vector | Score |
| A | (1, 0) | 0.6 |
| B | (0, 1) | 0.8 |
| C | (0.6, 0.8) | 0.36 + 0.64 = 1 |

C wins. This is **flat** or exact search. It is always right.

!flow s7-cosine

What does it cost? 100 million vectors of 1024 numbers: 100 × 1024 = 102400 million multiplications, for **one** question. Too slow for a website.

## Give up a little exactness

Do we need the 10 best **exactly**? If we get 9 of them in a hundredth of the time, nobody will notice. This is **approximate nearest neighbour** search, ANN.

We measure it with **recall@k**: of the true best $k$, how many did we find? 9 of 10 is 0.9.

> Every index in this lesson is a different way to trade a bit of recall for a lot of speed.

## Way 1: sort into boxes, IVF

Group the vectors into, say, 1000 clusters, each with a centre. For a question, find the closest centres and look **only** in those boxes.

With 10 boxes of 1000 you read 1% of the data. The danger: the best vector lies just behind the border of a box you did not open. So open a few more (`nprobe`): slower, but better recall.

## Way 2: ask for directions, HNSW

How do you get to a small street in a foreign city? Motorway first, then main roads, then small streets. HNSW builds exactly that:

- The **bottom** layer has all vectors, each linked to its near neighbours.
- Each layer **above** has fewer of them, with longer links.

Start at the top. Always hop to the neighbour that is closest to the question. No neighbour closer? Go one layer down. At the bottom, collect the best.

!fig s7-hnsw-layers

One knob matters at search time: `ef`, how many candidates you remember on the way. More is slower and better.

!lab vector

| Index | Reads | Memory | Use it when |
| Flat | everything | vectors only | up to about 100,000 |
| IVF | some boxes | small | very many, memory is tight |
| HNSW | a few hundred nodes | vectors and links | the default |
| IVF + PQ | some boxes, squeezed vectors | tiny | billions |

?? Recall is 0.85 with HNSW. What do you try first?
* Raise ef
- Use longer chunks
- Switch to flat search
= A larger candidate list explores more of the graph. It costs time, and no rebuild is needed.

## Filters are harder than they look

"Only documents this user may read, only from 2026." If you search first and filter afterwards, all 10 hits may be thrown away. If you filter first, the graph has holes. Good vector databases filter **during** the walk. Check that yours does.

## Build it

```python run
import numpy as np
rng = np.random.default_rng(0)

def unit(v): return v / np.linalg.norm(v, axis=-1, keepdims=True)
centres = unit(rng.normal(size=(50, 32)))
X = unit(np.repeat(centres, 200, axis=0) + 0.12 * rng.normal(size=(10_000, 32)))
q = unit(centres[7] + 0.12 * rng.normal(size=32))

exact = np.argsort(-(X @ q))[:10]

box = np.argmax(X @ centres.T, axis=1)                 # IVF: every vector into its box
def ivf(q, nprobe):
    open_boxes = np.argsort(-(centres @ q))[:nprobe]
    ids = np.flatnonzero(np.isin(box, open_boxes))
    return ids[np.argsort(-(X[ids] @ q))[:10]], len(ids)

found, read = ivf(q, nprobe=3)
print("read about 6% of the data:", 0.04 < read / len(X) < 0.08)
print("recall@10 at least 0.9:", len(set(found) & set(exact)) / 10 >= 0.9)
```
```out
read about 6% of the data: True
recall@10 at least 0.9: True
```

Three boxes of fifty, and the answer is as good as reading everything.

## In practice

You use a library: FAISS for experiments, `pgvector` if you already have Postgres, or a vector database. With fewer than 100,000 chunks use flat search and spend your time on better chunks.
