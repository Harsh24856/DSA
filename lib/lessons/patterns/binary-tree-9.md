Inorder needs a stack, either your own or that of the recursion. Why, really? Because you go down to the left and later must find your way **back** up. "And now without a stack, $O(1)$ memory." Then we need something else to find back: a **thread** that we lay out in the tree itself, and afterwards wind up again.

## Where does the thread go?

You stand on 4 and want to go left. When will you come back? When the whole left side is finished. And who is the last one there in inorder? The one **furthest to the right** in the left tree: the 3. This is the **predecessor** of 4.

And the 3 has no right child: there is a free place! Hang the thread there: 3 → 4.

Later, when you have finished the 3 and go right, you land on the 4 by yourself. No stack.

## The algorithm

You stand on `cur`:

1. No left child: write `cur` down, go right.
2. Otherwise look for the predecessor.
   - Its right place is **empty**: lay the thread, go left. (First visit.)
   - The thread is **already there**: so I have come back. Remove it, write `cur` down, go right. (Second visit.)

!viz

```cpp
struct Node { int val; Node *left = nullptr, *right = nullptr; };
vector<int> inorder(Node* cur) {
    vector<int> out;
    while (cur) {
        if (!cur->left) { out.push_back(cur->val); cur = cur->right; continue; }
        Node* p = cur->left;
        while (p->right && p->right != cur) p = p->right;       // stop at an existing thread
        if (!p->right) { p->right = cur; cur = cur->left; }     // lay it
        else { p->right = nullptr; out.push_back(cur->val); cur = cur->right; }   // remove it
    }
    return out;
}
int main() {
    Node a{1}, c{3}, b{2, &a, &c}, e{5}, g{7}, f{6, &e, &g}, d{4, &b, &f};
    for (int x : inorder(&d)) cout << x << " ";
    cout << "| " << (c.right == nullptr) << "\n";
}
```
```out
1 2 3 4 5 6 7 | 1
```

The last 1 means: the thread at the 3 is gone again. The tree looks as before.

By hand, the beginning:

| cur | Predecessor | Do |
| 4 | 3, free | thread 3 to 4, go left |
| 2 | 1, free | thread 1 to 2, go left |
| 1 | no left child | write **1**, right along the thread |
| 2 | 1, thread there | remove, write **2**, right |
| 3 | no left child | write **3**, right along the thread |
| 4 | 3, thread there | remove, write **4**, right |

### The condition `p->right != cur`

Without it, on the second visit the search would run along the thread back to `cur`, and from there round and round. For ever. It is the most important line.

### Is it still O(n)?

For each node we search for the predecessor, and this can be long. But every edge is walked only a few times altogether: down, for laying, for removing. So $O(n)$. The same thought as always: count altogether.

## Preorder?

Write `cur` down when **laying** the thread and not when removing it. One line in another place. Postorder is possible, but no fun.

?? You stop in the middle because you have found the k-th smallest. What is the problem?
* Threads stay in the tree and there may be cycles
- Nothing
- The answer is wrong
= The tree is left changed. Finish the walk, or clean up the threads.

## Would you use it?

Rarely. It changes the tree while running. If another thread of the program reads it at the same time, it goes wrong. In the interview:

1. Write it with recursion.
2. Then with a stack.
3. If they insist on $O(1)$: "There is Morris traversal: it uses the empty right pointers as threads back." Explain the picture, and perhaps write it.

Knowing the idea is worth more than the code. "Flatten a tree" is, by the way, very similar: hang the right tree onto the predecessor, and move the left one over.

## In which order to practise

1. **Inorder (94)** with $O(1)$
2. **Flatten (114)**
3. **Recover BST (99)**: two swapped nodes, with $O(1)$ memory

## What to remember

The predecessor has a free right place: there goes the thread back. First visit lay it, second visit remove it. $O(n)$ time, $O(1)$ memory, the tree at the end unchanged.
