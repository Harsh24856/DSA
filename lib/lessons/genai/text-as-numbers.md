Every layer you built so far eats numbers. Text is not numbers. So before any language model can start, we need an answer to one question: **how do we turn a word into numbers without losing its meaning?** We will try three answers, each better than the one before.

## First try: one-hot

Make a list of all words, and give each word its own position.

| Word | cat | dog | milk |
| cat | 1 | 0 | 0 |
| dog | 0 | 1 | 0 |
| milk | 0 | 0 | 1 |

It works, but look at two problems:

- **Huge.** 50,000 words means 50,000 numbers per word, almost all 0.
- **No meaning.** Cat is exactly as far from dog as from milk. To the model, all words are strangers.

## Second try: count words, TF-IDF

For whole documents we can count. A document about cats says "cat" often. But it says "the" even more often, and "the" tells us nothing.

So we multiply two things:

$$ \text{tfidf}(t, d) = \text{tf}(t, d) \times \log \frac{N}{\text{df}(t)} $$

- **tf**: how often the word is in *this* document.
- **df**: in how many of the $N$ documents it occurs at all.

If a word is in every document, $\log(N/N) = \log 1 = 0$. "The" is silenced by itself. A word in only one of 100 documents gets $\ln 100 \approx 4.6$ times its count.

!flow s1-tfidf

TF-IDF is still a good search baseline. But "car" and "automobile" are still strangers: it counts letters on paper, not meaning.

## Third try: learn the vectors

Here is the idea that changed everything:

> You know a word by the company it keeps.

"I pour ___ in my coffee." Milk fits, cream fits, dog does not. Words that fit the same holes have similar meaning.

**Word2vec** turns that into training. Take a word, and train a small network to guess its neighbours.

- "cat" and "drinks" appear together: push their vectors **closer**.
- "cat" and a random word such as "tax": push them **apart**. This is negative sampling.

After millions of such pushes, cat and dog lie close together, because they keep the same company. Nobody ever told the model what a cat is.

!play s1-embed

These learned vectors are called **embeddings**. They are short (100 to 1000 numbers) and dense (no zeros).

## How close are two words?

We compare the **direction** of two vectors, not their length:

$$ \cos(a, b) = \frac{a \cdot b}{\lVert a \rVert \, \lVert b \rVert} $$

| Value | Meaning |
| 1 | same direction, same meaning |
| 0 | nothing to do with each other |
| -1 | opposite direction |

By hand: a = (3, 4), b = (6, 8). The dot product is 3 × 6 + 4 × 8 = 50. The lengths are 5 and 10. 50 / 50 = 1. The second vector is twice as long, but it points the same way.

!fig s1-cos

## Build it from scratch

```python run
import numpy as np

docs = ["the cat drinks milk", "the dog drinks water", "the tax is high"]
words = sorted({w for d in docs for w in d.split()})
tf = np.array([[d.split().count(w) for w in words] for d in docs])
idf = np.log(len(docs) / (tf > 0).sum(axis=0))
tfidf = tf * idf

print("the ", round(idf[words.index("the")], 2))
print("milk", round(idf[words.index("milk")], 2))

def cos(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))
print("doc 0 and 1:", round(cos(tfidf[0], tfidf[1]), 2))
print("doc 0 and 2:", round(cos(tfidf[0], tfidf[2]), 2))
```
```out
the  0.0
milk 1.1
doc 0 and 1: 0.06
doc 0 and 2: 0.0
```

The first two share "drinks", so they are a little alike. The tax document shares only "the", which counts for nothing.

## The same in PyTorch

A learned table of vectors is one layer:

```torch
import torch
import torch.nn as nn

emb = nn.Embedding(num_embeddings=50_000, embedding_dim=8)
ids = torch.tensor([[7, 42, 7]])
v = emb(ids)
print(tuple(v.shape))
print(torch.equal(v[0, 0], v[0, 2]))
```
```out
(1, 3, 8)
True
```

`nn.Embedding` is not a calculation. It is a table with 50,000 rows, and it **looks up** row 7, row 42, row 7. Backprop then moves exactly the rows that were used. In Keras the same layer is called `Embedding`.

## Why this is not enough

Word2vec gives "bank" **one** vector, for the river and for the money. And a word it never saw has no vector at all. The second problem is solved in [[tokenisation-bpe]] (next), the first in [[self-attention]] (later).

?? Which method knows that "car" and "automobile" are similar?
* Learned embeddings
- One-hot
- TF-IDF
= The two words keep the same company in text, so training moves them together. The others only compare the spelling.
