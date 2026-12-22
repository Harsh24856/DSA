You stand to the **right** of a tree and look at it. Of each level you see only one node: the outermost right one. How do you find them? You need to know where a level begins and where it ends. The queue alone does not know that. But one small line teaches it.

## The line with size()

At the start of a round, the queue contains **exactly one** complete level. So note how many there are, and take out only that many. Their children come in behind, and they are the next level.

```text
int n = q.size();
for (int i = 0; i < n; i++) { ... }
```

### Why note it first?

If you write `i < q.size()` in the loop, the size grows while you work, since the children come in. The levels run into each other. Mistake number one.

!viz

```cpp
struct Node { int val; Node *left, *right; Node(int v, Node* l = nullptr, Node* r = nullptr) : val(v), left(l), right(r) {} };
vector<vector<int>> levels(Node* root) {
    vector<vector<int>> out;
    queue<Node*> q;
    if (root) q.push(root);
    while (!q.empty()) {
        int n = (int)q.size();
        out.emplace_back();
        for (int i = 0; i < n; i++) {
            Node* x = q.front(); q.pop();
            out.back().push_back(x->val);
            if (x->left) q.push(x->left);
            if (x->right) q.push(x->right);
        }
    }
    return out;
}
int main() {
    Node* t = new Node(1, new Node(2, new Node(4), new Node(5)), new Node(3, nullptr, new Node(6)));
    auto L = levels(t);
    cout << "right view: "; for (auto& v : L) cout << v.back() << " ";
    cout << "\nzigzag: ";
    for (size_t i = 0; i < L.size(); i++) { if (i % 2) reverse(L[i].begin(), L[i].end()); for (int x : L[i]) cout << x << " "; }
    cout << "\naverages: "; for (auto& v : L) cout << accumulate(v.begin(), v.end(), 0.0) / v.size() << " ";
    cout << "\n";
}
```
```out
right view: 1 3 6 
zigzag: 1 3 2 4 5 6 
averages: 1 2.5 5 
```

One function, three questions. See how little is different:

| Question | From each level |
| Right side view | the last |
| Left side view | the first |
| Average, maximum | calculate |
| Zigzag | turn around every second one |
| From bottom to top | turn the whole list around at the end |

For zigzag people like to change the order of **pushing**. Then everything gets mixed up. Leave the walk as it is, and turn around only the output.

## The right side view with recursion

Also possible, and short: go first to the **right**, and note the first one you meet on each new depth.

```text
void go(n, depth) { if (!n) return; if (depth == out.size()) out.push_back(n->val); go(n->right, depth + 1); go(n->left, depth + 1); }
```

`depth == out.size()` means: nobody of this level has been there yet. A nice trick.

## How wide is a level, with the gaps?

Give each place a number, as in a heap: left child $2i$, right child $2i + 1$. Width = last number minus first plus 1.

In a deep tree these numbers explode: after 64 levels nothing fits any more. Therefore on each level subtract the number of the first one. The differences stay right.

## Columns from above

"Vertical order": the root has column 0, left -1, right +1. Collect by column, within it by row, and for the same place by value. So a `map` with (column, row, value). Read the rule for ties twice, it differs from question to question.

?? The queue holds the 2 nodes of a level. Each has two children. What is in the queue after the round?
* The 4 children
- 6 nodes
- 2 nodes
= The two old ones were taken out, the four children are exactly the next level.

## Connect neighbours without memory

"Give each node an arrow to its right neighbour, $O(1)$ memory." The level that is already connected is a **linked list**. Walk along it, and connect the children below. The tree becomes its own queue.

## In which order to practise

1. **Averages (637)**
2. **Right Side View (199)**
3. **Zigzag (103)**
4. **Next Right Pointers (116)**
5. **Maximum Width (662)**
6. **Vertical Order (987)**

## What to remember

Note the size, then take exactly that many. That gives levels, and the rest is only what you read from them. $O(n)$ time, memory as much as the widest level.
