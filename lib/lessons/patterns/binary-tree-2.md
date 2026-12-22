How high is this tree? Do not climb it. Ask your two children: "How high are **you**?" The left says 2, the right says 1. Then I am 2 + 1 = 3 high. Every node does only this tiny piece of thinking, and nobody sees the whole tree. Most tree questions are exactly that: what do I ask my children, and what do I tell my parent?

## The template

```text
int f(Node* n) {
    if (!n) return 0;               // an empty tree
    int l = f(n->left);             // ask the left
    int r = f(n->right);            // ask the right
    return ...                      // my answer from both
}
```

It is postorder: first the children, then me. For the height, the last line is `1 + max(l, r)`.

## The step that makes it interesting

The **diameter**: the longest way between any two nodes. It does not have to go through the root.

What is the longest way that bends **at me**? The height on the left plus the height on the right: `l + r`.

But what do I tell my parent? Not `l + r`! My parent can only use a way that goes **on** upwards, and it can take only one of my sides: `1 + max(l, r)`.

> What I **note** and what I **return** are two different things.

This sentence is the key to a dozen questions.

!viz

```cpp
struct Node { int val; Node *left, *right; Node(int v, Node* l = nullptr, Node* r = nullptr) : val(v), left(l), right(r) {} };
int best = 0;
int height(Node* n) {
    if (!n) return 0;
    int l = height(n->left), r = height(n->right);
    best = max(best, l + r);                    // note: the way that bends here
    return 1 + max(l, r);                       // return: the way that goes on
}
int bestSum = INT_MIN;
int gain(Node* n) {
    if (!n) return 0;
    int l = max(0, gain(n->left)), r = max(0, gain(n->right));   // a negative side: leave it out
    bestSum = max(bestSum, n->val + l + r);
    return n->val + max(l, r);
}
int check(Node* n) {                            // height, or -1 for "not balanced"
    if (!n) return 0;
    int l = check(n->left), r = check(n->right);
    if (l < 0 || r < 0 || abs(l - r) > 1) return -1;
    return 1 + max(l, r);
}
int main() {
    Node* t = new Node(1, new Node(2, new Node(4, new Node(8)), new Node(5)), new Node(3));
    cout << height(t) << " " << best << " " << (check(t) >= 0) << " ";
    cout << gain(new Node(-10, new Node(9), new Node(20, new Node(15), new Node(7)))) << " " << bestSum << "\n";
}
```
```out
4 4 0 25 42
```

By hand for the diameter, the tree 1 (2 (4 (8), 5), 3):

| Node | l | r | Notes l + r | Returns |
| 8 | 0 | 0 | 0 | 1 |
| 4 | 1 | 0 | 1 | 2 |
| 5 | 0 | 0 | 0 | 1 |
| 2 | 2 | 1 | 3 | 3 |
| 3 | 0 | 0 | 0 | 1 |
| 1 | 3 | 1 | **4** | 4 |

## The largest path sum

The same picture with values. New: a side can be **negative**. Then leave it out, `max(0, ...)`. In the example 15 + 20 + 7 = 42, and the root with its -10 is not included.

And begin with INT_MIN, not with 0. If all are negative, the answer is the largest single one.

## Is it balanced?

"At every node the heights differ by at most 1." Whoever calculates the height anew at each node needs $O(n^2)$. Better: ask once and send bad news up at the same time. -1 means: "broken below me". Then it is $O(n)$.

?? A node has left height 3 and right height 2. What does it return for the height?
* 4
- 5
- 3
= 1 + max(3, 2) = 4. The 5 is what it notes for the diameter.

## Two trees at the same time

Same tree? Symmetric? Then the function gets **two** nodes. Both empty: yes. One empty: no. Values equal, and then left with left (or for symmetry left with **right**).

## In which order to practise

1. **Maximum Depth (104)**
2. **Same Tree (100)**
3. **Symmetric Tree (101)**
4. **Balanced (110)**
5. **Diameter (543)**
6. **Maximum Path Sum (124)**

## What to remember

Ask the children, note something, return something. Ask yourself: "What does my **parent** need?" $O(n)$ time, $O(h)$ memory.
