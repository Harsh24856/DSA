"Design the recommendations of YouTube." It is a design round, and one of the boxes is a **model**. Many talk 40 minutes about that box: transformers, embeddings, layers. But the box is perhaps a tenth of the work. This lesson gives you the order, as [[approach]] did for normal systems.

## What do they want to hear?

That you see the whole circle: a wish of the business becomes a prediction, the prediction needs data, the data comes from the product, and the product is changed by the prediction.

## The seven steps, with one example

We take "show fewer posts that people hate".

### The goal

What does the company want? "People should stay." Ask: how many users, how fast must it be?

### A question for a machine

"Stay" cannot be predicted. So translate it: *how probable is it that this user hides this post?* Now it has an input (user, post) and an output (0 to 1).

| Kind | Example |
| Classification | spam or not |
| Regression | how many minutes |
| Ranking | in which order |
| Retrieval | find 1,000 of 10 million |

> The translation is the most important step. A perfect model for the wrong question is worthless.

If you predict clicks, you get headlines like "You will not believe ...". If you predict "watched for 30 seconds", you get something else. The machine gives you **exactly** what you ask for.

### How do we measure?

- **Offline**, on old data: AUC, log loss, NDCG. Quick, costs nothing. Chooses the candidates.
- **Online**, in an A/B test: do people really stay? **That** decides.

Both often disagree. Say it before they ask.

### Data and labels

Where do the right answers come from?

:::
#### Asked (explicit)
Stars, "do you like this?"

Honest, but few answer.
#### Watched (implicit)
Clicks, watch time.

Plenty, but crooked: people can only click on what we **showed** them, and the top one is clicked because it is on top.
:::

And cut by **time**: train on January to March, test on April. If you mix, the model has seen the future.

### Features

User, post, situation, and the combination: *has this user hidden something from this author before?* The combinations are usually the strongest. For each: is it enough to calculate it daily, or must it be fresh?

### Begin simply

First: what does "always show the most popular" achieve? Then logistic regression. Then the big model. Every step must **earn** its place with a number. Whoever starts with a transformer must hear: "and how much better is it than a simple rule?"

### Into real life

Calculate at night for everybody, or live at each request? How many milliseconds? Then: watch, because the world changes. New words, new fashions, a World Cup. So retrain, every day or week.

?? Offline the new model is much better, in the A/B test users stay for a shorter time. What do you do?
* Do not release it, and examine why the offline metric misleads
- Release it, the offline data is larger
- Train it longer
= The goal is measured online. The offline metric is only a cheap substitute, and here it is a bad one.

## The circle that eats itself

The model shows cooking videos. So people click on cooking videos. So the data say: "people love cooking!" So it shows more of them. This is a **feedback loop**. The cure: a small share of random things, so that you keep learning what you did not know.

## What to remember for interviews

Goal, question, metric, data, features, model, operation. For the box "model" take 5 of 45 minutes, unless they ask for more. And say one sentence about what your model could do **badly** to people: bubbles, unfairness, addiction. Good companies wait for it.
