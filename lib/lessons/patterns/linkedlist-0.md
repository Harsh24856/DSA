A paper chase for children. On the first note it says: "the next one is under the bench". There lies a note: "go to the tree". Nobody knows where the fifth note is, except the fourth. That is a **linked list**. Each element knows only the **next** one.

## Note by note

A node is a value and a pointer:

```cpp
struct Node {
    int val;
    Node* next;
};
int main() {
    Node c{3, nullptr}, b{2, &c}, a{1, &b};
    for (Node* p = &a; p; p = p->next) cout << p->val << " ";
    cout << "\n";
}
```
```out
1 2 3 
```

- The first one is the **head**. If you lose it, the whole list is lost.
- The last one points to `nullptr`. That is how you notice the end.
- `p = p->next` is one step to the next note.

## The exchange with the array

| | Array | Linked list |
| go to place k | O(1) | O(k), note by note |
| insert, when you are standing there | O(n), all move | **O(1)**, two arrows |
| memory | together, fast | scattered, plus the arrows |

In the array all houses stand wall to wall. In the list they stand anywhere in the city, and only the notes connect them. So you can put a new one in between without moving anybody.

> Finding is slow, changing is fast.

!viz

## Insert: the order of the arrows

A points to B. X shall come in between.

1. First X to B: `x->next = a->next`.
2. Then A to X: `a->next = x`.

The other way round? A points to X, and nobody knows any more where B is. The rest of the list is **gone**. That is the most common mistake of all.

Rule: before you bend an arrow, somebody else must know what it pointed to.

Deleting is even simpler: A shall skip B. `a->next = b->next`. Done.

But notice: to delete B, you must stand at **A**, the one before. That is why one so often walks with two pointers.

## The dummy: a trick that saves half of the bugs

What if the **first** one is to be deleted? There is no one before it. So you would need a special case.

Solution: put a false node in front, the **dummy**. Now everybody has somebody before them.

```cpp
struct Node { int val; Node* next; };
Node* removeAll(Node* head, int x) {
    Node dummy{0, head};
    Node* p = &dummy;
    while (p->next) {
        if (p->next->val == x) p->next = p->next->next;
        else p = p->next;
    }
    return dummy.next;
}
int main() {
    Node d{7, nullptr}, c{2, &d}, b{7, &c}, a{7, &b};
    for (Node* p = removeAll(&a, 7); p; p = p->next) cout << p->val << " ";
    cout << "\n";
}
```
```out
2 
```

The list was 7, 7, 2, 7. Even the first two disappear without any special case. Notice the `else`: after deleting we stay standing, because the new next one could be a 7 too.

And at the end `return dummy.next`, not `head`. The old head may be gone.

## Relatives

- **Doubly linked**: each also knows the one before. Then you can delete a node that you hold in O(1). With a hash map this becomes an LRU cache.
- **Circular**: the last points to the first. For "it is everybody's turn, again and again".

?? Why can you not do binary search in a sorted linked list?
* You cannot jump to the middle
- The list is not really sorted
- It would need too much memory
= To the middle you must walk n/2 steps. The jump was the whole benefit.

## In the interview

1. Draw three boxes and the arrows. Really.
2. Number the arrows in the order in which you bend them.
3. Test with an empty list, one node and two nodes.

## Simply remember

- Each knows only the next.
- First connect the new one, then bend the old arrow.
- Dummy in front, return dummy.next.
