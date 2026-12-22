You type `horse` and mean `ros`. How many corrections are needed? Or: two versions of a file, what has been changed? Behind both is the same question: how do you lay **two strings** side by side so that as much as possible fits? Whoever understands the table for this has a key to ten interview questions.

## The longest common subsequence

`abcde` and `ace`. In common in the same order: `ace`, length 3.

$$ \text{dp}[i][j] = \text{the answer for the first } i \text{ letters of A and the first } j \text{ of B} $$

Look at the **last** letters of both:

- **Equal:** they belong together. 1 + the answer without both: dp[i-1][j-1].
- **Different:** at least one is not needed. Try without the one, and without the other: the better one.

!viz

By hand:

| | nothing | a | c | e |
| nothing | 0 | 0 | 0 | 0 |
| a | 0 | **1** | 1 | 1 |
| b | 0 | 1 | 1 | 1 |
| c | 0 | 1 | **2** | 2 |
| d | 0 | 1 | 2 | 2 |
| e | 0 | 1 | 2 | **3** |

Whenever the letters are equal, you go diagonally. The bold ones are the diagonal steps.

```cpp
int lcs(const string& a, const string& b) {
    vector<vector<int>> dp(a.size() + 1, vector<int>(b.size() + 1, 0));
    for (size_t i = 1; i <= a.size(); i++) for (size_t j = 1; j <= b.size(); j++)
        dp[i][j] = a[i - 1] == b[j - 1] ? dp[i - 1][j - 1] + 1 : max(dp[i - 1][j], dp[i][j - 1]);
    return dp[a.size()][b.size()];
}
int edit(const string& a, const string& b) {
    vector<vector<int>> dp(a.size() + 1, vector<int>(b.size() + 1, 0));
    for (size_t i = 0; i <= a.size(); i++) dp[i][0] = (int)i;            // delete everything
    for (size_t j = 0; j <= b.size(); j++) dp[0][j] = (int)j;            // insert everything
    for (size_t i = 1; i <= a.size(); i++) for (size_t j = 1; j <= b.size(); j++)
        dp[i][j] = a[i - 1] == b[j - 1] ? dp[i - 1][j - 1] : 1 + min({dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]});
    return dp[a.size()][b.size()];
}
long long distinct(const string& s, const string& t) {                   // how often is t in s?
    vector<long long> dp(t.size() + 1, 0);
    dp[0] = 1;
    for (char c : s) for (size_t j = t.size(); j > 0; j--) if (c == t[j - 1]) dp[j] += dp[j - 1];
    return dp[t.size()];
}
int main() {
    cout << lcs("abcde", "ace") << " " << edit("horse", "ros") << " " << edit("", "abc") << " " << distinct("rabbbit", "rabbit") << "\n";
}
```
```out
3 3 3 3
```

### Why i - 1 when reading?

dp[0] means "no letter". So row 1 belongs to the **first** letter, and that is a[0]. The table is one larger than the strings. This saves all special cases at the edge. Always do it like that.

## Edit distance

Three corrections are allowed: replace, delete, insert. Last letters equal? Nothing to do, diagonal. Different? 1 plus the cheapest:

| Correction | Comes from |
| replace | dp[i-1][j-1] |
| delete the letter of A | dp[i-1][j] |
| insert the letter of B | dp[i][j-1] |

horse to ros: replace h by r, delete the second r, delete e. Three.

**The edge is not 0!** From `abc` to nothing it takes 3 deletions. If you leave zeros there, you get answers that are too small. Always ask: "What if one of them is empty?"

## The family

| Question | Equal | Different |
| longest common | diagonal + 1 | max of the two |
| edit distance | diagonal | 1 + min of the three |
| common **piece** without gaps | diagonal + 1 | **0** |
| how often is T in S? | with + without | without |

One table, four rules. The third one is interesting: without gaps means that a difference destroys everything, back to 0. And the answer is then the largest cell and not the last.

> Two strings? Table with i and j, look at the last letters.

?? A = "ab", B = "ba". How long is the longest common subsequence?
* 1
- 2
- 0
= Either a or b, but not both in the same order.

## Getting the words back

Not only the length: walk from the bottom right back. Equal: diagonal, note the letter. Otherwise to the larger neighbour. That is how `diff` and git work.

## Saving memory

Each row needs only the one above. Two rows, or one with a variable for the diagonal. But then you can no longer walk back. First the full table, then the offer to save.

## In which order to practise

1. **LCS (1143)**
2. **Delete Operation (583)**: $n + m - 2 \cdot LCS$
3. **Edit Distance (72)**
4. **Repeated Subarray (718)**
5. **Distinct Subsequences (115)**
6. **Interleaving String (97)**
7. **Wildcard Matching (44)**

## What to remember

dp[i][j] for two beginnings, one row and column more for "empty". Equal: diagonal. Think about the edge. $O(nm)$.
