A stack with a new wish: "What is the **smallest** in it at the moment?", and that in $O(1)$. "Easy," you say, "I remember the smallest in a variable." Then somebody removes exactly this smallest one. And now? You do not know the second smallest. This lesson shows how small extra notes solve such wishes.

## A note on every plate

Imagine a pile of plates. On each plate you write: "The smallest from me downwards is ...". When a plate goes, its note goes too, and the plate below has its own note that is still right.

Why is it right? Because below a plate nothing can change, as long as it lies there.

!viz

```cpp
class MinStack {
    vector<pair<int, int>> st;                                // value, smallest up to here
public:
    void push(int x) { st.push_back({x, st.empty() ? x : min(x, st.back().second)}); }
    void pop() { st.pop_back(); }
    int top() const { return st.back().first; }
    int getMin() const { return st.back().second; }
};
class MyQueue {                                               // a queue from two stacks
    vector<int> in, out;
    void pour() { if (out.empty()) while (!in.empty()) { out.push_back(in.back()); in.pop_back(); } }
public:
    void push(int x) { in.push_back(x); }
    int pop() { pour(); int x = out.back(); out.pop_back(); return x; }
};
int main() {
    MinStack s;
    s.push(5); s.push(3); s.push(7); s.push(2);
    cout << s.getMin() << " ";
    s.pop();
    cout << s.getMin() << " " << s.top() << "\n";

    MyQueue q;
    q.push(1); q.push(2);
    cout << q.pop() << " ";
    q.push(3);
    cout << q.pop() << " " << q.pop() << "\n";
}
```
```out
2 3 7
1 2 3
```

By hand:

| Do | Pairs in the stack | Smallest |
| push 5 | (5,5) | 5 |
| push 3 | (5,5) (3,3) | 3 |
| push 7 | (5,5) (3,3) (7,3) | 3 |
| push 2 | (5,5) (3,3) (7,3) (2,2) | 2 |
| pop | (5,5) (3,3) (7,3) | 3 |

> Do not store "the smallest". Store "the smallest **at that time**".

It works with everything you can calculate step by step: maximum, sum, greatest common divisor.

## A queue from two stacks

A stack turns the order around. Two stacks turn it around twice, so it is right again.

- `in`: here everything new lands.
- `out`: from here we take. Empty? Then pour **everything** from `in` over.

### Why only when `out` is empty?

In `out` still lies the 2 (from the first pouring), and in `in` is a 3. If you pour now, the 3 lies on **top** of the 2 and comes first. Wrong. The rule is one line, and the whole question depends on it.

### pop can take n steps. Is it still O(1)?

Yes, on average. Each element is moved exactly once from `in` to `out`. n elements, n moves, in n operations. This is called **amortised** $O(1)$. The word is worth a point in the interview.

## The most frequent one: a stack per frequency

"pop returns the most **frequent** value, and of several the newest." Values `5 7 5 7 4 5`. Idea: the third 5 does not replace the others, it lies one floor **higher**.

| Floor | Stack |
| 3 | 5 |
| 2 | 5 7 |
| 1 | 5 7 4 |

pop: take from the highest floor: 5, then 7, then 5, then 4. And no search is needed, all are $O(1)$.

?? You keep a single variable for the minimum. Push 2, push 1, pop. What is wrong?
* The variable still says 1
- Nothing
- The stack is empty
= After the pop only 2 remains, but the variable does not know what the minimum was before.

## How to think about such questions

They ask for a data structure with an extra ability. Then:

1. What can the normal one do already?
2. What would I have to know in order to answer at once?
3. Can I note that when **pushing**, so that it is still right when popping?

## In which order to practise

1. **Min Stack (155)**
2. **Queue using Stacks (232)**
3. **Maximum Frequency Stack (895)**

## What to remember

Each entry carries its own answer. Two stacks make a queue, but pour only when it is empty. Everything $O(1)$, the queue amortised.
