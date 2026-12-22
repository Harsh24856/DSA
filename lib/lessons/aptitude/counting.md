You have 3 shirts and 2 pairs of trousers. How many outfits? With each shirt you can wear 2 trousers, so 3 × 2 = 6. This one idea carries the whole chapter: **choose one after the other, and multiply**.

## Fill the places

How many 4-digit numbers can be made from the digits 1 to 9, with no digit twice?

Draw four empty boxes and ask for each: how many possibilities do I still have?

| Place | 1 | 2 | 3 | 4 |
| Possibilities | 9 | 8 | 7 | 6 |

9 × 8 × 7 × 6 = 3024.

You do not need a formula for this. But it has a name: a **permutation**, and one writes $^9P_4$.

If **all** are arranged, it goes down to 1. 5 people in a row: 5 × 4 × 3 × 2 × 1 = 120. This is written 5! ("5 factorial").

## Does the order matter?

This is the most important question of the whole chapter.

:::
#### Order matters: arrange
Gold, silver, bronze. Passwords. People in a row. Asha-Ravi is different from Ravi-Asha.
#### Order does not matter: choose
A team, a committee, a handshake. Asha and Ravi is the same team as Ravi and Asha.
:::

### From arranging to choosing

Choose 3 out of 9. If the order mattered: 9 × 8 × 7 = 504. But each group of three was counted in all its orders, and that is 3 × 2 × 1 = 6 times. So 504 / 6 = 84.

$$ \binom{n}{r} = \frac{n!}{r!\,(n-r)!} $$

> Choosing is arranging, divided by the orders you do not want to count.

!lab

!diagram

## Letters that repeat

LEVEL has 5 letters. 5! = 120. But the two L look the same, if you swap them nothing changes. The two E as well. So divide by 2 and by 2:

120 / 2 / 2 = 30

## Together and never together

**Together:** tie them up into one parcel. The vowels of ORANGE (O, A, E) shall stand together. Parcel plus R, N, G makes 4 things: 4! = 24. Inside the parcel the three can change places: 3! = 6. So 24 × 6 = 144.

**Never together:** everything minus together. 6 people, two of them do not like each other:

- All: 6! = 720
- Together: 5! × 2 = 240
- Never: 720 - 240 = 480

## "At least one"

A team of 4 from 6 men and 4 women, at least one woman. You could count 1, 2, 3 and 4 women. Or you count what you do **not** want:

- All teams: 4 out of 10 is 210.
- Only men: 4 out of 6 is 15.
- 210 - 15 = 195

> "At least one" means: everything minus none.

## Round a table

In a circle there is no first place. Turn everybody by one chair, and it is the same arrangement. So put one person down firmly and arrange the rest: 6 people, 5! = 120.

?? 12 people, everybody shakes hands with everybody. How many handshakes?
* 66
- 132
- 144
= Two are chosen, and the order does not matter: 12 × 11 / 2 = 66.

## Simply remember

- One after the other: multiply.
- Does the order matter? If not, divide.
- Together: parcel. At least one: everything minus none.
