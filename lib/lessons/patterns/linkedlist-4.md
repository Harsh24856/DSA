"Is this list a palindrome?" "Weave the end into the beginning." These questions look new, and people begin to invent. But you do not need to invent anything. They are built from the three parts you already have: **find the middle, reverse, merge**. This lesson trains you to see the parts.

## Example: reorder a list

`1 2 3 4 5 6` should become `1 6 2 5 3 4`. First, last, second, second to last.

The problem: we need the **end**, and from there we have to go backwards. A list cannot go backwards.

But can we make it so? Yes: reverse the second half.

| Step | Tool | Result |
| 1 | middle | 1 2 3 and 4 5 6 |
| 2 | reverse the second | 1 2 3 and 6 5 4 |
| 3 | weave | 1 6 2 5 3 4 |

!viz

```cpp
struct Node { int val; Node* next; };
Node* make(vector<int> v) { Node d{0, nullptr}, *t = &d; for (int x : v) t = t->next = new Node{x, nullptr}; return d.next; }
void show(Node* n) { for (; n; n = n->next) cout << n->val << " "; cout << "\n"; }

Node* middle(Node* h) {                       // the first middle
    Node *s = h, *f = h;
    while (f->next && f->next->next) { s = s->next; f = f->next->next; }
    return s;
}
Node* reverse(Node* c) { Node* p = nullptr; while (c) { Node* n = c->next; c->next = p; p = c; c = n; } return p; }

void reorder(Node* head) {
    if (!head) return;
    Node* mid = middle(head);
    Node* b = reverse(mid->next);
    mid->next = nullptr;                      // cut
    for (Node* a = head; b;) {                // weave
        Node *an = a->next, *bn = b->next;
        a->next = b;
        b->next = an;
        a = an; b = bn;
    }
}
int main() {
    Node* x = make({1, 2, 3, 4, 5, 6}); reorder(x); show(x);
    Node* y = make({1, 2, 3, 4, 5}); reorder(y); show(y);
}
```
```out
1 6 2 5 3 4 
1 5 2 4 3 
```

Look at `reorder`: it reads almost like the table. Write small functions with names. In an interview that is worth more than one clever loop, and you can test each of them alone.

### Why the first middle?

With 5 nodes: `1 2 3` and `4 5`. The first half may be one longer. While weaving, `b` runs out first, and the rest of `a` is already in place.

## The same parts again

**Palindrome:** middle, reverse the second half, then compare both from the beginning. No weaving. And $O(1)$ space instead of copying into an array. (Polite people turn the list back afterwards.)

**Rotate by k:** `1 2 3 4 5` by 2 gives `4 5 1 2 3`. Close the list to a **ring**, walk to the new end, open it there. New end: position length - k, 5 - 2 = 3. And k can be larger than the length, so first `k %= n`.

**Partition:** everything smaller than x to the front. Two dummies, two lists: "small" and "rest". Then hang one on the other. The mistake here: the last node of "rest" still points somewhere into the middle. Set it to null.

?? Reorder ran into an endless loop. What did you forget?
* To cut between the halves
- To count the nodes
- A dummy
= Without mid->next = nullptr the first half still leads into the second, and the weaving makes a cycle.

## How to recognise it

- "from both ends" in a singly linked list: **reverse the second half**
- "in $O(1)$ space": no array, so rearrange the arrows
- "keep the order within the groups": **two dummies**

## In which order to practise

1. **Palindrome Linked List (234)**
2. **Partition List (86)**
3. **Reorder List (143)**

## What to remember

Do not think in one loop. Name the parts, do them one after another. Three passes are still $O(n)$. After each cut ask: "Who still points where?"
