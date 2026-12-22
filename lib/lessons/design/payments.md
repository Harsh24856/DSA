You press "Pay", the wheel turns, and then: "Connection lost." Has it been paid? You do not know. And now the frightening part: **the shop does not know either**. This whole lesson is about that one moment.

## Not a question of size

10 million payments a day: 116 per second. One database can do that. What is hard is every **"what if"**.

## The way of the money

1. You press Pay. The shop creates an order.
2. The payment service writes: "payment 17, 500 rupees, **started**".
3. It asks the provider (a PSP such as Stripe or Razorpay).
4. The provider talks with your bank.
5. Answer: yes. We write: "**succeeded**".
6. The ledger gets its entries.

!flow

Card numbers never touch our servers. The provider shows its own form. Otherwise we need a very expensive security certificate, and we would be a wonderful target.

## What if the answer never comes?

We sent "charge 500" and got silence. Three possibilities:

- it never arrived
- it was charged, only the answer was lost
- it is still running

All three look **exactly the same** to us. If we send it again, perhaps we charge twice.

### The idempotency key

We give the payment a number **before** we send it, `pay-17`. And send the same number each time we try.

The provider remembers: "pay-17? I have that one. It succeeded." It does **not** charge again, and gives the old answer.

> Same key, same result, no matter how often. Then you may retry without fear.

The same key protects us against the user who clicks twice: the shop's page has the key already before the first click.

```js
const done = new Map();
let charged = 0;
function charge(key, amount) {
  if (done.has(key)) return done.get(key);        // seen before: the old answer
  charged += amount;
  const result = { ok: true, amount };
  done.set(key, result);
  return result;
}
charge("pay-17", 500);
charge("pay-17", 500);                            // retry after a timeout
charge("pay-18", 200);
console.log(charged);
```
```out
700
```

In a real system the check and the saving are **one** step (a unique key in the database). Otherwise two at the same time both find nothing.

?? A payment call times out. What is the right next step?
* Ask or retry with the same idempotency key
- Retry with a new key
- Tell the user it failed
= A new key is a new payment. "Failed" may be a lie: perhaps the money is already gone.

## The ledger: money never disappears

Do not write "balance = 500". Write what **happened**, always with two sides:

| Entry | Account | Debit | Credit |
| 1 | customer | 500 | |
| 1 | shop | | 485 |
| 1 | our fee | | 15 |

500 = 485 + 15. The sum of every entry is zero. If it is not, there is a bug, and we notice it **today**.

Entries are never changed or deleted. A mistake is corrected by another entry. Merchants in Venice did it like this 500 years ago.

And never use float for money. 0.1 + 0.2 is not 0.3. Count in **paise**, as whole numbers.

## At night: compare

The provider sends a file with everything of the day. We compare it line by line with our ledger. It is called **reconciliation**.

- They have it, we do not: the lost answer. Repair.
- We have it, they do not: alarm.

All the clever things above make mistakes rare. This one **finds** the rest.

## The states

started, processing, succeeded, or failed. Changes go only forward. A payment that says "succeeded" never becomes "started" again.

## What to remember for interviews

"Idempotency keys on every call, in both directions. An unknown result is checked and not guessed. A double-entry ledger in whole paise, never changed. Reconciliation every night." If you can say what happens on a **timeout**, you have understood payments.
