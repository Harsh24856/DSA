In a driving test nobody asks you to recite the engine manual. The examiner sits next to you and watches: do you look in the mirror, do you notice the child at the side of the road? A Gen AI interview is the same. They do not want to hear definitions. They want to see how you **drive**.

This page teaches you how to answer. The questions to practise with are below.

## The one-minute answer

Almost every "What is X?" question wants the same four sentences:

| Sentence | Its job |
| **What** | one line that your grandmother could repeat |
| **How** | the mechanism, two or three steps |
| **Price** | what it costs, or when it fails |
| **Mine** | where you have used it or would use it |

Take the question "What is a KV cache?".

:::
#### A weak answer
"It is a cache for keys and values in attention. It makes it faster."
#### A strong answer
"It stores the keys and values of old tokens, so they are not calculated again. For each new token, only that one goes through the model. The price is memory: it grows with the length and with the number of users, so it often decides how many users fit on a GPU. In my project I limited the history for that reason."
:::

The weak one is not wrong. But it stops exactly where it gets interesting.

> The third sentence is the one that gets you the job. Everybody knows the advantage. Few know the price.

## One story instead of 40 facts

Nobody can keep 40 separate answers in mind. But you can remember one **journey**. A user asks the bot a question. What happens?

| Stop | What happens | Questions that hang on it |
| 1 | text becomes tokens and vectors | tokens, embeddings, RoPE |
| 2 | attention mixes the words | why divide by the root, why quadratic |
| 3 | one token after the other comes out | temperature, top-p, KV cache |
| 4 | knowledge is missing, so we look it up | RAG, hybrid search, reranker |
| 5 | something has to be done | function calling, agents, MCP |
| 6 | the behaviour is not right | LoRA, DPO |
| 7 | many users come | batching, quantization, cost |
| 8 | is it any good, and is it safe? | evals, judge, prompt injection |

If you do not know an answer, ask yourself: at which stop am I? The neighbours help you find the way back.

## Do the numbers aloud

"How large is the KV cache of a chat?" Do not say "it depends". Calculate, and say each step. A model with 32 layers, 8 key-value heads, 128 numbers per head and 2 bytes per number:

```python
layers, kv_heads, head_dim, bytes_each = 32, 8, 128, 2
per_token = 2 * layers * kv_heads * head_dim * bytes_each
print(per_token, "bytes per token")
print(round(per_token * 8000 / 1e9, 2), "GB for a chat of 8000 tokens")

d, r = 4096, 16
print(d * d, "numbers in one matrix,", 2 * d * r, "with LoRA")
print(d * d // (2 * d * r), "times fewer to train")
```
```out
131072 bytes per token
1.05 GB for a chat of 8000 tokens
16777216 numbers in one matrix, 131072 with LoRA
128 times fewer to train
```

The first 2 stands for one key **and** one value. The second part answers "Why is LoRA so cheap?" ([[lora-qlora]]).

If your number is off by a little, it does not matter. They look at whether you know what has to be multiplied by what.

## "Which one would you take?"

Prompt, RAG or fine-tuning? Agent or workflow? API or your own GPU? Here a quick answer is a trap. First ask **one** question back, and then decide:

- Does the model lack **knowledge**? Then RAG. It can also change every day.
- Does it lack the right **behaviour**, a style or a format? First the prompt, then fine-tuning.
- Are the steps **known** beforehand? Then a workflow. Only if the way depends on what you find on the way, an agent.

And then really decide. "Both have advantages" is not an answer. Say: "I would start with X, because Y. If Z happened, I would switch."

?? "Our prices change daily and the bot gets them wrong. Shall we fine-tune?" What do you say?
* No, look the prices up when asked: RAG or a tool
- Yes, once a day
- Yes, but with LoRA so that it is cheap
= Knowledge that changes belongs outside of the model. Behaviour belongs in the weights.

## When you do not know something

Say it, and then think aloud: "I have not used that. From the name I would guess it is about ... Is that right?" That is worth more than a made-up answer. With people who have to find out about hallucinating models, making things up is an especially bad idea.

## Your own project

"Tell me about something that went wrong." Prepare **one** story in four steps:

1. **What was noticed?** "Users complained about answers from old documents."
2. **How did you find the cause?** "In the traces I saw that the old version was still in the index."
3. **What did you change?** "Delete the old pieces first, then write the new ones."
4. **What makes sure it does not come back?** "A test that changes a document and asks again."

Step 4 is what most people leave out. It shows that you think beyond the repair.

## How to practise with this page

1. Read the question, look away, answer **aloud**. In your head everything sounds good.
2. Stop at one minute.
3. Open the answer. Which of the four sentences was missing? Usually the price.
4. Tick "I can answer" only if it worked without looking. Repeat the others the day after tomorrow.

## Simply remember

- What, how, price, mine.
- One journey instead of 40 facts.
- Calculate aloud, decide clearly, and admit what you do not know.
