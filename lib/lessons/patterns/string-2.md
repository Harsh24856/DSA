You know the window from arrays: grow on the right, shrink on the left. With strings the rule is often about **letters**: "contains A, B and C", "at most two changes". The movement is the same. New is only the bookkeeping: how do we know quickly whether the window is good?

## Warming up: no letter twice

`pwwkew`. Grow. If the new letter is double, shrink until it is alone again.

!viz

The answer is 3, `wke` or `kew`.

## The hard one: the smallest window that contains everything

Text `ADOBECODEBANC`, and we need A, B and C. The smallest window is `BANC`.

We have a shopping list: `A: 1, B: 1, C: 1`. How do we know that the bag has everything? You could compare the whole list each time. Better: a single number, `missing`.

- A letter comes in. Was it still needed? Then `missing` goes down.
- `missing` is 0: the bag is **good**. Note the length, and take something out on the left.
- If something goes out that we need: `missing` goes up, and we grow again.

```cpp
string minWindow(const string& s, const string& t) {
    vector<int> need(128, 0);
    for (char c : t) need[c]++;
    int missing = (int)t.size(), bestLen = INT_MAX, bestAt = 0;
    for (int l = 0, r = 0; r < (int)s.size(); r++) {
        if (need[s[r]]-- > 0) missing--;               // it was really needed
        while (missing == 0) {                         // good: shorter and shorter
            if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestAt = l; }
            if (++need[s[l++]] > 0) missing++;         // now it is missing
        }
    }
    return bestLen == INT_MAX ? "" : s.substr(bestAt, bestLen);
}
int main() {
    cout << minWindow("ADOBECODEBANC", "ABC") << " [" << minWindow("a", "aa") << "]\n";
}
```
```out
BANC []
```

### What do the numbers in `need` mean?

- positive: that many are still missing
- zero: exactly right
- **negative**: we have too many, or we do not need it at all

That is the elegant thing. `X` is not on the list: it goes to -1 when it comes in, and back to 0 when it goes out. It never reaches the positive range, so it never touches `missing`. No special case.

## The longest with k changes

`AABABBA`, one letter may be changed. How long can a piece of **equal** letters become?

What must be changed in a window? Everything except the most frequent letter:

$$ \text{changes} = \text{length} - \text{most frequent} $$

If this is more than k, shrink. `AABA`: length 4, three A's, 4 - 3 = 1. Good.

## Fixed length: is a permutation in it?

"Does the text contain any rearrangement of `abc`?" Then the window always has length 3, and we compare the counts. That is the pattern of frequency counting.

?? In minWindow, the window contains three A's but needs one. What is need['A']?
* -2
- 1
- 0
= One was needed, three came in: 1 - 3 = -2. Two are surplus, so the first two may go out without harm.

## Which kind is it?

| The question says | Note the answer |
| longest, at most | **after** shrinking |
| shortest, at least, contains all | **while** shrinking |
| fixed length | always when the length is right |

## In which order to practise

1. **Longest Without Repeating (3)**
2. **Permutation in String (567)**: fixed
3. **Longest Repeating Character Replacement (424)**
4. **Minimum Window Substring (76)**: the exam

## What to remember

One counter table plus **one number** which says whether it is good. Then each step is $O(1)$, and everything is $O(n)$. If you compare the whole table each time, it still works, only 26 times slower.
