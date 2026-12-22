Balloons with the numbers 3 1 5 8. If you burst one, you get left × itself × right. Then they move together. Which order brings the most? If you burst the first one, the neighbours change, and everything gets mixed up. But if you ask which one is burst **last**, suddenly it becomes quiet. This turn is the heart of interval DP.

## A range becomes two

So far: "the first i". Now the state is a **range** from l to r:

$$ \text{dp}[l][r] = \text{the best for the part from } l \text{ to } r $$

Choose a place k in it, at which it is divided. Then there are two smaller ranges, which know nothing about each other. Try all k.

$$ \text{dp}[l][r] = \min_k (\text{dp}[l][k] + \text{dp}[k][r] + \text{cost of this step}) $$

## First example: sawing wood

A stick of length 7, cuts at 1, 3, 4, 5. Each cut costs the length of the piece you are sawing. In which order?

Range: between two borders. Which cut comes **first** in this piece? It costs the entire length, then two pieces remain.

```cpp
int saw(int n, vector<int> cuts) {
    cuts.push_back(0); cuts.push_back(n);
    sort(cuts.begin(), cuts.end());
    int m = (int)cuts.size();
    vector<vector<int>> dp(m, vector<int>(m, 0));
    for (int len = 2; len < m; len++)                         // small ranges first
        for (int l = 0; l + len < m; l++) {
            int r = l + len;
            dp[l][r] = INT_MAX;
            for (int k = l + 1; k < r; k++) dp[l][r] = min(dp[l][r], dp[l][k] + dp[k][r] + cuts[r] - cuts[l]);
        }
    return dp[0][m - 1];
}
int burst(vector<int> a) {
    a.insert(a.begin(), 1); a.push_back(1);
    int m = (int)a.size();
    vector<vector<int>> dp(m, vector<int>(m, 0));
    for (int len = 2; len < m; len++) for (int l = 0; l + len < m; l++) {
        int r = l + len;
        for (int k = l + 1; k < r; k++) dp[l][r] = max(dp[l][r], dp[l][k] + dp[k][r] + a[l] * a[k] * a[r]);
    }
    return dp[0][m - 1];
}
int palSub(const string& s) {
    int n = (int)s.size();
    vector<vector<int>> dp(n, vector<int>(n, 0));
    for (int l = n - 1; l >= 0; l--) {
        dp[l][l] = 1;
        for (int r = l + 1; r < n; r++) dp[l][r] = s[l] == s[r] ? (r - l > 1 ? dp[l + 1][r - 1] : 0) + 2 : max(dp[l + 1][r], dp[l][r - 1]);
    }
    return dp[0][n - 1];
}
int main() { cout << saw(7, {1, 3, 4, 5}) << " " << burst({3, 1, 5, 8}) << " " << palSub("bbbab") << "\n"; }
```
```out
16 167 4
```

!viz

## The order: by length

A large range needs small ones. So first all with length 2, then 3, then 4. The outermost loop is the **length**, and not l.

If you fill it row by row from the top, you read cells that are still empty, and get answers that are wrong without any crash. (The alternative: l from the back to the front, as in `palSub`. Then l + 1 is always finished.)

> In interval DP the length grows. Or l runs backwards.

## Why "last" with the balloons?

Try "k is burst **first**": then l - 1 and r + 1 become neighbours, and the left and the right part suddenly touch. They are no longer independent.

"k is burst **last**": then everything between l and r is already gone. k's neighbours are exactly the **borders** l and r, fixed. And the left part never saw the right one, since k stood in between the whole time.

By hand, 3 1 5 8 with a 1 at each end: first the 1 (3 × 1 × 5 = 15), then the 5 (3 × 5 × 8 = 120), the 3 (1 × 3 × 8 = 24), the 8 (1 × 8 × 1 = 8). Together 15 + 120 + 24 + 8 = 167.

If the parts disturb each other, try choosing the last step instead of the first.

## Palindromes are intervals too

"The longest palindromic subsequence": outer letters equal? Both belong to it, + 2, and then the inside. Otherwise leave out one of the two. Not k but only the borders: so $O(n^2)$ instead of $O(n^3)$.

?? Range of length 5 (4 gaps). Which ranges must be finished before?
* All shorter ones inside it
- Only those with length 4
- None
= Depending on k, the two parts can have any smaller length.

## How slow?

$n^2$ ranges, n places to divide: $O(n^3)$. With n = 500 that is 125 million divided by 6: fine. "n up to 300 or 500" in the question is the hint.

## Recognising it

- something in a row is **combined** step by step, and the order changes the cost
- a result for `[l, r]` needs its insides
- "all brackets", "all trees", "all cuts"

## In which order to practise

1. **Longest Palindromic Subsequence (516)**
2. **Unique BSTs (96)**: choose the root
3. **Cut a Stick (1547)**
4. **Burst Balloons (312)**
5. **Palindrome Partitioning II (132)**
6. **Super Egg Drop (887)**

## What to remember

State = range, choose a place to divide, fill by length. Parts not independent? Think about the last step. $O(n^3)$.
