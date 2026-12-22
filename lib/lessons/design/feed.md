You open the app, and there are the newest posts of the 300 people you follow, sorted, in 200 ms. How? There are exactly two ways to do it, and both are bad for someone. Understanding that is the whole lesson.

## Way 1: collect when you read (pull)

When you open the app: get the 300 people, get the newest posts of each, sort, show.

- Writing: 1 small insert. Wonderful.
- Reading: 300 queries, each time you open the app. Terrible.

## Way 2: prepare when somebody writes (push)

Each user has a finished list, like a letter box. When Ana posts, we throw the post's id into the letter box of **each** follower.

- Reading: open the box. One query. Wonderful.
- Writing: 200 followers, 200 inserts. Fine.

This work is called **fan-out**.

| | Pull | Push |
| Writing | 1 | number of followers |
| Reading | number of followed people | 1 |
| Good for | people who read rarely | people who read often |

People read a hundred times more than they write. So push is better. Done?

## The celebrity

A film star with 50 million followers posts a photo. 50 million inserts. For **one** photo. At 100,000 per second that is 500 seconds, over 8 minutes. And half of these boxes belong to people who will not even look today.

So nobody uses only one way:

> **Hybrid.** Push for normal people. For the few stars, pull at reading time, and mix them in.

You follow 300 people, 4 of them stars? One box, and 4 small extra reads.

!play

## The whole picture

**Writing:** save the post, put a job in the queue, answer "done". Workers do the fan-out in the background ([[queues]]).

**Reading:** take the ids from your box, fill in the texts from the post cache, add the stars, sort, show.

!flow

Two details that show you have thought about it:

- The box holds only **ids**, not texts. If Ana corrects a typo, we change one place and not 200.
- The box holds only the newest 500 or so. Nobody scrolls further. And boxes of people who have not been here for 30 days are not filled at all.

?? A user with 200 followers posts. How many feed inserts?
* 200
- 1
- 300
= One per follower. That is cheap here and terrible with 50 million.

## Numbers

300 million daily users, each opens the feed 10 times: about 34,700 reads per second. One post each per day: 3,472 per second. Times 200 followers: about 694,000 inserts per second. Those are many, but small and in memory. A sharded Redis can do it.

## Pages

"Show me more." Do not use page numbers: while you read, new posts arrive on top and you see things twice. Use a cursor: "20 posts **older than** id 8812".

## And the order?

By time is the simple answer. Real feeds rank: a model guesses for a few hundred candidates how likely you are to like, comment, or hide them. Say: "I start with time and leave a place for a ranking service."

## Chat in one paragraph

Chat is different: the message must arrive **now**. The phones hold an open connection, a WebSocket, to a gateway. A small table remembers who is connected where. The next lessons, [[messaging]], go into this.

## What to remember for interviews

"Fan-out on write for normal users, on read for celebrities, mixed when reading. The feed cache holds ids only." Then name the number that forces it: 50 million inserts for one photo.
