You cut a film strip `ababcbacadefegde` into parts. The rule: every letter may occur in only **one** part. And you want as many parts as possible. Where can you make the first cut? As soon as you have an `a` in the first part, **all** the a's must be in it. So the question is: where is the last one?

## First look where everything ends

One pass, and for each letter you note its last position:

| Letter | a | b | c | d | e | f | g |
| Last place | 8 | 5 | 7 | 14 | 15 | 11 | 13 |

Then walk with `end`, the place up to which the current part must go **at least**:

- New letter: `end = max(end, last[letter])`.
- Have you arrived at `end`? Then no letter from here occurs later. Cut!

!viz

By hand: the `a` requires 8. The b only 5 and the c only 7: no change. At place 8 we arrive: part one, length 9. Then d requires 14, e requires 15. At 15: length 7.

```cpp
vector<int> parts(const string& s) {
    int last[256] = {};
    for (int i = 0; i < (int)s.size(); i++) last[(int)s[i]] = i;
    vector<int> out;
    for (int i = 0, start = 0, end = 0; i < (int)s.size(); i++) {
        end = max(end, last[(int)s[i]]);
        if (i == end) { out.push_back(i - start + 1); start = i + 1; }
    }
    return out;
}
int maximumSwap(int n) {
    string s = to_string(n);
    int last[10]; fill(last, last + 10, -1);
    for (int i = 0; i < (int)s.size(); i++) last[s[i] - '0'] = i;
    for (int i = 0; i < (int)s.size(); i++)
        for (int d = 9; d > s[i] - '0'; d--)
            if (last[d] > i) { swap(s[i], s[last[d]]); return stoi(s); }
    return n;
}
int candy(const vector<int>& r) {
    int n = (int)r.size();
    vector<int> c(n, 1);
    for (int i = 1; i < n; i++) if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
    for (int i = n - 2; i >= 0; i--) if (r[i] > r[i + 1]) c[i] = max(c[i], c[i + 1] + 1);
    return accumulate(c.begin(), c.end(), 0);
}
int main() {
    for (int x : parts("ababcbacadefegde")) cout << x << " ";
    cout << "| " << maximumSwap(2736) << " " << maximumSwap(1993) << " | " << candy({1, 0, 2}) << " " << candy({1, 3, 2, 2, 1}) << "\n";
}
```
```out
9 7 | 7236 9913 | 5 7
```

### Why may I cut at the first chance?

A cut at `end` is **allowed**, since nothing in it comes again. And an earlier one is impossible, since some letter requires `end`. So the first possible cut is also the best: what follows gets the most room.

(In disguise these are intervals: each letter reaches from its first to its last place. Overlapping ones are merged. The number of merged pieces is the answer.)

> Walk twice: once to know the future, once to act.

This is the real pattern. "Look ahead" is expensive. "Look it up" is free.

## One swap for the largest number

2736, exactly one swap allowed. From the left: is there later a **larger** digit? For the 2 there is a 7. Swap: 7236.

If there are several of the same, take the **last** one: 1993, the 1 with the last 9 gives 9913. With the first 9 you would get 9193. The smaller digit should go as far to the back as possible.

## Two rules, two passes: candy

Children in a row, each with a grade. Whoever has a better grade than a neighbour gets more candy than this neighbour. Everyone gets at least one. How few are enough?

Both neighbours at once are confusing. So separately:

1. From the left: better than my **left** neighbour? One more than them.
2. From the right: better than my **right** neighbour? At least one more than them, but do not lose what you have: `max`.

| Grades | 1 | 3 | 2 | 2 | 1 |
| From left | 1 | 2 | 1 | 1 | 1 |
| From right | 1 | 2 | 1 | 2 | 1 |

Together 7.

Without `max`, the second pass would destroy the first. If a rule looks in both directions, make two passes with one direction each.

?? In "abac", where is the first possible cut?
* After the third letter
- After the first letter
- There is no cut
= The last a is at place 2, so the first part is aba, and then c stands alone.

## In which order to practise

1. **Partition Labels (763)**
2. **Maximum Swap (670)**
3. **Candy (135)**
4. **Remove Duplicate Letters (316)**: last place plus a stack

## What to remember

Note the last places first. Then grow, and cut when you have arrived. $O(n)$. Two directions: two passes and `max`.
