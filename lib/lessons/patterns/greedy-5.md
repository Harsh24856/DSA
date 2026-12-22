You have ropes of lengths 4, 3, 2, 6 and want to tie them all together. Tying two costs as much as both are long together. In which order? If you tie the long one first, you **pay for it again** at each following step. So the small ones first. And after each knot there is a new rope that must be put in the right place. For that you need a heap.

## Why the small ones first

By hand, always the two shortest:

| Ropes | Tie | Cost |
| 2 3 4 6 | 2 + 3 | 5 |
| 4 5 6 | 4 + 5 | 9 |
| 6 9 | 6 + 9 | 15 |

Together 29. If you begin with the longest: 6 + 4 = 10, then 10 + 3 = 13, then 13 + 2 = 15. Together 38.

Whoever is tied early is carried along in **every** later sum. So early means expensive, and therefore the short ones early. Exactly this is the **Huffman** code used in ZIP files: rare letters early, so they lie deep and get long codes.

## The scheme

> Take the best out, do something, put the result back. As long as there is something.

You know the "last stone": the two **heaviest** each time.

!viz

```cpp
int ropes(vector<int> a) {
    priority_queue<int, vector<int>, greater<int>> h(a.begin(), a.end());
    int cost = 0;
    while (h.size() > 1) {
        int x = h.top(); h.pop();
        int y = h.top(); h.pop();
        cost += x + y;
        h.push(x + y);
    }
    return cost;
}
int ipo(int k, int money, vector<int> profit, vector<int> need) {
    vector<pair<int, int>> p;
    for (size_t i = 0; i < profit.size(); i++) p.push_back({need[i], profit[i]});
    sort(p.begin(), p.end());
    priority_queue<int> can;
    size_t i = 0;
    while (k--) {
        while (i < p.size() && p[i].first <= money) can.push(p[i++].second);   // now affordable
        if (can.empty()) break;
        money += can.top(); can.pop();                                         // the most profitable
    }
    return money;
}
int furthest(const vector<int>& h, int bricks, int ladders) {
    priority_queue<int, vector<int>, greater<int>> climbs;                     // the ones with a ladder
    for (size_t i = 0; i + 1 < h.size(); i++) {
        int d = h[i + 1] - h[i];
        if (d <= 0) continue;
        climbs.push(d);
        if ((int)climbs.size() > ladders) { bricks -= climbs.top(); climbs.pop(); }
        if (bricks < 0) return (int)i;
    }
    return (int)h.size() - 1;
}
int main() {
    cout << ropes({4, 3, 2, 6}) << " " << ipo(2, 0, {1, 2, 3}, {0, 1, 1}) << " " << furthest({4, 2, 7, 6, 9, 14, 12}, 5, 1) << "\n";
}
```
```out
29 4 4
```

## What is possible now, and what of it is best?

"At most k projects. Each needs a starting capital and brings a profit." You have 0 money.

Two questions, two tools:

1. Which can I afford **now**? Sorted by capital, a finger that moves on.
2. Which of these brings the most? A max-heap.

By hand: with 0 only the first is possible, profit 1. Now you have 1: both others are possible, the better brings 3. Together 4.

The pattern **sort + heap** you will meet again and again: one brings in what has become available, the other chooses the best of it.

## Regretting a decision

Climb over buildings. You have bricks (one per metre) and ladders (any height). Which climb gets the ladder?

You only know at the end which was the highest. So use a ladder **first of all**. If there are too few ladders, take it back from the **smallest** climb and pay that one with bricks. The heap holds the climbs with ladders, the smallest on top.

> Decide generously, and correct the cheapest mistake later.

This is called greedy with regret. It looks like magic, but it is only a heap of size k: keep the k largest.

?? With 2 ladders you have already climbed 3, 8 and now 5. Which one is paid with bricks?
* 3
- 5
- 8
= The ladders stay with the two highest climbs, 8 and 5, and the smallest gives its ladder back.

## Cards in rows

"Can the cards be divided into groups of 3 consecutive ones?" The **smallest** card has no choice: it must start a group. So take the smallest, look for its followers, and again. Heap or a sorted map. Whenever one element has only one possibility, begin with it.

## In which order to practise

1. **Hand of Straights (846)**
2. **Task Scheduler (621)**
3. **IPO (502)**
4. **Furthest Building (1642)**
5. **Reorganize String (767)**

## What to remember

Take the best, put the result back. Sort + heap for "available now, best of it". $O(n \log n)$.
