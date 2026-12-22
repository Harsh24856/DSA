Meetings: 1 to 3, 2 to 6, 8 to 10, 15 to 18. When are you busy? 1 to 6, 8 to 10, 15 to 18. You saw it at once, because they were **sorted**. In a mixed list you would have to compare each with each. So with intervals, the first line of code is nearly always the same: sort.

## When do two overlap?

Do not begin with the many ways to overlap. Think of the two ways **not** to: one ends before the other begins.

$$ \text{overlap} \iff a_{start} \le b_{end} \text{ and } b_{start} \le a_{end} $$

If they are sorted by start, half of it is always true, and one question remains: does the next one start before my end?

## Merge

Sort by start. Then, one after another:

- it starts **before** the current end: make the current one longer
- otherwise: the current one is finished, begin a new one

!viz

```cpp
vector<vector<int>> mergeAll(vector<vector<int>> v) {
    sort(v.begin(), v.end());
    vector<vector<int>> out;
    for (auto& x : v) {
        if (!out.empty() && x[0] <= out.back()[1])
            out.back()[1] = max(out.back()[1], x[1]);      // longer, or it stays
        else
            out.push_back(x);
    }
    return out;
}
int main() {
    for (auto& x : mergeAll({{8, 10}, {1, 3}, {2, 6}, {15, 18}})) cout << x[0] << "-" << x[1] << " ";
    cout << "\n";
    for (auto& x : mergeAll({{1, 10}, {2, 3}})) cout << x[0] << "-" << x[1] << " ";
    cout << "\n";
}
```
```out
1-6 8-10 15-18 
1-10 
```

### Why max?

`1-10` and `2-3`. The second lies **completely inside**. If you simply write its end, you get 1-3, and seven hours have disappeared. That is the most common mistake here.

### Why is it enough to look at the last one?

Because the starts only grow. If the next does not reach the last one, it cannot reach any earlier one either.

## Insert one into a finished list

The list is sorted and without overlaps. A new one comes. You do not need to sort again. Three groups:

1. everything that ends before it: take over
2. everything that overlaps: melt into one, with min and max
3. everything after it: take over

$O(n)$.

## Compare two lists

When are **both** busy? One finger on each list. The common part is

$$ [\max(\text{starts}), \; \min(\text{ends})] $$

If that is not empty, note it. Then move the finger whose interval **ends first**. It cannot meet anything more.

?? Sorted by start: [1, 4], [2, 9], [5, 6]. How many remain after merging?
* 1
- 2
- 3
= 1-4 and 2-9 become 1-9, and 5-6 lies inside.

## Sort by start or by end?

- **Merge** something: by start.
- **Choose** as many as possible that do not overlap: by **end**. Who finishes first leaves the most room.

Mixing them up is the second most common mistake. The topic Intervals explains the why in detail.

## Always ask

"Do 1-2 and 2-3 overlap?" In one question yes, in the next no. It decides between `<=` and `<`. Asking takes five seconds, and shows that you think.

## In which order to practise

1. **Summary Ranges (228)**
2. **Merge Intervals (56)**
3. **Insert Interval (57)**
4. **Interval List Intersections (986)**
5. **Non-overlapping Intervals (435)**: by end

## What to remember

Sort, then only compare with the last one, and take `max` for the end. $O(n \log n)$ because of the sorting; the rest is one pass.
