You can walk through a list and jump over nodes. Now we want to turn it around: `1 → 2 → 3` becomes `3 → 2 → 1`. We do not move any node. We only **turn the arrows**. It is seven lines, and it is inside a third of all hard linked list questions.

## The problem with turning an arrow

You stand on 2. Its arrow points to 3. You turn it to 1. And now: where is 3? Nobody knows anymore. The only arrow to it was the one you have just changed.

So before you turn, **save** the next one. That gives three pointers:

- `prev`: the part that is already turned
- `curr`: the node I am turning now
- `next`: the rest, saved so that it is not lost

## The four steps

```text
next = curr->next;     // 1. save the rest
curr->next = prev;     // 2. turn the arrow
prev = curr;           // 3. step forward
curr = next;           // 4. step forward
```

The order is everything. A trick for remembering: each line begins with what the line before **ended** with. next, curr->next, prev, curr, next.

!viz

## By hand: 1, 2, 3

| | prev | curr | Turned part | Rest |
| Start | null | 1 | empty | 1 2 3 |
| After 1 | 1 | 2 | 1 | 2 3 |
| After 2 | 2 | 3 | 2 1 | 3 |
| After 3 | 3 | null | 3 2 1 | empty |

`curr` is null: finished. And the new head is **`prev`**, not `curr`.

```cpp
struct Node { int val; Node* next; };
Node* make(vector<int> v) { Node d{0, nullptr}, *t = &d; for (int x : v) t = t->next = new Node{x, nullptr}; return d.next; }
void show(Node* n) { for (; n; n = n->next) cout << n->val << " "; cout << "\n"; }

Node* reverseList(Node* head) {
    Node *prev = nullptr, *curr = head;
    while (curr) {
        Node* next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}
int main() {
    show(reverseList(make({1, 2, 3, 4, 5})));
    show(reverseList(make({7})));
}
```
```out
5 4 3 2 1 
7 
```

### Why does prev start with null?

The old first node becomes the last. And the last points to nothing.

## Only a part: positions 2 to 4

`1 2 3 4 5` becomes `1 4 3 2 5`. The same loop, but only three times. The new part is the **sewing** at both ends:

1. Walk to the node **before** the part: 1. Remember it.
2. Remember the first node of the part: 2. It will be its last.
3. Reverse three nodes. Now `prev` is 4 and `curr` is 5.
4. Sew: 1 points to 4, and 2 points to 5.

What if the part begins at position 1? Then there is no node before it. Use a **dummy**.

## In groups of k

The same again and again. But first count: are there still k nodes? If not, leave them alone.

?? You wrote `curr->next = prev` before saving next. What happens?
* The rest of the list is lost
- The list is doubled
- Nothing, the order does not matter
= The only pointer to the rest was in curr->next, and you have overwritten it.

## Common bugs

- **`return head`:** the old head is now the last node. You get a list with one element. Return `prev`.
- **An endless loop** after reversing a part: the end was not sewn, and two nodes point at each other.

## In which order to practise

1. **Reverse Linked List (206):** until you can write it without thinking.
2. **Palindrome (234):** middle, reverse, compare.
3. **Reverse Linked List II (92):** sewing.
4. **k-Group (25):** count, reverse, sew.

## What to remember

Save, turn, step, step. Return `prev`. $O(n)$ time, $O(1)$ space. The recursive version is shorter, but needs $O(n)$ stack, so say in the interview that you prefer the loop.
