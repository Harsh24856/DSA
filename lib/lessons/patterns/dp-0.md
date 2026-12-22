What is 1 + 1 + 1 + 1 + 1? Five. And if I write another "+ 1" behind it? Six, you say at once. You did not count from the beginning again. You **remembered** the five. That is dynamic programming. The name sounds terrible, the idea is that simple: never calculate anything twice.

## Where the same comes twice

A staircase with n steps. You take 1 or 2 at a time. How many ways are there?

Think of the **last** move. You came from the step before or from the one two before. So:

$$ \text{ways}(n) = \text{ways}(n-1) + \text{ways}(n-2) $$

As a recursion it is two lines. But ways(5) asks for ways(3) twice, ways(2) three times ... With n = 40 there are hundreds of millions of calls, for only 40 different questions!

```cpp
long long calls = 0;
long long slow(int n) { calls++; return n <= 1 ? 1 : slow(n - 1) + slow(n - 2); }

vector<long long> memo(100, 0);
long long fast(int n) {
    if (n <= 1) return 1;
    if (memo[n]) return memo[n];
    return memo[n] = fast(n - 1) + fast(n - 2);
}
int main() {
    cout << slow(25) << " with " << calls << " calls\n";
    cout << fast(25) << " with 25 answers remembered\n";
}
```
```out
121393 with 242785 calls
121393 with 25 answers remembered
```

One additional line, and exponential becomes linear.

> DP = recursion + a notebook.

## Two ways to write it

:::
#### Top-down (memoization)
Recursion with a notebook. You think from the large to the small. Easy to find.
#### Bottom-up (table)
Fill in a table, from the small to the large. No recursion, often less memory.
:::

Start with the first. If you have it, the second is only handwork.

!viz

## The four questions

Every DP problem consists of these. Write them on the board before you write code:

1. **State**: what does `dp[i]` mean? In a full sentence!
2. **Transition**: how do I get it from smaller ones? (Usually: what was the last decision?)
3. **Start**: which one do I know without calculating?
4. **Answer**: where in the table does it stand?

Example coins: smallest number of coins for an amount, coins 1, 3, 4.

1. `dp[a]`: the smallest number of coins that together make exactly a.
2. The last coin was c. Then before it was a - c: `dp[a] = min(dp[a - c]) + 1`.
3. `dp[0] = 0`.
4. `dp[amount]`.

By hand:

| a | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| dp | 0 | 1 | 2 | 1 | 1 | 2 | 2 |

dp[6]: last coin 1 gives dp[5] + 1 = 3, last coin 3 gives dp[3] + 1 = 2, last coin 4 gives dp[2] + 1 = 3. So 2. Greedy would have found 3.

## How expensive?

$$ \text{time} = \text{number of states} \times \text{work per state} $$

Amount 1,000 and 3 coins: 1,000 × 3 = 3,000 steps. This formula always works, and interviewers ask for it.

## How do I recognise DP?

- "How many ways", "the largest", "the smallest", "is it possible".
- At every place there is a **decision** (take or leave).
- Greedy fails, and trying everything is too slow.

The most common families: along a line (dp[i]), two texts (dp[i][j]), a rucksack (item, weight left), a range (from i to j), a grid.

## The usual mistakes

- **A fuzzy state.** If you cannot say `dp[i]` in one sentence, do not write code yet.
- **Off by one.** Make the table one larger: `dp[0]` for "nothing yet". It saves many special cases.
- **Wrong order.** When filling, everything you need must already be there.
- **Infinity + 1** overflows. Take `1e9` instead of `INT_MAX`.

?? dp[i][j] for two texts of length n and m, and each cell looks at three neighbours. Time?
* O(n × m)
- O(n + m)
- O(3 to the power n)
= n × m states, and each needs constant work.

## Simply remember

- Never calculate anything twice.
- State, transition, start, answer.
- Time = states × work per state.
