You know how to write a function: you decide the rule, the computer follows it. Machine learning turns that around. You give **examples**, and the computer finds the rule. This lesson shows the whole of it with one straight line.

## The problem: guess the score

Eight students told us how many hours they practised and what they scored. A new student practised 3 hours. What will they score?

- The **input** $x$ is the hours.
- The **label** $y$ is the score we already know.
- We want a function that turns $x$ into a good guess for $y$.

Data that comes with the right answers is called **supervised learning**. The answers are the teacher.

## A model is a function with knobs

We choose the shape of the function. A line will do:

$$ \hat y = w x + b $$

- $\hat y$ (y hat) is the model's guess.
- $w$ is the slope: how much one more hour is worth.
- $b$ is the intercept: the score at zero hours.

$w$ and $b$ are the knobs. They are called **parameters**. Every setting of the knobs is a different line, and training means finding the best setting.

> The model is the shape you choose. The parameters are the numbers it learns.

## How wrong is a line?

We need one number that says how bad the current knobs are. Take the errors, square them, average them. That is the **mean squared error**:

$$ L = \frac{1}{N} \sum_{i=1}^{N} (\hat y_i - y_i)^2 $$

Three students and the line $\hat y = 1x + 2$:

| hours x | score y | guess | error | squared |
| 1 | 3 | 3 | 0 | 0 |
| 2 | 5 | 4 | -1 | 1 |
| 3 | 7 | 5 | -2 | 4 |

The loss is (0 + 1 + 4) / 3 = 1.67.

Why square? So that -2 and +2 are equally bad, and one big miss hurts more than two small ones.

Now turn the knobs yourself. Each square on the picture is one squared error. Make the squares small.

!play s1-line

!fig s1-fit

## Learning is a loop

You just did by hand what training does:

1. **Predict** with the current knobs.
2. **Compare** with the right answers: the loss.
3. **Turn** the knobs a little so the loss drops.
4. Repeat.

!flow s1-loop

For a line there is a shortcut, a formula that gives the best $w$ and $b$ at once. For anything bigger there is no such formula, so we loop. How to know which way to turn the knobs is the next lesson, [[loss-gradient-descent]].

## Build it from scratch

```python run
import numpy as np

x = np.array([1.0, 2.0, 3.0])
y = np.array([3.0, 5.0, 7.0])

def loss(w, b):
    guess = w * x + b
    return np.mean((guess - y) ** 2)

print(round(loss(1, 2), 2))
print(loss(2, 1))

# the shortcut for a line: slope = how x and y move together / how much x moves
w = np.sum((x - x.mean()) * (y - y.mean())) / np.sum((x - x.mean()) ** 2)
b = y.mean() - w * x.mean()
print(w, b)
print(w * 4 + b)      # a student we never saw, 4 hours
```
```out
1.67
0.0
2.0 1.0
9.0
```

The best line is $w = 2$, $b = 1$. It makes no mistake on these three students and predicts 9 for four hours.

## The same loop is an LLM

This is the part worth remembering. Only the pieces change:

| | Our line | An LLM |
| Input | hours practised | the text so far |
| Label | the score | the next token |
| Model | $wx + b$ | a transformer |
| Parameters | 2 | billions |
| Loss | squared error | cross-entropy |

Nobody writes labels for an LLM: the next word in the text is already the answer.

?? What does training change?
* The parameters, w and b
- The examples
- The shape of the function
= The data and the shape are fixed. Only the knobs move.
