In an array, `a[3]` takes you to the fourth value at once. A linked list cannot do that. Each node knows only one thing: **where the next one is**. So you walk. This lesson is about walking, and about changing the list while you walk.

## The two lines you will write a hundred times

```text
curr = curr->next;               // walk: only my finger moves
curr->next = curr->next->next;   // change: the list itself is different now
```

Read them slowly. The first changes a **variable**. The second changes an **arrow** in the list. Most bugs come from mixing them up.

## Example: remove duplicates from a sorted list

`1 1 2 3 3 3 4` should become `1 2 3 4`. The list is sorted, so equal values stand next to each other.

Stand on a node and look at the next one:

- the next has **my value**: jump over it. I stay where I am.
- the next is **different**: walk to it.

!viz

```cpp
struct Node { int val; Node* next; };
Node* make(vector<int> v) { Node d{0, nullptr}, *t = &d; for (int x : v) t = t->next = new Node{x, nullptr}; return d.next; }
void show(Node* n) { for (; n; n = n->next) cout << n->val << " "; cout << "\n"; }

Node* removeDuplicates(Node* head) {
    Node* curr = head;
    while (curr && curr->next) {
        if (curr->next->val == curr->val)
            curr->next = curr->next->next;   // skip it, stay here
        else
            curr = curr->next;               // walk on
    }
    return head;
}
int main() { show(removeDuplicates(make({1, 1, 2, 3, 3, 3, 4}))); }
```
```out
1 2 3 4 
```

| Line | What it does |
| `while (curr && curr->next)` | I look at the next node, so it must exist |
| `curr->next = curr->next->next` | the arrow jumps over one node |
| `curr = curr->next` | only when nothing was removed |

### Why stay after removing?

Take `3 3 3`. You stand on the first 3 and skip the second. Now the **third** 3 is your next one, and you have not looked at it yet. If you walk now, it stays in the list.

> After removing: stay. After keeping: walk.

## The dummy node

What if the **first** node has to go? There is no node before it whose arrow you could change. So we put one there:

```text
Node dummy{0, head};
Node* prev = &dummy;
...
return dummy.next;
```

Now each real node has one before it, and the special case is gone. If you are not sure whether the head can change, use a dummy. It costs one line.

?? Remove all nodes with value 7 from 7, 7, 1. Which pointer do you need?
* The node before the one you look at, starting at a dummy
- Only curr
- The last node
= To remove a node you change the arrow of the one before it. The head has none, so the dummy is it.

## Two lists at once: add two numbers

`2 4 3` and `5 6 4` are 342 and 465, written backwards. Add as in school: 2 + 5 = 7, then 4 + 6 = 10, write 0 and carry 1, then 3 + 4 + 1 = 8. Result `7 0 8`.

The loop runs `while (a || b || carry)`. The last part is what people forget: 5 + 5 is 10, and the 1 needs its own node.

## Common bugs

- **Crash:** you read `curr->next->val` and `curr->next` is null. Before each arrow ask: can this be null?
- **You return `curr`** instead of the head. `curr` is at the end by now.
- **You lose the rest of the list** because you changed an arrow before saving where it pointed. That is the subject of the next pattern, reversal.

## In which order to practise

1. **Remove Duplicates (83):** exactly this.
2. **Add Two Numbers (2):** dummy, two lists, carry.
3. **Remove Duplicates II (82):** remove **all** copies, so stand one node before.
4. **Copy List with Random Pointer (138):** a map from old node to new node.

## What to remember

One pass, $O(n)$ time, $O(1)$ space. `curr = curr->next` walks, `x->next = y` changes. Draw three boxes and two arrows before you write code. Really, on paper.
