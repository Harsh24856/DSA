"Dynamic programming" sounds like something for professors. In truth you do it when you count change: you know how much you had, and add the new coin. You do **not** begin again from the start. DP means: work out small answers, write them down, and build large ones from them. This lesson shows it with one row of numbers.

## Robbing houses

Houses in a row with 2, 7, 9, 3, 1 coins. Two neighbouring ones set off the alarm. How much at most?

You stand at house i. There are only **two** possibilities:

- Leave it: then you have what was the best up to house i - 1.
- Rob it: then you get a[i], plus the best up to house i **- 2**.

$$ \text{best}[i] = \max(\text{best}[i-1], \; \text{best}[i-2] + a[i]) $$

!viz

By hand:

| House | Coins | Leave | Rob | best |
| 0 | 2 | 0 | 2 | 2 |
| 1 | 7 | 2 | 7 | 7 |
| 2 | 9 | 7 | 2 + 9 = 11 | 11 |
| 3 | 3 | 11 | 7 + 3 = 10 | 11 |
| 4 | 1 | 11 | 11 + 1 = 12 | **12** |

You did not try all combinations (32). You made five small decisions.

## The four questions

For **every** DP question, answer in this order:

1. **What does dp[i] mean?** One sentence. "The most coins from the houses 0 to i."
2. **What was the last step?** Leave or rob.
3. **How does it begin?** With no house: 0.
4. **Where is the answer?** At the end, or the maximum of all?

If you cannot say question 1 in one sentence, do not write any code yet.

```cpp
int rob(const vector<int>& a) {
    int before = 0, best = 0;                     // best[i-2] and best[i-1]
    for (int x : a) { int now = max(best, before + x); before = best; best = now; }
    return best;
}
int robCircle(const vector<int>& a) {
    if (a.size() == 1) return a[0];
    return max(rob(vector<int>(a.begin() + 1, a.end())), rob(vector<int>(a.begin(), a.end() - 1)));
}
int decode(const string& s) {                     // A=1 ... Z=26
    int two = 1, one = 1;                         // ways for i-2 and i-1 letters
    for (size_t i = 0; i < s.size(); i++) {
        int now = s[i] != '0' ? one : 0;
        if (i > 0 && (s[i - 1] == '1' || (s[i - 1] == '2' && s[i] <= '6'))) now += two;
        two = one; one = now;
    }
    return one;
}
int main() {
    cout << rob({2, 7, 9, 3, 1}) << " " << robCircle({2, 3, 2}) << " " << decode("226") << " " << decode("06") << " " << decode("10") << "\n";
}
```
```out
12 3 3 0 1
```

### Why are two variables enough?

The formula looks only at i - 1 and i - 2. All the others are never read again. So you do not need an array. First write it **with** the array, then save memory. This order prevents mistakes.

## Houses in a circle

Now the first and the last are neighbours. The formula does not know that. Do not change the formula, make two cases:

- Without the first house: a normal row.
- Without the last house: a normal row.

The better of the two. They cannot both be robbed anyway, so nothing is lost.

> New condition? Try whether you can reduce it to the old question.

## Counting instead of maximising

"In how many ways can `226` be read as letters?" (A = 1 to Z = 26.) The last step: either one digit (6), or two (26).

$$ \text{ways}[i] = \text{ways}[i-1] + \text{ways}[i-2] $$

But each only **if allowed**. A 0 alone is not a letter. 27 does not exist. For counting you add up, for the best you take the maximum. The skeleton stays the same.

And why is ways[0] = 1? "Nothing" can be read in **one** way: by doing nothing. If you put 0 there, everything becomes 0.

?? What is the last step when climbing stairs with steps of 1, 2 or 3?
* It came from n-1, n-2 or n-3, so add those three
- Always from n-1
- The maximum of the three
= It asks for the number of ways, so the three possibilities are added.

## In which order to practise

1. **Climbing Stairs (70)**
2. **Min Cost Climbing Stairs (746)**
3. **House Robber (198)**
4. **House Robber II (213)**
5. **Decode Ways (91)**

## What to remember

One sentence for dp[i], then the last step. Best: max or min. Count: add. $O(n)$ time, $O(1)$ memory.
