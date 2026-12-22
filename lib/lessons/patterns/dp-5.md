A robot stands at the top left and wants to go to the bottom right. It may only go right or down. How many ways are there in a 3 × 4 field? You could draw them all. But ask the **goal** instead: "From where can one come to you?" Only from above or from the left. Then add up their answers.

## A cell asks two neighbours

$$ \text{ways}[r][c] = \text{ways}[r-1][c] + \text{ways}[r][c-1] $$

In the first row and the first column there is only one way: straight on.

!viz

| 1 | 1 | 1 | 1 |
| 1 | 2 | 3 | 4 |
| 1 | 3 | 6 | **10** |

Each cell is the sum of the one above and the one on the left. Row by row, and when you arrive at a cell, both are already finished. That is the whole order.

## The same picture, other questions

**Cheapest way** (each field costs something): in place of plus, the minimum of both, plus your own cost.

**With obstacles:** on an obstacle 0 ways. And careful with the first row: behind an obstacle everything is 0, since you can come only from the left.

```cpp
int ways(const vector<string>& g) {                          // '#' is an obstacle
    int C = (int)g[0].size();
    vector<long long> dp(C, 0);
    dp[0] = 1;
    for (auto& row : g) for (int c = 0; c < C; c++) {
        if (row[c] == '#') dp[c] = 0;
        else if (c > 0) dp[c] += dp[c - 1];                  // old dp[c] is "from above"
    }
    return (int)dp[C - 1];
}
int cheapest(vector<vector<int>> g) {
    int R = (int)g.size(), C = (int)g[0].size();
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) {
        if (!r && !c) continue;
        g[r][c] += min(r ? g[r - 1][c] : INT_MAX, c ? g[r][c - 1] : INT_MAX);
    }
    return g[R - 1][C - 1];
}
int square(const vector<string>& g) {                        // the largest square of '1', its area
    int C = (int)g[0].size(), best = 0;
    vector<int> dp(C + 1, 0);
    for (auto& row : g) {
        int diag = 0;
        for (int c = 1; c <= C; c++) {
            int up = dp[c];
            dp[c] = row[c - 1] == '1' ? 1 + min({up, dp[c - 1], diag}) : 0;
            diag = up;
            best = max(best, dp[c]);
        }
    }
    return best * best;
}
int main() {
    cout << ways({"....", "....", "...."}) << " " << ways({"...", ".#.", "..."}) << " ";
    cout << cheapest({{1, 3, 1}, {1, 5, 1}, {4, 2, 1}}) << " " << square({"10100", "10111", "11111", "10010"}) << "\n";
}
```
```out
10 2 7 4
```

### How does one row suffice?

`dp[c]` still contains the value of the row above ("from above"). `dp[c - 1]` is already new ("from the left"). `dp[c] += dp[c - 1]` adds both. One line, one array.

## The largest square

"The largest square made only of ones." Let dp[r][c] be the side length of the largest square whose **bottom right corner** lies here.

$$ \text{dp} = 1 + \min(\text{above}, \; \text{left}, \; \text{diagonal}) $$

Why the minimum? For a square with side 3 at this place, squares with side 2 are needed above, on the left and diagonally. If one of them is smaller, there is a hole in it.

And in the end: **area** = side times side. Read what is asked for.

> Say what the cell means, with the corner. "Ends here" is nearly always right.

## Backwards: the dungeon

"The knight needs at least 1 life in every room. With how much must he start?" From the front, it does not work: you do not know whether you should keep much life or lose little on the way. From **behind** it is clear: "How much do I need when I **enter** this room?"

$$ \text{need} = \max(1, \; \min(\text{need right}, \text{need below}) - \text{room}) $$

If a DP from the front does not work, try it from the goal.

?? In the 3 × 4 field, one cell in the first row becomes an obstacle, at column 1. How many ways lead to the cell at column 3 of the first row?
* 0
- 1
- 3
= In the first row you can only come from the left, and there the way is blocked.

## Two at the same time

"Go there and back, and collect as many cherries as possible." There first and then back: greedy, wrong. Better: **two** people go at the same time from the start. The state is the position of both, (step, row 1, row 2). If they stand on the same field, it counts once.

## Is it a graph? BFS or DP?

Only right and down: no circles, so DP. In **all four** directions: circles are possible, and no cell is "finished" before the other. Then BFS or Dijkstra. This question is asked often.

## In which order to practise

1. **Unique Paths (62)**
2. **Unique Paths II (63)**
3. **Minimum Path Sum (64)**
4. **Triangle (120)**: from the bottom up
5. **Maximal Square (221)**
6. **Dungeon Game (174)**: backwards

## What to remember

From where can I come here? Combine those. First row and column separately. One row of memory. $O(R \cdot C)$.
