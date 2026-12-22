In an array you walk from left to right. But a tree? After the root there are two ways. Which one first? And when do you write a node down: on arriving, or when you are finished with it? From these questions come exactly four walks. Whoever has them ready has already half solved most tree questions.

## Three walks with recursion

Imagine you stand on a node. There are three things to do: **write me down**, go left, go right. Left always comes before right. Only the place of "write me down" changes:

| Name | Order | For our tree |
| Preorder | **me**, left, right | 1 2 4 5 3 6 |
| Inorder | left, **me**, right | 4 2 5 1 3 6 |
| Postorder | left, right, **me** | 4 5 2 6 3 1 |

The names say where the "me" stands: pre, in, post.

!viz

```cpp
struct Node { int val; Node *left, *right; Node(int v, Node* l = nullptr, Node* r = nullptr) : val(v), left(l), right(r) {} };
void pre(Node* n)  { if (!n) return; cout << n->val << " "; pre(n->left); pre(n->right); }
void in(Node* n)   { if (!n) return; in(n->left); cout << n->val << " "; in(n->right); }
void post(Node* n) { if (!n) return; post(n->left); post(n->right); cout << n->val << " "; }
void level(Node* root) {
    queue<Node*> q;
    if (root) q.push(root);
    while (!q.empty()) {
        Node* n = q.front(); q.pop();
        cout << n->val << " ";
        if (n->left) q.push(n->left);
        if (n->right) q.push(n->right);
    }
}
int main() {
    Node* t = new Node(1, new Node(2, new Node(4), new Node(5)), new Node(3, nullptr, new Node(6)));
    pre(t); cout << "| "; in(t); cout << "| "; post(t); cout << "| "; level(t); cout << "\n";
}
```
```out
1 2 4 5 3 6 | 4 2 5 1 3 6 | 4 5 2 6 3 1 | 1 2 3 4 5 6 
```

Note `if (!n) return;` as the first line. So you never have to ask before the call whether the child exists. It saves half of the code.

## The fourth walk: level by level

First all with distance 0, then 1, then 2. Recursion always runs into the depth, so it cannot do that. We need a **queue**: whoever is discovered first is worked on first.

> Stack (or recursion): depth. Queue: breadth.

## When do I take which?

- **Preorder:** the parent first. Copying a tree, saving it.
- **Inorder:** in a search tree it gives the numbers **sorted**. Remember that, it solves many questions.
- **Postorder:** the children first. If I need their answers: height, sum, deleting.
- **Level by level:** something with "level", "distance", "nearest".

?? You want to calculate the height of every node. Which order fits?
* Postorder
- Preorder
- Inorder
= A node needs the heights of both children first, so it comes last.

## Without recursion

They like to ask this, for inorder: go left as far as possible and put everyone on the stack. Take the top one, write it down, then its right child, and again to the left as far as possible.

```text
while (curr || !st.empty()) {
    while (curr) { st.push(curr); curr = curr->left; }
    curr = st.top(); st.pop();
    write(curr);
    curr = curr->right;
}
```

## The trap: minimum depth

"The shortest way from the root to a **leaf**." If the left child is missing, the answer is not 0 + 1! A place that does not exist is not a leaf. So if one side is missing, take the other. With a queue it is easier: the first leaf you meet is the answer.

## In which order to practise

1. **Preorder (144)**
2. **Inorder (94)**: also with a stack
3. **Level Order (102)**
4. **Invert Binary Tree (226)**
5. **Minimum Depth (111)**

## What to remember

Where does the "me" stand? In front, in the middle, at the end. Queue for levels. Every node once, $O(n)$ time, memory as much as the height, for the queue as much as the widest level.
