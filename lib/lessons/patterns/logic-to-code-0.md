Somebody asks you to draw a spiral on squared paper. You can do it without thinking. Now explain it to somebody on the phone who does exactly what you say and nothing more. Suddenly it is hard. "Go right ... how far? Until where? And then?" This topic is this telephone call. No clever trick, only **precision**.

## The way

1. Do it by hand with a **small** example.
2. Watch yourself: what did you repeat? What changed?
3. Write down the state in words: "I am in row r, column c, and look right."
4. Only now write code.

Most people skip steps 1 and 2 and then fight with `+1` and `-1` for half an hour.

> If you cannot do it by hand, you cannot program it.

## Example: a spiral

A 3 × 4 field. By hand: right, down, left, up, and then the same with a smaller field.

What changes? The four **walls**. After the top row, the upper wall moves down. After the right column, the right wall moves in.

```cpp
int main() {
    vector<vector<int>> a = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}};
    int top = 0, bottom = 2, left = 0, right = 3;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) cout << a[top][c] << " ";
        top++;
        for (int r = top; r <= bottom; r++) cout << a[r][right] << " ";
        right--;
        if (top <= bottom) for (int c = right; c >= left; c--) cout << a[bottom][c] << " ";
        bottom--;
        if (left <= right) for (int r = bottom; r >= top; r--) cout << a[r][left] << " ";
        left++;
    }
    cout << "\n";
}
```
```out
1 2 3 4 8 12 11 10 9 5 6 7 
```

Why the two `if`? If only one row is left, you have already gone through it to the right. Without `if` you would go back through it once more.

The four variables with good names are half of the solution. `top` and `bottom` can be understood, `x1` and `y2` cannot.

!viz

## Cells and numbers

In a field with C columns, one can number the cells row by row:

- to the number: `r * C + c`
- back: `r = k / C`, `c = k % C`

Example with 4 columns, number 9: the row is 9 divided by 4, rounded down, so 2. The column is the remainder, 9 % 4 = 1. You need this everywhere where a field is treated like one long row.

## Around in a circle

The remainder `%` turns a row into a circle. 5 chairs, you sit on 4 and go 3 further: (4 + 3) % 5 = 2.

And backwards? (1 - 3) % 5 gives -2 in C++. So add once: (1 - 3 + 5) % 5 = 3.

## Neighbours without eight times if

```text
int dr[] = {-1, 0, 1, 0};
int dc[] = {0, 1, 0, -1};
for (int k = 0; k < 4; k++) { int nr = r + dr[k], nc = c + dc[k]; ... }
```

Up, right, down, left, as a list. Turning right is `(k + 1) % 4`. First check whether nr and nc are still in the field, **then** look into the cell.

## Everything at the same time

In the Game of Life all cells change **at once**. If you change one directly, its neighbour already sees the new value, and it goes wrong. Solution: a second field for the new state, or remember old and new in the same cell with two bits.

## Test like a pessimist

- 0 elements, 1 element, 2 elements
- one row, one column
- even and odd size
- everything the same
- the largest possible value (overflow!)

Go through your code with the finger for the smallest case. That finds nine out of ten mistakes.

?? A field has 6 columns. In which row and column is number 20?
* row 3, column 2
- row 2, column 3
- row 3, column 3
= 20 / 6 is 3, remainder 2. Check: 3 × 6 + 2 = 20.

## Simply remember

- First by hand, then in words, then in code.
- Good names for the walls.
- `/` for the row, `%` for the column and for circles.
- Test the smallest cases.
