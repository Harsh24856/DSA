You stand in a queue in the cinema and want to know which row you are in. You cannot see it. So you ask the person in front: "Which row are you in?" They do not know either and ask the one in front. Up to the first row: "I am in 1!" Then the answer comes back: 2, 3, 4 ... and you say: mine is one more. That is **recursion**.

## Two parts, always

1. **Base case**: the first row knows it without asking.
2. **Step**: ask the same question for something **smaller**, and add your little bit.

```cpp
int row(int personInFront) {
    if (personInFront == 0) return 1;
    return row(personInFront - 1) + 1;
}
int main() { cout << row(4) << "\n"; }
```
```out
5
```

Without a base case, it asks for ever. The memory for the waiting calls runs out: **stack overflow**.

> Believe that the smaller call works. Then only add your part.

Do not try to follow all levels in your head. Nobody can do that. Ask only: if the smaller answer is right, is mine right then?

## Who is waiting?

Every call waits until the one below it is ready. All those waiting lie on a pile, the **call stack**. Its height is the memory that recursion needs, even if you create nothing else.

!viz

## What does it cost? Draw the tree

Every call is a node. Then: time is **all nodes** together, memory is the **height**.

| The function calls | Tree | Time |
| itself once with n - 1 | a chain | O(n) |
| itself once with n / 2 | a short chain | O(log n) |
| itself twice with n / 2, plus n work | flat and wide | O(n log n) |
| itself twice with n - 1 | explodes | O(2ⁿ) |

n = 30 with the last one: over a billion. If the **same** questions keep coming up, remember the answers. That is dynamic programming.

## Backtracking: trying out with going back

A maze. You go left. Dead end. You go **back** to the last crossing and try right. This is backtracking: choose, go on, take it back.

All subsets of {1, 2, 3}: for every number two possibilities, in or out.

```cpp
void go(int i, const vector<int>& a, vector<int>& path, vector<vector<int>>& out) {
    if (i == (int)a.size()) { out.push_back(path); return; }
    path.push_back(a[i]);          // choose
    go(i + 1, a, path, out);       // go on
    path.pop_back();               // take back
    go(i + 1, a, path, out);       // without it
}
int main() {
    vector<vector<int>> out;
    vector<int> path, a = {1, 2, 3};
    go(0, a, path, out);
    for (auto& s : out) { cout << "{"; for (int x : s) cout << x; cout << "} "; }
    cout << out.size() << "\n";
}
```
```out
{123} {12} {13} {1} {23} {2} {3} {} 8
```

2 × 2 × 2 = 8 subsets.

Three lines are the whole pattern: **choose, go on, take back**. Permutations, N queens, Sudoku: always the same skeleton.

### Why take back?

There is only **one** `path` for all. If you leave the 1 in it, it is also in the branch "without 1". It is like a whiteboard that everybody uses: whoever has finished wipes off their own things.

And when storing, store a **copy** (`path[:]` in Python). Otherwise in the end you have eight times the same empty list.

### Turn back early

In the maze you see from a distance: this way is walled up. Then do not go there at all. This is **pruning**. The sum is already too large? Back. It is often the difference between one second and one hour.

?? A function has a base case but calls itself with the same n. What happens?
* It never ends, until the stack overflows
- It returns 0
- The base case stops it
= The step must come closer to the base case, otherwise it is never reached.

## Simply remember

- Base case, and a step that gets smaller.
- Time: all nodes. Memory: height.
- Choose, go on, take back.
