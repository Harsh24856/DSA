Numbers come in one after another, without end. At every moment somebody asks: "What is the **third largest** up to now?" You cannot store everything and sort again each time. But you do not need to! Keep only the three best. The question is only: how do you notice quickly whether a new one belongs to them?

## The door with a guard

Imagine a VIP room with 3 places. A new guest comes. Whom do you compare them with? Not with the best, but with the **weakest** inside. If the guest is better, the weakest must go.

So you need quick access to the **smallest** of the three. That is a **min-heap**.

> For the k largest: a **min**-heap. For the k smallest: a **max**-heap. It feels the wrong way round, and it is right.

And the smallest of the k largest is exactly the k-th largest! It lies on top.

!viz

## By hand: 3 2 1 5 6 4, k = 2

| New | In the heap | Out | On top |
| 3 | 3 | | |
| 2 | 2 3 | | 2 |
| 1 | 2 3 | 1 | 2 |
| 5 | 3 5 | 2 | 3 |
| 6 | 5 6 | 3 | 5 |
| 4 | 5 6 | 4 | 5 |

The second largest is 5.

```cpp
int kthLargest(const vector<int>& a, int k) {
    priority_queue<int, vector<int>, greater<int>> heap;       // greater: the smallest on top
    for (int x : a) {
        heap.push(x);
        if ((int)heap.size() > k) heap.pop();                  // the weakest goes
    }
    return heap.top();
}
vector<pair<int, int>> closest(vector<pair<int, int>> pts, int k) {
    priority_queue<pair<int, int>> heap;                       // max-heap: the farthest on top
    for (int i = 0; i < (int)pts.size(); i++) {
        auto [x, y] = pts[i];
        heap.push({x * x + y * y, i});
        if ((int)heap.size() > k) heap.pop();
    }
    vector<pair<int, int>> out;
    for (; !heap.empty(); heap.pop()) out.push_back(pts[heap.top().second]);
    return out;
}
int main() {
    cout << kthLargest({3, 2, 1, 5, 6, 4}, 2) << " ";
    for (auto [x, y] : closest({{1, 3}, {-2, 2}, {5, 1}}, 1)) cout << "(" << x << "," << y << ")";
    cout << "\n";
}
```
```out
5 (-2,2)
```

### greater gives the smallest?

In C++ `priority_queue` has the **largest** on top without anything. With `greater<int>` it is the smallest. Everyone mixes it up at least once. Test with two numbers.

### No square root

For comparing distances you do not need the root: if $a < b$ then also $\sqrt a < \sqrt b$. So stay with whole numbers.

## What is a heap?

A tree in which each parent is smaller than its children. More order there is not! The smallest is on top, about the rest you know little. Therefore it is cheap: `push` and `pop` cost $O(\log n)$, `top` costs $O(1)$.

It lies in an array: the children of i are at $2i + 1$ and $2i + 2$.

## Three ways to the k-th largest

| | Time | Memory | When |
| Sort | $O(n \log n)$ | | simple |
| Heap with k | $O(n \log k)$ | $O(k)$ | a stream, k small |
| Quickselect | $O(n)$ on average | $O(1)$ | all in memory, once |

With a billion numbers and k = 10: the heap needs memory for 10 numbers.

?? You need the 5 cheapest products from a stream. Which heap?
* A max-heap of size 5
- A min-heap of size 5
- A min-heap with everything
= The most expensive of the five must be found quickly, since it goes when a cheaper one comes.

## In which order to practise

1. **Kth Largest in a Stream (703)**
2. **Kth Largest Element (215)**
3. **K Closest Points (973)**

## What to remember

A heap of size k, on top the weakest. Push, and if too many, pop. $O(n \log k)$ time, $O(k)$ memory. "k largest" means min-heap.
