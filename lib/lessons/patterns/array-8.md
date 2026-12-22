You almost never write a sorting algorithm in an interview. `sort(...)` is there. What is asked is something else: **by what** do you sort, and do you have to sort at all? Because if you only need the third largest, sorting everything is too much work.

## Tell it who goes first

`sort` takes a small function: "does a come before b?"

```cpp
int main() {
    vector<pair<string, int>> v{{"tea", 3}, {"milk", 5}, {"bread", 3}};
    sort(v.begin(), v.end(), [](auto& a, auto& b) {
        if (a.second != b.second) return a.second > b.second;   // more first
        return a.first < b.first;                               // same: by name
    });
    for (auto& [name, n] : v) cout << name << " ";
    cout << "\n";

    vector<string> d{"3", "30", "34", "5", "9"};
    sort(d.begin(), d.end(), [](auto& a, auto& b) { return a + b > b + a; });
    for (auto& s : d) cout << s;
    cout << "\n";
}
```
```out
milk bread tea 
9534330
```

The second one is a famous question: put numbers together to the **largest** number. 3 or 30 first? Do not think about it, try it: "330" or "303"? 330 is larger, so 3 first. Exactly this is in the comparison: `a + b > b + a`.

### The rule that crashes C++

Write `<`, never `<=`. For two equal elements the answer must be **false**. With `<=` both say "I come first", and `sort` may read outside of the array. It is a real crash, not only a wrong result.

## Only the k-th largest: quickselect

Take any number, the **pivot**. Put the smaller ones on its left, the larger ones on its right. Now the pivot stands at its **final** place.

`7 2 9 4 1 8 3 3`, we look for the third largest: position 8 - 3 = 5. The pivot lands at 2? Then the answer is to the right. The left part does not interest us at all.

!viz

Quicksort works on both sides. Quickselect only on **one**:

$$ n + \frac{n}{2} + \frac{n}{4} + \dots < 2n $$

So $O(n)$ on average.

```cpp
int kthLargest(vector<int> a, int k) {
    int want = (int)a.size() - k, lo = 0, hi = (int)a.size() - 1;
    while (true) {
        swap(a[lo + rand() % (hi - lo + 1)], a[hi]);        // a random pivot
        int p = a[hi], w = lo;
        for (int i = lo; i < hi; i++) if (a[i] < p) swap(a[i], a[w++]);
        swap(a[w], a[hi]);                                  // pivot to its place
        if (w == want) return a[w];
        if (w < want) lo = w + 1; else hi = w - 1;
    }
}
int main() { cout << kthLargest({7, 2, 9, 4, 1, 8, 3, 3}, 3) << "\n"; }
```
```out
7
```

### Why random?

If you always take the last one and the array is already sorted, one side is empty each time. $n + (n-1) + (n-2) + \dots$ is $O(n^2)$. With chance, nobody can give you a bad case on purpose.

| | Time | Good when |
| Sort | $O(n \log n)$ | simple, small n |
| Heap of size k | $O(n \log k)$ | numbers arrive one by one |
| Quickselect | $O(n)$ on average | everything is in memory |

Name all three, then choose. That is what they want to hear.

## Faster than n log n?

Comparing cannot be faster. But if the values are **small**, for example ages from 0 to 120, count how often each occurs. $O(n + k)$. It is called counting sort. And the frequency of an element is at most n, so "top k frequent" works with buckets in $O(n)$.

?? You need the 10 largest of a billion numbers that arrive one after another. What do you take?
* A min-heap of size 10
- Quickselect
- Sort
= You cannot keep a billion numbers. The heap holds only the 10 best, and its top is the one to beat.

## Stable

Stable means: equal elements keep their order. `stable_sort` in C++ guarantees it, `sort` does not.

## In which order to practise

1. **Sort by Number of 1 Bits (1356)**
2. **Largest Number (179)**
3. **Kth Largest (215)**
4. **K Closest Points (973)**
5. **Top K Frequent (347)**

## What to remember

Sorting is often only the preparation that makes everything after it easy. Ask first: do I need **all** in order, or only the best k?
