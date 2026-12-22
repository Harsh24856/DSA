Every whole number is built from small bricks that cannot be divided any further: the **prime numbers** 2, 3, 5, 7, 11 and so on. 12 is 2 × 2 × 3. If you know the bricks, you know almost everything about the number. That is the whole secret of this chapter.

## Take a number apart

$$ 360 = 2^3 \times 3^2 \times 5 $$

How? Divide by 2 as long as it works: 360, 180, 90, 45. Then by 3: 15, 5. Then 5.

### How many factors has it?

For a factor you choose bricks. From the 2s you may take 0, 1, 2 or 3 pieces: 4 ways. From the 3s: 3 ways. From the 5s: 2 ways.

4 × 3 × 2 = 24 factors.

> Each power plus one, then multiply.

## HCF and LCM

Take 12 and 18.

- 12 = 2 × 2 × 3
- 18 = 2 × 3 × 3

:::
#### HCF
The largest number that goes into both. Take what they have **in common**: 2 × 3 = 6.
#### LCM
The smallest number that both go into. Take of **everything the larger** amount: 2 × 2 × 3 × 3 = 36.
:::

A good check: HCF × LCM is the same as the product of the two numbers. 6 × 36 = 216 and 12 × 18 = 216.

### Which one do I need?

- "Cut into the **largest** equal pieces", "largest number that divides": HCF.
- "When do they **meet again**", "smallest number that is divisible by": LCM.

Example: bells ring every 6, 8 and 12 minutes. Together again after the LCM, 24 minutes.

!diagram

## Is it divisible?

| By | Look at |
| 2, 4, 8 | the last 1, 2, 3 digits |
| 3, 9 | the sum of the digits |
| 5 | last digit 0 or 5 |
| 11 | alternately plus and minus the digits: 0 or a multiple of 11 |

5274: 5 + 2 + 7 + 4 = 18. 18 is divisible by 9, so 5274 is too.

## Huge powers

What is the last digit of $7^{95}$? Nobody calculates that. Look only at the last digit:

7, 49, 343, 2401: the last digits are 7, 9, 3, 1. Then it starts again. A **circle of 4**.

95 = 4 × 23 + 3. So 23 full circles and 3 more steps. The third in the circle is **3**.

!play

### Remainders are the same game

$2^{50}$ divided by 7, what remains? Look for a small power that leaves 1: $2^3 = 8$, remainder 1. Beautiful.

50 = 3 × 16 + 2. The sixteen groups are all 1. $2^2 = 4$ remains. Answer: 4.

?? What is the last digit of 7 to the power 40?
* 1
- 7
- 9
= 40 is divisible by 4, so exactly full circles. The last one in the circle is 1.

## How many zeros does 100! have at the end?

A zero comes from 2 × 5. There are more than enough 2s, so count the 5s:

- Numbers with one 5: 100 / 5 = 20.
- 25, 50, 75, 100 have a second one: 100 / 25 = 4.

20 + 4 = 24 zeros.

## Simply remember

- First take it apart into primes.
- Largest piece: HCF. Meet again: LCM.
- For large powers look for the circle.
