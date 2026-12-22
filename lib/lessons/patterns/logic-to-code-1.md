"Print the matrix in a spiral." A child can do that with a finger. No theory is needed. But writing it down without an off-by-one error, that is the test. This topic is about one ability: to turn something you **see** into clean loops.

## Do not think of steps, think of walls

The beginner writes: "go right, until something is there, then turn". This needs a second matrix for "visited" and a direction.

Better: there are four **walls**. `top`, `bottom`, `left`, `right`. Everything within them is still to do.

1. Upper row, from left to right. Then the upper wall moves down.
2. Right column, from top to bottom. Then the right wall moves in.
3. Lower row, backwards. Then the lower wall moves up.
4. Left column, upwards. Then the left wall moves in.

!viz

```cpp
vector<int> spiral(const vector<vector<int>>& m) {
    vector<int> out;
    int top = 0, bottom = (int)m.size() - 1, left = 0, right = (int)m[0].size() - 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) out.push_back(m[top][c]);
        top++;
        for (int r = top; r <= bottom; r++) out.push_back(m[r][right]);
        right--;
        if (top <= bottom) { for (int c = right; c >= left; c--) out.push_back(m[bottom][c]); bottom--; }
        if (left <= right) { for (int r = bottom; r >= top; r--) out.push_back(m[r][left]); left++; }
    }
    return out;
}
int main() {
    for (int x : spiral({{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}})) cout << x << " ";
    cout << "\n";
    for (int x : spiral({{1, 2, 3}})) cout << x << " ";
    cout << "\n";
}
```
```out
1 2 3 4 8 12 11 10 9 5 6 7 
1 2 3 
```

### Why the two ifs?

Test with a **single row**: `1 2 3`. Step 1 prints everything, `top` is now 1, `bottom` is 0. Without the `if`, step 3 would print the same row again, backwards: `1 2 3 2 1`.

So after each wall that moves, ask: is there still something left?

> Test matrices with 1 row, 1 column and 1 element. There all mistakes hide.

## Zero the rows and columns

"Where there is a 0, set the whole row and column to 0." If you do it at once, you create **new** zeros, and later you believe they were there from the beginning. At the end everything is 0.

So: first only **note**, then change. Two passes. And where to note, if you may not use extra memory? In the first row and first column of the matrix itself. (Whether they themselves had a zero, you must remember separately.)

This rule is worth more than the question:

> Never change what you still have to read.

## Two formulas you should have ready

- **Diagonals:** on the same diagonal, `row + col` is the same. For the other direction, `row - col`.
- **2D to 1D:** `i = row * cols + col`, and back: `row = i / cols`, `col = i % cols`.

?? A matrix of 5 x 5. Which cells have row + col = 2?
* (0,2), (1,1), (2,0)
- (2,0), (2,1), (2,2)
- (0,2), (1,2), (2,2)
= They lie on one diagonal from the top right to the bottom left. There are 9 such diagonals, from 0 to 8.

## How to begin in the interview

1. Draw a 3 x 4 matrix. Not a square one, otherwise you do not notice mixed up rows and columns.
2. Give names to the borders.
3. Say in one sentence what is true at the beginning of each round.
4. Then write.

## In which order to practise

1. **Pascal's Triangle (118)**
2. **Spiral Matrix (54)**
3. **Set Matrix Zeroes (73)**
4. **Diagonal Traverse (498)**
5. **Rotate Image (48)**: next pattern

## What to remember

Four walls that move inwards, and after each move a question whether something is left. Every cell once: $O(rows \cdot cols)$.
