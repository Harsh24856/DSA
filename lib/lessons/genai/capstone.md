Whoever wants to build a house does not first finish all the walls, then all the windows, then the roof. They build **one room** that has everything: a roof, a door, a heater. You can live in it. Then comes the next one. You build your project in the same way: first a tiny version that works from front to back, then it gets better.

The project is called DocuMind: you ask questions about documents, and it answers with the source.

## The whole house

!mermaid 1

Three parts:

| Part | What it does | Built from |
| **Ingestion** | documents in, cut up, stored | [[rag-ingest]], [[embedding-models]] |
| **Serving** | question in, answer with source out | [[hybrid-rerank]], [[agent-loop-react]] |
| **Quality** | measures whether it is any good | [[rag-evals]], [[observability-rollouts]] |

Beginners build the first two. The **third** one makes the difference in an interview.

## First the exam, then the learning

Before you write the search, write the test. Take 50 real questions, and note for each in which document the answer is. That is the **golden set**. It takes an afternoon, and it is the most valuable file of the whole project.

Why first? Because otherwise you change something, look at two examples, and say "feels better". With the set you say: "from 62 to 74 out of 100".

> Without a golden set you have opinions. With it you have numbers.

## The first room: a mini DocuMind

Here is the complete thing, so small that you can understand each line. The search counts common words:

```python
docs = {
    "leave":  "employees get 24 days of paid leave per year",
    "laptop": "a broken laptop is replaced by the IT desk",
    "travel": "train tickets are paid by the company",
    "sick":   "send a doctor note after three sick days",
}
golden = [
    ("how many days of leave do I get", "leave"),
    ("who replaces a broken laptop", "laptop"),
    ("my computer does not start", "laptop"),
    ("what do I do when I am ill", "sick"),
]

def search(question, same={}):
    words = {same.get(w, w) for w in question.split()}
    score = {name: len(words & set(text.split())) for name, text in docs.items()}
    best = max(score, key=score.get)
    return best if score[best] > 0 else None

def recall(same={}):
    return sum(search(q, same) == right for q, right in golden), "of", len(golden)

print("baseline:", *recall())
print("better:  ", *recall({"computer": "laptop", "ill": "sick"}))
print(search("what does the canteen serve"))
print(search("which pizza tastes good"))
```
```out
baseline: 2 of 4
better:   4 of 4
laptop
None
```

| Part | In the real project |
| `docs` | your parsed PDFs, cut into chunks |
| `golden` | your 50 questions |
| `search` | BM25 plus vectors plus reranker |
| `same` | what embeddings do: they know that "ill" and "sick" are close |
| `None` | "I do not know" |

Two questions failed, because "computer" and "ill" are not in any document. With words of the same meaning it works. Exactly this step, from 2 to 4, is what you later show with real numbers.

And look at the third result. The canteen question gives "laptop". Why? Both contain the little word "the". A real bug, found by trying it out! That is why real search gives frequent words little weight. That is the idea of BM25.

## Two searches, one list

Keywords find "error E-4012". Vectors find "ill" when it says "sick". You want both. How do you merge two lists? By **places**, not by points, because their points cannot be compared:

$$ \text{score} = \sum \frac{1}{60 + \text{place}} $$

By hand:

- Document A: place 1 in keywords, not found by vectors. 1/61 is 0.0164.
- Document B: place 3 and place 2. 1/63 and 1/62 together give 0.0320.

B wins. Two that find it quite good count more than one who is enthusiastic. This is called RRF.

## In which order do you build?

!mermaid 2

After **every** step the golden set runs. Write the number in a table:

| Step | recall@5 | What you learned |
| only vectors | your number | misses names and codes |
| plus keywords | your number | |
| plus reranker | your number | costs time per question |

If a step brings nothing, take it out again and **write that down**. "The reranker brought only one point and cost 300 ms, so I left it out" is a better sentence in an interview than ten features.

?? You have three weeks. After one week the search works, but there is no user interface. What next?
* Go through to the end: answer, simple page, deploy
- Perfect the search first
- Build the agent with five tools
= One finished room. A link that works beats a perfect half.

## The agent comes late

Only when search and answer are solid, give it tools: search and, for example, "create ticket". And straight away the safety belt: at most a fixed number of steps, and a human confirms before a ticket is created ([[agent-loop-react]]).

## Tell people about it

In the README, at the top, in this order: a picture, a **table with numbers**, a link to try it. Most readers give it one minute.

And for the interview the pitch in five sentences: the problem, the way of a question, the hardest bug, the numbers, what you would do next. Only use numbers that you have measured yourself. They will ask about them.

## Simply remember

- One finished room, then the next.
- The golden set before the search.
- One number after every step, also when it did not help.
- "I do not know" is a feature.
