40 numbers. Which subset has the sum closest to a target? $2^{40}$ subsets are a trillion: impossible. But for 20 numbers it is only a million. So we would like to solve **two** small problems and not a large one. And that works, if at the end we find out cleverly which halves fit together.

## Digging a tunnel from both sides

1. Divide the numbers into two halves of 20.
2. All sums of the left half: a million.
3. All sums of the right half: a million. **Sort** them.
4. For each left sum L we need a right one of about **target - L**. Binary search.

$$ 2^{40} \;\to\; 2 \cdot 2^{20} \text{ sums, and } 2^{20} \cdot 20 \text{ steps for searching} $$

A trillion became about 20 million. Step 4 is Two Sum! Only that the "numbers" are now sums.

!viz

```cpp
vector<int> sums(const vector<int>& a, int l, int r) {
    vector<int> s{0};
    for (int i = l; i < r; i++) {
        int n = (int)s.size();
        for (int j = 0; j < n; j++) s.push_back(s[j] + a[i]);      // each one: without and with a[i]
    }
    return s;
}
int closest(const vector<int>& a, int target) {
    int n = (int)a.size();
    auto L = sums(a, 0, n / 2), R = sums(a, n / 2, n);
    sort(R.begin(), R.end());
    int best = INT_MAX;
    for (int x : L) {
        auto it = lower_bound(R.begin(), R.end(), target - x);
        if (it != R.end()) best = min(best, abs(x + *it - target));
        if (it != R.begin()) best = min(best, abs(x + *prev(it) - target));
    }
    return best;
}
int main() {
    cout << closest({3, 9, 7, 2, 5, 8}, 20) << " " << closest({5, 10}, 100) << "\n";
}
```
```out
0 85
```

### How do all the sums come about?

Begin with `0`. The number 3: every sum there is once without and once with 3: `0 3`. Then the 9: `0 3 9 12`. It doubles every time. No recursion.

### Why look at two neighbours?

You need 8 and have `7 10`. `lower_bound` gives the first that is **at least** 8, the 10. Distance 2. But the 7 before it has only distance 1! So always look at both sides. If you search for **exactly** the target, one is enough.

By hand, target 20: the left half `3 9 7` has among others the sum 3 + 9 = 12. Then we need 8, and the right half `2 5 8` can make 8. Exactly.

## When do you recognise it?

Look at the limits:

| n | Solution |
| up to 20 | all subsets |
| **30 to 40** | **meet in the middle** |
| 100, with small sums | knapsack DP |

n = 40 is such a strange limit that it is almost a confession. Too large for $2^n$, too small for everything else.

And if the numbers are small? "Divide into two equal sums", n = 200, each up to 100: then the DP over the sums is better. Meet in the middle is for **large** values, for which a table would be too long.

?? You have 36 numbers. About how many sums do you generate altogether?
* About 500,000
- About 69 billion
- 36
= Two times 2 to the power of 18, that is 2 × 262,144.

## Both halves of the same size

"Divide 30 numbers into two groups of **15** with the smallest difference." Now not only the sum counts, but how many you took. So sort the sums by the **number** of elements. If you took 6 on the left, look on the right only among those with 9.

## The idea elsewhere

- **BFS from both sides:** shortest path from A to B. From one side $b^{10}$ nodes, from both sides $2 \cdot b^5$.
- **4Sum II:** four lists, a + b + c + d = 0. All a + b into a map, then look for -(c + d). $n^2$ instead of $n^4$.

> The work grows exponentially with the depth? Half the depth is much more than half the work saved.

## In which order to practise

1. **Two Sum (1)**: the core
2. **4Sum II (454)**
3. **Partition Equal Subset Sum (416)** and **Target Sum (494)** for comparison with DP
4. **Closest Subsequence Sum (1755)**: the real thing

## What to remember

Halve, all sums on both sides, sort one, search for the partner. $O(2^{n/2} \cdot n)$. n around 40 is the signal. Check both neighbours.
