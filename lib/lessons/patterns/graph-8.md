A map of 0 (water) and 1 (land). How many islands are there? No nodes in sight, no edges. But every cell has neighbours: up, down, left, right. So it **is** a graph, and it does not even need a list. You can calculate the neighbours. Half of all graph questions in interviews are grids like this.

## Translate

| Graph | Grid |
| node | cell (r, c) |
| neighbours | 4 (or 8) around it |
| seen | mark in the grid |
| V, E | R × C, about 4 × R × C |

Neighbours with a small table and one loop. Never four copied `if`:

```text
int D[5] = {0, 1, 0, -1, 0};
for (int k = 0; k < 4; k++) { int nr = r + D[k], nc = c + D[k + 1]; ... }
```

## Counting islands

Walk over all the cells. If you find land that nobody has seen: a new island. Then sink the **whole** island, so that you do not count it again.

!viz

```cpp
using Grid = vector<string>;
int D[5] = {0, 1, 0, -1, 0};
void sink(Grid& g, int r, int c) {
    if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size() || g[r][c] != '1') return;
    g[r][c] = '0';
    for (int k = 0; k < 4; k++) sink(g, r + D[k], c + D[k + 1]);
}
int islands(Grid g) {
    int count = 0;
    for (int r = 0; r < (int)g.size(); r++) for (int c = 0; c < (int)g[0].size(); c++) if (g[r][c] == '1') { count++; sink(g, r, c); }
    return count;
}
int shortest(Grid g) {                                     // 8 directions, 0 is free
    int n = (int)g.size();
    if (g[0][0] == '1' || g[n - 1][n - 1] == '1') return -1;
    queue<array<int, 3>> q;
    q.push({0, 0, 1}); g[0][0] = '1';
    while (!q.empty()) {
        auto [r, c, d] = q.front(); q.pop();
        if (r == n - 1 && c == n - 1) return d;
        for (int a = r - 1; a <= r + 1; a++) for (int b = c - 1; b <= c + 1; b++)
            if (a >= 0 && b >= 0 && a < n && b < n && g[a][b] == '0') { g[a][b] = '1'; q.push({a, b, d + 1}); }
    }
    return -1;
}
int main() {
    cout << islands({"11000", "11000", "00100", "00011"}) << " " << shortest({"000", "110", "110"}) << " " << shortest({"01", "10"}) << "\n";
}
```
```out
3 4 2
```

### All checks at the top

`sink` checks **itself** whether the cell is valid. So you call it for all four without thinking. First the borders, **then** the access `g[r][c]`. The other way round it crashes.

### Am I allowed to change the grid?

It saves the extra memory. But ask: "May I change the input?" In the program it is a copy. Otherwise a `seen` array.

## The trick with the edge

**Surrounded regions:** "Turn all O that are completely enclosed into X." How do you find out whether a region is enclosed? Difficult. Turn it around: which are **not**? Those that reach the edge. So start from all the O **on the edge** and mark them as safe. All others are enclosed.

**Pacific and Atlantic:** "From which cells does water flow into both oceans?" From each cell: slow. From the oceans **upwards**: two walks, then the cells that are in both.

> If it is difficult from the inside, start from the edge.

## DFS or BFS?

- What belongs together, how large? Any of them.
- **Fewest** steps? BFS.

In the program `shortest` goes diagonally too. Therefore two loops from -1 to +1.

?? How many cells does counting the islands in a 100 × 100 grid look at?
* About 10,000 cells, each with 4 neighbours
- 10,000 squared
- Only the islands
= Every land cell is sunk once, so the total is proportional to the number of cells.

## Cell as one number

For a set or an array: `r * C + c`. And back: r = x / C, c = x % C. With this you can also use DSU on grids.

## Word Search: with going back

"Is the word in the grid?" Here you must **release** a cell again after returning, since another way may use it. With islands not. The difference: are you looking for **what belongs together** (mark for ever) or for **one of many ways** (choose, go on, undo)?

## In which order to practise

1. **Island Perimeter (463)**
2. **Number of Islands (200)**
3. **Shortest Path in Binary Matrix (1091)**
4. **Surrounded Regions (130)**
5. **Pacific Atlantic (417)**
6. **Word Search (79)**

## What to remember

Cell = node, neighbours with a direction table. First the borders, then the access. Start from the edge if the inside is difficult. $O(R \cdot C)$.
