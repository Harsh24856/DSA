Somebody types "red shoes cheap" into your shop. In [[mlrecs]] we had to guess what a person wants. Here they **say** it. That sounds easier. But they say it in three words, with a typing mistake, and expect the right thing in place 1.

## Three steps

1. **Understand** the query.
2. **Find** everything that could fit.
3. **Order** the best few hundred.

## Understand

- "sheos": did you mean "shoes"?
- "sneaker" and "trainer" are the same thing.
- "cheap" is not a word in a product. It is a wish: sort by price.
- "apple": fruit or phone? In an electronics shop, the phone.

Much of the quality is won here, with no big model.

## Find

Two searches that complete each other:

:::
#### Words: inverted index
For every word a list: "shoes" is in 4, 17, 23. Intersect the lists, score with BM25.

Exact names and numbers.
#### Meaning: vectors
"something for the rain" finds an umbrella.

Everything that is said differently.
:::

Both, then merge. That is **hybrid** search.

## Order: learning to rank

For each pair of query and product we have numbers: the BM25 score, the similarity, sold how often, how many stars, price, in stock? A model turns them into **one** number.

There are three ways to train it:

| Way | The question to the model |
| Pointwise | how good is this one? |
| Pairwise | which of these two is better? |
| Listwise | how good is this whole order? |

Pairwise is often better than pointwise. It does not matter whether something is a 7 or an 8. It only matters **what stands above what**.

Gradient boosted trees (LambdaMART) are still very strong here. Say that you would begin with them.

## Measure: NDCG

The first place counts more than the tenth. A grade from 0 to 3 for each result, and the lower it stands, the less it counts:

$$ DCG = \sum_i \frac{2^{g_i} - 1}{\log_2(i + 1)} $$

By hand, grades 3, 2, 3, 0, 1, 2:

| Place | Grade | $2^g - 1$ | divided by | Points |
| 1 | 3 | 7 | 1 | 7 |
| 2 | 2 | 3 | 1.58 | 1.89 |
| 3 | 3 | 7 | 2 | 3.5 |
| 4 | 0 | 0 | 2.32 | 0 |
| 5 | 1 | 1 | 2.58 | 0.39 |
| 6 | 2 | 3 | 2.81 | 1.07 |

Together 13.85. The best order (3, 3, 2, 2, 1, 0) gives 14.60. So NDCG is 13.85 divided by 14.60, that is 0.949.

!play

?? Two results are swapped: once places 1 and 2, once places 9 and 10. Where does NDCG change more?
* At places 1 and 2
- At places 9 and 10
- The same
= The discount falls quickly at the top and slowly at the bottom, just like the attention of people.

## Where do the grades come from?

- **People** give grades for a few thousand queries. Clean, expensive.
- **Clicks.** Millions, but crooked: place 1 is clicked because it is place 1.

How much does the place alone do? Swap two results at random for a small part of the users and compare. Then you can calculate it out. This is **position bias**.

And a click is not always good. Clicked and back after 2 seconds: that was the wrong thing. Bought: that was the right one.

## Speed

Everything in about 200 ms. So the expensive model sees only the best 300. A new product must be findable after a minute, not tomorrow: the index has a small part for new things that is merged regularly.

## Watch these

- queries with **no result**
- queries with **no click**
- people who search again with other words

They are the best to-do list you can get, and it is free.

## What to remember for interviews

"Understand, retrieve with BM25 and embeddings, rank the top few hundred with learning to rank. NDCG on human grades offline, purchases in an A/B test. Clicks are biased by position." The difference to recommendations in one sentence: here the user told us what they want.
