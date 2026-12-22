A carpenter does not first forge a hammer. In a coding round you have 30 minutes. Whoever writes their own heap has lost. The standard library already has the tools. You only need to know **which drawer** they are in.

## Which tool for what?

| The question says | Tool |
| "in order" | sort |
| "the k largest", "always the smallest next" | heap |
| "nearest", "brackets", "undo" | stack |
| "level by level" | queue |
| "sorted" plus "find" | binary search |

!diagram

## Sorting

```cpp
int main() {
    vector<pair<string, int>> a = {{"Ravi", 70}, {"Asha", 90}, {"Dev", 70}};
    sort(a.begin(), a.end(), [](const auto& x, const auto& y) {
        if (x.second != y.second) return x.second > y.second;
        return x.first < y.first;
    });
    for (auto& [name, marks] : a) cout << name << " ";
    cout << "\n";
}
```
```out
Asha Dev Ravi
```

The function answers one question: must x stand **before** y? First by marks, large to small. If equal, by name.

In Python shorter: `a.sort(key=lambda p: (-p[1], p[0]))`. The minus turns the order around.

### Three famous traps

**JavaScript sorts as text:**

```js
console.log([10, 9, 1].sort());
console.log([10, 9, 1].sort((a, b) => a - b));
```
```out
[ 1, 10, 9 ]
[ 1, 9, 10 ]
```

"10" stands before "9", because "1" comes before "9". So always give a comparison.

**Java: `(a, b) -> a - b` can overflow.** With very large and very negative numbers the difference becomes wrong. Use `Integer.compare(a, b)`.

**C++: `<=` in the comparison** can crash the program. If they are equal, the answer must be false. So `<`.

## Heap

A hospital: the most urgent patient is next, no matter who came first. A heap gives you the smallest (or largest) at once, and takes in a new one in O(log n).

```python
import heapq
h = []
for x in [5, 1, 8, 3]:
    heapq.heappush(h, x)
print(heapq.heappop(h), heapq.heappop(h))
print(heapq.nlargest(2, [5, 1, 8, 3]))
```
```out
1 3
[8, 5]
```

| Language | Smallest on top | Largest on top |
| C++ | `priority_queue<int, vector<int>, greater<int>>` | `priority_queue<int>` |
| Java | `new PriorityQueue<>()` | `new PriorityQueue<>(Comparator.reverseOrder())` |
| Python | `heapq` | put in `-x` |

Remember: C++ is the other way round. It gives you the **largest** if you say nothing.

## Stack and queue

:::
#### Stack
A pile of plates. Last in, first out.
#### Queue
A queue at the till. First in, first out.
:::

- C++: `stack`, `queue`, `deque`
- Java: `ArrayDeque` for both (not the old `Stack`)
- Python: `list` as a stack, `collections.deque` as a queue
- JavaScript: `push` and `pop`. `shift` is slow for a queue, O(n).

In Python never `list.pop(0)`: everybody moves up. `deque.popleft()` is O(1).

## Binary search

Look up a word in the dictionary: open the middle, half falls away, and again. One million entries: about 20 steps.

!flow

```cpp
int main() {
    vector<int> a = {2, 4, 4, 7, 9};
    int lo = lower_bound(a.begin(), a.end(), 4) - a.begin();
    int hi = upper_bound(a.begin(), a.end(), 4) - a.begin();
    cout << lo << " " << hi << " " << hi - lo << "\n";
}
```
```out
1 3 2
```

- `lower_bound`: the first place with **at least** 4.
- `upper_bound`: the first place with **more** than 4.
- The difference: how often is 4 there?

In Python `bisect_left` and `bisect_right`. It must be sorted, otherwise you get nonsense without an error.

> Sort once, search many times.

?? You need the 10 largest of a million numbers. What is cheapest?
* A min-heap that holds only 10 numbers
- Sort everything
- A max-heap with all of them
= On top is the smallest of the ten. A new number only has to beat that one. O(n log 10) instead of O(n log n).

## Fast input

In C++ with much input: `ios::sync_with_stdio(false); cin.tie(nullptr);` and `"\n"` instead of `endl`. In Python: `sys.stdin.readline`.

## Simply remember

- JavaScript: always give sort a comparison.
- C++ heap: largest on top.
- lower_bound: at least. upper_bound: more than.
