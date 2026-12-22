In [[text-as-numbers]] each word had a row in a table. Then someone writes "unfriendliness" or "lol2026", and there is no row. This lesson is about how real models cut text, so that **no input is ever unknown**.

## Two bad extremes

:::
#### Cut into words
"playing" is one piece.

Millions of pieces, and every new word or typo is unknown.
#### Cut into letters
"playing" is 7 pieces.

Never unknown, but texts become very long, and one letter means almost nothing.
:::

We want the middle: common words in one piece, rare words in a few pieces. "playing" becomes "play" + "ing". Such pieces are **subwords**, and in a model they are called **tokens**.

## BPE: glue the most common pair

Byte Pair Encoding finds the pieces by itself. The whole algorithm:

1. Start with single characters.
2. Count all neighbouring pairs.
3. Glue the most common pair into a new token.
4. Go back to 2, until the vocabulary is big enough.

By hand, with the words "low" five times and "lowest" twice:

| Pair | Count |
| l o | 5 + 2 = 7 |
| o w | 7 |
| w e | 2 |

"l o" wins (first of the tie), and becomes "lo". Now the most common pair is "lo w", also 7 times, and becomes "low". After two merges, "low" is one token.

!flow s4-bpe-train

The list of merges, **in order**, is the tokeniser. To cut a new text, apply the same merges in the same order.

!fig s4-bpe-tree

### Why bytes?

Modern tokenisers start from **bytes** and not letters. There are only 256 bytes, and every text in every language, every emoji, is made of them. So the worst case is never "unknown", only "many small tokens".

## Try it

!lab bpe

## Why you should care

You will meet tokens every day, because tokens are what you pay for and what fills the context window.

| Effect | Reason |
| 1 token is about 4 English characters | common words are one token |
| Hindi or Punjabi text costs more | it was rarer in training, so it is cut finer |
| "How many r in strawberry?" is hard | the model sees 2 or 3 tokens, not letters |
| Long numbers are unreliable | 12345 may be cut as 123 and 45 |

?? The model never saw the word "blorptastic". What does the tokeniser do?
* It cuts it into smaller known pieces
- It returns an unknown token
- It crashes
= In the worst case it falls back to single bytes, which are always in the vocabulary.

## Build it from scratch

```python run
from collections import Counter

words = Counter({tuple("low"): 5, tuple("lowest"): 2, tuple("newest"): 6})

def merge(words, pair):
    out = Counter()
    for w, c in words.items():
        new, i = [], 0
        while i < len(w):
            if w[i:i+2] == pair:
                new.append(w[i] + w[i+1]); i += 2
            else:
                new.append(w[i]); i += 1
        out[tuple(new)] += c
    return out

for step in range(4):
    pairs = Counter()
    for w, c in words.items():
        for p in zip(w, w[1:]):
            pairs[p] += c
    best = max(pairs, key=pairs.get)
    words = merge(words, best)
    print(best, pairs[best])
print(list(words))
```
```out
('w', 'e') 8
('we', 's') 8
('wes', 't') 8
('l', 'o') 7
[('lo', 'w'), ('lo', 'west'), ('n', 'e', 'west')]
```

It found "west" as a useful piece without knowing any English.

## In practice

You never write this yourself. You load the tokeniser that belongs to the model:

```text
from transformers import AutoTokenizer
tok = AutoTokenizer.from_pretrained("gpt2")
ids = tok("low lowest")["input_ids"]     # text to ids
tok.decode(ids)                          # and back
```

> Always use the tokeniser the model was trained with. Token 500 means something else in every vocabulary.

Now we have a list of ids. The next question is what the model does with them: [[embeddings-positions]] comes next.
