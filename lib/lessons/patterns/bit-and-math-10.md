Take a number, square its digits, add them up. And again. "Do you reach 1?" 19: 1 + 81 = 82, 64 + 4 = 68, 36 + 64 = 100, 1. Yes, **happy**. And 2? 4, 16, 37, 58, 89, 145, 42, 20, 4 ... we have already had the 4. It runs in a circle, for ever. How does a program notice that?

## Always the same rule, so perhaps a circle

If each number has exactly **one** follower, you walk along a chain. There are only two possibilities:

- you reach the goal
- you come to a number you have already had, and from then on everything repeats

Can it grow for ever? No: the largest number with 10 digits gives 10 × 81 = 810. So after one step you are below 811, and then a repetition must come soon.

!viz

## Noticing the circle

:::
#### With a set
Remember every number. Seen before? Circle.

Simple. Needs memory.
#### With slow and fast
You know it from the linked list. One goes 1 step, one goes 2. In a circle they meet.

No memory.
:::

This is a linked list! Only without nodes. `next(n)` is the arrow. As soon as you see that, you can use everything from there.

```cpp
int nextOf(int n) { int s = 0; for (; n; n /= 10) s += (n % 10) * (n % 10); return s; }
bool isHappy(int n) {
    int slow = n, fast = nextOf(n);
    while (fast != 1 && slow != fast) { slow = nextOf(slow); fast = nextOf(nextOf(fast)); }
    return fast == 1;
}
int findDuplicate(const vector<int>& a) {            // n + 1 numbers from 1 to n
    int slow = a[0], fast = a[a[0]];
    while (slow != fast) { slow = a[slow]; fast = a[a[fast]]; }
    slow = 0;
    while (slow != fast) { slow = a[slow]; fast = a[fast]; }
    return slow;
}
int main() {
    cout << isHappy(19) << isHappy(2) << isHappy(1) << " " << findDuplicate({1, 3, 4, 2, 2}) << "\n";
}
```
```out
101 2
```

## Find the duplicate, without changing anything

5 numbers from 1 to 4, one is double: `1 3 4 2 2`. No extra memory, and the array may not be changed.

Read it as arrows: from position i, go to position a[i].

$$ 0 \to 1 \to 3 \to 2 \to 4 \to 2 \to \dots $$

Two positions (3 and 4) both contain a 2, so **two arrows** point to position 2. That is the entrance of the circle. And you know how to find the entrance: meet, put one back to the start, both one step at a time.

Why does nobody point to 0? The numbers begin with 1. So 0 is certainly outside of the circle and a safe start.

> "Every position has exactly one follower." Then it is a linked list, whether they call it that or not.

## Sometimes there is a formula

"Add digits until only one is left." 38: 3 + 8 = 11, 1 + 1 = 2. You can simulate it. Or: a number and the sum of its digits have the same remainder when divided by 9, because 10, 100, 1000 all have remainder 1. So

$$ 1 + (n - 1) \bmod 9 $$

for n > 0. If a simulation gets small quickly, look at the first 20 results. Often you see the pattern: 1 2 3 4 5 6 7 8 9 1 2 3 ...

## Ugly numbers

Only the divisors 2, 3, 5. Divide by 2 as long as possible, then by 3, then by 5. Is 1 left? Then it is ugly. And exclude 0 first: 0 / 2 = 0, you would divide for ever.

?? Why can the happy number sequence never grow without end?
* The sum of squared digits of a large number is much smaller than the number
- Because it is always even
- Because 1 is reached
= Ten digits give at most 810, so the values stay in a small range and must repeat.

## In which order to practise

1. **Happy Number (202)**
2. **Ugly Number (263)**
3. **Add Digits (258)**
4. **Find the Duplicate Number (287)**
5. **Ugly Number II (264)**

## What to remember

One follower for each: a chain that ends or goes in a circle. Set, or slow and fast. The values of an array can be arrows.
