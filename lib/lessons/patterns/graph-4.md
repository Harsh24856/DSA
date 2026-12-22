New friendships are formed one after another. In between somebody asks: "Do Ana and Tom belong to the same group?" You could start a DFS for each question. But the graph grows all the time, and you would start again from zero each time. A cleverer way: every group has a **boss**. Two belong together if they have the same boss.

## Two operations

- **find(x):** who is the boss of x? Go upwards until somebody is their own boss.
- **union(a, b):** find both bosses. Different? Then one becomes the boss of the other.

At the beginning everyone is their own boss.

!viz

By hand, with A B C D:

| Do | Boss of A | B | C | D | Groups |
| start | A | B | C | D | 4 |
| union(A, B) | A | A | C | D | 3 |
| union(C, D) | A | A | C | C | 2 |
| union(B, D) | A | A | A | C | 1 |

In the last step the boss of B is A, the boss of D is C. So C now stands under A. D still points to C, but going up C leads to A. Right.

## Two small tricks, and it is practically O(1)

**Shorten the way:** on the way up, hang everyone directly onto somebody higher. The next question is then faster.

**Small under large:** the smaller group goes under the larger. So the way never becomes long.

```cpp
struct DSU {
    vector<int> p, size; int groups;
    DSU(int n) : p(n), size(n, 1), groups(n) { iota(p.begin(), p.end(), 0); }
    int find(int x) { while (p[x] != x) x = p[x] = p[p[x]]; return x; }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;                    // already together
        if (size[a] < size[b]) swap(a, b);
        p[b] = a; size[a] += size[b]; groups--;
        return true;
    }
};
int main() {
    DSU d(6);
    for (auto [a, b] : vector<pair<int, int>>{{1, 3}, {0, 1}, {0, 2}, {4, 5}}) d.unite(a, b);
    cout << d.groups << " " << (d.find(2) == d.find(3)) << (d.find(2) == d.find(4)) << " ";

    DSU t(4);                                        // which edge closes a circle?
    for (auto [a, b] : vector<pair<int, int>>{{0, 1}, {1, 2}, {2, 0}, {2, 3}}) if (!t.unite(a, b)) cout << a << "-" << b;
    cout << "\n";
}
```
```out
2 10 2-0
```

| Line | What it does |
| `iota` | everyone is their own boss |
| `p[x] = p[p[x]]` | hang onto the grandparent, shorten the way |
| `a == b` | same boss: nothing to do |
| `groups--` | two groups became one |

### The most common mistake

`p[b] = a` **without** find. Then you only hang the one node over, and tear it out of its group. Always connect the **bosses**.

## An edge too many

If `unite` answers `false`, the two were already connected. So this edge closes a **circle**. "Redundant Connection" is finished with that. And a tree with n nodes is: n - 1 edges, and every `unite` true.

> DSU answers: same group? How many groups? Does this edge close a circle? All while the graph **grows**.

## DFS or DSU?

:::
#### DFS
The graph is there, once.

You need ways or an order.
#### DSU
Edges arrive one by one.

Only "together or not" matters.
:::

DSU cannot **separate**. If edges are removed, read the story backwards: from the end, removing becomes adding.

?? 8 nodes, 5 edges, none of them closes a circle. How many groups?
* 3
- 5
- 8
= Each edge that connects two different groups makes it one less: 8 - 5 = 3.

## What are the nodes?

This is the real question in harder problems.

- **Accounts Merge:** two accounts with a common mail address belong together. Map: mail to account, then unite.
- **Equations:** `a==b`, `b!=c`. First unite all the `==`, then check all the `!=`.
- **Stones in the same row or column:** unite rows and columns, not stones. Each stone connects one row with one column.

## In which order to practise

1. **Number of Provinces (547)**
2. **Redundant Connection (684)**
3. **Equality Equations (990)**
4. **Accounts Merge (721)**
5. **Most Stones Removed (947)**

## What to remember

Same boss = same group. Connect the bosses. Shorten ways, small under large. $O(\alpha(n))$ per operation: never more than about 4.
