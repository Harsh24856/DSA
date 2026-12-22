You know trees. A graph is the same thing without manners: a node may have **any** neighbours, and you can walk in circles. Your friends know each other. Roads lead back. So the walk through a tree needs only one addition: a note saying where you have **already been**. Without it you run round and round for ever.

## A graph as a list

For each node: who are its neighbours? That is the **adjacency list**.

```text
A: B, C       D: B
B: A, D, C    E: F
C: A, B       F: E
```

Usually the question gives you the **edges**, for example `[[0,1],[1,2]]`. The first step of nearly every graph question is therefore: build the list. For undirected edges in **both** directions.

## DFS: go deep first

1. Arrive at a node. Note: seen.
2. For each neighbour that has not been seen: go there, and only return when everything behind it is finished.

Like in a maze: always straight ahead until nothing goes on, then back to the last crossing.

!viz

```cpp
struct Graph {
    vector<vector<int>> g; vector<bool> seen;
    Graph(int n, const vector<pair<int, int>>& e) : g(n), seen(n, false) { for (auto [a, b] : e) { g[a].push_back(b); g[b].push_back(a); } }
    void dfs(int v, vector<int>& order) {
        seen[v] = true;
        order.push_back(v);
        for (int u : g[v]) if (!seen[u]) dfs(u, order);
    }
    bool cycle(int v, int parent) {
        seen[v] = true;
        for (int u : g[v]) {
            if (u == parent) continue;
            if (seen[u] || cycle(u, v)) return true;
        }
        return false;
    }
};
int main() {
    //                0=A 1=B 2=C 3=D 4=E 5=F
    Graph G(6, {{0, 1}, {0, 2}, {1, 2}, {1, 3}, {4, 5}});
    int groups = 0;
    for (int v = 0; v < 6; v++) if (!G.seen[v]) {
        vector<int> order; G.dfs(v, order); groups++;
        for (int x : order) cout << char('A' + x); cout << " ";
    }
    cout << groups << " groups, ";
    cout << Graph(6, {{0, 1}, {0, 2}, {1, 2}, {1, 3}, {4, 5}}).cycle(0, -1) << Graph(3, {{0, 1}, {1, 2}}).cycle(0, -1) << "\n";
}
```
```out
ABCD EF 2 groups, 10
```

By hand from A: B is new, go. From B: A has been seen, C is new, go. From C: A and B seen, back. From B: D is new, go, back. Order A B C D.

### Why the loop over all nodes?

From A you never get to E. A graph can consist of several **pieces**. So: for each node that nobody has seen, start again. And how often you start is the **number of pieces**. That alone solves a dozen questions.

### Mark on arriving

Mark it as the **first** thing, before the neighbours. If you mark it when leaving, two nodes send each other back and forth for ever.

## Is there a circle?

If I find a neighbour that has been seen already, I have run in a circle. With one exception: **where I came from**. A and B are connected, so from B you see A. That is not a circle but the same road back. Therefore the `parent`.

(For **directed** graphs this does not hold. There it needs three colours: new, in progress, finished. A circle is an arrow to somebody "in progress".)

## What does it cost?

Each node once, each edge twice: $O(V + E)$. Memory: seen and the call stack, $O(V)$. With 100,000 nodes in a chain, recursion can overflow. Then use your own stack.

> DFS answers: Can I get there? What belongs together? Is there a circle? It does **not** answer: what is the shortest way?

?? A graph has 10 nodes and no edges. How many times does the outer loop start a DFS?
* 10
- 1
- 0
= Each node is a piece of its own.

## Copying a graph

"Make a copy with new nodes." The difficulty is circles: A knows B, B knows A. So use a map from **old to new**. Create the copy and **enter it into the map**, and only then visit the neighbours. If you come back to A, its copy is already there.

## In which order to practise

1. **Flood Fill (733)**
2. **Keys and Rooms (841)**
3. **Number of Islands (200)**
4. **Max Area of Island (695)**
5. **Surrounded Regions (130)**: begin at the edge
6. **Clone Graph (133)**

## What to remember

Build the list, mark on arriving, go deep. Outer loop for several pieces. Exclude the parent for circles. $O(V + E)$.
