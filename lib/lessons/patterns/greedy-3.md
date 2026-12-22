You see tomorrow's stock prices in advance: `7 1 5 3 6 4`. Buy and sell as often as you like, but own only one share at a time. How much do you earn at most? People begin to look for the best buying and selling days. But there is a way to look at it where nothing needs to be searched.

## Look at the differences, not the prices

Holding a share from day 1 to day 4 earns price 4 minus price 1. But it is also the sum of the **daily changes** in between:

$$ p_4 - p_1 = (p_2 - p_1) + (p_3 - p_2) + (p_4 - p_3) $$

So earning over a longer time is nothing else than collecting daily changes. And which ones do you want? Only the **positive** ones.

| Day | 0 to 1 | 1 to 2 | 2 to 3 | 3 to 4 | 4 to 5 |
| Change | -6 | **+4** | -2 | **+3** | -2 |

4 + 3 = 7. Finished.

!viz

```cpp
int many(const vector<int>& p) {
    int sum = 0;
    for (size_t i = 1; i < p.size(); i++) sum += max(0, p[i] - p[i - 1]);
    return sum;
}
int once(const vector<int>& p) {
    int low = INT_MAX, best = 0;
    for (int x : p) { best = max(best, x - low); low = min(low, x); }
    return best;
}
int wiggle(const vector<int>& a) {
    int up = 1, down = 1;
    for (size_t i = 1; i < a.size(); i++) {
        if (a[i] > a[i - 1]) up = down + 1;
        else if (a[i] < a[i - 1]) down = up + 1;
    }
    return max(up, down);
}
int main() {
    vector<int> p{7, 1, 5, 3, 6, 4};
    cout << many(p) << " " << once(p) << " " << wiggle({1, 17, 5, 10, 13, 15, 10, 5, 16, 8}) << "\n";
}
```
```out
7 5 7
```

Careful with `x - low` when low is INT_MAX: a normal price minus INT_MAX is a large negative number and still fits. If prices could be negative, it would overflow.

### But buying and selling on the same day?

`1 2 3`: we take +1 and +1. That looks like selling on day 1 and buying again at once. In truth you just keep the share. The sum is the same, so nobody has to care.

### Why is it the best?

No plan can collect more than all rises. And we collect all of them. An upper limit that is reached: that is the shortest proof there is.

## Only one purchase

Now you may buy **once**. Then rises cannot simply be collected, since falls in between count too.

Walk along and ask each day: "If I sold **today**, what would have been the best day for buying?" The cheapest up to now. So keep the minimum.

| Price | Cheapest before | If sold today | Best |
| 7 | | | 0 |
| 1 | 7 | -6 | 0 |
| 5 | 1 | 4 | 4 |
| 3 | 1 | 2 | 4 |
| 6 | 1 | 5 | **5** |
| 4 | 1 | 3 | 5 |

First calculate, then update the minimum. You must buy **before** you sell.

(It is Kadane, by the way: the largest sum of a piece in the daily changes.)

?? Prices 5, 4, 3, 2. What do both versions answer?
* 0, since you do not have to buy
- -1
- 3
= There are no rises. Not trading at all is always allowed.

## Zigzag

"The longest subsequence that goes up, down, up, down." Draw it: only the **turning points** count, peaks and valleys. Everything on the way between is unnecessary. The two counters `up` and `down` push each other upwards at every turn.

## When this greedy ends

| Rule | Method |
| as often as you like | collect all rises |
| once | keep the minimum |
| at most **k** times | DP |
| with a **pause** after selling | DP with states |
| with a **fee** each time | DP with states |

With a fee, the trick breaks: now many small steps cost more than one long one. It is no longer "free" to split. The moment your proof no longer holds, the method goes with it. That is why it is worth knowing the proof.

## In which order to practise

1. **Stock I (121)**
2. **Stock II (122)**
3. **Wiggle Subsequence (376)**, then the DP family in the lesson on state machines

## What to remember

A long rise is the sum of small ones, so take each. With only one purchase, keep the cheapest up to now. $O(n)$, $O(1)$.
