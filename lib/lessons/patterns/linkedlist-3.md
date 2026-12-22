Two queues of people, each sorted by height. You want one sorted queue. You look at the two first people, and the shorter one goes over. Again. And again. You never look at the others. That is **merge**, and with linked lists it needs no extra memory, because we only change arrows.

## Merge two sorted lists

We need a place to hang the first node. So: a **dummy**, and a pointer `tail` to the end of what we have built.

!viz

One step is always:

1. Compare `a` and `b`.
2. `tail->next` points to the smaller one.
3. That list goes one further, and so does `tail`.

If one list is empty, hang the **whole** rest of the other one on. One arrow, no loop. With arrays you would have to copy.

```cpp
struct Node { int val; Node* next; };
Node* make(vector<int> v) { Node d{0, nullptr}, *t = &d; for (int x : v) t = t->next = new Node{x, nullptr}; return d.next; }
void show(Node* n) { for (; n; n = n->next) cout << n->val << " "; cout << "\n"; }

Node* mergeLists(Node* a, Node* b) {
    Node dummy{0, nullptr}, *tail = &dummy;
    while (a && b) {
        Node*& small = a->val <= b->val ? a : b;   // a reference to the smaller head
        tail = tail->next = small;
        small = small->next;
    }
    tail->next = a ? a : b;
    return dummy.next;
}
Node* sortList(Node* head) {
    if (!head || !head->next) return head;          // 0 or 1 node is sorted
    Node *slow = head, *fast = head->next;
    while (fast && fast->next) { slow = slow->next; fast = fast->next->next; }
    Node* right = slow->next;
    slow->next = nullptr;                           // cut!
    return mergeLists(sortList(head), sortList(right));
}
int main() {
    show(mergeLists(make({1, 4, 6}), make({2, 3, 9})));
    show(sortList(make({4, 2, 5, 1, 3})));
}
```
```out
1 2 3 4 6 9 
1 2 3 4 5 
```

### By hand: 1 4 6 and 2 3 9

| a | b | Taken | Result |
| 1 | 2 | 1 | 1 |
| 4 | 2 | 2 | 1 2 |
| 4 | 3 | 3 | 1 2 3 |
| 4 | 9 | 4 | 1 2 3 4 |
| 6 | 9 | 6 | 1 2 3 4 6 |
| empty | 9 | the rest | 1 2 3 4 6 9 |

## Sort a list

If you can merge, you can sort. **Split** in the middle, sort both halves, merge them. That is merge sort, and here is why it fits lists so well: quicksort and heapsort want to jump around, and a list cannot jump. Merge sort only walks.

### Two details

- **Cut.** `slow->next = nullptr`. Without it, the left half still contains the right half, and the recursion never ends.
- **`fast = head->next`.** With 2 nodes, slow must stay on the **first** one. If you start fast at the head, the split of 2 nodes gives 2 and 0, for ever.

## Merge k lists

First idea: merge the first two, then the third, then the fourth. The early nodes are walked over again and again: $O(N \cdot k)$.

:::
#### Pairs
Merge 1 with 2, 3 with 4, then the results. Like a tournament: $\log k$ rounds, each touches all $N$ nodes.
#### Heap
A heap with the k first nodes. Take the smallest, put in its follower. $N$ times $\log k$.
:::

Both are $O(N \log k)$. With 1,000 lists that is 10 instead of 1,000.

?? You sort a list with merge sort and the program never ends. What is most probable?
* You did not cut the list before the recursion
- The list has duplicates
- You used <= instead of <
= Without the cut the first half never gets shorter.

## In which order to practise

1. **Merge Two Sorted Lists (21)**
2. **Sort List (148)**
3. **Merge k Sorted Lists (23)**, first with pairs and then with a heap

## What to remember

Dummy and tail, always take the smaller head, hang on the rest. Merge: $O(n + m)$ time, $O(1)$ space. Sort: $O(n \log n)$ time, $O(\log n)$ stack. Use `<=`, so that equal elements keep their order (stable).
