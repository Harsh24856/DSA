A box of oranges, some are rotten. Every minute a rotten one infects its neighbours. When are all rotten? If there is **one** rotten one: BFS from it. And if there are three? BFS from each and then the minimum? Three times the work. But they rot **at the same time**. So throw three stones into the water at once and watch the rings.

## Start with everybody

The only difference to BFS: at the beginning not one is in the queue but **all** sources, each with distance 0.

The rings grow together. Where two meet, the nearer one has already been there. So each cell is labelled exactly once, by its nearest source.

!viz

```cpp
int D[5] = {0, 1, 0, -1, 0};
int rotting(vector<vector<int>> g) {
    int R = (int)g.size(), C = (int)g[0].size(), fresh = 0, minutes = 0;
    queue<pair<int, int>> q;
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) { if (g[r][c] == 2) q.push({r, c}); fresh += g[r][c] == 1; }
    while (!q.empty() && fresh) {
        minutes++;
        for (int n = (int)q.size(); n--;) {
            auto [r, c] = q.front(); q.pop();
            for (int k = 0; k < 4; k++) {
                int a = r + D[k], b = c + D[k + 1];
                if (a < 0 || b < 0 || a == R || b == C || g[a][b] != 1) continue;
                g[a][b] = 2; fresh--; q.push({a, b});
            }
        }
    }
    return fresh ? -1 : minutes;
}
vector<vector<int>> toZero(const vector<vector<int>>& g) {            // distance to the nearest 0
    int R = (int)g.size(), C = (int)g[0].size();
    vector<vector<int>> d(R, vector<int>(C, -1));
    queue<pair<int, int>> q;
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) if (!g[r][c]) { d[r][c] = 0; q.push({r, c}); }
    while (!q.empty()) {
        auto [r, c] = q.front(); q.pop();
        for (int k = 0; k < 4; k++) {
            int a = r + D[k], b = c + D[k + 1];
            if (a < 0 || b < 0 || a == R || b == C || d[a][b] >= 0) continue;
            d[a][b] = d[r][c] + 1; q.push({a, b});
        }
    }
    return d;
}
int main() {
    cout << rotting({{2, 1, 1}, {1, 1, 0}, {0, 1, 1}}) << " " << rotting({{2, 1, 1}, {0, 1, 1}, {1, 0, 1}}) << " " << rotting({{0, 2}}) << "\n";
    for (auto& row : toZero({{0, 0, 0}, {0, 1, 0}, {1, 1, 1}})) { for (int x : row) cout << x << " "; cout << "\n"; }
}
```
```out
4 -1 0
0 0 0 
0 1 0 
1 2 1 
```

By hand, the first box:

| Minute | Newly rotten | Still fresh |
| 0 | | 6 |
| 1 | two next to the 2 | 4 |
| 2 | two | 2 |
| 3 | one | 1 |
| 4 | one | 0 |

### Why count the fresh ones?

Two reasons. At the end you know at once whether some were never reached (-1). And the loop stops exactly when none is left. Without that, one empty round is counted at the end, and the answer is one too large.

"No fresh ones at all" gives 0. Test this case.

## Turn the question around

"For **every** 1, the distance to the nearest 0." The first idea: from every 1 a BFS. With 10,000 ones that is 10,000 walks.

Turned around: start from all the **zeros**. One walk, and each 1 is told how far it is.

> "Everyone to the nearest X"? Start from all the X.

That is the most important sentence of this lesson. Whoever needs the answer is not the source. The **goal** is the source.

## Why is it right?

Imagine an additional node, "the origin", connected to each source by an edge of length 0. Then it is a normal BFS from one node. So everything you know about BFS holds. The virtual node, as with the power stations.

?? 5 fire stations in a 1,000 × 1,000 city. How many cells do you visit to find the distance to the nearest station for every house?
* About a million, once each
- 5 million
- 5
= All five start together, and each cell is taken by the nearest station only.

## With different speeds?

Sources that begin at different times or cells with different costs: then the rings are no longer even. Take Dijkstra and put all the sources into the heap at the beginning. The same idea.

## In which order to practise

1. **Rotting Oranges (994)**
2. **01 Matrix (542)**
3. **Walls and Gates (286)**
4. **As Far from Land as Possible (1162)**
5. **Pacific Atlantic (417)**

## What to remember

All sources into the queue at the start, distance 0. Start from the goal, not from those who ask. One walk: $O(R \cdot C)$.
