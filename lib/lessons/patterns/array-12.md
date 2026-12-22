How "unsorted" is a list? Count the pairs that stand the wrong way round: the larger one before the smaller one. `5 2 4` has two: 5 before 2, 5 before 4. We call them **inversions**. All pairs are $n^2 / 2$. But merge sort sees them by the way, while it sorts. We only have to count.

## Remember merging

Two sorted halves, compare the first two, take the smaller. Now look closely at this moment:

- left: `4 5`, right: `2 6`
- The 2 is the smallest. It comes from the **right**.

The 2 stood **behind** all of the left half, and it is smaller than 4. And since the left is sorted, it is smaller than everything after the 4 too. So we have found 2 inversions **at once**, with one comparison.

> When the right one wins, add as many as are still waiting on the left.

!viz

## And all other pairs?

A pair is either

- in the left half: the recursion counts it
- in the right half: the recursion counts it
- one here, one there: we count it while merging

Nothing is missed, nothing is counted twice. That is **divide and conquer**.

```cpp
long long countInv(vector<int>& a, int lo, int hi) {      // [lo, hi)
    if (hi - lo < 2) return 0;
    int mid = lo + (hi - lo) / 2;
    long long c = countInv(a, lo, mid) + countInv(a, mid, hi);
    vector<int> t;
    int i = lo, j = mid;
    while (i < mid || j < hi) {
        if (j == hi || (i < mid && a[i] <= a[j])) t.push_back(a[i++]);
        else { c += mid - i; t.push_back(a[j++]); }       // all waiting on the left
    }
    copy(t.begin(), t.end(), a.begin() + lo);
    return c;
}
int main() {
    vector<int> a{5, 2, 4, 6, 1, 3, 2}, b{1, 1, 1};
    cout << countInv(a, 0, (int)a.size()) << " " << countInv(b, 0, 3) << "\n";
}
```
```out
13 0
```

By hand, the last merge of `4 5` and `2 6`:

| Left | Right | Taken | Added |
| 4 5 | 2 6 | 2 | 2 |
| 4 5 | 6 | 4 | 0 |
| 5 | 6 | 5 | 0 |
| | 6 | 6 | 0 |

### Why `<=`?

For equal numbers the **left** must go first. `1 1` is not an inversion. If you write `<`, the right one wins on a tie, and you count something that is none. The second test above checks exactly this.

### Why long long?

100,000 numbers in falling order have $n(n-1)/2$, almost 5 billion inversions. That does not fit into an int.

?? The left half still has 3 elements waiting, and the right one wins. How much do you add?
* 3
- 1
- It depends on the values
= The left half is sorted. If the first waiting one is larger than the right one, all three are.

## The same trick, other questions

**For each number: how many smaller ones stand after it?** Carry the original positions along, and add to the answer of each single one.

**Reverse pairs, $a[i] > 2 \cdot a[j]$.** The condition is no longer the one by which we merge. So count **before** merging, in an own small loop with two fingers. Then merge as usual.

This "first count, then merge" is the general form. If you are not sure, always do it like this.

## Another way

With a Fenwick tree: go from right to left, ask "how many smaller ones have I seen already?", then enter yourself. Also $O(n \log n)$, and some people find it easier.

## In which order to practise

1. **Sort an Array (912)**: write merge sort cleanly first
2. **Sort List (148)**
3. **Merge k Sorted Lists (23)**. After that you can try Count of Smaller Numbers After Self (315) and Reverse Pairs (493)

## What to remember

The right one wins: plus everything that still waits on the left. `<=` for ties, `long long` for the counter. $O(n \log n)$ time, $O(n)$ space.
