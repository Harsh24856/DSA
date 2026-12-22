An ordinary tree has no order. In a **search tree** a promise holds: everything left of me is smaller, everything right of me is larger. Not only my child, but **everything** below. With this promise, one comparison tells you in which half you have to search, and the other half you may forget.

## Searching

Do you look for 7? The root is 8: smaller, go left. There 3: larger, go right. 6: right. 7: found. You did not see half of the tree.

!viz

As many steps as the tree is high. For a balanced one $\log n$. But if you insert 1, 2, 3, 4, 5 in this order, you get a **chain** and $O(n)$. That is why databases use trees that balance themselves.

## Is it a search tree?

The obvious check: left child smaller, right child larger. **Wrong!**

```text
      5
     / \
    3   8
       / \
      4   9
```

8 is larger than 4: fine. But the 4 stands to the right of the 5, and is smaller. Nobody noticed.

> The promise is not between parent and child, but between me and **everyone** below me.

So give limits along. The root may be anything. To the left: everything up to me. To the right: everything from me.

```cpp
struct Node { int val; Node *left, *right; Node(int v, Node* l = nullptr, Node* r = nullptr) : val(v), left(l), right(r) {} };
bool valid(Node* n, long long lo, long long hi) {
    return !n || (lo < n->val && n->val < hi && valid(n->left, lo, n->val) && valid(n->right, n->val, hi));
}
void kth(Node* n, int& k, int& ans) {
    if (!n || k <= 0) return;
    kth(n->left, k, ans);
    if (--k == 0) ans = n->val;
    kth(n->right, k, ans);
}
Node* erase(Node* n, int x) {
    if (!n) return nullptr;
    if (x < n->val) n->left = erase(n->left, x);
    else if (x > n->val) n->right = erase(n->right, x);
    else {
        if (!n->left) return n->right;                 // none or one child
        if (!n->right) return n->left;
        Node* s = n->right;
        while (s->left) s = s->left;                   // the next larger one
        n->val = s->val;
        n->right = erase(n->right, s->val);
    }
    return n;
}
void in(Node* n) { if (!n) return; in(n->left); cout << n->val << " "; in(n->right); }
int main() {
    Node* bad = new Node(5, new Node(3), new Node(8, new Node(4), new Node(9)));
    Node* t = new Node(8, new Node(3, new Node(1), new Node(6, new Node(4), new Node(7))), new Node(10));
    int k = 3, ans = 0;
    kth(t, k, ans);
    cout << valid(bad, LLONG_MIN, LLONG_MAX) << valid(t, LLONG_MIN, LLONG_MAX) << " " << ans << " | ";
    in(erase(t, 3)); cout << "\n";
}
```
```out
01 4 | 1 4 6 7 8 10 
```

The limits are `long long`, since a node can contain INT_MAX itself.

## The secret weapon: inorder is sorted

Left, me, right: in a search tree that is **ascending**. So many questions become questions about a sorted list:

| Question | Inorder says |
| k-th smallest | the k-th that comes |
| Is it valid? | does it really only grow? |
| Smallest difference | always neighbours |
| Two nodes swapped | where does it fall? |
| Two with sum x | two pointers |

When you see "BST" in a question and no idea comes: think of the sorted list.

## Deleting: three cases

- No child: away.
- One child: it moves up.
- **Two** children: who may stand there, so that the promise still holds? The next larger one: the smallest in the right tree. Copy its value, and delete **it**. It has no left child, so this is easy.

## The common ancestor

In a search tree without searching: both smaller than me? Go left. Both larger? Right. Otherwise the ways part here: it is me. $O(h)$.

?? You insert the numbers 1 to 1000 in ascending order into an empty BST. How high does it get?
* 1000
- 10
- 500
= Every new number goes to the right end, so it is a chain.

## In which order to practise

1. **Search and Insert (701)**
2. **Validate (98)**
3. **Kth Smallest (230)**
4. **LCA in BST (235)**
5. **Delete Node (450)**
6. **BST Iterator (173)**

## What to remember

One comparison, one half gone: $O(h)$. Check with limits, not with children. Inorder is sorted.
