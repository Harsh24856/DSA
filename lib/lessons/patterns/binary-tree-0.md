A family tree, turned upside down: at the top one ancestor, below the children, below them their children. In a **binary tree** everybody has at most **two** children, left and right. And the most beautiful thing about it: every child is itself the ancestor of a smaller tree.

## The words

| Word | Meaning |
| Root | the topmost |
| Leaf | has no children |
| Depth | how many steps from the root down to here |
| Height | how many steps from here down to the deepest leaf |
| Subtree | a node with everything below it |

With the height, ask whether **edges** or **nodes** are counted. Books disagree.

## Think recursively

Because a tree consists of smaller trees, almost every solution looks the same:

1. Empty tree? Give the simple answer.
2. Ask the left subtree. Ask the right subtree.
3. Make your own answer out of the two.

```cpp
struct Node { int val; Node* left = nullptr; Node* right = nullptr; };
int height(Node* t) {
    if (!t) return 0;
    return 1 + max(height(t->left), height(t->right));
}
int sum(Node* t) { return t ? t->val + sum(t->left) + sum(t->right) : 0; }
int main() {
    Node d{4}, b{2, &d}, c{3}, a{1, &b, &c};
    cout << height(&a) << " " << sum(&a) << "\n";
}
```
```out
3 10
```

"How high am I? One higher than the higher one of my two children." You only have to write this one sentence.

> Ask left, ask right, combine.

## Four ways to walk around

| Order | Sequence | For |
| Preorder | **node**, left, right | copying, saving |
| Inorder | left, **node**, right | sorted, with a search tree |
| Postorder | left, right, **node** | when the children must be done first: height, deleting |
| Level order | row by row | shortest way, with a queue |

The names say only **when** the node itself has its turn: before (pre), in the middle (in), after (post).

Each costs O(n), because everybody is visited once.

## The search tree (BST)

One additional rule: everything **left** is smaller, everything **right** is larger. For each node!

Now searching is like guessing a number: too small? Then right. Half of the tree falls away.

!viz

- Search, insert, delete: O(h), where h is the height.
- With a nicely spread tree, h is about log n. A million nodes, 20 steps.
- If you insert sorted numbers 1, 2, 3, 4, everybody becomes the right child. The tree is a **chain**, h = n.

So never say "BST is O(log n)" without the word **balanced**. AVL and red-black trees (behind `map` and `TreeMap`) turn themselves so that they stay flat.

### The trap: is it a search tree?

It is not enough that every node fits its two children. A 12 far down in the left part of a 10 is wrong, even if its parent is happy with it. Everybody must fit **all** their ancestors. So give down a permitted range: left of 10 only below 10.

### Deleting

- No child: simply away.
- One child: the child moves up.
- Two children: take the smallest from the right part, put it in the place, and delete it there.

?? Which walk gives the numbers of a search tree in sorted order?
* Inorder
- Preorder
- Level order
= First everything smaller, then the node, then everything larger.

## Simply remember

- Empty tree first, then left, right, combine.
- Pre, in, post: when is the node's turn?
- BST: O(height), and the height can be n.
