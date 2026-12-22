A rucksack carries 7 kg. On the table lie things with weight and value: (1 kg, 15), (3 kg, 20), (4 kg, 30). Which ones do you take? Greedy fails here, you have seen that. But for **each** thing there is only one question: does it come along or not? And what remains is a smaller rucksack.

## The state needs two numbers

"The best with the first i things" is not enough: it matters how much room there still is.

$$ \text{dp}[i][c] = \text{the best value with the first } i \text{ things and capacity } c $$

The last step, thing i:

- Leave it: dp[i-1][c]
- Take it (if it fits): dp[i-1][c - w] + v

The larger one.

!viz

By hand (capacity 0 to 4):

| Things | 0 | 1 | 2 | 3 | 4 |
| none | 0 | 0 | 0 | 0 | 0 |
| 1 kg | 0 | 15 | 15 | 15 | 15 |
| + 3 kg | 0 | 15 | 15 | 20 | **35** |
| + 4 kg | 0 | 15 | 15 | 20 | 35 |

In the last cell: leave 35, take 0 + 30. So 35.

## One row is enough, but watch the direction

Each row reads only the one above it. So one array suffices, which you overwrite. And now it gets interesting: from which side?

- **From the back** (large to small): dp[c - w] is still **old**, without this thing. So each thing at most **once**.
- **From the front**: dp[c - w] is already **new**, perhaps with this thing in it. So it may be taken **again**.

> Backwards: once. Forwards: as often as you like.

One changed loop, and it is another question.

```cpp
int knapsack(const vector<pair<int, int>>& things, int cap) {          // {weight, value}, each once
    vector<int> dp(cap + 1, 0);
    for (auto [w, v] : things) for (int c = cap; c >= w; c--) dp[c] = max(dp[c], dp[c - w] + v);
    return dp[cap];
}
bool halves(const vector<int>& a) {
    int s = accumulate(a.begin(), a.end(), 0);
    if (s % 2) return false;
    vector<bool> can(s / 2 + 1, false);
    can[0] = true;
    for (int x : a) for (int c = s / 2; c >= x; c--) if (can[c - x]) can[c] = true;
    return can[s / 2];
}
int fewestCoins(const vector<int>& coins, int amount) {                // each as often as you like
    vector<int> dp(amount + 1, 1e9);
    dp[0] = 0;
    for (int x : coins) for (int c = x; c <= amount; c++) dp[c] = min(dp[c], dp[c - x] + 1);
    return dp[amount] >= 1e9 ? -1 : dp[amount];
}
int waysCoins(const vector<int>& coins, int amount) {
    vector<int> dp(amount + 1, 0);
    dp[0] = 1;
    for (int x : coins) for (int c = x; c <= amount; c++) dp[c] += dp[c - x];
    return dp[amount];
}
int main() {
    cout << knapsack({{1, 15}, {3, 20}, {4, 30}}, 4) << " " << halves({1, 5, 11, 5}) << halves({1, 2, 3, 5}) << " ";
    cout << fewestCoins({1, 5, 11}, 15) << " " << fewestCoins({2}, 3) << " " << waysCoins({1, 2, 5}, 5) << "\n";
}
```
```out
35 10 3 -1 4
```

## Four questions, one table

| Question | In the cell | Combine |
| largest value | number | max |
| is the sum possible? | yes / no | or |
| fewest coins | number | min, + 1 |
| how many ways? | number | + |

The beginning matters: "possible" and "ways" start with dp[0] = yes or 1. For "fewest coins" all others are **infinite** and not 0, since 0 coins would be the best of all.

## Recognising it when it is hidden

**Divide into two equal halves:** is there a selection with the sum total / 2? Knapsack.

**Smash stones together:** at the end it is the difference of two groups. As close as possible to half.

**Plus or minus in front of each number (Target Sum):** P are the plus ones, N the minus ones. P - N = goal and P + N = total. Add both: P = (goal + total) / 2. "How many selections have the sum P?"

> "Choose some, and the sum is ...": knapsack.

## Coins: which loop outside?

`waysCoins` has the coins **outside**: 1 + 2 and 2 + 1 count as one way. If the amount is outside, they are two different ways. "Combinations": things outside. "Orders": amount outside. This is asked surprisingly often.

?? You loop forwards although each thing may be taken only once. What happens?
* The same thing is packed several times, the value is too large
- Nothing, it is only slower
- The program crashes
= dp[c - w] may already contain the thing, and then it is added once more.

## How slow?

$O(n \cdot \text{capacity})$. With a capacity of 1 billion the table does not fit. Then n must be small, and meet in the middle helps.

## In which order to practise

1. **Partition Equal Subset Sum (416)**
2. **Last Stone Weight II (1049)**
3. **Coin Change (322)**
4. **Coin Change II (518)**
5. **Target Sum (494)**
6. **Perfect Squares (279)**

## What to remember

Take or leave. Backwards = once, forwards = often. Best max, ways plus, fewest min with infinity.
