Cities and roads. People and friendships. Subjects and "you must have done that first". Pages and links. Whenever **things** are connected with **things**, it is a **graph**. The things are called nodes (vertices, V), the connections edges (E).

## Four questions before you begin

1. **Directed** or not? One-way street, or can you drive in both directions?
2. **Weighted** or not? Does each road have a length, or do they all count the same?
3. Can there be **cycles**?
4. Is everything **connected**, or are there islands?

Ask these four in the interview. The answers almost choose the algorithm for you.

## How do you store it?

The usual way: for each node a list of its neighbours, the **adjacency list**.

```cpp
int main() {
    vector<pair<int, int>> roads = {{0, 1}, {0, 2}, {1, 3}, {2, 3}};
    vector<vector<int>> next(4);
    for (auto [a, b] : roads) { next[a].push_back(b); next[b].push_back(a); }
    for (int v = 0; v < 4; v++) { cout << v << ":"; for (int w : next[v]) cout << " " << w; cout << "\n"; }
}
```
```out
0: 1 2
1: 0 3
2: 0 3
3: 1 2
```

No one-way streets, so each road is entered **twice**. This is forgotten very often.

| | List | Matrix |
| Memory | O(V + E) | O(V²) |
| "Is there a road from a to b?" | go through the list | O(1) |
| Good for | few roads, almost always | small and dense |

And a **grid** (labyrinth, islands) is a graph too: each cell is a node, its neighbours are above, below, left, right. You do not have to store anything.

## Two ways to explore

:::
#### BFS: like a wave
You throw a stone into the water. First everything at distance 1, then 2, then 3. With a **queue**. Finds the **shortest** way, if all roads count the same.
#### DFS: like in a maze
Always go on, as deep as possible. Dead end? Back to the last crossing. With a **stack** or recursion. Good for cycles, islands, orders.
:::

!viz

Both visit every node once and look at every road once (or twice): **O(V + E)**.

```cpp
int main() {
    vector<vector<int>> next = {{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}};
    vector<int> dist(5, -1);
    queue<int> q;
    q.push(0);
    dist[0] = 0;
    while (!q.empty()) {
        int v = q.front(); q.pop();
        for (int w : next[v]) if (dist[w] == -1) { dist[w] = dist[v] + 1; q.push(w); }
    }
    for (int d : dist) cout << d << " ";
    cout << "\n";
}
```
```out
0 1 1 2 3 
```

`dist[w] == -1` means: never seen. Without this mark you would run in circles for ever.

> Mark when you put it **in** the queue, not when you take it out.

Otherwise the same node lands in the queue many times.

And if there are islands: a loop over **all** nodes, and start from each one that is still unvisited. The number of starts is the number of islands.

## Which algorithm?

| Question | Take |
| shortest way, all roads the same | BFS |
| shortest way with lengths | Dijkstra |
| lengths can be negative | Bellman-Ford |
| "first this, then that" | topological sort |
| connect all as cheaply as possible | Kruskal or Prim |
| do these two belong together? | Union-Find |

?? You look for the smallest number of moves of a knight on a chessboard. What do you take?
* BFS
- DFS
- Dijkstra
= Every move counts the same. The first time the wave reaches the square is the shortest way.

## The art: seeing the graph

Often the word "graph" does not appear at all. "Turn one word into another, one letter at a time." The words are nodes, and there is a road if only one letter differs. Ask: what is a **state**, and how do I get from one to the next?

## Simply remember

- Directed? Weighted? Cycles? Connected?
- BFS: wave, queue, shortest way. DFS: maze, stack.
- O(V + E), and mark when putting in.
