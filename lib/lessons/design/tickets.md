At 12:00 the sale for the concert opens. 50,000 seats. At 12:00:01, 2 million people are there. You know from [[hotel]] how to never sell a seat twice. New here is the **wave**. Nobody can build a booking system for two million people in one second. So we do not try.

## The key idea: a waiting room

In front of the real shop stands a cheap page: "You are number 48,211". It is one static page from the CDN. It costs almost nothing, no matter how many people look at it.

From there we let in only as many as the shop can take, say 500 per second.

> You do not make the kitchen bigger. You put a queue at the door.

How long would it take for all? 2 million / 500 = 4,000 seconds, 67 minutes. But the seats are gone long before. So tell people early: "Probably sold out for you." Hard, but fairer than waiting an hour for nothing.

!flow

Who is let in gets a **signed token**, and the shop accepts only people with a token. Otherwise somebody calls the shop's address directly and jumps the queue.

And the position? Not who has the fastest internet. Collect everybody who comes before 12:00 and draw lots.

## Inside: choosing a seat

You click on seat 17B. Now you need some minutes to pay. In that time nobody else may have it. But if you go away, it must become free again.

So a **hold**: "17B belongs to Ana until 12:07."

A seat has three states: free, held, sold.

```text
UPDATE seats SET status = 'held', holder = 'ana', until = now() + interval '7 minutes'
WHERE seat = '17B' AND (status = 'free' OR (status = 'held' AND until < now()));
-- 1 row: yours. 0 rows: too late.
```

Read the WHERE slowly. It says: free, **or** held by somebody whose time is over. So we need no job that cleans up. An old hold is simply ignored.

Two people click in the same millisecond? The database does one after the other. The second gets 0 rows. That is again "check and change in one step".

?? Ana's hold ran out at 12:07, no cleanup job is running, and Ben clicks at 12:08. What happens?
* Ben gets the seat
- The seat is blocked for ever
- Both get it
= The condition accepts a held seat whose time is over.

## The seat map

Thousands look at the map. It comes from a cache and may be 2 seconds old. So you sometimes click on a green seat and get "just gone". Annoying but correct. As with the hotel: show from the cache, **decide in the database**.

## Payment arrives too late

Ana pays at 12:06:59. The bank answers at 12:07:05. Meanwhile Ben has the seat! So: make the hold longer when the payment begins. And if it still happens: give the money back at once.

## Bots

Half of the 2 million are programs. Token per **account**, a captcha in the waiting room, at most 4 tickets per person, tickets with a name. You cannot win completely. Say that openly.

## How long should a hold be?

- 2 minutes: seats come back quickly, people are stressed.
- 15 minutes: friendly, but many seats are asleep while thousands wait.

5 to 8 is common. There is no right answer, only one with a reason.

## What to remember for interviews

"A waiting room on the CDN admits what the shop can handle, with signed tokens. Seats are held with one conditional update and an end time. The map may be old, the update decides. Payment extends the hold." One wave, one door, one atomic update.
