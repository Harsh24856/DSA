The model is built. Now it needs something to read. "Download the internet" sounds easy, but raw web text is mostly menus, spam and copies of copies. This lesson follows a web page from the crawl to the training batch.

## Why cleaning matters so much

A model learns whatever is in front of it. If the same cookie notice appears a million times, the model will learn the cookie notice perfectly and waste compute on it. A smaller, cleaner dataset often beats a bigger, dirty one.

## The funnel

| Step | What it removes |
| 1. Extract | HTML tags, menus, footers |
| 2. Language filter | pages in languages you do not want |
| 3. Quality filter | spam, word lists, broken text |
| 4. Deduplicate | copies and near copies |
| 5. Safety and privacy | personal data, harmful pages |
| 6. Decontaminate | texts that contain your **test questions** |

!fig s5-funnel

Step 6 is easy to forget. If the exam questions are in the training data, your benchmark score is a lie.

## How do you spot a bad page?

Two tools, cheap first:

- **Rules.** Too short, too many symbols, the same line again and again, almost no full stops.
- **A small classifier.** Train it to tell good text (books, encyclopedias) from random web text, and keep pages with a high score.

## Near copies: the interesting problem

Exact copies are simple: hash the text, throw away equal hashes. But the same news article with a different date has a different hash. We need **almost** equal.

### Step 1: shingles

Cut each text into overlapping groups of words. "the cat sat on" gives {the cat sat, cat sat on}. Two texts are similar when they share many groups:

$$ J(A, B) = \frac{|A \cap B|}{|A \cup B|} $$

This is the Jaccard similarity. If they share 3 groups of 4 in all, $J$ = 3 / 4 = 0.75.

### Step 2: MinHash

A billion pages cannot be compared pair by pair. So we make a short **fingerprint**. Take a hash function, hash all groups of a page, and keep only the **smallest** value. Do that with 100 different hash functions: 100 small numbers per page.

The beautiful fact: the chance that two pages have the same smallest value is **exactly** their Jaccard similarity. So count how many of the 100 numbers agree. 75 agree? Then J is about 0.75.

!flow s5-minhash

### Step 3: LSH, only compare likely pairs

Cut the fingerprint into $b$ bands of $r$ numbers. Two pages are compared only if at least one whole band is equal:

$$ P(\text{compared}) = 1 - (1 - J^r)^b $$

This makes a sharp step: very similar pages almost always meet, others almost never.

!play s5-lsh

## From text to batches

Now tokenise and **pack**. Texts have different lengths, but the GPU wants equal rows. We put an end marker after each text, glue everything into one long line, and cut it into rows of, say, 1024 tokens. No padding, no waste.

The labels are the same row, moved by one:

| Input | the | cat | sat |
| Label | cat | sat | on |

Nobody had to label anything. The text is its own teacher.

## Build it from scratch

```python run
import numpy as np, hashlib

def shingles(text, n=3):
    w = text.split()
    return {" ".join(w[i:i+n]) for i in range(len(w) - n + 1)}

def h(s, seed):
    return int(hashlib.md5(f"{seed}:{s}".encode()).hexdigest(), 16)

def minhash(sh, k=200):
    return np.array([min(h(s, i) for s in sh) for i in range(k)], dtype=object)

a = shingles("the match ended two to one after a late goal on monday evening")
b = shingles("the match ended two to one after a late goal on sunday evening")
c = shingles("mix the flour with water and leave the dough to rest for one hour")
print("true similarity", round(len(a & b) / len(a | b), 2))
est = np.mean(minhash(a) == minhash(b))
print("minhash is close:", abs(est - len(a & b) / len(a | b)) < 0.1)
print("different page  :", np.mean(minhash(a) == minhash(c)))

ids = np.arange(10)                       # one long line of tokens
x, y = ids[:-1].reshape(3, 3), ids[1:].reshape(3, 3)
print(x[0], y[0])
```
```out
true similarity 0.69
minhash is close: True
different page  : 0.0
[0 1 2] [1 2 3]
```

## The same in PyTorch

```torch
import torch
from torch.utils.data import Dataset, DataLoader

class Packed(Dataset):
    def __init__(self, ids, T):
        self.ids, self.T = ids, T
    def __len__(self):
        return (len(self.ids) - 1) // self.T
    def __getitem__(self, i):
        s = i * self.T
        return self.ids[s:s+self.T], self.ids[s+1:s+self.T+1]

ds = Packed(torch.arange(1001), T=8)
x, y = next(iter(DataLoader(ds, batch_size=4, shuffle=True)))
print(len(ds), tuple(x.shape), torch.equal(x + 1, y))
```
```out
125 (4, 8) True
```

| Line | What it does |
| `__len__` | how many rows there are |
| `__getitem__` | one row and its label row |
| `DataLoader` | shuffles, and puts 4 rows together |

In TensorFlow this was `tf.data.Dataset` with `.shuffle().batch()`.

?? Why is exact hashing not enough to remove duplicates?
* One changed word gives a completely different hash
- Hashes are too slow
- Two different pages often get the same hash
= Copies on the web nearly always differ a little: a date, an ad, a footer.
