Two calendars, yours and Ana's. When are you **both** busy? Each list is already sorted and without overlaps. You could compare every entry with every other one. But look at it like two people reading their calendars aloud side by side. A finger on each, and only one finger moves at a time.

## The common part of two

2-6 and 4-9. In common: from the **later** start to the **earlier** end.

$$ [\max(s_1, s_2), \; \min(e_1, e_2)] = [4, 6] $$

If the start is larger than the end, there is nothing in common. This formula handles all cases: partly overlapping, one inside the other, nothing at all. No list of six cases.

## Which finger moves?

After comparing: the one whose entry **ends first**.

Why? It ends at 6, the other one at 9. The next entries of the other list all begin after 9. So the one with the 6 cannot meet anybody anymore. It is finished. But the one with the 9 can still meet the next one.

> Whoever ends first can meet nobody new. Only that one may go.

!viz

```cpp
using V = vector<pair<int, int>>;
V common(const V& a, const V& b) {
    V out;
    for (size_t i = 0, j = 0; i < a.size() && j < b.size();) {
        int lo = max(a[i].first, b[j].first), hi = min(a[i].second, b[j].second);
        if (lo <= hi) out.push_back({lo, hi});
        if (a[i].second < b[j].second) i++; else j++;
    }
    return out;
}
int main() {
    for (auto [s, e] : common({{0, 2}, {5, 10}, {13, 23}, {24, 25}}, {{1, 5}, {8, 12}, {15, 24}, {25, 26}}))
        cout << s << "-" << e << " ";
    cout << "\n";
}
```
```out
1-2 5-5 8-10 15-23 24-24 25-25 
```

By hand:

| a | b | Common | Moves |
| 0-2 | 1-5 | 1-2 | a |
| 5-10 | 1-5 | 5-5 | b |
| 5-10 | 8-12 | 8-10 | a |
| 13-23 | 8-12 | nothing | b |
| 13-23 | 15-24 | 15-23 | a |
| 24-25 | 15-24 | 24-24 | b |
| 24-25 | 25-26 | 25-25 | a, finished |

Even a single point counts here, 5-5, since the borders belong to it. If they do not, write `lo < hi`.

### Why not by the start?

Try: "the one that began earlier moves." Row 1: a begins at 0, moves. Good. Row 2: b begins at 1, moves. Good. Row 5: a 13-23 and b 15-24: a. Good. But a = 1-100 and b = 2-3, 5-6: a began first and would move away. Then 5-6 finds nobody. So by the **end**.

## The meeting

"The first free time of at least 60 minutes for both." The lists contain the **free** times. The same loop, and the condition becomes `hi - lo >= 60`. Then return at once.

Often the lists contain busy times. Then turn around first: the gaps are the free ones. Or: throw all busy times of both into one pot, merge, and look for the first gap that is large enough. This even works with ten people.

## The scheme behind it

Two sorted lists, a finger on each, and a rule for who moves. You know that from merging two lists, from the two pointers, and from comparing version numbers. The time is always $O(n + m)$: each step moves one finger, and nobody goes back.

?? a = 1-5, b = 2-3. Common is 2-3. Which finger moves?
* The one on b
- The one on a
- Both
= b ends at 3, earlier than 5. The interval 1-5 may still meet the next one of b.

## And with equal ends?

It does not matter who moves. The other one follows in the next round, without a new common part (or with one, if the borders touch).

## In which order to practise

1. **Interval List Intersections (986)**
2. **Meeting Scheduler (1229)**
3. **Employee Free Time (759)**: many lists

## What to remember

max of the starts, min of the ends. The one that ends first moves. $O(n + m)$ time, no memory except for the answer.
