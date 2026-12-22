"What is the **largest** number between 200 and 900?" And in between numbers change. A Fenwick tree cannot do that: you cannot subtract a maximum. We need a structure that works for sum, maximum, minimum, and much more. The idea: ask the bosses, not every worker.

## A tree of bosses

Every number is a worker. Two workers have a boss who knows their sum. Two bosses have a boss. At the top sits one who knows everything.

"The sum from 1 to 4?" The top boss does not know exactly this. But they pass the question down:

- "Is my area completely **outside**?" 0. Do not ask further.
- "Is it completely **inside**?" Here is my number. Do not ask further either.
- "**Half and half**?" Ask both below and add.

!viz

> The whole area inside: answer at once. That is what makes it fast.

On each level at most two are "half and half": one at the left edge, one at the right. So at most about $4 \log n$ visits.

## The code

```cpp
struct SegTree {
    int n;
    vector<long long> t;
    SegTree(const vector<int>& a) : n((int)a.size()), t(4 * a.size()) { build(1, 0, n - 1, a); }
    void build(int v, int lo, int hi, const vector<int>& a) {
        if (lo == hi) { t[v] = a[lo]; return; }
        int m = (lo + hi) / 2;
        build(2 * v, lo, m, a); build(2 * v + 1, m + 1, hi, a);
        t[v] = t[2 * v] + t[2 * v + 1];
    }
    long long sum(int l, int r) { return ask(1, 0, n - 1, l, r); }
    long long ask(int v, int lo, int hi, int l, int r) {
        if (r < lo || hi < l) return 0;               // outside
        if (l <= lo && hi <= r) return t[v];          // inside
        int m = (lo + hi) / 2;
        return ask(2 * v, lo, m, l, r) + ask(2 * v + 1, m + 1, hi, l, r);
    }
    void set(int i, int x) { change(1, 0, n - 1, i, x); }
    void change(int v, int lo, int hi, int i, int x) {
        if (lo == hi) { t[v] = x; return; }
        int m = (lo + hi) / 2;
        if (i <= m) change(2 * v, lo, m, i, x); else change(2 * v + 1, m + 1, hi, i, x);
        t[v] = t[2 * v] + t[2 * v + 1];               // on the way back up
    }
};
int main() {
    SegTree s({5, 2, 9, -3, 5, 20});
    cout << s.sum(1, 4) << " ";
    s.set(2, 1);
    cout << s.sum(1, 4) << "\n";
}
```
```out
13 5
```

By hand: 2 + 9 - 3 + 5 = 13. Then with 1 instead of 9: 2 + 1 - 3 + 5 = 5.

| Part | What it does |
| node `v`, children `2v` and `2v + 1` | the tree lies in an array, without pointers |
| `4 * n` places | for an n that is no power of two, 2n is not enough |
| the last line of `change` | all bosses above the changed one calculate again |

### Maximum instead of sum?

Change exactly two things:

1. `+` becomes `max`.
2. "Outside" returns not 0 but **minus infinity**. It must be the answer that changes nothing. With 0, the maximum of `-5 -3` would suddenly be 0.

Write this down: sum 0, maximum $-\infty$, minimum $+\infty$, product 1.

## A whole range changes: lazy

"Plus 5 for all from 100 to 900." Do we have to change every worker? No. The boss of an area that lies completely inside changes his own number, and notes: "**you still owe 5**, I will tell you later." Only if someone asks below him does he pass the note down.

Being lazy pays: again $O(\log n)$. The mistake here is always the same: you go down and forget to pass the note on first.

?? A segment tree for the minimum. What does a node completely outside of the question return?
* Plus infinity
- 0
- Its own minimum
= It must not influence the result. min(x, infinity) is x.

## Which one do I take?

| | Take |
| Nothing changes | prefix sums |
| Changes first, questions after | difference array |
| Sums, mixed | Fenwick |
| Max, min, or ranges change | segment tree |

In a normal interview the segment tree is rare. If you can name it and say why the simpler ones are not enough, this is often sufficient. In contests you need it often.

## In which order to practise

1. **Range Sum Query - Mutable (307)**
2. **My Calendar III (732)**: lazy with maximum
3. **Range Module (715)**
4. **The Skyline Problem (218)**

## What to remember

Outside: neutral. Inside: at once. Half: ask both. Array of $4n$. $O(\log n)$ for questions and changes. And for "outside", the right neutral value.
