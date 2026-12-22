Divide a class into two teams, but certain children do not get on and must **not** be in the same team. Is that possible? You begin with anyone and put them in red. All those they do not get on with must then be blue. Those of these again red. There is **no choice** at all. Either it works out or at some point there is a contradiction.

## Forced colours

BFS, and each neighbour gets the **other** colour:

- Neighbour without colour: other colour, into the queue.
- Neighbour with the other colour: all right.
- Neighbour with the **same** colour: impossible.

!viz

A graph where it works is called **bipartite**. Two groups, all edges go from one to the other.

```cpp
bool bipartite(const vector<vector<int>>& g) {
    vector<int> color(g.size(), 0);                      // 0 none, 1 and -1 the teams
    for (int s = 0; s < (int)g.size(); s++) {
        if (color[s]) continue;
        queue<int> q; q.push(s); color[s] = 1;
        while (!q.empty()) {
            int v = q.front(); q.pop();
            for (int u : g[v]) {
                if (!color[u]) { color[u] = -color[v]; q.push(u); }
                else if (color[u] == color[v]) return false;
            }
        }
    }
    return true;
}
int main() {
    cout << bipartite({{1, 3}, {0, 2}, {1, 3}, {0, 2}})            // a square
         << bipartite({{1, 2}, {0, 2}, {0, 1}})                    // a triangle
         << bipartite({{1}, {0}, {3, 4}, {2, 4}, {2, 3}}) << "\n"; // a pair and a triangle
}
```
```out
100
```

By hand, the triangle 0-1-2: 0 red, 1 and 2 blue. But 1 and 2 are connected: contradiction.

### Why does one attempt suffice?

If you begin with blue in place of red, everything is mirrored. The contradiction stays. So no trying out, no backtracking. This is why two colours are easy. With **three** colours there are real choices, and the problem becomes so difficult that nobody knows a fast method.

### The outer loop

The third example: the first part 0-1 is fine. The triangle is in another part. Without the loop over all nodes you would miss it. Always the same mistake with graphs.

## Which circles disturb?

Walk in a circle and change the colour at every step. With 4 steps you arrive with the right colour. With 3 with the wrong one.

> Bipartite means: no circle of **odd** length.

So every tree is bipartite, and every grid (the chess board!).

?? A graph is a circle with 6 nodes. Bipartite?
* Yes, an even circle can be coloured alternately
- No, circles are never allowed
- Only if it is directed
= Red, blue, red, blue, red, blue, and the last is a neighbour of the first with another colour.

## Recognising it

"Divide into two groups so that ... not together": enemies, conflicts, opposite. The pairs that dislike each other are the edges. **Both directions**: if A does not like B, the edge also goes from B to A.

What is it good for? With two groups there are special fast algorithms: workers and jobs, students and places (matching). First it must be checked that it is bipartite.

## With DSU it works too

For each node v: all its neighbours belong **together** in the other team. So unite them with each other. If v is ever in the same group as a neighbour: impossible. That is useful when the edges come one by one.

## More colours than necessary: easy again

"Plant gardens with 4 kinds of flowers, neighbours different, each garden has at most 3 neighbours." At most 3 kinds are taken, so one of the 4 is always **free**. Simply go through and take the first free one. No going back. Always count whether there is enough before you start with difficult methods.

## Colour as part of the state

"The shortest way with **alternating** red and blue edges." The same node, reached via red or via blue, is not the same: from there other ways are open. So the state is (node, last colour), and BFS over those. You know that from Dijkstra with changes.

## In which order to practise

1. **Is Graph Bipartite (785)**
2. **Possible Bipartition (886)**
3. **Flower Planting (1042)**
4. **Alternating Colors (1129)**

## What to remember

BFS, neighbours the opposite colour, same colour means impossible. Check all parts. No odd circles. $O(V + E)$.
