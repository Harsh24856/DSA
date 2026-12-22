Turn a picture by 90 degrees, **in place**. Where does the pixel in the upper left go? To the upper right. And that one? To the lower right. Four pixels in a circle, and it quickly becomes confusing. But two very simple movements together do the same, and you can write both blind.

## Two mirrors make a rotation

`1 2 3 / 4 5 6 / 7 8 9` should become `7 4 1 / 8 5 2 / 9 6 3`.

1. **Transpose:** mirror on the diagonal. Rows become columns: `1 4 7 / 2 5 8 / 3 6 9`.
2. **Reverse each row:** `7 4 1 / 8 5 2 / 9 6 3`. Finished.

!viz

### Why does it work?

The cell (r, c) goes to (c, r) when transposing. Then reversing the row: the column r becomes n - 1 - r. So altogether:

$$ (r, c) \to (c, \; n - 1 - r) $$

Check: 1 is at (0, 0). It goes to (0, 2), upper right. Exactly.

```cpp
void rotate(vector<vector<int>>& m) {
    int n = (int)m.size();
    for (int r = 0; r < n; r++)
        for (int c = r + 1; c < n; c++) swap(m[r][c], m[c][r]);     // only above the diagonal
    for (auto& row : m) reverse(row.begin(), row.end());
}
int main() {
    vector<vector<int>> m{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
    rotate(m);
    for (auto& row : m) { for (int x : row) cout << x << " "; cout << "\n"; }
}
```
```out
7 4 1 
8 5 2 
9 6 3 
```

### Why c = r + 1?

If `c` runs from 0, you swap (0,1) with (1,0), and later (1,0) with (0,1). Twice swapped is not swapped at all! The matrix looks as before, and you search for the bug for ten minutes. Each pair only once: above the diagonal.

## All directions

| What you want | How |
| 90 degrees to the right | transpose, reverse the **rows** |
| 90 degrees to the left | transpose, reverse the **columns** (order of the rows) |
| 180 degrees | reverse the rows and the order of the rows |

Do not learn that by heart. Take a sheet with `1 2 / 3 4` and try. It takes 20 seconds.

## The same idea in one dimension

Rotate an array by k to the right: also with mirrors. Reverse everything, then the first k, then the rest.

`1 2 3 4 5`, k = 2: `5 4 3 2 1`, then `4 5 3 2 1`, then `4 5 1 2 3`.

The words of a sentence backwards: reverse everything, then each word. The same again.

> A rotation is two reflections. In geometry, in arrays, in sentences.

And k may be larger than n. `k %= n` first, otherwise you read outside of the array.

?? You transpose with both loops from 0 to n - 1. What comes out?
* The original matrix
- The transposed one
- The rotated one
= Each pair is swapped twice, so everything is back where it was.

## If it is not a square

A matrix 2 x 3 becomes 3 x 2 after rotating. This cannot be done in place, the shape is different. Make a new one, and use the formula directly: `out[c][rows - 1 - r] = m[r][c]`. Say this without being asked.

## The other solution

Four cells in a circle, ring by ring from outside to inside. It is also $O(n^2)$ and $O(1)$. Nothing wrong with it, but four index formulas in one line are four chances for a mistake. With 15 minutes on the clock, take the two mirrors.

## In which order to practise

1. **Rotate Array (189)**
2. **Rotate Image (48)**
3. **Rotate String (796)**
4. **Reverse Words (151)**

## What to remember

Transpose above the diagonal only, then reverse each row. $O(n^2)$ time, that is each cell twice, and $O(1)$ space. `k %= n` for arrays.
