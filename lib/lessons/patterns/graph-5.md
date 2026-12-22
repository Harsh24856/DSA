BFS finds the way with the fewest roads. But roads have different lengths. The direct motorway takes 9 hours, two small roads take 4 together. The ring in the water must now spread **by time** and not by number of steps. The only thing you must change is: out of the queue comes not the oldest but the **nearest**.

## The idea

Keep the best known distance for every node, at first infinite.

1. Take the nearest node that is not finished.
2. It is now **final**.
3. For each neighbour: is it shorter **via me**? Then write it down.

$$ \text{dist}[v] + w < \text{dist}[u] \quad \Rightarrow \quad \text{dist}[u] = \text{dist}[v] + w $$

Step 3 is called **relaxing**. Remember this word, it is the heart of all shortest-path methods.

!viz

By hand: A-B 4, A-C 1, C-B 2, B-D 1, C-D 5.

| Final | A | B | C | D |
| start | 0 | inf | inf | inf |
| A | 0 | 4 | 1 | inf |
| C (1) | | 3 | 1 | 6 |
| B (3) | | 3 | | 4 |
| D (4) | | | | 4 |

B was 4 at first and became 3 via C. D was 6 and became 4.

### Why is the nearest one final?

All the others are farther away. A detour via one of them would begin with an even longer way, and roads do not have a **negative** length. So it can only get longer. That is the entire proof, and it also says when it breaks: with negative weights.

```cpp
using G = vector<vector<pair<int, int>>>;                       // for each node {neighbour, weight}
vector<int> dijkstra(const G& g, int s) {
    vector<int> d(g.size(), INT_MAX);
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> h;
    d[s] = 0; h.push({0, s});
    while (!h.empty()) {
        auto [x, v] = h.top(); h.pop();
        if (x > d[v]) continue;                                 // out of date
        for (auto [u, w] : g[v]) if (x + w < d[u]) { d[u] = x + w; h.push({d[u], u}); }
    }
    return d;
}
int minEffort(const vector<vector<int>>& a) {                   // cost of a way = its steepest step
    int R = (int)a.size(), C = (int)a[0].size();
    vector<vector<int>> d(R, vector<int>(C, INT_MAX));
    priority_queue<array<int, 3>, vector<array<int, 3>>, greater<>> h;
    d[0][0] = 0; h.push({0, 0, 0});
    while (!h.empty()) {
        auto [x, r, c] = h.top(); h.pop();
        if (r == R - 1 && c == C - 1) return x;
        if (x > d[r][c]) continue;
        for (auto [dr, dc] : {pair{0, 1}, {1, 0}, {0, -1}, {-1, 0}}) {
            int nr = r + dr, nc = c + dc;
            if (nr < 0 || nc < 0 || nr == R || nc == C) continue;
            int nx = max(x, abs(a[nr][nc] - a[r][c]));
            if (nx < d[nr][nc]) { d[nr][nc] = nx; h.push({nx, nr, nc}); }
        }
    }
    return 0;
}
int main() {
    G g(4);
    auto edge = [&](int a, int b, int w) { g[a].push_back({b, w}); g[b].push_back({a, w}); };
    edge(0, 1, 4); edge(0, 2, 1); edge(2, 1, 2); edge(1, 3, 1); edge(2, 3, 5);
    for (int x : dijkstra(g, 0)) cout << x << " ";
    cout << "| " << minEffort({{1, 2, 2}, {3, 8, 2}, {5, 3, 5}}) << "\n";
}
```
```out
0 3 1 4 | 2
```

### What is `if (x > d[v]) continue`?

B is in the heap twice: with 4 and with 3. We do not look for the old entry, we leave it. When the 4 comes out, we already know the better 3, so skip. This is lazy deletion.

### Distance first in the pair

The heap compares the first one. If you put `{node, distance}`, it sorts by node number. Everything looks right and gives wrong answers.

## Not only sums

Dijkstra works for everything that **never gets better** when a way gets longer:

| Question | Cost of a way |
| fastest | sum |
| least effort | the largest step |
| most probable | product, max-heap |
| when can I swim there? | the highest water level |

Replace `x + w` by `max(x, w)` or `x * p`, and the rest stays.

## When it is not enough

**Negative weights:** Bellman-Ford.

**An additional condition:** "at most k changes". Then the node alone is not the state. A way that is cheaper but used too many changes must not suppress the other one. So the state is **(node, changes)**.

?? All roads have length 1. What do you take?
* BFS, it is simpler and has no log
- Dijkstra, it must be weighted
- DFS
= With equal weights the queue is always sorted by itself, so no heap is needed.

## What does it cost?

Each edge pushes at most once: $O(E \log V)$. In a grid: cells times log cells.

If only one goal is interesting: stop as soon as it comes **out** of the heap. Not when it goes in, then it is not yet final.

## In which order to practise

1. **Network Delay Time (743)**
2. **Path With Minimum Effort (1631)**
3. **Swim in Rising Water (778)**
4. **Path with Maximum Probability (1514)**
5. **Cheapest Flights (787)**: think about the state

## What to remember

Always the nearest, then relax. Skip out-of-date entries. Only without negative weights. $O(E \log V)$.
