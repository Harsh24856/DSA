How many meeting rooms do you need? 0 to 30, 5 to 10, 15 to 20. Do not think in meetings, think of the **corridor**: every time a meeting begins, a light goes on. When it ends, one goes off. How many lights were on at most at the same time? That is the answer.

## Turn intervals into events

Each interval becomes two events: at the start +1, at the end -1. Then sort all events by time, and walk through them with a counter.

| Time | Event | Lights |
| 0 | +1 | 1 |
| 5 | +1 | **2** |
| 10 | -1 | 1 |
| 15 | +1 | 2 |
| 20 | -1 | 1 |
| 30 | -1 | 0 |

At most 2: two rooms.

!viz

> A line sweeps over time from left to right. It only stops where something **happens**.

```cpp
int rooms(const vector<pair<int, int>>& v) {
    vector<pair<int, int>> ev;
    for (auto [s, e] : v) { ev.push_back({s, 1}); ev.push_back({e, -1}); }
    sort(ev.begin(), ev.end());                     // same time: -1 comes before +1
    int now = 0, best = 0;
    for (auto [t, d] : ev) best = max(best, now += d);
    return best;
}
vector<int> inBloom(vector<pair<int, int>> flowers, vector<int> people) {
    vector<int> s, e, out;
    for (auto [a, b] : flowers) { s.push_back(a); e.push_back(b); }
    sort(s.begin(), s.end()); sort(e.begin(), e.end());
    for (int t : people)
        out.push_back(int(upper_bound(s.begin(), s.end(), t) - s.begin())       // already open
                    - int(lower_bound(e.begin(), e.end(), t) - e.begin()));     // already over
    return out;
}
int main() {
    cout << rooms({{0, 30}, {5, 10}, {15, 20}}) << " " << rooms({{1, 5}, {5, 9}}) << " | ";
    for (int x : inBloom({{1, 6}, {3, 7}, {9, 12}, {4, 13}}, {2, 3, 7, 11})) cout << x << " ";
    cout << "\n";
}
```
```out
2 1 | 1 2 2 2 
```

## The one important detail: the same time

One meeting ends at 5, another begins at 5. One room or two?

- Meetings: one leaves, the other enters. First **-1**, then +1. One room.
- Closed intervals ("both contain the 5"): first **+1**, then -1. Two.

In the program, -1 comes before +1 by itself, since it is smaller. For the other case turn the sign around while sorting. Nearly all wrong answers with sweep line come from here. So the first test case is always "touching".

## Instead of all events: only one question

"How many flowers are open at time t?" You do not need to walk through. Count:

$$ \text{started up to } t \;-\; \text{ended before } t $$

Two sorted lists, two binary searches. The start and the end no longer have to belong together! It does not matter **which** flower has ended, only how many. That surprises many people at first. Think of the lights again: nobody asks which lamp it is.

## With passengers

"2 get on at 1, off at 5; 3 get on at 3, off at 7. Capacity 4?" The same with +2 and -2 in place of 1. If the places are small numbers, you can even use an array: it is the difference array.

| Values | Tool |
| small numbers | difference array |
| large or few | sort the events |
| they arrive one after another | `map<time, change>` |

?? 1-4, 2-5, 3-6 as meetings. How many rooms?
* 3
- 2
- 1
= At time 3 all three run: started 1, 2, 3, and the first ends only at 4.

## The skyline

The hard relative. The events are the edges of the buildings. But not a counter is needed but the **highest** building at the moment. So walk the events, and keep the heights in a heap (with lazy deletion) or a multiset. If the maximum changes, note a point. Sweep line plus a data structure: this is the general form.

## In which order to practise

1. **Car Pooling (1094)**
2. **Meeting Rooms II (253)**
3. **Minimum Number of Groups (2406)**: closed
4. **Flowers in Full Bloom (2251)**
5. **Skyline (218)**

## What to remember

Start +1, end -1, sort, walk. The order at equal time decides. $O(n \log n)$.
