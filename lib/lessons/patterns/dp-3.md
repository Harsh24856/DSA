`10 9 2 5 3 7 101 18`. Strike out some numbers so that the rest **rises**. How many can remain at most? 2, 3, 7, 18 for example: four. The order stays, only striking out is allowed. There is a simple solution with DP, and a surprising one with piles of cards.

## The simple way: who is the last one?

$$ \text{dp}[i] = \text{the longest rising sequence that ends exactly with } a[i] $$

Why "ends exactly with"? Because only then do you know what may come next. If you only say "among the first i", you do not know the last number.

The last step: before a[i] stands a smaller a[j]. Take the best of all.

$$ \text{dp}[i] = 1 + \max_{j < i, \; a[j] < a[i]} \text{dp}[j] $$

| a | 10 | 9 | 2 | 5 | 3 | 7 | 101 | 18 |
| dp | 1 | 1 | 1 | 2 | 2 | 3 | 4 | 4 |

The answer is the **largest** of all, not the last. $O(n^2)$.

## The fast way: small ends are good

You have two rising sequences of length 2: `2 5` and `2 3`. Which one is better? The one with the 3, since more numbers fit behind it. So for each **length** remember only the **smallest end**.

A new number x comes:

- Larger than all ends? Then it extends the longest. Append.
- Otherwise: it replaces the first end that is **not smaller** than x. The length stays, but the end becomes smaller and thus better.

!viz

| New | Ends |
| 10 | 10 |
| 9 | 9 |
| 2 | 2 |
| 5 | 2 5 |
| 3 | 2 3 |
| 7 | 2 3 7 |
| 101 | 2 3 7 101 |
| 18 | 2 3 7 18 |

The length is the answer: 4. And the list is always sorted, so you find the place with **binary search**. $O(n \log n)$.

```cpp
int slow(const vector<int>& a) {
    vector<int> dp(a.size(), 1);
    for (size_t i = 0; i < a.size(); i++) for (size_t j = 0; j < i; j++) if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);
    return a.empty() ? 0 : *max_element(dp.begin(), dp.end());
}
int fast(const vector<int>& a) {
    vector<int> ends;
    for (int x : a) {
        auto it = lower_bound(ends.begin(), ends.end(), x);
        if (it == ends.end()) ends.push_back(x); else *it = x;
    }
    return (int)ends.size();
}
int dolls(vector<pair<int, int>> e) {
    sort(e.begin(), e.end(), [](auto& a, auto& b) { return a.first != b.first ? a.first < b.first : a.second > b.second; });
    vector<int> h;
    for (auto [w, x] : e) h.push_back(x);
    return fast(h);
}
int main() {
    cout << slow({10, 9, 2, 5, 3, 7, 101, 18}) << fast({10, 9, 2, 5, 3, 7, 101, 18}) << fast({7, 7, 7}) << " ";
    cout << dolls({{5, 4}, {6, 4}, {6, 7}, {2, 3}}) << "\n";
}
```
```out
441 3
```

### Attention: the ends are not the sequence!

After `2 5 3`: the ends `2 3`. Fine, that is a real one. But with `3 4 1`: the ends become `1 4`, and `1 4` does not occur in this order. Only the **length** is right. If you need the sequence itself: note a predecessor for each, or use the $O(n^2)$ version.

### Rising or not falling?

`7 7 7` **strictly** rising: 1. `lower_bound` replaces the equal one. If equal ones are allowed: `upper_bound`, then 3. One word decides.

## Envelopes one inside the other

An envelope fits into another if width **and** height are smaller. How many can you nest?

Sort by width. Then the longest rising sequence of the heights. But with **equal** width neither fits into the other! So for equal width sort the heights **falling**: then two of them can never both be in a rising sequence. A small trick that solves everything.

> Two dimensions? Sort by one, and LIS on the other.

?? You add x = 4 to the ends 2 5 9. What do they look like?
* 2 4 9
- 2 5 9 4
- 2 4 5 9
= 5 is the first end that is not smaller than 4, so it is replaced. The length stays 3.

## The same shape, other conditions

- **Largest divisible subset:** instead of "smaller", "divides". Sort first.
- **How many longest ones are there?** In addition a counter for each i.
- **Fewest removals so that it rises, then falls:** once from the left, once from the right.

"dp[i] ends with i, look at all j before it" is a scheme of its own.

## In which order to practise

1. **LIS (300)**: both ways
2. **Number of LIS (673)**
3. **Largest Divisible Subset (368)**
4. **Russian Doll Envelopes (354)**

## What to remember

"Ends exactly at i". Fast: the smallest end for each length, binary search. Strict: `lower_bound`. The length is right, the content of the list is not the sequence.
