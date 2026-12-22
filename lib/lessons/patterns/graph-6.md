Dijkstra says: the nearest one is final. But what if there is a road that gives you money back? Then a detour can become cheaper **later**, and "final" was a lie. For negative weights we need a method that decides nothing too early. It is not clever at all, and this is exactly its strength: improve **everything**, again and again, until nothing changes.

## Bellman-Ford: all edges, several times

One round: look at each edge and relax. How many rounds?

A shortest way has at most V - 1 edges (otherwise it would visit a node twice). After round 1, all ways with one edge are right. After round 2, those with two. So after V - 1 rounds everything.

!viz

By hand: S to A 4, S to B 5, B to A -3, A to C 2.

| Round | S | A | B | C |
| start | 0 | inf | inf | inf |
| 1 | 0 | 2 | 5 | 6 or 4, depending on the order |
| 2 | 0 | 2 | 5 | 4 |

A became 5 - 3 = 2 by the detour via B. Dijkstra would have declared the 4 final.

### Negative circles

Is something **still** getting better in round V? Then there is a circle that gets cheaper with every lap. You could run for ever, and there is no shortest way. That can be useful: it is how you find money machines in exchange rates.

```cpp
struct Edge { int a, b, w; };
const int INF = 1e9;
pair<vector<int>, bool> bellmanFord(int n, const vector<Edge>& e, int s) {
    vector<int> d(n, INF);
    d[s] = 0;
    for (int round = 1; round <= n; round++) {
        bool changed = false;
        for (auto [a, b, w] : e) if (d[a] < INF && d[a] + w < d[b]) { d[b] = d[a] + w; changed = true; }
        if (!changed) return {d, false};
    }
    return {d, true};                                            // still changing: negative circle
}
int cheapest(int n, const vector<Edge>& e, int s, int t, int stops) {
    vector<int> d(n, INF);
    d[s] = 0;
    for (int i = 0; i <= stops; i++) {
        vector<int> old = d;                                     // only from the round before
        for (auto [a, b, w] : e) if (old[a] < INF) d[b] = min(d[b], old[a] + w);
    }
    return d[t] == INF ? -1 : d[t];
}
vector<vector<int>> floyd(int n, const vector<Edge>& e) {
    vector<vector<int>> d(n, vector<int>(n, INF));
    for (int i = 0; i < n; i++) d[i][i] = 0;
    for (auto [a, b, w] : e) d[a][b] = min(d[a][b], w);
    for (int k = 0; k < n; k++) for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) d[i][j] = min(d[i][j], d[i][k] + d[k][j]);
    return d;
}
int main() {
    vector<Edge> e{{0, 1, 4}, {0, 2, 5}, {2, 1, -3}, {1, 3, 2}};
    for (int x : bellmanFord(4, e, 0).first) cout << x << " ";
    cout << bellmanFord(3, {{0, 1, 1}, {1, 2, -3}, {2, 0, 1}}, 0).second << " | ";
    vector<Edge> f{{0, 1, 100}, {1, 2, 100}, {0, 2, 500}};
    cout << cheapest(3, f, 0, 2, 1) << " " << cheapest(3, f, 0, 2, 0) << " | " << floyd(3, f)[0][2] << "\n";
}
```
```out
0 2 5 4 1 | 200 500 | 200
```

## With at most k stops

"The cheapest flight with at most k changes." After round i the ways with at most i edges are right. That is the very condition! So only k + 1 rounds.

### Why the copy?

Without a copy, one round could use its own improvements: 0 to 1, and in the same round on to 2. These are two flights in one round. With the copy, each round makes **exactly one** step. If this line is missing, the program is wrong only sometimes, depending on the order of the edges.

## Floyd-Warshall: from everyone to everyone

Now you want **all** distances. Three loops:

$$ d[i][j] = \min(d[i][j], \; d[i][k] + d[k][j]) $$

In words: "Is it shorter to go from i to j via k?" Allow one intermediate stop after another: first only node 0, then also 1, and so on.

**k must be the outer loop.** First everything via 0, then everything via 1. With another order, ways are missed.

$V^3$: for up to 400 nodes fine.

## Which one do I take?

| Situation | Method | Time |
| all roads equal | BFS | $O(V + E)$ |
| positive weights | Dijkstra | $O(E \log V)$ |
| negative ones, or limited steps | Bellman-Ford | $O(V E)$ |
| all pairs, few nodes | Floyd-Warshall | $O(V^3)$ |

This table alone answers half of all "which algorithm" questions.

?? Why can you stop when a round changes nothing?
* The next round would look at the same values and also change nothing
- Because V - 1 rounds are over
- Because there is a negative circle
= Nothing new came in, so nothing new can come out.

## Infinity, but not too large

`INT_MAX + w` overflows and becomes negative, and suddenly the way is super cheap. So 1e9, and check whether the start is reachable at all.

## In which order to practise

1. **Cheapest Flights Within K Stops (787)**
2. **Find the City (1334)**: Floyd
3. **Evaluate Division (399)**: multiply along the way
4. **Network Delay Time (743)** with all three methods

## What to remember

Relax all edges, V - 1 rounds. One more round shows a negative circle. Limited steps: copy. All pairs: k outside.
