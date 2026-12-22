In [[mlrecs]] it was enough if the order was right. Here every number is multiplied by **money**. If the model says 4% and it is 2%, the wrong ad wins and somebody pays twice too much. So this lesson has one new word: **calibrated**.

## Who wins the place?

Shoes offers 10 rupees per click. Laptop offers 25. Is Laptop better for us? Only if somebody clicks. So we take:

$$ \text{eCPM} = \text{bid} \times \text{pCTR} \times 1000 $$

pCTR is the probability of a click, and our model predicts it. eCPM is what 1,000 views bring.

| Ad | Bid | pCTR | eCPM |
| Shoes | 2 | 3% | 60 |
| Laptop | 5 | 1% | 50 |
| Course | 1 | 4% | 40 |

Shoes wins, with the **middle** bid. A good ad beats a rich one. That is good for users too.

### What does the winner pay?

Not its bid. It pays just enough to stay first, a **second-price** auction. Shoes needs an eCPM of 50 to equal Laptop: 50 / (0.03 × 1000) is about 1.67 per click instead of 2.

Why? If you paid your own bid, everyone would try to guess the others and bid a little less than they really want. Here you can say honestly what a click is worth to you.

!play

## Calibrated: what does it mean?

Take all cases in which the model said 3%. If really 3 of 100 clicked, it is calibrated.

> The order can be perfect and all numbers twice too high. Then AUC is great, and every bill is wrong.

So do not only look at AUC. Look at **log loss**, and at a table: predicted against real, per group. If it is crooked, a small correction layer on top repairs it.

## The data

Of 1,000 views perhaps 10 are clicked. So the other 990 say nearly nothing, and are expensive. We throw away 90% of the "not clicked" ones. But careful: now the model sees 10 clicks in 109 views and believes in 9%.

$$ q = \frac{p}{p + (1 - p) / w} $$

With $w = 0.1$ (we kept a tenth): the model says p = 0.0917. The lower part is 0.0917 + 9.083 = 9.1747, so q is about 0.01. The truth again. Forget this correction, and you have the classic error.

### When is a "no" a no?

The ad was shown 5 seconds ago. No click yet. Is that a no? The person is still reading. So wait some minutes. And for purchases some **days**.

?? A model has a perfect AUC, but its probabilities are all twice too high. What happens in the auction?
* Prices and comparisons with other bids are wrong
- Nothing, the order is right
- Fewer ads are shown
= The auction multiplies the probability with the bid. If only some groups are too high, even the winner is wrong.

## Features

User, ad, place, time, and the combinations: *young man × sports shoes × evening*. There are millions of such combinations, almost all empty. The classic: **logistic regression** with hashed features. Simple, quick, surprisingly good. The modern one: networks that find combinations themselves (Wide and Deep, DCN).

And the strongest feature is often boring: how often was **this ad** clicked in the last hour?

## New ads

No history. Its pCTR is a guess. If we guess too low, it is never shown, and we never learn. So give uncertain ads a small bonus: exploring.

## Speed

Each page view: some hundred ads in about 20 ms. A small model, features from memory.

The world of ads changes daily: new ads every hour. A model from last week is old. So keep training **all the time**, and watch: predicted clicks against real ones. If the two lines move apart, ring the bell.

## What to remember for interviews

"pCTR times bid decides, so the probability must be calibrated. Downsample negatives and correct for it. Log loss, not only AUC. Second-price auction. Train continuously." If you write down the correction formula without being asked, you have already won.
