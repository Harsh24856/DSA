A calendar with overlapping entries: 1 to 3, 2 to 6, 8 to 10, 15 to 18. On which hours are you busy at all? We want to melt together what touches. You may have seen this with the arrays. Here we go through it slowly, because **every** other interval question is based on it.

## First draw

```text
1---3
  2-------6
              8---10
                          15----18
```

In the drawing you see it at once. Why? Because it is **sorted by the start**. That is the first line of the program.

## Then one after another

Keep the last piece you are building.

- The next one starts **at the latest** at its end: they touch. Make it longer.
- It starts later: there is a gap. The old one is finished, begin a new one.

!viz

```cpp
using V = vector<vector<int>>;
V mergeAll(V v) {
    sort(v.begin(), v.end());
    V out;
    for (auto& x : v)
        if (!out.empty() && x[0] <= out.back()[1]) out.back()[1] = max(out.back()[1], x[1]);
        else out.push_back(x);
    return out;
}
V insert(const V& v, vector<int> n) {                      // v is sorted and without overlaps
    V out;
    size_t i = 0;
    while (i < v.size() && v[i][1] < n[0]) out.push_back(v[i++]);          // completely before
    while (i < v.size() && v[i][0] <= n[1]) {                              // touches: melt
        n[0] = min(n[0], v[i][0]); n[1] = max(n[1], v[i][1]); i++;
    }
    out.push_back(n);
    while (i < v.size()) out.push_back(v[i++]);                            // completely after
    return out;
}
void show(const V& v) { for (auto& x : v) cout << x[0] << "-" << x[1] << " "; cout << "\n"; }
int main() {
    show(mergeAll({{8, 10}, {1, 3}, {2, 6}, {15, 18}}));
    show(insert({{1, 2}, {3, 5}, {6, 7}, {8, 10}, {12, 16}}, {4, 8}));
}
```
```out
1-6 8-10 15-18 
1-2 3-10 12-16 
```

### Why `max`?

`1-10`, then `2-3`. The second is **inside**. Without `max` the end would jump back to 3.

### Why is comparing with the last one enough?

The starts only grow. If the next one does not reach the last, it cannot reach an earlier one, since those ended before.

## Insert without sorting

The list is already in order, and one more comes. Three loops, one after another, and each has a clear sentence:

1. "You are finished before I begin": take over.
2. "You begin before I am finished": melt together.
3. "The rest": take over.

$O(n)$. Many write one loop with four `if`. Three small loops are longer and nearly impossible to get wrong.

By hand, 4-8 into `1-2 3-5 6-7 8-10 12-16`:

| Look at | Which loop | New one |
| 1-2 | before | 4-8 |
| 3-5 | melt | 3-8 |
| 6-7 | melt | 3-8 |
| 8-10 | melt | 3-10 |
| 12-16 | after | |

## Always the same question to the interviewer

"Do 1-3 and 3-5 touch?" With hours you are busy all the time: yes, `<=`. With meetings you can go from one to the next: no overlap, `<`. Say it before you write it.

?? Sorted by start: 1-4, 2-3, 5-6. What comes out?
* 1-4, 5-6
- 1-3, 5-6
- 1-6
= 2-3 lies inside 1-4, max(4, 3) = 4, and 5 is larger than 4.

## Next door

- **Free time:** the gaps between the merged ones.
- **How long together?** Merge, then add up the lengths.
- **Numbers into ranges:** `0 1 2 4 5 7` becomes 0-2, 4-5, 7. The same loop: go on as long as the next is exactly one larger.

## In which order to practise

1. **Summary Ranges (228)**
2. **Merge Intervals (56)**
3. **Insert Interval (57)**

## What to remember

Sort by start, compare with the last one, `max` for the end. $O(n \log n)$. If it is already sorted, $O(n)$ with three loops.
