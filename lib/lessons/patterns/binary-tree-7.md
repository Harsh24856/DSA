"For **every** node: how far is it to all the others together?" For one node it is a simple walk, $O(n)$. For all of them n walks, $O(n^2)$. But if you know the answer for the parent, the answer for the child is only a small step away. This idea is called **rerooting**. First, though, something easier.

## DP on a tree: two answers per node

A thief in a tree of houses may not rob two directly connected ones. How much can he get?

The template from before, only that each node now reports **two** numbers:

- `with`: the best if I am robbed. Then the children may not be.
- `without`: the best if I am not. Then the children may, but do not have to.

$$ \text{with} = v + l_{without} + r_{without} \qquad\qquad \text{without} = \max(l) + \max(r) $$

> If one number is not enough to decide above, report more.

## Rerooting: move one step

Sum of the distances from the root 0. Now go to a child c. What changes?

- Everyone **below c** comes 1 nearer. There are `size[c]`.
- Everyone else gets 1 farther away: `n - size[c]`.

$$ \text{ans}[c] = \text{ans}[p] - \text{size}[c] + (n - \text{size}[c]) $$

That is all! One subtraction and one addition.

!viz

So two walks:

1. From below upwards: the size of every part, and the answer for the root.
2. From above downwards: from the parent to the child with the formula.

```cpp
struct Tree {
    int n; vector<vector<int>> g; vector<int> size; vector<long long> ans;
    Tree(int n, vector<pair<int, int>> e) : n(n), g(n), size(n, 1), ans(n, 0) { for (auto [a, b] : e) { g[a].push_back(b); g[b].push_back(a); } }
    void up(int v, int p, int depth) {
        ans[0] += depth;
        for (int c : g[v]) if (c != p) { up(c, v, depth + 1); size[v] += size[c]; }
    }
    void down(int v, int p) {
        for (int c : g[v]) if (c != p) { ans[c] = ans[v] - size[c] + (n - size[c]); down(c, v); }
    }
};
struct Node { int val; Node *left = nullptr, *right = nullptr; };
pair<int, int> rob(Node* n) {                       // {with, without}
    if (!n) return {0, 0};
    auto [lw, lo] = rob(n->left);
    auto [rw, ro] = rob(n->right);
    return {n->val + lo + ro, max(lw, lo) + max(rw, ro)};
}
int main() {
    Tree t(6, {{0, 1}, {0, 2}, {2, 3}, {2, 4}, {2, 5}});
    t.up(0, -1, 0); t.down(0, -1);
    for (long long x : t.ans) cout << x << " ";
    Node a{3}, b{1}, c{2, nullptr, &a}, d{3, nullptr, &b}, r{3, &c, &d};
    auto [w, o] = rob(&r);
    cout << "| " << max(w, o) << "\n";
}
```
```out
8 12 6 10 10 10 | 7
```

By hand: root 0 has the distances 1, 1, 2, 2, 2: 1 + 1 + 2 + 2 + 2 = 8. Node 2 has itself and three children below it: size 4. So 8 - 4 + 2 = 6. Check: from 2 to 0, 3, 4, 5 it is 1 each, to 1 it is 2: 4 + 2 = 6. Right.

### In a graph instead of a tree with left and right

Here the tree is a list of edges. There is no "above". So always carry the **parent** along, and do not go back to it. That replaces "visited".

?? 10 nodes, the answer of the parent is 25, and the child has 3 nodes in its part (itself included). What is its answer?
* 29
- 25
- 22
= 25 - 3 + 7 = 29. Three come nearer, seven get farther away.

## If it is not a sum but a maximum

"The largest distance from every node." A maximum you cannot subtract. So remember the **two best** children. If you go to the best one, take the second best for the rest. That is a standard trick.

"Which root makes the tree lowest?" There is something prettier: remove all leaves again and again, layer by layer. The last one or two are the middle.

## In which order to practise

1. **Diameter (543)**
2. **House Robber III (337)**
3. **Minimum Height Trees (310)**
4. **Sum of Distances in Tree (834)**: the original

## What to remember

Report several numbers if one is not enough. For "for every node": first from below, then from above with a small correction. $O(n)$ instead of $O(n^2)$. With deep trees watch the stack.
