You walk through a city with walls. A free field costs nothing, a wall costs you **1** hammer. How few hammers do you need? Different costs, so Dijkstra. But look at the costs: only 0 and 1. For something so simple, a heap with its logarithm is too much. A queue suffices, if you may also insert something at the **front**.

## Why a normal queue fails

BFS relies on the queue being sorted: first all with 3, then all with 4. If you insert a neighbour with cost 0, it also has 3. At the back, behind the 4, it would stand wrong.

So put it in the **front**! There stand the ones with 3.

- Cost 0: to the front
- Cost 1: to the back

This way the queue is always sorted: some with d, then some with d + 1. Just as a heap would do it, only for free. A queue with two ends is called **deque**.

!viz

```cpp
int D[5] = {0, 1, 0, -1, 0};
int hammers(const vector<string>& g) {                      // '1' is a wall
    int R = (int)g.size(), C = (int)g[0].size();
    vector<vector<int>> d(R, vector<int>(C, INT_MAX));
    deque<array<int, 3>> q;
    d[0][0] = 0; q.push_back({0, 0, 0});
    while (!q.empty()) {
        auto [x, r, c] = q.front(); q.pop_front();
        if (x > d[r][c]) continue;                          // out of date
        for (int k = 0; k < 4; k++) {
            int a = r + D[k], b = c + D[k + 1];
            if (a < 0 || b < 0 || a == R || b == C) continue;
            int w = g[a][b] == '1';
            if (x + w >= d[a][b]) continue;                 // not better
            d[a][b] = x + w;
            if (w) q.push_back({x + w, a, b}); else q.push_front({x, a, b});
        }
    }
    return d[R - 1][C - 1];
}
int main() {
    cout << hammers({"011", "110", "110"}) << " " << hammers({"01000", "01010", "00010"}) << "\n";
}
```
```out
2 0
```

By hand, a small graph: 0-1 costs 0, 0-2 costs 1, 1-3 costs 1, 2-3 costs 0.

| Out | Deque afterwards | Distances |
| 0 | 1(0), 2(1) | 1: 0, 2: 1 |
| 1 (0) | 2(1), 3(1) | 3: 1 |
| 2 (1) | 3(1) | 3 stays 1 |
| 3 (1) | | |

### The difference to BFS: do not mark on putting in

In BFS a node is final as soon as it is discovered. Here not! A field can first be found via a wall with cost 1, and then for free. So do not mark, but compare: **is it better?** Then write it down and insert it again. The old entry is out of date and is skipped, as in Dijkstra.

If you take over the `seen` from BFS, you get answers that are slightly too large. Sometimes.

## The clue is in the costs

| Costs | Tool | Time |
| all equal | BFS | $O(V + E)$ |
| only 0 and 1 | deque | $O(V + E)$ |
| any positive | Dijkstra | $O(E \log V)$ |

> Whoever sees 0 and 1 and writes a heap is right but slower. In the interview: say Dijkstra, then "since the weights are only 0 and 1, a deque is enough".

## How to recognise it

The question does not say "weights 0 and 1". It says: "**as few** changes, walls, turns as possible, everything else is free."

- **Walls to remove:** free field 0, wall 1.
- **Arrows on fields:** follow the arrow 0, turn it 1.
- **Changing the lane:** straight on 0, sideways 1.
- **Changing the line on the underground:** same line 0, other 1.

Ask yourself: "What do I count, and what is free?"

?? A field has the arrow "right". You want to go down. What does this step cost, and where in the deque does the lower field go?
* 1, to the back
- 0, to the front
- 1, to the front
= You have to turn the arrow around, that costs 1, so it is behind all those with the same cost as now.

## What if the costs are 0, 1 and 2?

Then the deque is not enough: a 2 would have to go behind the 1s, and it is not always clear where that is. Two ways: put a road of length 2 through an invented node in the middle (then there are only ones), or several queues, one per distance. Or simply Dijkstra.

## The cost belongs to the field, not to the edge

In the grid you pay when **entering**. So look at the field you are going to. What about the start field? Usually guaranteed to be free. If not, begin with its cost. Read that.

## In which order to practise

1. **Minimum Obstacle Removal (2290)**
2. **At Least One Valid Path (1368)**: arrows
3. **Minimum Sideway Jumps (1824)**

## What to remember

0 to the front, 1 to the back. Compare instead of marking. As exact as Dijkstra, as fast as BFS: $O(V + E)$.
