A cache has room for 2 things. A third comes. Which one goes? The one that was not used for the longest time: **least recently used**, LRU. You met this rule in system design. Now you build it, and both `get` and `put` must take $O(1)$. This is one of the most asked questions of all.

## What do we need?

Let us try with one data structure:

| | Find a key | Move to front | Remove the oldest |
| Array | slow | slow | slow |
| Hash map | fast | knows no order | knows no order |
| Doubly linked list | slow | fast | fast |

No single one can do all. But look at the last two rows. Where one is slow, the other is fast. So take **both**:

- The **list** keeps the order: front is new, back is old.
- The **map** knows for each key **where its node is**.

> The map jumps to the node, the list moves it. Together everything is O(1).

!viz

### Why doubly linked?

To take a node out of the middle, you must change the arrow of the one **before** it. In a singly linked list you would have to search for it. With `prev` you have it at once.

## By hand, room for 2

| Call | Answer | List, newest first |
| put(1, A) | | 1 |
| put(2, B) | | 2 1 |
| get(1) | A | 1 2 |
| put(3, C) | | 3 1, and 2 is gone |
| get(2) | -1 | 3 1 |

Look at row 3: reading counts as **using**. That saved the 1. People forget it.

## The code

C++ has the doubly linked list ready: `std::list`. And `splice` moves a node to the front without copying.

```cpp
class LRUCache {
    int cap;
    list<pair<int, int>> items;                                  // key, value; newest in front
    unordered_map<int, list<pair<int, int>>::iterator> where;    // key to its node
public:
    LRUCache(int c) : cap(c) {}
    int get(int key) {
        auto it = where.find(key);
        if (it == where.end()) return -1;
        items.splice(items.begin(), items, it->second);          // used now, so to the front
        return it->second->second;
    }
    void put(int key, int value) {
        if (get(key) != -1) { items.front().second = value; return; }
        if ((int)items.size() == cap) {
            where.erase(items.back().first);                     // that is why the key is in the node
            items.pop_back();
        }
        items.push_front({key, value});
        where[key] = items.begin();
    }
};
int main() {
    LRUCache c(2);
    c.put(1, 10); c.put(2, 20);
    cout << c.get(1) << " ";
    c.put(3, 30);
    cout << c.get(2) << " " << c.get(1) << " " << c.get(3) << "\n";
}
```
```out
10 -1 10 30
```

| Line | What it does |
| `where` | from the key directly to the node |
| `splice(begin, items, it)` | takes the node out and puts it in front, $O(1)$ |
| `get(key) != -1` in put | finds it **and** moves it to the front (values are never -1 here) |
| `items.back().first` | the key of the oldest, so we can delete it from the map |

### Why is the key inside the node?

When the cache is full, you remove the last node of the list. But its entry in the map must go too. For that you need its key, and you only have the node. So write it in.

## If they say: "without std::list"

Then you write the node yourself, with two **sentinels**: an empty `head` and an empty `tail`, which are always there. So every real node has a neighbour on both sides, and no `if` for "is it the first?" is needed. Two helpers are enough:

- `remove(node)`: the two neighbours take each other's hand.
- `addFront(node)`: between `head` and its follower.

`get` = remove + addFront. Everything else is built from these two.

?? You forgot to delete the evicted key from the map. What happens?
* A later get finds a node that no longer exists
- The cache gets slower
- Nothing
= The map points to freed memory. In C++ this is undefined behaviour, and often a crash much later.

## In which order to practise

1. **LRU Cache (146)**, first with `std::list`, then by hand. 2. **Design Browser History (1472)**. 3. **LFU Cache (460):** a list per frequency.

## What to remember

A map for finding, a list for the order. Reading is also using. The key lives in the node. `get` and `put` are $O(1)$, the space is $O(\text{capacity})$.
