Five villages are to get electricity. For each possible cable you know the price. Everyone must be connected, somehow, and it should be as **cheap** as possible. You do not need any circles: if there is a circle, you can leave out one cable and all are still connected. So what remains is a tree. The cheapest one is called the **minimum spanning tree**.

## Kruskal: the cheapest cable first

1. Sort all cables by price.
2. Take one after another, **unless** it closes a circle.
3. Finished after V - 1 cables.

Does it close a circle? That is precisely the question that DSU answers: same boss already?

!viz

By hand: A-C 1, B-D 2, C-B 2, A-B 4, D-E 3, C-E 8.

| Cable | Price | New connection? | Total |
| A-C | 1 | yes | 1 |
| B-D | 2 | yes | 3 |
| C-B | 2 | yes | 5 |
| D-E | 3 | yes | 8 |
| A-B | 4 | no longer looked at, 4 cables are there | |

### Why is that right?

Divide the villages into any two groups. Some cable must connect the groups. Taking the **cheapest** of them is never a mistake: if a best solution uses another one, exchange it, and it will not get more expensive. The exchange argument again.

```cpp
struct DSU {
    vector<int> p;
    DSU(int n) : p(n) { iota(p.begin(), p.end(), 0); }
    int find(int x) { while (p[x] != x) x = p[x] = p[p[x]]; return x; }
    bool unite(int a, int b) { a = find(a); b = find(b); if (a == b) return false; p[a] = b; return true; }
};
int kruskal(int n, vector<array<int, 3>> e) {                   // {price, a, b}
    sort(e.begin(), e.end());
    DSU d(n);
    int sum = 0, used = 0;
    for (auto [w, a, b] : e) if (d.unite(a, b)) { sum += w; used++; }
    return used == n - 1 ? sum : -1;                            // -1: not everyone can be connected
}
int primPoints(const vector<pair<int, int>>& p) {               // every pair is a possible cable
    int n = (int)p.size(), sum = 0;
    vector<int> d(n, INT_MAX); vector<bool> in(n, false);
    d[0] = 0;
    for (int k = 0; k < n; k++) {
        int v = -1;
        for (int i = 0; i < n; i++) if (!in[i] && (v < 0 || d[i] < d[v])) v = i;     // nearest outside
        in[v] = true; sum += d[v];
        for (int i = 0; i < n; i++) if (!in[i]) d[i] = min(d[i], abs(p[i].first - p[v].first) + abs(p[i].second - p[v].second));
    }
    return sum;
}
int main() {
    cout << kruskal(5, {{1, 0, 2}, {2, 1, 3}, {2, 2, 1}, {4, 0, 1}, {3, 3, 4}, {8, 2, 4}}) << " " << kruskal(3, {{1, 0, 1}}) << " ";
    cout << primPoints({{0, 0}, {2, 2}, {3, 10}, {5, 2}, {7, 0}}) << "\n";
}
```
```out
8 -1 20
```

## Prim: let a tree grow

Begin in any village. In each step, connect the **nearest** village that is not yet connected.

It looks like Dijkstra, and the code is nearly the same. The difference is a single thing:

- Dijkstra: distance **from the start**, `d[v] + w`
- Prim: distance **from the tree**, only `w`

If you mix up the two, you get the shortest ways and not the cheapest network. Those are different trees!

## Which one?

| Situation | Take |
| a list of edges | Kruskal, $O(E \log E)$ |
| points, every pair possible | Prim with an array, $O(V^2)$ |

1,000 points have half a million pairs. Kruskal must create and sort all of them. Prim works them out when needed and keeps only 1,000 numbers.

?? A network with 7 nodes. How many edges does the minimum spanning tree have?
* 6
- 7
- 21
= A tree with V nodes always has V - 1 edges.

## Do not forget: is it connected?

If you did not reach V - 1 edges, somebody is without electricity. Then there is no solution.

## The virtual node

"Each village may build its own **power station** (price p) or lay a cable." How do you fit that in? Invent a node 0, "the electricity", and connect it with each village by an edge with price p. Then it is a normal spanning tree. A small invention, and the special case is gone.

## Which edges are indispensable?

Critical: without this edge the network gets more expensive. Test: leave it out, run Kruskal, compare. Pseudo-critical: it **can** be in a best one. Test: force it in, and see whether it stays the same price. For small graphs simply try it.

## In which order to practise

1. **Connect All Points (1584)**: Prim
2. **Connecting Cities (1135)**: Kruskal
3. **Optimize Water Distribution (1168)**: virtual node
4. **Fully Traversable (1579)**
5. **Critical Edges (1489)**

## What to remember

Cheapest first, without circles (DSU). Or let it grow from a node (Prim). V - 1 edges, otherwise not connected. Prim takes the edge, Dijkstra the entire way.
