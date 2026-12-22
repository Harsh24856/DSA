Shares again: `1 2 3 0 2`. But this time you must **rest** one day after selling. Collecting all rises no longer works. What you may do today depends on what you did yesterday. So do not ask "what is the best up to today?", but "what is the best up to today **if I am in this situation**?" There are only three situations.

## Draw the situations

- **hold**: I own a share.
- **sold**: I have just sold today.
- **rest**: I own nothing and am free.

And the arrows: from where can I get here?

| Today | Yesterday | What happens |
| hold | hold | keep |
| hold | rest | buy, minus price |
| sold | hold | sell, plus price |
| rest | rest | wait |
| rest | sold | the day of rest |

There is **no** arrow from sold to hold. That is the rule "rest one day". You do not program the rule with an `if`, you simply leave out the arrow.

> Draw the states and arrows. The code is only the drawing, copied down.

!viz

By hand:

| Day | Price | hold | sold | rest |
| 0 | 1 | -1 | none | 0 |
| 1 | 2 | -1 | 1 | 0 |
| 2 | 3 | -1 | 2 | 1 |
| 3 | 0 | 1 | -1 | 2 |
| 4 | 2 | 1 | 3 | 2 |

On day 3, hold is the larger of -1 and 1 - 0, that is 1: buy with the profit from before. Day 4: 1 + 2 = 3. The answer is the larger of sold and rest: 3.

```cpp
int cooldown(const vector<int>& p) {
    const int NO = -1e9;
    int hold = NO, sold = NO, rest = 0;
    for (int x : p) {
        int h = max(hold, rest - x), s = hold + x, r = max(rest, sold);       // all from YESTERDAY
        hold = h; sold = s; rest = r;
    }
    return max(sold, rest);
}
int fee(const vector<int>& p, int f) {
    int hold = -1e9, cash = 0;
    for (int x : p) { int h = max(hold, cash - x); cash = max(cash, hold + x - f); hold = h; }
    return cash;
}
int atMost(int k, const vector<int>& p) {
    vector<int> hold(k + 1, -1e9), cash(k + 1, 0);
    for (int x : p) for (int t = k; t >= 1; t--) {
        cash[t] = max(cash[t], hold[t] + x);
        hold[t] = max(hold[t], cash[t - 1] - x);
    }
    return *max_element(cash.begin(), cash.end());
}
int main() {
    cout << cooldown({1, 2, 3, 0, 2}) << " " << fee({1, 3, 2, 8, 4, 9}, 2) << " " << atMost(2, {3, 3, 5, 0, 0, 3, 1, 4}) << " " << atMost(1, {7, 1, 5, 3, 6, 4}) << "\n";
}
```
```out
3 8 6 5
```

### Why the variables h, s, r?

If you write `hold = max(...)` at once and then `sold = hold + x`, you use the **new** hold: bought and sold on the same day. So first calculate all the new ones from the old ones, then store them together. The most frequent mistake in this pattern.

### Why -1000000000 at the beginning?

On day 0 you cannot hold anything yet. "Impossible" must be so bad that nobody chooses it. If you start with 0, you hold a share that was a present.

## All the share questions with one drawing

| Rule | What changes |
| once | buy only from "never bought": -x |
| as often as you like | hold and cash |
| with a fee | - f on selling |
| with a pause | the third state |
| at most k times | hold and cash **for each number** of purchases |

"At most k": the state is (how many purchases, do I hold?). Two arrays of length k. If k is larger than n / 2, it is no limit at all: collect all rises.

Six LeetCode questions, one idea. If you learn them one by one, it is six times the work.

?? Between hold and rest there is an arrow for buying. What does it change in the money?
* It subtracts the price
- It adds the price
- Nothing
= Buying costs money. Selling later adds it back, with profit or loss.

## State machines without shares

- **Houses in colours,** neighbours different: the state is the last colour.
- **A robot path with at most 2 turns:** direction and number of turns.
- **Word Break:** the state is the place up to which it already works.
- **Regular expressions** `a*b`: the place in the text and the place in the pattern. The star is an arrow back to itself.

The question is always: "What must I know about the past in order to decide today?" As little as possible, but not less. That is the state.

## In which order to practise

1. **Stock I (121)** and **II (122)** with states
2. **Transaction Fee (714)**
3. **Cooldown (309)**
4. **Stock III (123)** and **IV (188)**
5. **Word Break (139)**
6. **Regular Expression (10)**

## What to remember

States as circles, allowed steps as arrows, one maximum per circle. Calculate everything from yesterday. Impossible = very negative. $O(n \cdot \text{states})$.
