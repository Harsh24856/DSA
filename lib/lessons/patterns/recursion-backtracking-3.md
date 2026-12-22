500 exams must be sorted by name. Alone: a whole day. So divide them into two piles and give each to a friend. Both do the same: divide again. At the end somebody has two exams, and that is easy. Then everybody puts two **sorted** piles together. Divide, solve, combine: three words for many of the best algorithms.

## Three steps

1. **Divide** into (usually two) halves.
2. **Solve** each one, by calling yourself.
3. **Combine** the two answers.

Where is the work? In step 3. If you have an idea for combining, you have the algorithm.

!viz

```cpp
void mergeSort(vector<int>& a, int l, int r) {             // [l, r)
    if (r - l < 2) return;
    int m = l + (r - l) / 2;
    mergeSort(a, l, m);
    mergeSort(a, m, r);
    vector<int> t;
    int i = l, j = m;
    while (i < m || j < r) t.push_back(j == r || (i < m && a[i] <= a[j]) ? a[i++] : a[j++]);
    copy(t.begin(), t.end(), a.begin() + l);
}
int maxSub(const vector<int>& a, int l, int r) {
    if (r - l == 1) return a[l];
    int m = l + (r - l) / 2;
    int left = INT_MIN, right = INT_MIN, s = 0;
    for (int i = m - 1; i >= l; i--) left = max(left, s += a[i]);     // from the middle outwards
    s = 0;
    for (int i = m; i < r; i++) right = max(right, s += a[i]);
    return max({maxSub(a, l, m), maxSub(a, m, r), left + right});
}
int main() {
    vector<int> a{5, 2, 4, 6, 1, 3, 2, 6};
    mergeSort(a, 0, (int)a.size());
    for (int x : a) cout << x << " ";
    cout << "| " << maxSub({-2, 1, -3, 4, -1, 2, 1, -5, 4}, 0, 9) << "\n";
}
```
```out
1 2 2 3 4 5 6 6 | 6
```

## Why n log n?

Look at the levels:

| Level | Piles | Work together |
| 0 | 1 of 8 | 8 |
| 1 | 2 of 4 | 8 |
| 2 | 4 of 2 | 8 |

On **each** level every element is touched once: n. And how many levels? As often as you can halve: $\log_2 n$. Together $n \log n$.

This picture is worth more than any formula. With it you can work out others:

| Calls | Combine | Result |
| 2 halves | $O(n)$ | $O(n \log n)$, merge sort |
| 1 half | $O(1)$ | $O(\log n)$, binary search |
| 1 half | $O(n)$ | $O(n)$, quickselect |
| 2 halves | $O(1)$ | $O(n)$, walking through a tree |

## What lies across the middle?

The largest sum of a piece. It lies on the left, or on the right, **or across the middle**. The first two are given by the recursion. For the third: it surely contains the two middle elements. So go from the middle to the left as well as you can, and the same to the right, and add.

(Kadane does it in $O(n)$. But this question "left, right, or across?" is behind many others: inversions, closest points, segment trees.)

> When dividing always ask: what have I cut through?

?? Merge sort on 1,000 elements. How many levels?
* About 10
- 1,000
- 500
= 1,000 can be halved about 10 times until 1 is left.

## All possibilities, by the last operator

"All results of `2-1-1`, depending on the brackets." Choose which minus is calculated **last**. On its left is an expression, on its right too: solve both, and combine each with each. (2-1)-1 = 0, 2-(1-1) = 2.

The same for "all search trees with 1 to n": choose the root, everything smaller to the left, the rest to the right.

When the same part occurs several times: remember it. That is memoisation, the next lesson.

## In which order to practise

1. **Merge Two Sorted Lists (21)**
2. **Sort an Array (912)**
3. **Pow(x, n) (50)**
4. **Different Ways to Add Parentheses (241)**
5. **Kth Largest (215)**

## What to remember

Divide, trust, combine. The cost: work per level times levels. And think of what lies across the cut.
