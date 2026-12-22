Somebody gives you two lists: a tree in preorder and in inorder. You should build the tree. It looks like a puzzle, but each of the two lists tells you something different, and together they say everything: one says **who** the root is, the other **what is left** and what is right of it.

## Two hints

- preorder: `3 9 20 15 7`
- inorder: `9 3 15 20 7`

Preorder begins with "me". So **3 is the root**.

Look for the 3 in inorder. Left of it: `9`. That is the whole left tree. Right of it: `15 20 7`, the right tree.

Now the same with the left part, and with the right. Recursion.

!viz

```cpp
struct Node { int val; Node *left, *right; Node(int v, Node* l = nullptr, Node* r = nullptr) : val(v), left(l), right(r) {} };
struct Builder {
    vector<int> pre; unordered_map<int, int> at; int next = 0;
    Builder(vector<int> p, const vector<int>& in) : pre(move(p)) { for (int i = 0; i < (int)in.size(); i++) at[in[i]] = i; }
    Node* build(int l, int r) {                       // the part l..r of inorder
        if (l > r) return nullptr;
        Node* n = new Node(pre[next++]);
        int m = at[n->val];
        n->left = build(l, m - 1);                    // left first!
        n->right = build(m + 1, r);
        return n;
    }
};
void save(Node* n, string& s) { if (!n) { s += "# "; return; } s += to_string(n->val) + " "; save(n->left, s); save(n->right, s); }
Node* load(queue<string>& q) {
    string x = q.front(); q.pop();
    if (x == "#") return nullptr;
    Node* n = new Node(stoi(x));
    n->left = load(q); n->right = load(q);
    return n;
}
int main() {
    Builder b({3, 9, 20, 15, 7}, {9, 3, 15, 20, 7});
    string s; save(b.build(0, 4), s);
    cout << s << "\n";
    queue<string> q; string w;
    for (char c : s) if (c == ' ') { q.push(w); w = ""; } else w += c;
    string again; save(load(q), again);
    cout << (s == again) << "\n";
}
```
```out
3 9 # # 20 15 # # 7 # # 
1
```

### Why left first?

`next` walks through preorder: 3, then 9, 20, 15, 7. After the root comes the **left** tree. If you build the right one first, it takes the 9. With **postorder** it is the mirror: walk from behind, and build the right one first.

### Why the map?

Without it you search for the root in inorder every time: $O(n^2)$. With it, once $O(n)$. (It needs values without duplicates. The question says that, but mention it.)

### Is one list enough?

Preorder `1 2`: is 2 the left or the right child? You do not know. So one alone does not suffice. Unless ...

## Save and load

... you write down the **gaps** as well. `3 9 # # 20 15 # # 7 # #`. Now everything is clear, and one list is enough. Loading is the same walk: read one, build it, load left, load right. The queue moves on by itself.

Note how `save` and `load` have the same shape. If you write one, the other follows from it.

## A search tree needs even less

In a search tree, inorder is simply sorted. So preorder alone is enough. While building give each node its limits: smaller than the parent on the left, larger on the right. If the next one does not fit, it belongs to somebody above.

And a sorted **array** to a balanced tree: the middle becomes the root. Left half, right half. It is binary search, turned into a tree.

?? Inorder is 4 2 5 1 3 and preorder begins with 1. Which nodes are in the left tree of the root?
* 4, 2, 5
- 3
- 2, 3
= Everything left of 1 in inorder belongs to the left tree.

## The tree becomes a list

"Flatten": preorder, each one hanging on the right of the one before. Walk **backwards** (right, left, me) and always hang on what you had last. Three lines.

## In which order to practise

1. **Sorted Array to BST (108)**
2. **Preorder and Inorder (105)**
3. **Inorder and Postorder (106)**
4. **Serialize and Deserialize (297)**
5. **BST from Preorder (1008)**
6. **Flatten (114)**

## What to remember

Preorder says who, inorder says where. Index map, borders instead of copies, left first. With gap signs, one list is enough. $O(n)$.
