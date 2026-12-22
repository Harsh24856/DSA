On one-way streets "I can get to you" does not mean "you can get to me". In which parts of the city can everybody get to **everybody**, there and back? Such a part is called a **strongly connected component**. Finding it with a DFS from each node is slow. Two DFS walks are enough, and the second one goes against the traffic.

## What we are looking for

0 to 1 to 2 to 0: a circle. Here everybody gets to everybody. From 1 a road leads to 3, and 3 and 4 are again a circle. But from 3 you do not come back. So two components: {0, 1, 2} and {3, 4}.

If you imagine each component as **one** large node, there are no more circles: whoever could come back would belong to it.

## Kosaraju in three steps

1. DFS over everything. Write each node down when it is **finished**.
2. Turn around all arrows.
3. Go through the list **from behind**, and start a DFS each time. Everything that you reach is one component.

!viz

```cpp
struct SCC {
    vector<vector<int>> g, back; vector<int> comp, done; int count = 0;
    SCC(int n, const vector<pair<int, int>>& e) : g(n), back(n), comp(n, -1) {
        for (auto [a, b] : e) { g[a].push_back(b); back[b].push_back(a); }
        vector<bool> seen(n, false);
        for (int v = 0; v < n; v++) if (!seen[v]) first(v, seen);
        for (int i = n - 1; i >= 0; i--) if (comp[done[i]] < 0) second(done[i], count++);
    }
    void first(int v, vector<bool>& seen) { seen[v] = true; for (int u : g[v]) if (!seen[u]) first(u, seen); done.push_back(v); }
    void second(int v, int c) { comp[v] = c; for (int u : back[v]) if (comp[u] < 0) second(u, c); }
};
int longestCycle(const vector<int>& next) {               // every node has at most one arrow
    vector<int> when(next.size(), 0);
    int t = 1, best = -1;
    for (int s = 0; s < (int)next.size(); s++) {
        int start = t;
        for (int v = s; v >= 0 && !when[v]; v = next[v]) {
            when[v] = t++;
            int u = next[v];
            if (u >= 0 && when[u] >= start) best = max(best, t - when[u]);
        }
    }
    return best;
}
int main() {
    SCC s(5, {{0, 1}, {1, 2}, {2, 0}, {1, 3}, {3, 4}, {4, 3}});
    cout << s.count << " | ";
    for (int c : s.comp) cout << c << " ";
    cout << "| " << longestCycle({3, 3, 4, 2, 3}) << " " << longestCycle({2, -1, 3, 1}) << "\n";
}
```
```out
2 | 0 0 0 1 1 | 3 -1
```

By hand. First pass from 0: 0, 1, 2 (finished), 3, 4 (finished), 3 finished, 1 finished, 0 finished. The list: 2 4 3 1 0.

From behind, with arrows turned around:

| Start | Reaches backwards | Component |
| 0 | 2, 1 | 0 |
| 1 | already | |
| 3 | 4 (and 1, but it is taken) | 1 |
| 4, 2 | already | |

### Why does that work?

Whoever is finished **last** stands in the front component: from there you get to the others. With the arrows turned around you can no longer get **out** of it to the back. You are locked in, and reach exactly your own component.

Then the next one: its only exits lead to components that are already labelled. Locked in again.

> The first pass finds the right order. The second one is locked in.

### Finished, not discovered

The list contains the order of **leaving**. With the order of discovery it goes wrong. And from behind, together with the turned arrows. If you leave out one of the two, components run together.

## What can I do with it?

Shrink each component to one node: a graph **without circles** remains. And for that you can do topological sorting, and DP. "Difficult graph with circles" becomes "simple graph without".

Example: "How many edges are missing until everybody can reach everybody?" Shrink, then count the components without an entrance and without an exit. The larger number is the answer.

?? A directed graph without any circle has 6 nodes. How many strongly connected components?
* 6
- 1
- 0
= Without circles nobody can get back, so everyone is alone.

## Only one arrow per node: easier

"Each node has at most one outgoing arrow. How long is the longest circle?" Here you do not need two passes. Just walk along, and give each a time stamp. If you meet someone **from this same walk**, the circle has the length: time now minus their time. If they are from an earlier walk: nothing new.

First check whether the graph is so simple. "Every person has exactly one favourite" is a typical hint.

## Tarjan instead of Kosaraju?

It works with one pass, with `low` like for bridges, and a stack. Faster, but more difficult to explain. Kosaraju is two normal DFS and a turned graph: that you can still write when you are nervous.

## In which order to practise

1. **Course Schedule (207)**: is there a circle?
2. **Eventual Safe States (802)**
3. **Longest Cycle (2360)**
4. **Maximum Employees to a Meeting (2127)**

## What to remember

DFS, note when finished, turn the arrows around, from behind again. Each reach is a component. Shrunk, there are no circles. $O(V + E)$.
