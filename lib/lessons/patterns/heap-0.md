In the emergency room, it does not matter who came first. The most serious case is next. New patients come all the time. Do you have to keep everybody **sorted** for that? No. You only need to know at every moment: who is at the top? That is a **heap**.

## Two rules

1. **Shape**: a binary tree, filled row by row from the left, without gaps.
2. **Order**: every parent is smaller than (or equal to) its children. That is a **min-heap**.

So the smallest is always at the top. But left and right are not ordered! A heap is only as tidy as necessary. That is why it is cheap.

> A heap knows the smallest. It does not know the order of the rest.

## A tree without arrows

Because there are no gaps, the tree fits in a normal array, row by row:

| Index | 0 | 1 | 2 | 3 | 4 | 5 |
| Value | 1 | 3 | 2 | 7 | 4 | 5 |

Who belongs to whom, you calculate:

- Children of i: 2i + 1 and 2i + 2
- Parent of i: (i - 1) / 2, rounded down

Check with the 3 at index 1: children at 3 and 4, so 7 and 4. Both larger. Good.

## Adding: rise

A new one comes. Put it at the **end** (shape stays right). Is it smaller than its parent? Swap. And again, until it fits or is at the top.

## Taking out: sink

The top one goes. Put the **last** one in its place (shape stays right). It is probably too large. Swap it with the **smaller** child, and again, until it fits.

Why with the smaller one? Because the one who moves up must be smaller than the other child.

!viz

Both walk along only one path, and the tree is log n high. One million elements: 20 steps.

| Action | Cost |
| look at the smallest | O(1) |
| add, take out | O(log n) |
| build from n values | O(n) |
| search for any value | O(n) |

## Use it, do not build it

```cpp
int main() {
    priority_queue<int, vector<int>, greater<int>> heap;
    vector<int> best;
    for (int x : {5, 9, 1, 7, 8, 3}) {
        heap.push(x);
        if (heap.size() > 3) heap.pop();
    }
    while (!heap.empty()) { cout << heap.top() << " "; heap.pop(); }
    cout << "\n";
}
```
```out
7 8 9 
```

These are the 3 **largest** numbers, found with a **min**-heap. Sounds the wrong way round, doesn't it?

Think of a club with 3 places. The weakest member stands at the door (on top). If somebody stronger comes, the weakest goes. So you need the **smallest** of the three at the top. The cost is O(n log k), and only 3 numbers are in memory.

> k largest: min-heap of size k. k smallest: max-heap.

## Traps of the languages

- **C++**: `priority_queue<int>` has the **largest** on top. For the smallest, `greater<int>`.
- **Python**: `heapq` can only do the smallest. For the largest put in `-x`.
- If you want to remember more, put in pairs: (importance, name).
- Look before you take out: is it empty?

## When do I think of a heap?

"The k largest", "the k most frequent", "always the next cheapest", "merge several sorted lists", "the median of a stream" (two heaps, one for each half).

If the data does not change, sorting is often enough. The heap pays off when new ones keep **coming in**.

?? In a min-heap, where can the largest value be?
* Only in a leaf
- At the end of the array
- Directly below the root
= Every parent is smaller than its children, so the largest has none. But which leaf it is, is not known.

## Simply remember

- Smallest on top, the rest half ordered.
- Add at the end and rise, take out at the top and sink.
- k largest with a min-heap of size k.
