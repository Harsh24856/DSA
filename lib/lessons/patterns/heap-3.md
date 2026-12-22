Ten sorted lists should become one. With two lists you compare the two first elements. With ten, you would compare ten each time, only to find the smallest. For every single element. But whoever wants the smallest of a few quickly, over and over again, takes a heap.

## Only the first ones

The smallest of all must be the first one of some list. So put only the **heads** in the heap, one per list.

1. Take the smallest out. It is the next one of the answer.
2. Put in its **follower** from the same list.
3. Again.

In the heap there are never more than k elements, no matter how long the lists are.

!viz

```cpp
vector<int> mergeAll(const vector<vector<int>>& v) {
    using T = array<int, 3>;                                      // value, list, position
    priority_queue<T, vector<T>, greater<T>> heap;
    for (int i = 0; i < (int)v.size(); i++) if (!v[i].empty()) heap.push({v[i][0], i, 0});
    vector<int> out;
    while (!heap.empty()) {
        auto [x, i, j] = heap.top(); heap.pop();
        out.push_back(x);
        if (j + 1 < (int)v[i].size()) heap.push({v[i][j + 1], i, j + 1});
    }
    return out;
}
pair<int, int> smallestRange(const vector<vector<int>>& v) {
    using T = array<int, 3>;
    priority_queue<T, vector<T>, greater<T>> heap;
    int hi = INT_MIN;
    for (int i = 0; i < (int)v.size(); i++) { heap.push({v[i][0], i, 0}); hi = max(hi, v[i][0]); }
    pair<int, int> best{heap.top()[0], hi};
    while (true) {
        auto [lo, i, j] = heap.top(); heap.pop();
        if (hi - lo < best.second - best.first) best = {lo, hi};
        if (j + 1 == (int)v[i].size()) return best;               // one list is at its end
        heap.push({v[i][j + 1], i, j + 1});
        hi = max(hi, v[i][j + 1]);
    }
}
int main() {
    for (int x : mergeAll({{1, 4, 7}, {2, 5, 8}, {3, 6}})) cout << x << " ";
    auto [a, b] = smallestRange({{4, 10, 15, 24, 26}, {0, 9, 12, 20}, {5, 18, 22, 30}});
    cout << "| " << a << " " << b << "\n";
}
```
```out
1 2 3 4 5 6 7 8 | 20 24
```

By hand, `1 4 7`, `2 5 8`, `3 6`:

| Heap | Out | In |
| 1 2 3 | 1 | 4 |
| 2 3 4 | 2 | 5 |
| 3 4 5 | 3 | 6 |
| 4 5 6 | 4 | 7 |

### Why remember the list and the position?

When the 2 comes out, you must know **where** its follower is. The value alone does not tell you. With linked lists you put the node itself in, then `node->next` is the follower.

## The costs

N elements altogether, each one goes in and out once, $\log k$ each time:

$$ O(N \log k) $$

With k = 1,000 lists that is 10 steps per element and not 1,000.

You can also merge the lists in **pairs**, like a tournament. The same costs. The heap is better if the lists come as a stream, for example from files that do not fit into memory. This is how databases sort a terabyte.

## Lists that do not look like lists

> k sorted sequences, and you want the smallest ones in order: k-way merge.

- **Matrix with sorted rows, the k-th smallest:** each row is a list. Take out k times.
- **k pairs with the smallest sum** from a and b: for each a[i] there is the list a[i] + b[0], a[i] + b[1] ...
- **Ugly numbers:** the lists times 2, times 3, times 5.
- **News feed:** the newest from everybody you follow.

## The smallest range

"The smallest range that contains at least one number from every list." At any time you hold one number per list. The range goes from the smallest (top of the heap) to the largest (remember it in a variable). How can it get smaller? Only by making the **smallest** larger. So always move that list. As soon as a list is at its end, you are finished.

?? 100 lists with 1,000 elements each. How many elements are in the heap at most?
* 100
- 1,000
- 100,000
= One per list. When one goes out, its follower comes in.

## In which order to practise

1. **Merge Two Sorted Lists (21)**
2. **Merge k Sorted Lists (23)**
3. **Kth Smallest in a Matrix (378)**
4. **K Pairs with Smallest Sums (373)**
5. **Smallest Range (632)**

## What to remember

Only the heads in the heap. Out with one, in with its follower. $O(N \log k)$ time, $O(k)$ memory. Skip empty lists at the start.
