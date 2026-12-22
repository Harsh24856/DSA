You throw a die. How often does a 6 come? One of six sides, so 1/6. Probability is nothing but **counting**: how many cases do I want, and how many are there at all?

$$ P = \frac{\text{cases I want}}{\text{all cases}} $$

0 means never, 1 means for sure.

## Two dice

How many cases are there? 6 × 6 = 36. Sum 9: which ones are they? 3+6, 4+5, 5+4, 6+3. Four pieces.

4/36 = 1/9.

Why are 4+5 and 5+4 two cases? Imagine a red and a blue die. Red 4 and blue 5 is something different from red 5 and blue 4. If you forget this, you get wrong results.

The sum 7 is the most common, with 6 cases. 2 and 12 are the rarest, with one each.

!play

!diagram

## And, or, not

| Word | Do | Condition |
| **and** | multiply | they do not influence each other |
| **or** | add | they cannot happen both |
| **not** | 1 minus | always |

### Or, with overlap

A queen **or** a black card from 52. Queens 4, black 26. But two queens are black, they were counted twice:

4 + 26 - 2 = 28, so 28/52 = 7/13.

### Not: the shortcut

Four coins, at least one tail. Directly you would count 1, 2, 3, 4 tails. The other way: "no tail at all" means heads four times, that is 1/16. So 1 - 1/16 = 15/16.

> "At least one" is 1 minus "none".

You know this trick from [[counting]].

## When something is taken away

A bag: 4 red, 5 green, 6 blue, 15 in total. Draw two. Both blue?

- First: 6/15.
- Second: now only 14 are in there, and 5 of them blue: 5/14.

$$ \frac{6}{15} \times \frac{5}{14} = \frac{30}{210} = \frac{1}{7} $$

If you put the first one **back**, the second would also be 6/15. So always look: back or not back?

## Two people shoot

A hits with 1/3, B with 1/4. How likely is it that the target is hit at all?

Again "at least one". Both miss: 2/3 × 3/4 = 1/2. So hit: 1 - 1/2 = 1/2.

## The surprise: a test for an illness

1 in 100 people is ill. The test finds 9 of 10 ill people. But with 1 of 10 **healthy** ones it also rings. Your test rings. How likely are you ill?

Do not take a formula, take 1,000 people:

- Ill: 10. The test rings for 9.
- Healthy: 990. The test rings for 99.
- It rings in total 9 + 99 = 108 times, and only 9 of them are ill.

9/108 = 1/12, about 8%. Although the test is "90% right"! The healthy ones are simply so many. This is **Bayes' rule**, and with 1,000 people everybody can calculate it.

?? A coin has shown heads 5 times in a row. How likely is heads now?
* 1/2
- Less, now it is the turn of tails
- 1/64
= The coin has no memory. 1/64 is the probability of six heads in a row before you begin.

## Odds

"The odds are 3 : 5" means 3 cases for, 5 against. So 3 of 8, the probability is 3/8, not 3/5.

## Simply remember

- What I want through everything there is.
- And: times. Or: plus, minus the overlap.
- At least one: 1 minus none.
- Back or not back?
