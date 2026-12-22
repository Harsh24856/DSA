With the sweep line you know **how many** rooms you need. But the receptionist asks: "And in **which** room does the next meeting go?" For that you must know which room becomes free first. "Which one first?", over and over again, while the situation changes: heap.

## The receptionist

The meetings come in the order of their **start**. On the desk lies for each room a note: "occupied until ...".

A new one comes. Look only at the note with the **earliest** time.

- This room is free by then: use it. New note.
- Not free? Then **no** other one is free either. Open a new room.

The second is the clever part: the earliest stands for all.

!viz

```cpp
int rooms(vector<pair<int, int>> v) {                          // [s, e): 10 to 10 is fine
    sort(v.begin(), v.end());
    priority_queue<int, vector<int>, greater<int>> ends;
    for (auto [s, e] : v) {
        if (!ends.empty() && ends.top() <= s) ends.pop();      // this room is free again
        ends.push(e);
    }
    return (int)ends.size();
}
vector<int> assign(vector<pair<int, int>> v) {                 // which room gets each meeting
    sort(v.begin(), v.end());
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> busy;
    vector<int> out;
    int count = 0;
    for (auto [s, e] : v) {
        int r;
        if (!busy.empty() && busy.top().first <= s) { r = busy.top().second; busy.pop(); }
        else r = ++count;
        busy.push({e, r});
        out.push_back(r);
    }
    return out;
}
int main() {
    cout << rooms({{0, 30}, {5, 10}, {15, 20}}) << " | ";
    for (int r : assign({{0, 30}, {5, 10}, {15, 20}, {20, 25}})) cout << r << " ";
    cout << "\n";
}
```
```out
2 | 1 2 2 2 
```

By hand:

| Meeting | Earliest free | Do | Notes |
| 0-30 | | new room 1 | 30 |
| 5-10 | 30 | not free, new room 2 | 10 30 |
| 15-20 | 10 | room 2 | 20 30 |
| 20-25 | 20 | room 2 | 25 30 |

### Why is the size of the heap the answer?

A room is never closed, only its note is exchanged. So at the end there lies one note per room that was opened. (If you empty **all** the free ones each time, you must remember the maximum on the way.)

### `<=` or `<`?

Meetings: one ends at 10, the next begins at 10: fine, `<=`. If the intervals are **closed** (1-5 and 5-9 share the 5), it needs `<`. In "Divide Intervals Into Minimum Number of Groups" they are closed. Read it.

## Sort by start! Not by end

- "**All** of them, with as few rooms as possible": by start, in the order in which they come.
- "As **many** as possible in **one** room": by end.

They are two different questions that sound alike. This is the point where most people stumble.

## Why is it the smallest number?

If you open room number k, then k - 1 rooms are occupied at this moment, plus the new one: k meetings at the same time. Nobody can do that with fewer. So a new room is only opened when it is **unavoidable**. That is the proof, one sentence.

?? Three meetings: 1-10, 2-3, 4-5. How many rooms?
* 2
- 3
- 1
= 2-3 needs a second room, and 4-5 finds this room free again.

## The same scheme, other clothes

- **Which events can I attend?** One per day. Each day: put in all that begin today, throw out the expired, and take the one that **ends first**. Heap by end.
- **The smallest interval that contains q:** sort the questions, put in all that have begun, throw away the ones that are over, on top lies the shortest. Heap by length.
- **CPU tasks:** put in all that have arrived, on top the shortest task.

> Sort by the start, put in what has begun, take out what is over, look at the top.

If you know this sentence, you have six questions at once.

## In which order to practise

1. **Meeting Rooms II (253)**
2. **Minimum Number of Groups (2406)**
3. **Events That Can Be Attended (1353)**
4. **Minimum Interval to Include Each Query (1851)**

## What to remember

By start, heap of ends, compare only with the earliest. $O(n \log n)$. A new room only if even the earliest is not free.
