"Design Instagram. You have 45 minutes." No code, no right answer, an empty board. Most people start drawing boxes at once, and that is the mistake. This lesson gives you an order to work in, so you always know what comes next.

## Why a structure at all?

The interviewer does not want Instagram. They want to see **how you think** when a problem is too big. Two candidates can draw the same picture. The one who says *why* each box is there gets the job.

Compare:

:::
#### Without a plan
Draws a load balancer, three databases and Kafka in minute 2. In minute 30 it turns out the app is for 500 users.
#### With a plan
Asks who uses it, counts the load, draws the simplest thing that works, then improves the one part that breaks.
:::

## The seven steps

| Minutes | Step | You produce |
| 5 | Requirements | a short list, and what is **out** |
| 5 | Estimates | 3 or 4 numbers |
| 3 | API | the main calls |
| 3 | Data model | entities, keys |
| 10 | High-level design | boxes and arrows |
| 15 | Deep dive | the hard part, two options |
| 4 | Wrap up | what is still weak |

!flow

Let us walk through them with one example: a photo app.

### Requirements

Ask two kinds of questions.

- **What should it do?** "Upload, follow, see a feed. Are comments in scope? No? Good."
- **How well should it do it?** "How many users? Is it bad if a photo appears 5 seconds late?"

The second kind decides the design. "5 seconds late is fine" allows caches and queues everywhere.

### Estimates

10 million users, 20 requests a day each: 200 million a day. Divide by 86,400 seconds: about 2,315 per second, and three times that at peak, about 6,944. So one server is not enough, but we do not need a thousand.

> Estimate only what changes a decision.

### 3 and 4. API and data

`POST /photos`, `GET /feed?cursor=`. Then: what do we store, and **by which key do we read it**? The way you read chooses the database, not the other way round.

### The simple design first

Client, load balancer, service, database. Then follow **one write and one read** with your finger. If both reach the end, the design works. Now you may improve it.

### The deep dive

Which part breaks at our numbers? Here it is the feed. Offer **two** ways, compare them with your numbers, choose one, say what it costs. This is where you win or lose.

### Wrap up

"The weak point left is X. I would watch Y. With more time I would build Z."

?? The interviewer says "Design a chat app". What is your first sentence?
* A question about who uses it and which features matter
- "I would use WebSockets"
- "Let me draw the database"
= You cannot choose technology before you know what the system must do.

## Sentences that help

- "Let me state my assumption, stop me if it is wrong."
- "The simplest thing that works is ... It breaks when ..."
- "I see two options. A costs ..., B costs ... With our numbers I take B."

## What to remember for interviews

Requirements, numbers, API, data, simple design, deep dive, wrap up. Speak while you think. Every box you draw needs one sentence: which problem does it solve? If you cannot say it, erase the box.
