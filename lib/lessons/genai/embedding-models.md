Word2vec gave one vector per **word** ([[text-as-numbers]]). For search we need one vector per **text**: "How do I get my money back?" must land next to "Refund policy", although they share no word. Such a model is an **embedding model**, and this lesson shows how one is made.

## From many vectors to one

An encoder ([[encoder-decoder]]) gives one vector per token. We need one for all. That step is called **pooling**.

:::
#### Mean
Average all token vectors. The most common.
#### First token
Use the vector of a special first token that was trained for this job.
#### Last token
Used with decoder models: only the last token has seen everything.
:::

By hand: tokens (1, 3) and (3, 5) give the mean (2, 4).

Then divide by the length, so every vector has length 1. After that, the **dot product is the cosine**, and search becomes simple multiplication.

!fig s7-pooling

## How does it learn that two texts mean the same?

By pulling and pushing. Take pairs that belong together: a question and the passage that answers it.

- the right pair: pull **together**
- everything else in the batch: push **apart**

!play s7-contrastive

As a formula it is something you already know: a softmax with cross-entropy. "Which of these passages belongs to my question?"

$$ L = -\ln \frac{e^{\cos(q, p^+)/\tau}}{\sum_j e^{\cos(q, p_j)/\tau}} $$

This is **InfoNCE**. $\tau$ (tau) is a temperature: small means strict.

By hand: the right passage has cosine 0.8, a wrong one 0.6, and $\tau = 0.1$. The scores are 8 and 6. The softmax gives the right one $1 / (1 + e^{-2}) = 0.88$, so the loss is 0.13.

!flow s7-infonce

### Where do the wrong ones come from?

For free: in a batch of 64 pairs, the other 63 passages are wrong for me. These are **in-batch negatives**. That is why bigger batches help here.

But most of them are too easy: "refund" against "volcano". The model learns the fine differences from **hard negatives**: passages that look right and are not. "Refund policy for **sellers**" when I am a buyer.

?? What is a hard negative?
* A wrong passage that looks very similar to the right one
- A passage in another language
- A passage that is too long
= Easy negatives teach nothing after a while. The near misses teach the difference that matters.

## What the vectors cost

$$ \text{memory} = \text{chunks} \times \text{dimensions} \times \text{bytes} $$

10 million chunks, 1024 numbers, 4 bytes each: 10 × 1024 × 4 = 40960 million bytes, about 41 GB. In RAM. Two ways to shrink it:

- **Fewer bytes.** int8 needs 1 byte instead of 4: about 10 GB. One bit per number: 1.3 GB.
- **Fewer numbers.** Matryoshka models put the most important information first, like the Russian dolls. You may cut 1024 to 256 and it still works.

Search with the small vectors, then sort the best 100 again with the full ones. You lose almost nothing.

!play s7-index-size

## Build it

```python run
import numpy as np

def unit(v): return v / np.linalg.norm(v, axis=-1, keepdims=True)

tokens = np.array([[1.0, 3.0], [3.0, 5.0], [0.0, 0.0]])     # the last one is padding
mask = np.array([1, 1, 0])
print((tokens * mask[:, None]).sum(0) / mask.sum())          # mean, without the padding

def info_nce(Q, P, tau=0.1):
    s = unit(Q) @ unit(P).T / tau                            # every question with every passage
    logp = s - np.log(np.exp(s).sum(axis=1, keepdims=True))
    return -np.mean(np.diag(logp))                           # the right one is on the diagonal

s = np.array([0.8, 0.6]) / 0.1
print(round(-np.log(np.exp(s[0]) / np.exp(s).sum()), 2))

rng = np.random.default_rng(0)
Q = rng.normal(size=(8, 32))
print(info_nce(Q, Q + 0.1 * rng.normal(size=Q.shape)) < info_nce(Q, rng.normal(size=Q.shape)))
```
```out
[2. 4.]
0.13
True
```

Note the mask: if you average the padding too, short texts get wrong vectors. It is a very common bug, and nothing crashes.

## Choosing one

Look at a public benchmark (MTEB) to make a short list. Then test **your** questions on **your** documents. A model that wins on news articles can lose on your repair manuals. Read the model card too: many models want a prefix such as "query: " or "passage: ", and are clearly worse without it.
