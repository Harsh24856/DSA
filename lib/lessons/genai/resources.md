You are in a fitness studio with 200 machines. Whoever tries a different one every day gets sweaty but not strong. Whoever does the same three exercises for a month does. With learning material it is exactly the same. This list is long. You need **three** things from it.

## The rule: one of each

At any time you have only

| One | For | Example |
| **main course** | the thread that leads you | the modules here |
| **explanation** | if something does not click | one video or article on just this topic |
| **reference** | while building | the official docs |

Not two courses at the same time. The second explains the same thing in other words, and it feels like progress.

> Finish one before you open the next.

## Which one is for you now?

| Your situation | Take |
| "I do not see what a network learns" | 3Blue1Brown, then Zero to Hero |
| "I want to understand GPT inside" | Zero to Hero, then nanoGPT |
| "What does the transformer do?" | The Illustrated Transformer, then [[transformer-block]] |
| "I am building with an API" | the docs of your provider, then Building Effective Agents |
| "My RAG finds the wrong things" | [[rag-evals]], then RAGAS and the MTEB leaderboard |
| "I want to fine-tune a model" | the Hugging Face smol course, then the TRL docs |
| "I must run a model myself" | the vLLM docs |
| "Interview in two weeks" | none of these. [[interview]] and your project |

The last line is meant seriously. Shortly before, you no longer need new material. You need to say aloud what you already know.

## How to watch a video

An hour of video, and in the evening nothing is left. Why? Watching feels like understanding. Do it like this:

1. Before the code appears, **pause**. What would you write?
2. Type it yourself. Do not copy.
3. Close the video. Build it again from memory. **This** is where you learn.

So reckon with three hours for one hour of video. For a video of 45 minutes, that is 45 × 3 = 135 minutes. Plan for this and take fewer.

## How to read a paper

Not from front to back. In three rounds:

| Round | You read | Time | Then you can say |
| 1 | title, summary, pictures, last section | 10 minutes | what problem, what idea |
| 2 | introduction, method, without the proofs | 40 minutes | how it works, roughly |
| 3 | formulas with a pencil, numbers of your own | as needed | why it works |

After each round, decide: do I need the next one? For most papers the first is enough.

Example: the LoRA paper. Round 1: "Training all the weights is expensive. Idea: leave them alone and only learn a small addition." Round 2: the addition is two narrow matrices, B times A. Round 3: calculate how many numbers that saves for a 1000 × 1000 matrix with rank 8:

```python
full = 1000 * 1000
lora = 1000 * 8 + 8 * 1000
print(full, "against", lora, "so", full / lora, "times fewer")
```
```out
1000000 against 16000 so 62.5 times fewer
```

Three lines, and the formula has turned into something you have done yourself. More in [[lora-qlora]].

## What do I believe?

| Source | Good for | Careful |
| official docs | how it works **today** | seldom say what it is bad at |
| paper | the exact idea | compared with what? Often only with weak rivals |
| blog, video | a quick picture | look at the date |
| leaderboard | a shortlist | your data are different, measure yourself |

In this field, everything older than a year needs a look at the date. Ideas last long (attention, retrieval, evaluation). Function names and prices do not.

?? You have found four good RAG courses. What do you do?
* Take one, build along, and ignore the others for now
- Watch the first chapter of all four
- Save all of them for later
= The first chapters are almost the same everywhere. What is hard comes at the end, and you only get there with one.

## The trap: collecting

Saving a link feels like learning it. It is not. A simple rule: for each new link you save, throw an old one out. And at the end of the week do not ask "what have I watched?" but "what have I **built**?".

## Simply remember

- One course, one explanation, one reference.
- Pause, type, rebuild from memory.
- Papers in three rounds, usually one is enough.
- What you have built counts, not what you have saved.
