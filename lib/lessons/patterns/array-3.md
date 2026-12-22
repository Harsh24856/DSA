"The longest piece without a repeated letter." "The best 7 days in a row." When you read *longest*, *shortest* or *best* together with **in a row**, think of a window that you push over the array. You do not calculate each piece from the beginning. You only look at what comes in and what goes out.

## The easy kind: fixed size

The largest sum of 3 numbers in a row in `2 1 5 1 3 2`.

First window: 2 + 1 + 5 = 8. The next is 1 + 5 + 1. Add again? No: the 1 comes in on the right, the 2 goes out on the left. 8 + 1 - 2 = 7.

$$ \text{new} = \text{old} + \text{in} - \text{out} $$

With size 1,000 you save 998 additions per step.

## The important kind: variable size

Longest piece without a repeated letter, in `abcabcbb`. How long is the window? We do not know. So it breathes:

1. **Grow:** take the next letter in on the right.
2. Is the rule broken? **Shrink** from the left until it is good again.
3. Now it is good: note the length.

!viz

```cpp
int longestUnique(const string& s) {
    vector<int> count(256, 0);
    int best = 0;
    for (int l = 0, r = 0; r < (int)s.size(); r++) {
        count[s[r]]++;                               // 1. grow
        while (count[s[r]] > 1) count[s[l++]]--;     // 2. shrink until it is good
        best = max(best, r - l + 1);                 // 3. note
    }
    return best;
}
int main() {
    cout << longestUnique("abcabcbb") << " " << longestUnique("bbbb") << " " << longestUnique("pwwkew") << "\n";
}
```
```out
3 1 3
```

By hand, `pwwkew`:

| r | Letter | Window after shrinking | Length |
| 0 | p | p | 1 |
| 1 | w | pw | 2 |
| 2 | w | w | 1 |
| 3 | k | wk | 2 |
| 4 | e | wke | 3 |
| 5 | w | kew | 3 |

### A while inside a for. Is that not O(n²)?

No. Look at `l`. It only ever goes **forward**, never back. Together over the whole run at most n steps. So `r` makes n and `l` makes at most n: together 2n. Interviewers like to ask this.

## Longest or shortest?

:::
#### Longest
Shrink **while it is bad**.

Note **after** the loop. Now it is good.
#### Shortest
Shrink **while it is good**.

Note **inside** the loop. It may get even shorter.
:::

"The shortest piece with sum at least 7" is the second kind. This difference is the most common mistake. Think of which state is the one you want to note.

## When does it work?

> If a window is bad, a larger one must be bad too.

A repeated letter does not disappear when you add more. Good. But "sum equals 5" with **negative** numbers? The sum is too large, you add -3, and suddenly it fits. The window would already have thrown things away. There you need prefix sums and a map.

?? "Shortest subarray with sum at least 7", all numbers positive. Where do you note the length?
* Inside the shrink loop, while the sum is still enough
- After the shrink loop
- Before growing
= As long as it is good, each shrink gives a shorter good one. After the loop it is too small.

## Exactly k?

"Exactly 3 different numbers" does not work directly: neither longer nor shorter is clear. The trick:

$$ \text{exactly}(k) = \text{at most}(k) - \text{at most}(k - 1) $$

And "at most" is an ordinary window.

## In which order to practise

1. **Maximum Average Subarray (643)**: fixed
2. **Longest Without Repeating (3)**
3. **Fruit Into Baskets (904)**: at most 2 kinds
4. **Minimum Size Subarray Sum (209)**: shortest
5. **Sliding Window Maximum (239)**: this needs a deque too

## What to remember

Grow right, shrink left, note. $O(n)$. Say in one sentence what "the window is good" means before you write code. Then it writes itself.
