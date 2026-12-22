A maze. You go left. Dead end. You go **back** to the last crossing and take another way. You do not begin again at the entrance. This going back is what the whole method is named after. With it you find all combinations, all orders, all solutions of a Sudoku, always with the same ten lines.

## The ten lines

```text
solve(state):
    if finished: note a copy; return
    for each possible choice:
        choose          // do it
        solve(next)     // see how far it goes
        undo            // take it back
```

> Choose, go on, undo. Whatever you change before the call, you must change back after it.

!viz

## Three questions before writing

1. What is a **choice** here?
2. When am I **finished**?
3. Which choices can I **cut off** at once?

### Subsets, combinations, permutations

They look different, but the difference is only **from where the loop starts**:

| | Loop starts at | Next call with |
| Combinations (order does not matter) | `start` | `i + 1` |
| ... each may be used again | `start` | `i` |
| Permutations (order matters) | 0 | skip used ones |

Why `start`? So that after choosing 3 you never go back to the 1. Otherwise you get 1-3 **and** 3-1.

```cpp
void combine(const vector<int>& c, int rest, int start, vector<int>& path, vector<vector<int>>& out) {
    if (rest == 0) { out.push_back(path); return; }        // a copy
    for (int i = start; i < (int)c.size() && c[i] <= rest; i++) {   // sorted: too large, so stop
        path.push_back(c[i]);
        combine(c, rest - c[i], i, path, out);             // i: may be used again
        path.pop_back();
    }
}
int queens(int n, int row, unsigned cols, unsigned d1, unsigned d2) {
    if (row == n) return 1;
    int count = 0;
    for (int c = 0; c < n; c++) {
        unsigned a = 1u << c, b = 1u << (row + c), d = 1u << (row - c + n);
        if ((cols & a) || (d1 & b) || (d2 & d)) continue;  // attacked
        count += queens(n, row + 1, cols | a, d1 | b, d2 | d);
    }
    return count;
}
int main() {
    vector<vector<int>> out; vector<int> path;
    combine({2, 3, 6, 7}, 7, 0, path, out);
    for (auto& v : out) { for (int x : v) cout << x << " "; cout << "| "; }
    cout << "\n" << queens(4, 0, 0, 0, 0) << " " << queens(8, 0, 0, 0, 0) << "\n";
}
```
```out
2 2 3 | 7 | 
2 92
```

By hand, the beginning of `combine` for 7:

| Path | Rest | |
| 2 | 5 | go on |
| 2 2 | 3 | go on |
| 2 2 2 | 1 | nothing fits, back |
| 2 2 3 | 0 | **found** |
| 2 3 | 2 | nothing fits from 3 on, back |
| 3 | 4 | go on |

### Where is the undo in the queens?

There is none! `cols | a` creates a **new** number for the call, the old one stays. If you pass values and do not change anything, there is nothing to undo. Both ways are fine, just do not mix them.

## Cutting off makes it fast

It is exponential, that cannot be changed. But whether you cut off **early** decides between milliseconds and hours. The numbers are sorted, and this one is already too large? Then `break` instead of `continue`: all after it are too large as well.

8 queens: without checks 16 million positions. With checks in each row only about 2,000.

## Duplicates

`1 1 2`: the subset `1 2` would come twice. Sort first, and skip on the **same level** equal ones:

```text
if (i > start && a[i] == a[i - 1]) continue;
```

`i > start` means: as the first choice on this level it is allowed, as the second equal one not.

?? All results of your program are empty lists. Why?
* You stored a reference to path and not a copy
- The base case is missing
- The list is not sorted
= At the end path is empty again because of the undoing, and all entries point to it. It happens in Python and Java; push_back in C++ copies.

## In which order to practise

1. **Subsets (78)**
2. **Combinations (77)**
3. **Combination Sum (39)**
4. **Permutations (46)**
5. **N-Queens (51)**

## What to remember

Choose, go on, undo. `start` decides about the order. Cut off as early as you can. Save copies.
