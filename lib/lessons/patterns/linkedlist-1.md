How do you find the middle of a list if you do not know how long it is? You could count first and then walk half. Two passes. There is a nicer way: two runners start together, one twice as fast. When the fast one is at the finish, where is the slow one? Exactly in the middle.

## The code is tiny

```text
slow = slow->next;            // one step
fast = fast->next->next;      // two steps
```

`fast` jumps over a node, so we must be sure that it exists:

```text
while (fast && fast->next)
```

- `fast` is null: the length was **even**, the runner fell over the end.
- `fast->next` is null: the length was **odd**, the runner stands on the last node.

!viz

## Which middle?

| List | slow ends at |
| 1 2 3 4 5 | 3 |
| 1 2 3 4 | 3, the **second** middle |

Sometimes you need the first middle, for example to cut the list in two. Then use `while (fast->next && fast->next->next)`. Test it with 2 nodes. That is the case that shows the difference.

## Is there a cycle?

Imagine a running track. If two people run on a **straight** road, the fast one is gone and never seen again. On a **round** track the fast one comes from behind and catches the slow one. Always.

### Why can fast not jump over slow?

Look at the distance between them. Each round, fast comes **one** nearer: 5, 4, 3, 2, 1, 0. It goes down by one, so it cannot miss the zero.

```cpp
struct Node { int val; Node* next; };

Node* cycleStart(Node* head) {
    Node *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {                 // they met: there is a cycle
            slow = head;                    // now one goes back to the start
            while (slow != fast) { slow = slow->next; fast = fast->next; }
            return slow;
        }
    }
    return nullptr;
}
int main() {
    vector<Node> n(6);
    for (int i = 0; i < 6; i++) n[i] = {i + 1, i < 5 ? &n[i + 1] : nullptr};
    cout << (cycleStart(&n[0]) ? "cycle" : "no cycle") << "\n";
    n[5].next = &n[2];                       // 6 points back to 3
    cout << cycleStart(&n[0])->val << "\n";
}
```
```out
no cycle
3
```

### Where does the cycle begin? The famous trick

They have met. Put one back to the start, and now both go **one** step at a time. They meet at the beginning of the cycle. Magic? No, one line:

- $a$: way from the start to the cycle, $b$: from there to the meeting point, $c$: length of the cycle

Slow has walked $a + b$. Fast has walked double. The difference must be whole rounds:

$$ 2(a + b) - (a + b) = a + b = k \cdot c $$

So $a$ is "some whole rounds, minus $b$". Who stands at the meeting point ($b$ steps after the entry) and walks $a$ more is exactly at the entry. And the one from the start is there too.

With our list: a = 2, c = 4. They meet at b = 2, since 2 + 2 = 4.

## A fixed distance: the n-th from the end

Remove the 2nd from the end in one pass. Let `fast` go 2 steps ahead. Then both walk at the same speed. When fast is at the end, slow is 2 before it. Same idea: not the double speed, but a **fixed gap**.

?? In a list without a cycle, how does the loop end?
* fast or fast->next becomes null
- slow becomes null
- They meet at the end
= Fast is always ahead, so it reaches the end first.

## Common bugs

- `while (fast->next)` without checking `fast`: crash with an even length.
- Comparing `slow->val == fast->val`. Two different nodes can have the same value. Compare the **pointers**.
- Comparing before the first step: both start at the head, so they are "equal" at once.

## In which order to practise

1. **Middle (876)**
2. **Linked List Cycle (141)**
3. **Remove Nth From End (19)**: gap plus dummy
4. **Cycle II (142)**: be able to explain why

## What to remember

Double speed gives the middle and finds cycles, a fixed gap gives the n-th from the end. One pass, no extra memory. Always check `fast && fast->next`, in this order.
