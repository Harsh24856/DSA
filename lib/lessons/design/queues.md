A user clicks "Order". Your server saves the order, sends a mail, makes an invoice, tells the warehouse. The mail server is slow today, so the user looks at a spinner for 8 seconds. But they did not ask for a mail. They asked for an order. A **queue** lets you say "done", and do the rest afterwards.

## The idea: a list on the wall

In a restaurant the waiter does not cook. He hangs a note on the wall and goes to the next table. The cooks take the notes one after another.

- The waiter is the **producer**.
- The wall is the **queue**.
- The cook is the **consumer**, or worker.

Three gifts:

1. **Fast answers.** The user waits only for the note.
2. **Rush hour.** 200 guests at once? The notes pile up. The kitchen does not explode.
3. **Independence.** The cook is sick for ten minutes. The waiter does not even notice.

!flow

## What if a worker dies in the middle?

The queue does not delete a message when someone takes it. It only **hides** it for, say, 30 seconds.

- Worker finished and says "ack": delete.
- 30 seconds and no ack: show it again, another worker takes it.

So nothing is lost. But think it through: a worker sends the mail, and dies **before** the ack. The message comes back, the mail goes out a second time.

> At least once. That is what queues promise. Not exactly once.

### So make it harmless to do it twice

This is called **idempotent**. Give every job an id. Before working, look: did I do number 17 already? Then skip it. "Set the balance to 50" is harmless twice. "Subtract 10" is not.

And a message that fails again and again (broken data)? After, say, 5 tries it goes to a **dead letter queue**, where a person looks at it. Otherwise it circles for ever.

## How many workers?

$$ \text{busy workers} = \text{jobs per second} \times \text{seconds per job} $$

500 jobs per second, 0.2 seconds each: 500 × 0.2 = 100 workers. It is called Little's law.

If 600 arrive and you can do 500, 100 remain every second. After a minute 6,000. So watch the **age of the oldest message**. It tells you the truth long before the users do.

## Two kinds

| | Queue (SQS, RabbitMQ) | Log (Kafka) |
| After reading | message is gone | it stays, for days |
| Who gets it | one worker | every group that wants it |
| Order | loosely | strict inside a partition |
| Good for | jobs to do | events that many are interested in |

A queue is a to-do list. A log is a diary: the mail service, the statistics and the fraud check all read the same diary, each at its own page.

?? "Order placed" is needed by billing, statistics and the warehouse. What fits?
* A log like Kafka
- One queue for all three
- A cache
= In one queue, each message goes to only one of them. A log lets every group read everything.

## When not to use one

If the user needs the result **now** (is my password right?), a queue only makes it more complicated. And you must be able to live with "soon".

## What to remember for interviews

"The API saves the order, puts a job on the queue and answers 202. Workers process at least once, so each job has an id and the handler skips known ids. Failures go to a dead letter queue, and I set an alarm on the age of the oldest message."
