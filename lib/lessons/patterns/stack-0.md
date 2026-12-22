A pile of plates. You put a clean one on top, and you take the top one. Nobody pulls out the bottom one. That is a **stack**: last in, first out. At the till of the supermarket it is the other way round: first come, first served. That is a **queue**.

## Two rules

:::
#### Stack (LIFO)
Last in, first out. `push`, `pop`, `top`. Undo, the back button, function calls.
#### Queue (FIFO)
First in, first out. `push`, `front`, `pop`. Printer, waiting line, breadth-first search.
:::

And a **deque** may do both at both ends.

It is not about a new way of storing. It is about a **ban**: you may only get at the end. Because of that, everything is O(1).

!viz

```cpp
int main() {
    stack<int> s;
    queue<int> q;
    for (int x : {1, 2, 3}) { s.push(x); q.push(x); }
    while (!s.empty()) { cout << s.top() << " "; s.pop(); }
    while (!q.empty()) { cout << q.front() << " "; q.pop(); }
    cout << "\n";
}
```
```out
3 2 1 1 2 3 
```

In C++ `pop` returns **nothing**. First look with `top` or `front`, then `pop`. And always ask before: `empty`? Looking into an empty stack is undefined, not an error message.

## When do I think of a stack?

When the **most recent** thing is the important one.

The classic: brackets. `( [ ] )` is right, `( [ ) ]` is wrong. Whoever was opened last must be closed first. Exactly the pile of plates:

| Sign | What you do | Pile |
| ( | put on | ( |
| [ | put on | ( [ |
| ] | top is [, fits, take off | ( |
| ) | top is (, fits, take off | empty |

At the end the pile must be empty.

> "The nearest", "the last one that is still open": stack.

## Why is a queue not simply an array?

Taking away at the front of an array: everybody moves up, O(n). That is why in Python `list.pop(0)` is slow, and one takes `collections.deque`.

Inside there is a **ring**. Imagine 5 chairs in a circle and two flags: "the first sits here" and "how many there are". If the first one leaves, only the flag moves on. After chair 4 comes chair 0 again:

$$ \text{next} = (i + 1) \bmod \text{capacity} $$

Nobody moves, so O(1).

## A queue from two stacks

A popular question. You have only piles of plates and need a waiting line.

1. New ones go on pile **in**.
2. Somebody wants the oldest? If pile **out** is empty, turn everything from in over to out. By turning over, the oldest is now on top.

Every plate is moved at most twice. So O(1) on average, although a single turning over takes O(n).

## The monotonic stack

The most powerful trick with stacks: throw out those who can no longer become the answer. You are looking for the next **larger** number for each one? If a 7 comes, all smaller ones on the pile have found their answer. Away with them.

There are two loops, one inside the other, and yet it is O(n): each number is put on once and taken off at most once. Say this sentence in the interview, they are waiting for it.

?? You need the oldest and the newest request again and again. What do you take?
* a deque
- a stack
- a heap
= Both ends in O(1). A stack only gives you the newest.

## Simply remember

- Stack: the last one. Queue: the first one.
- Look first, then pop, and ask empty before.
- In once, out once: O(n).
