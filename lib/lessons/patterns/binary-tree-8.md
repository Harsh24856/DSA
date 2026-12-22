"Who is the ancestor of node 7, **13** generations up?" You can go 13 times to the parent. But with 100,000 questions and a deep tree? Do you remember how we calculated $3^{13}$? Not in steps of one, but in leaps of 8, 4 and 1. We do exactly the same upwards in the tree.

## Leaps instead of steps

13 = 8 + 4 + 1. If every node knows its ancestor at the distances 1, 2, 4, 8, 16, three leaps are enough.

And how do we fill this table? My ancestor at distance 8 is: the ancestor at distance 4 **of my ancestor at distance 4**.

$$ \text{up}[j][v] = \text{up}[j-1][\; \text{up}[j-1][v] \;] $$

Level by level, each made from the last. $\log n$ levels, n nodes.

!viz

```cpp
struct Lift {
    int L = 1; vector<vector<int>> up; vector<int> depth;
    Lift(const vector<int>& parent) : depth(parent.size(), 0) {       // parent[0] = 0, parents come first
        int n = (int)parent.size();
        while ((1 << L) < n) L++;
        up.assign(L, parent);
        for (int v = 1; v < n; v++) depth[v] = depth[parent[v]] + 1;
        for (int j = 1; j < L; j++) for (int v = 0; v < n; v++) up[j][v] = up[j - 1][up[j - 1][v]];
    }
    int kth(int v, int k) const {
        if (k > depth[v]) return -1;
        for (int j = 0; j < L; j++) if (k >> j & 1) v = up[j][v];
        return v;
    }
    int lca(int a, int b) const {
        if (depth[a] < depth[b]) swap(a, b);
        a = kth(a, depth[a] - depth[b]);                              // same height
        if (a == b) return a;
        for (int j = L - 1; j >= 0; j--)
            if (up[j][a] != up[j][b]) { a = up[j][a]; b = up[j][b]; } // only while they differ
        return up[0][a];
    }
};
int main() {
    //          0  1  2  3  4  5  6  7
    Lift t({0, 0, 0, 1, 1, 2, 3, 6});
    cout << t.kth(7, 3) << " " << t.kth(7, 9) << " " << t.lca(7, 4) << " " << t.lca(7, 5) << " " << t.lca(6, 7) << "\n";
}
```
```out
1 -1 1 0 6
```

The tree: 0 has the children 1 and 2, 1 has 3 and 4, 2 has 5, 3 has 6, 6 has 7. From 7 three up: 6, 3, **1**.

## The common ancestor in log n

1. Bring both to the **same height**. The deeper one leaps by the difference.
2. Are they the same now? Then it is this one.
3. Leap up **together**, the largest leaps first, but only if they do **not** land on the same node.
4. Now they stand directly **below** the meeting point. One step more.

### Why only while they differ?

If both land on the same node, it is **a** common ancestor, but perhaps not the lowest: you may have leapt over it. So do not take the leap, and try a smaller one. At the end you stand as high as possible, but still separate.

It is a binary search for the last place where they differ.

## Is it worth it?

| | Preparation | Per question |
| simple walking | none | $O(n)$ |
| binary lifting | $O(n \log n)$ | $O(\log n)$ |

For **one** question take the simple solution with five lines. For 100,000 questions take this. The number of questions decides, so ask for it.

?? Node at depth 20, you ask for the 11th ancestor. Which leaps do you make?
* 1, 2 and 8
- 11 times 1
- 10 and 1
= 11 is 1011 in binary: 1 + 2 + 8.

## More than ancestors

You can store something with each leap: the **largest** edge on the way, or the sum. Then you can answer "what is the most expensive road between a and b?" in log n too.

And it does not have to be a tree. Wherever everyone has exactly **one** follower ("after one game you go to field f(x), where are you after a billion games?") the same table works.

## In which order to practise

1. **LCA (236)** simple
2. **Kth Ancestor (1483)**: exactly this
3. **Minimum Edge Weight Equilibrium (2846)**: with counts per leap

## What to remember

Table with leaps of 1, 2, 4, 8. k in binary says which ones. LCA: same height, then together as long as they differ, then one more. For few questions too much, for many the right thing.
