The median is the one in the **middle**. For `5 15 1` it is 5. Now a 3 comes, then an 8, and after each number somebody asks for the median. Sort again each time? Too slow. But do you need the complete order at all? You need only the one or two in the middle. The rest does not matter to you, as long as it is on the correct **side**.

## Two halves

Divide all the numbers into two groups:

- `low`: the smaller half
- `high`: the larger half

The middle lies exactly at the border: the **largest** of low, and the **smallest** of high.

The largest of a group: max-heap. The smallest: min-heap. So two heaps that look at each other.

!viz

## Two promises

1. Everything in low is at most as large as everything in high.
2. Both have the same size, or low has one more.

Then the median is easy:

- low has one more: the top of low
- same size: the average of both tops

## The trick for inserting

You could think: is it smaller than the top? Then ... and if the size does not fit ... There is a way without a single thought:

1. Put it into **low**.
2. Move the largest of low to **high**.
3. If high now has more: move its smallest back to low.

```cpp
class Median {
    priority_queue<int> low;
    priority_queue<int, vector<int>, greater<int>> high;
public:
    void add(int x) {
        low.push(x);
        high.push(low.top()); low.pop();                 // now promise 1 is certain
        if (high.size() > low.size()) { low.push(high.top()); high.pop(); }   // promise 2
    }
    double get() const {
        return low.size() > high.size() ? low.top() : (low.top() + (double)high.top()) / 2;
    }
};
int main() {
    Median m;
    for (int x : {5, 15, 1, 3, 8}) { m.add(x); cout << m.get() << " "; }
    cout << "\n";
}
```
```out
5 10 5 4 5 
```

By hand:

| New | low | high | Median |
| 5 | 5 | | 5 |
| 15 | 5 | 15 | 10 |
| 1 | 1 5 | 15 | 5 |
| 3 | 1 3 | 5 15 | 4 |
| 8 | 1 3 5 | 8 15 | 5 |

### Why the detour over the other heap?

Say x = 100 and you put it into low. That would break promise 1. But step 2 takes the **largest** of low, and that is the 100, and moves it to high. Every number passes through the comparison and lands on the right side by itself. No `if` that you could get wrong.

### Watch the division

(3 + 4) / 2 is 3 with whole numbers. So `(double)`. And two large ints added can overflow: turn one into a double **before** adding.

## What does it cost?

Insert: about three heap operations, $O(\log n)$. Ask: $O(1)$. Memory: everything, $O(n)$.

| | Insert | Median |
| Sorted array | $O(n)$, move everything | $O(1)$ |
| Unsorted | $O(1)$ | $O(n)$ |
| Two heaps | $O(\log n)$ | $O(1)$ |

?? 1, 2, 3, 4 have been added. What are the tops of low and high?
* 2 and 3
- 1 and 4
- 4 and 1
= low holds 1 and 2 with 2 on top, high holds 3 and 4 with 3 on top. Median 2.5.

## Follow-up questions

**"All numbers are between 0 and 100."** Then no heap: 101 counters. Walk through them until you have half. Practically $O(1)$, and no memory problem.

**"99% are between 0 and 100."** Counters, and in addition only the number of those below and above. The median is certainly in the middle.

**"The 95th percentile and not the median?"** The same with other sizes: low holds 95%, high 5%.

**"The median of the last 100?"** Then numbers must go **out**, and a heap cannot delete in the middle. The next lesson solves that.

## In which order to practise

1. **Find Median from Data Stream (295)**, then the follow-ups aloud
2. **IPO (502)**: two heaps with a different purpose

## What to remember

A max-heap for the small ones, a min-heap for the large ones, the tops at the border. In to low, over to high, perhaps back. $O(\log n)$ to insert, $O(1)$ to ask.
