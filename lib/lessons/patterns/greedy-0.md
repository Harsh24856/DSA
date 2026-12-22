The till is to give back 67 rupees. You take the largest note that fits, 50. Then 10. Then 5. Then 2. Four pieces, without thinking for long. You always took what looks best **right now** and never took anything back. That is **greedy**.

## Works, or doesn't it?

With 1, 2, 5, 10, 20, 50 it always works. Now imagine a country with the coins 1, 3 and 4, and you shall give 6.

- Greedy: 4, then 1, then 1. **Three** coins.
- Better: 3 and 3. **Two** coins.

```cpp
int greedy(vector<int> coins, int amount) {
    sort(coins.rbegin(), coins.rend());
    int count = 0;
    for (int c : coins) { count += amount / c; amount %= c; }
    return count;
}
int best(const vector<int>& coins, int amount) {
    vector<int> dp(amount + 1, 1e9);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) for (int c : coins) if (c <= a) dp[a] = min(dp[a], dp[a - c] + 1);
    return dp[amount];
}
int main() { cout << greedy({1, 3, 4}, 6) << " " << best({1, 3, 4}, 6) << "\n"; }
```
```out
3 2
```

> Greedy is fast and simple. But you must know **why** it is right.

This is the real difficulty of this topic. Writing it takes five lines. Being sure takes thinking.

## Two questions

1. **May I do it?** Is there always a best solution that begins with my choice?
2. **And then?** Is what remains the same problem again, only smaller?

If both are true, greedy works. With the coins 1, 3, 4 number 1 is wrong: the best solution does not begin with the 4.

## How to convince yourself: swapping

You want to attend as many talks as possible. Greedy: always take the one that **ends** first.

Suppose somebody has a perfect plan that begins with another talk. Swap their first one for mine. Mine ends earlier (or at the same time), so it gets in nobody's way. The plan has just as many talks. So nothing is lost if I begin with mine.

This is the **exchange argument**: "I can turn any best solution into mine without making it worse." In an interview, two sentences like that are enough.

!viz

## And how do I notice that it is wrong?

Look for a small counterexample. Three or four elements, large and small mixed. If you do not find one in two minutes, it is probably right. If you find one, think of dynamic programming.

For the talks, other ideas look good too:

| Idea | Counterexample |
| the shortest first | a short one lies across the border of two long ones |
| the one that starts first | it lasts the whole day |
| the one that ends first | none |

## The typical course

Almost always: **sort, then go through once**. So O(n log n). The question is only: sort by what? By end, by weight, by profit per kilo ...

Sometimes without sorting: go through and carry one number along ("how far could I get at most?"). Then O(n).

And if the best is to be chosen anew each time, while things change: a heap.

## Greedy or DP?

:::
#### Greedy
One choice, never go back. Fast. Needs a reason.
#### DP
Try all choices, remember the results. Slower. Always right if the state is right.
:::

A good example is the rucksack. May you **cut** things (rice, sugar)? Then greedy: the most valuable per kilo first. Whole things only (laptop, camera)? Then greedy fails, and you need DP.

?? Coins 1, 5, 12, amount 15. What does greedy give, and what is best?
* 4 and 3
- 3 and 3
- 2 and 2
= Greedy: 12 + 1 + 1 + 1, so 4. Best: 5 + 5 + 5, so 3.

## Simply remember

- Take the best now, never go back.
- Reason: swapping does no harm.
- First look for a counterexample.
