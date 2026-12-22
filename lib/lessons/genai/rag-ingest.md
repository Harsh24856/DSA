Ask a model about your company's holiday rules. It never saw them. It will still answer, politely and wrongly. You could fine-tune it, but the rules change every month. There is a simpler idea: **look it up and put it in the prompt**. That is RAG, retrieval augmented generation.

## Open-book exam

Without RAG the model writes a closed-book exam: everything from memory. With RAG it may open the right page first.

| You need | Use |
| Facts that change, private documents | RAG |
| A certain style or format | fine-tuning |
| Both | both |

RAG has two halves:

:::
#### Offline: ingest
Once per document: read, cut, turn into vectors, store.
#### Online: answer
Once per question: turn the question into a vector, find the closest pieces, put them in the prompt.
:::

!flow g-rag

This lesson is the offline half. It is the boring half, and it decides whether everything after it works.

## Step 1: Parse

A PDF is not text. It is letters at positions. Read naively, two columns get mixed line by line, and tables become a soup of numbers.

> If you cannot answer the question from the parsed text yourself, no model can.

So **look** at the parsed text. Keep headings and page numbers. Turn each table row into a sentence that keeps the column names: "Plan: Pro. Price: 20 euros. Users: 5."

## Step 2: Cut into chunks

Why not store the whole document as one piece? Because it becomes **one** vector. A 50-page handbook squeezed into one vector is about everything and nothing.

But single sentences are bad too: "It is not allowed after that date." What is? After which date?

| Size | Good | Bad |
| Too small | exact | context is lost |
| Too big | context is there | the vector is blurry, costs tokens |

A usual start is 300 to 500 tokens.

### Overlap

A cut can go right through the important sentence. So neighbours share some text: chunks of 300 with an overlap of 60 start at 0, 240, 480. The step is 300 - 60 = 240.

!fig s7-chunk-overlap

!lab chunk

### Better than counting

Cut where the **author** cut: at headings, then paragraphs, and only then by size. And put the heading in front of each chunk: "Holiday rules > Parental leave: ..." One line, and the lost context is back.

## Step 3: Embed and store

Each chunk goes through an embedding model and becomes a vector (next lesson, [[embedding-models]]). Store it together with:

- the text itself
- source, page, date: for **citations**
- who may read it: for **permissions**

The last one is not a detail. If the search ignores permissions, your chatbot will read the salary list to the intern.

> Use the **same** embedding model for documents and questions. If you change it, embed everything again.

## Build it

```python run
def chunk(words, size=300, overlap=60):
    step = size - overlap
    out = []
    for s in range(0, len(words), step):
        out.append((s, min(s + size, len(words))))
        if s + size >= len(words):
            break
    return out

doc = ["w"] * 1000
spans = chunk(doc)
print(spans)
stored = sum(e - s for s, e in spans)
print(stored, "words stored for", len(doc))

def by_heading(text):
    head, out = "", []
    for line in text.split("\n"):
        if line.startswith("# "): head = line[2:]
        elif line.strip(): out.append(f"{head}: {line}")
    return out

print(by_heading("# Parental leave\nYou get 14 weeks.\n# Sick leave\nTell your manager."))
```
```out
[(0, 300), (240, 540), (480, 780), (720, 1000)]
1180 words stored for 1000
['Parental leave: You get 14 weeks.', 'Sick leave: Tell your manager.']
```

The overlap costs 18% more storage. The heading costs nothing and helps more.

?? Answers are wrong, but the right page is in your system. Where do you look first?
* At the parsed and chunked text of that page
- At the model's temperature
- At a bigger model
= Most RAG failures begin in ingest: a broken table or a cut in the wrong place.
