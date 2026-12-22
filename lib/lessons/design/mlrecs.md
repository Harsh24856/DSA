You open the app. 10 million videos exist, and you see 10. The choice takes 140 milliseconds. No good model can look at 10 million videos in that time. So how do you find the best ten without looking at all of them? With a **funnel**.

## The funnel

| Step | From | To | How |
| Retrieval | 10 million | 1,000 | cheap and rough |
| Ranking | 1,000 | 100 | expensive and exact |
| Re-ranking | 100 | 10 | rules |

It is like hiring. 1,000 letters: a quick look. 20 people: a talk. Nobody interviews all 1,000.

And note the different duties: retrieval must not **forget** anything good (recall). Ranking must bring the best to the top (order).

> What retrieval does not bring, the best ranking model can never show.

## Step 1: retrieval with two towers

Two networks. One turns the **user** into a vector, one the **video**. They are trained so that the two are close if the user liked the video.

You know this from [[mlllm]] and from any vector search. The trick is that the towers are separate:

- all video vectors are calculated **at night** and put into an index
- when you come, only **your** vector is calculated, and the nearest 1,000 are found in a few ms

10 million videos × 128 numbers × 4 bytes is about 5.1 GB. Fits into memory.

And do not rely on one source. Add: like what you watched last, what is trending in your country, new from those you follow. Each brings 200.

## Step 2: ranking

For these 1,000 we can afford a big model that sees user **and** video together, with hundreds of features. It does not predict one number but several:

| Prediction | Weight |
| clicks | 1 |
| watches long | 5 |
| likes | 3 |
| hides it | -50 |

The score is the weighted sum. By hand, video A (0.2, 0.05, 0.02, 0.001): 0.2 + 0.25 + 0.06 - 0.05 = 0.46.

The **weights** are not machine learning. They are a decision about what the company wants. Change them, and you change the product.

!play

## Step 3: rules

The ten best are ten cooking videos of the same person. Correct, and boring. So: at most two per creator, mix subjects, a little that is new, nothing forbidden.

## Where the data comes from, and why it lies

- We only know something about what we **showed**. (feedback loop)
- The first place is clicked because it is first. So tell the model the position in training, and set it to a fixed value when you use it.
- A click is not joy. A video closed after 3 seconds is a **no**.

?? A new video has no clicks yet. How does it ever get shown?
* Through features of its content and a small share of test traffic
- Not at all
- By chance in the index
= This is the cold start. Text, picture and creator say something already, and some impressions are reserved for exploring.

And a new **user**? Popular things, language, country, and "what interests you?" on the first screen. After ten videos we know more than after any form.

## Is it better?

Offline: recall@1000 for retrieval, AUC for ranking. Then an A/B test: watch time **and** how many hide or report, and whether they come back after a month. Only watch time makes people addicted and unhappy.

## In numbers

200 million users open it 8 times a day: about 18,500 per second, each with 1,000 candidates. So about 18 million predictions per second. The time budget of 140 ms: retrieval 20, load features 20, ranking 80, rest 20.

## What to remember for interviews

"A funnel: two towers and other sources find 1,000, a multi-task model ranks them, rules bring variety. Labels are biased, so I log positions and explore a little. A/B test with guardrails." Draw the funnel **first**. Everything else hangs on it.
