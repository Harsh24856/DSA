A computer network. If **one** cable breaks, is everybody still connected? For most cables yes, there is another way round. But some are the only connection between two parts: a **bridge**. You could take out each cable and test. E times a DFS is too slow. It works with one single DFS, if every node remembers how far **up** it can get.

## Two numbers per node

DFS numbers the nodes in the order in which they are discovered: `tin`.

And then `low`: the earliest node that I can reach **from my part of the tree** if I may use one back edge.

- `low` small: from here below there is a way back to the front, past my parent.
- `low` large: whoever is below me can only get out **through me**.

## When is the edge v to u a bridge?

u is the child of v in the DFS. Can the part of u get up to v or further, without the edge itself? If not:

$$ \text{low}[u] > \text{tin}[v] \quad \Rightarrow \quad \text{bridge} $$

!viz

By hand, 0-1, 1-2, 2-0 (a triangle) and 1-3:

| Node | tin | low | Why |
| 0 | 0 | 0 | |
| 1 | 1 | 0 | via 2 back to 0 |
| 2 | 2 | 0 | edge back to 0 |
| 3 | 3 | 3 | nothing else |

The edge 1-3: low[3] = 3 > tin[1] = 1. Bridge. The edge 0-1: low[1] = 0, not larger than 0. No bridge, since the triangle is a detour.

```cpp
struct Tarjan {
    vector<vector<pair<int, int>>> g;                      // {neighbour, number of the edge}
    vector<int> tin, low; vector<bool> cut;
    vector<pair<int, int>> bridges; int time = 0;
    Tarjan(int n, const vector<pair<int, int>>& e) : g(n), tin(n, -1), low(n), cut(n, false) {
        for (int i = 0; i < (int)e.size(); i++) { g[e[i].first].push_back({e[i].second, i}); g[e[i].second].push_back({e[i].first, i}); }
        for (int v = 0; v < n; v++) if (tin[v] < 0) dfs(v, -1);
    }
    void dfs(int v, int from) {
        tin[v] = low[v] = time++;
        int children = 0;
        for (auto [u, id] : g[v]) {
            if (id == from) continue;                      // not back along the same edge
            if (tin[u] >= 0) { low[v] = min(low[v], tin[u]); continue; }      // back edge
            dfs(u, id);
            children++;
            low[v] = min(low[v], low[u]);
            if (low[u] > tin[v]) bridges.push_back({v, u});
            if (from != -1 && low[u] >= tin[v]) cut[v] = true;
        }
        if (from == -1 && children > 1) cut[v] = true;
    }
};
int main() {
    Tarjan t(4, {{0, 1}, {1, 2}, {2, 0}, {1, 3}});
    for (auto [a, b] : t.bridges) cout << a << "-" << b << " ";
    for (int v = 0; v < 4; v++) if (t.cut[v]) cout << "cut " << v << " ";
    cout << "| " << Tarjan(2, {{0, 1}, {0, 1}}).bridges.size() << "\n";
}
```
```out
1-3 cut 1 | 0
```

### Why the number of the edge?

Between 0 and 1 there are **two** cables. If one breaks, the other is still there: no bridge. If you wrote "do not go back to the **parent**", you would overlook the second cable. So exclude the edge and not the node. The last test checks that: 0 bridges.

## Which node is indispensable?

A **cut vertex**: if this computer fails, the network falls apart. Nearly the same, but `>=` in place of `>`:

$$ \text{low}[u] \geq \text{tin}[v] $$

Why with equal? If the part of u gets back exactly **to v**, the edge has a detour. But if v itself is missing, this detour is gone too.

And the root is a special case: above it there is nothing. It is a cut vertex if it has **more than one child** in the DFS. Two children that do not find each other without it.

?? A graph is a tree with 10 nodes. How many bridges?
* 9
- 0
- 1
= In a tree there are no detours, so each of the 9 edges is a bridge.

## tin or low for back edges?

`min(low[v], tin[u])` and not `low[u]`. For bridges both would work, but for cut vertices `low[u]` can jump through u too far upwards. So get used to `tin[u]`.

## Do I need that in an interview?

Rarely, but "Critical Connections" is a well-known question at some companies. What counts: you explain the idea of `low` with a drawing. "How far up does my part get without my edge?" If you can say this sentence, you can derive the code.

## In which order to practise

1. **Critical Connections (1192)**: exactly this
2. **Redundant Connection (684)** for comparison
3. **Days to Disconnect Island (1568)**: is there a cut vertex?

## What to remember

`low` = the earliest I can reach from below. `low[u] > tin[v]`: bridge. `>=`: cut vertex, the root needs two children. One DFS, $O(V + E)$.
