Your calendar. A bar from 9 to 10, one from 9:30 to 11, one from 14 to 15. You see at a glance: the first two get in each other's way. The computer has no eyes. It needs a rule. This topic consists almost only of that one rule, and of the advice: **sort first**.

## Do two overlap?

Try to list all cases: a in front of b, a in b, a half in b ... It gets endless. Ask the other way round: when do they **not** overlap?

Only if one is over before the other starts. So they do overlap if:

$$ \max(\text{starts}) \le \min(\text{ends}) $$

In words: the **later** start is before the **earlier** end.

Example [1, 5] and [3, 8]: later start 3, earlier end 5. 3 is smaller, so yes. And you even get the common part for free: from 3 to 5.

Example [1, 2] and [4, 6]: later start 4, earlier end 2. No.

## Do the ends count?

A meeting until 10 and one from 10. Conflict?

- For **meetings** no. The end no longer belongs to it. Then `<` instead of `<=`.
- For "merge [1, 3] and [3, 5]" usually yes.

> Ask this in the interview first. It decides every `<` and `<=`.

## Sort, and it becomes easy

Unsorted, everybody could get in the way of everybody: O(n²) pairs. Sorted by start, only one question remains: does the next one touch **the last one**?

```cpp
int main() {
    vector<pair<int, int>> a = {{8, 10}, {1, 3}, {2, 6}, {4, 5}}, out;
    sort(a.begin(), a.end());
    for (auto [s, e] : a) {
        if (!out.empty() && s <= out.back().second) out.back().second = max(out.back().second, e);
        else out.push_back({s, e});
    }
    for (auto [s, e] : out) cout << "[" << s << "," << e << "] ";
    cout << "\n";
}
```
```out
[1,6] [8,10] 
```

| Interval | Last block | What happens |
| [1, 3] | none | new block |
| [2, 6] | [1, 3] | 2 is before 3: block becomes [1, 6] |
| [4, 5] | [1, 6] | inside, stays [1, **6**] |
| [8, 10] | [1, 6] | gap: new block |

Look at the third line. If you simply took the new end, the block would shrink from 6 to 5. So `max`.

!viz

## By start or by end?

:::
#### Sort by start
Merge, insert, find gaps, assign rooms. You build from left to right.
#### Sort by end
"As many as possible without overlap." Whoever finishes first leaves the most space for the others.
:::

## How many at the same time?

"How many meeting rooms do we need?" You do not have to compare any pairs. Stand at the door and count: somebody comes, plus 1. Somebody goes, minus 1. The highest number is the answer.

Meetings 9 to 11, 10 to 12, 11 to 13:

| Time | What | In the building |
| 9 | plus 1 | 1 |
| 10 | plus 1 | 2 |
| 11 | minus 1, then plus 1 | 2 |
| 12 | minus 1 | 1 |
| 13 | minus 1 | 0 |

So 2 rooms. At 11, first one goes, then one comes. If you count the other way round, you get 3, and that is one room too many. This is called a **sweep line**.

?? You want to attend as many talks as possible. How do you sort?
* By end
- By start
- By length
= A long talk that starts first would block everything. The earliest end leaves the most time.

## Simply remember

- Overlap: later start before earlier end.
- Clear up: do the ends count?
- Sort, then compare only with the last one, and `max` for the end.
