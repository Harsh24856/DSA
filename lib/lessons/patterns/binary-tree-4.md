"Is there a way from the root to a leaf with the sum 22?" Here the information runs in the other direction. Until now the children reported to the parent. Now the **parent gives something to the child**: "You need only 17 more." This lesson shows both directions, and one question in which they come together.

## Downwards: what is still missing

Target 22, the root has 5. Then both children need 17. The left one has 4, its child needs 13. And so on. At a **leaf**: does it fit exactly?

$$ \text{rest for the child} = \text{rest} - \text{my value} $$

### Only a leaf counts

The most common mistake: "`if (!n) return rest == 0`". A node with only a left child has an **empty** place on the right. That is not the end of a way! Ask: no left **and** no right child.

## All ways: choose, go on, undo

If you need the ways themselves, carry a list along. Put me on it, go to the children, **take me off again**. It is backtracking on a tree.

```cpp
struct Node { int val; Node *left, *right; Node(int v, Node* l = nullptr, Node* r = nullptr) : val(v), left(l), right(r) {} };
void paths(Node* n, int rest, vector<int>& path) {
    if (!n) return;
    path.push_back(n->val);
    if (!n->left && !n->right && rest == n->val) { for (int x : path) cout << x << " "; cout << "| "; }
    paths(n->left, rest - n->val, path);
    paths(n->right, rest - n->val, path);
    path.pop_back();
}
Node* lca(Node* n, int p, int q) {
    if (!n || n->val == p || n->val == q) return n;
    Node *l = lca(n->left, p, q), *r = lca(n->right, p, q);
    if (l && r) return n;                        // one on each side: it is me
    return l ? l : r;                            // pass on what was found
}
int main() {
    Node* t = new Node(3, new Node(5, new Node(6), new Node(2, new Node(7), new Node(4))), new Node(1, new Node(0), new Node(8)));
    vector<int> path;
    paths(t, 14, path); paths(t, 12, path);
    cout << "\n" << lca(t, 7, 4)->val << " " << lca(t, 6, 8)->val << " " << lca(t, 5, 4)->val << "\n";
}
```
```out
3 5 6 | 3 5 2 4 | 3 1 8 | 
2 3 5
```

The first line shows two ways with the sum 14 (3 + 5 + 6 and 3 + 5 + 2 + 4), and one with the sum 12 (3 + 1 + 8).

## The lowest common ancestor

7 and 4: who is their **lowest** common boss? This question is asked constantly, and the solution has five lines.

Each node asks both sides: "Have you found one of the two?"

- **Both** say yes: then they are in different parts, and I am the point where they meet. It is me.
- Only one says yes: pass it on.
- Nobody: nothing.

!viz

### And if one is the boss of the other?

5 and 4: the 4 lies below the 5. The function returns at the 5 at once, without looking further. Is that right? Yes. If the 4 is somewhere else, the other side will report. If it is not, it must be below the 5, and then 5 is the answer.

(That assumes that both are in the tree. Ask. If not, you must count what you have found.)

?? You look for the ancestor of 6 and 8. What does the left side of the root report?
* The node 6
- The node 5
- Nothing
= On the left only the 6 was found, so node 5 passes it on. The right side reports the 8, and so the root 3 is the answer.

## A way anywhere with sum k

Not only from the root. Do you remember "Subarray sum equals k"? The way from the root to me **is** an array. So prefix sums with a map. Only: on returning, remove your own prefix, since for the other branch it does not count.

## All nodes at distance k

From a node you also have to go **upwards**. A tree cannot do that. So first note the parent of each node (one walk), then it is a normal graph: BFS from the target, k rounds.

> If you have to go up in a tree: note the parents, and see it as a graph.

## In which order to practise

1. **Path Sum (112)**
2. **Binary Tree Paths (257)**
3. **Path Sum II (113)**
4. **LCA (236)**
5. **Path Sum III (437)**

## What to remember

Down: give the rest along, check at the leaf. Up: report what was found. LCA: both sides report, so it is me. $O(n)$.
