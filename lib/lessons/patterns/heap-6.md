The median of the last 3 numbers, sliding over the array. Two heaps give you the median, that is clear. But now a number **leaves** the window, and it lies somewhere deep in the heap. A heap can only take away the one on top. What do we do? We are lazy: leave it lying there, and note that it is **dead**.

## Lazy deletion

Imagine a pile of letters. One in the middle is no longer valid. Do you dig it out? No. You write on a list: "ignore letter 17". When it comes to the top one day, you look at the list and throw it away.

> A dead one in the depth does no harm. Only on top may there be none.

So two rules:

1. Deleting: only make a note.
2. Before you read the top: throw away all the dead ones that lie on top.

!viz

## The simple form: with positions

If "dead" can be seen from the thing itself, you do not even need a list. Maximum in the window: put (value, position) into the heap. Dead means: the position has left the window.

```cpp
vector<int> windowMax(const vector<int>& a, int k) {
    priority_queue<pair<int, int>> h;
    vector<int> out;
    for (int i = 0; i < (int)a.size(); i++) {
        h.push({a[i], i});
        while (h.top().second <= i - k) h.pop();          // dead on top: away
        if (i >= k - 1) out.push_back(h.top().first);
    }
    return out;
}
class WindowMedian {
    priority_queue<int> lo;
    priority_queue<int, vector<int>, greater<int>> hi;
    unordered_map<int, int> dead;
    int nlo = 0, nhi = 0;                                  // the LIVING ones on each side
    template <class H> void clean(H& h) { while (!h.empty() && dead[h.top()] > 0) { dead[h.top()]--; h.pop(); } }
    void balance() {
        if (nlo > nhi + 1) { hi.push(lo.top()); lo.pop(); nlo--; nhi++; clean(lo); }
        else if (nlo < nhi) { lo.push(hi.top()); hi.pop(); nhi--; nlo++; clean(hi); }
    }
public:
    void add(int x) { if (nlo == 0 || x <= lo.top()) { lo.push(x); nlo++; } else { hi.push(x); nhi++; } balance(); }
    void remove(int x) {
        dead[x]++;
        if (x <= lo.top()) { nlo--; clean(lo); } else { nhi--; clean(hi); }
        balance();
    }
    double get() const { return nlo > nhi ? lo.top() : (lo.top() + (double)hi.top()) / 2; }
};
int main() {
    vector<int> a{1, 3, -1, -3, 5, 3, 6, 7};
    for (int x : windowMax(a, 3)) cout << x << " ";
    cout << "| ";
    WindowMedian m;
    for (int i = 0; i < 8; i++) { m.add(a[i]); if (i >= 3) m.remove(a[i - 3]); if (i >= 2) cout << m.get() << " "; }
    cout << "\n";
}
```
```out
3 3 5 5 6 7 | 1 -1 -1 3 5 6 
```

## The trap: size() lies

In the median version, `lo.size()` counts the dead ones too. If you balance with it, the halves become crooked. So have **own** counters for the living, `nlo` and `nhi`. That is the most important line in the whole class, and the most common mistake.

### And how do I know on which side the dead one lies?

Compare with the top of low: at most as large, so it counted in low. That is certain because the top is always alive (we have cleaned).

## What does it cost?

Each number goes in once and out once, sooner or later. $O(n \log n)$. The heap can become larger than the window, up to n. Usually this does not matter.

?? Dead elements lie deep in the heap. When do you have to remove them?
* When they arrive on top
- Immediately
- After every tenth step
= Only the top is read. Before that, a dead one changes nothing.

## You have already done this

**Dijkstra!** If you find a shorter way to a node, you do not search for the old entry in the heap. You push a new one, and when the old one comes out one day, you say: "I know better", and skip it. `if (d > dist[u]) continue;` is lazy deletion.

The same with orders on an exchange that were cancelled, or meetings that are over.

## An alternative in C++

`multiset` can delete anywhere, in $O(\log n)$. For the median keep an iterator to the middle, or two multisets. Shorter, and without the list of dead. Python has nothing like that, so there the lazy way is the normal one.

And for the **maximum** in a window, the monotonic deque is better: $O(n)$.

## In which order to practise

1. **Sliding Window Maximum (239)** with a heap, then with a deque
2. **Sliding Window Median (480)**
3. **Events That Can Be Attended (1353)**
4. **The Skyline Problem (218)**

## What to remember

Do not search, only note. Clean before reading. Count the living yourself. $O(\log n)$ per step on average.
