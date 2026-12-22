Three people, three jobs, a table of costs. Each gets exactly one. Which division is the cheapest? All orders: 3! = 6, all right. With 15 people it is over a trillion. But think: persons 0 to 4 have done five jobs. **Who** did which one no longer matters. Only **which jobs are taken** matters. And there are much fewer such sets than orders.

## The set as a number

You know masks: bit j is 1 if job j is taken. So a set is a normal number and can be an **index** in an array.

$$ \text{dp}[\text{mask}] = \text{the cheapest cost at which exactly these jobs are taken} $$

And whose turn is it? The number of ones tells you: if two jobs are taken, persons 0 and 1 are finished, and person 2 comes next.

$$ \text{dp}[\text{mask} \; | \; 2^j] = \min(\dots, \; \text{dp}[\text{mask}] + \text{cost}[p][j]) $$

!viz

By hand, costs 9 2 7 / 6 4 3 / 5 8 1:

| mask | taken | dp |
| 000 | nothing | 0 |
| 001 | job 0 | 9 |
| 010 | job 1 | 2 |
| 100 | job 2 | 7 |
| 011 | 0 and 1 | min(9 + 4, 2 + 6) = 8 |
| 110 | 1 and 2 | min(2 + 3, 7 + 4) = 5 |
| 101 | 0 and 2 | min(9 + 3, 7 + 6) = 12 |
| 111 | all | min(8 + 1, 5 + 5, 12 + 8) = **9** |

For `011` we remember only the 8. That persons 0 and 1 could also do it for 13 is forgotten. Here the time is saved.

```cpp
int assign(const vector<vector<int>>& cost) {
    int n = (int)cost.size();
    vector<int> dp(1 << n, 1e9);
    dp[0] = 0;
    for (int m = 0; m < (1 << n); m++) {
        int p = __builtin_popcount(m);                       // whose turn
        for (int j = 0; j < n; j++) if (!(m >> j & 1)) dp[m | (1 << j)] = min(dp[m | (1 << j)], dp[m] + cost[p][j]);
    }
    return dp.back();
}
int tour(const vector<vector<int>>& d) {                     // start at 0, visit all, back to 0
    int n = (int)d.size();
    vector<vector<int>> dp(1 << n, vector<int>(n, 1e9));
    dp[1][0] = 0;
    for (int m = 1; m < (1 << n); m++) for (int v = 0; v < n; v++) if (dp[m][v] < 1e9)
        for (int u = 0; u < n; u++) if (!(m >> u & 1)) dp[m | (1 << u)][u] = min(dp[m | (1 << u)][u], dp[m][v] + d[v][u]);
    int best = INT_MAX;
    for (int v = 1; v < n; v++) best = min(best, dp.back()[v] + d[v][0]);
    return best;
}
int main() {
    cout << assign({{9, 2, 7}, {6, 4, 3}, {5, 8, 1}}) << " ";
    cout << tour({{0, 10, 15, 20}, {10, 0, 35, 25}, {15, 35, 0, 30}, {20, 25, 30, 0}}) << "\n";
}
```
```out
9 80
```

### Is every mask finished in time?

Taking a job adds a bit, and the number becomes **larger**. So count m upwards, and everything smaller is finished. No sorting by the number of ones.

## The travelling salesman

"Visit all cities once and return, as short as possible." Which cities you have been to is not enough: from **where** do you go on? So the state is (mask, city).

$2^n \cdot n$ states, n steps each: $O(2^n \cdot n^2)$. With n = 15: 7 million. In place of 15! = 1.3 trillion.

> What do I have to know? "Which are finished" (mask), and perhaps "where am I".

## n is the hint

| n in the question | Think of |
| up to 10 | all orders |
| **up to 15 or 20** | **bitmask DP** |
| up to 40 | meet in the middle |
| up to 500 | $n^3$, intervals |
| up to 100,000 | $n \log n$ |

"n <= 16" is practically never chance.

?? 4 jobs, mask = 1010. Whose turn is it, and which jobs are free?
* Person 2, jobs 0 and 2
- Person 1, jobs 1 and 3
- Person 10, none
= Two ones, so two people (0 and 1) are finished. Bits 0 and 2 are 0, so those jobs are free.

## Dividing into groups

"Distribute the tasks over as few sessions of 3 hours as possible." For each mask remember a **pair**: (number of sessions, how full is the last one). Then try to add each free task: does it still fit into the last one, or does a new session begin? The smaller pair wins. That is quicker than trying all submasks.

## BFS over masks

"The shortest way that visits all nodes, repeating allowed." State (node, mask), each step costs 1: BFS. You begin at **all** nodes at the same time. It is multi-source BFS with a larger state. See how the building blocks can be put together?

## In which order to practise

1. **Beautiful Arrangement (526)**
2. **Partition to K Equal Sum Subsets (698)**
3. **Shortest Path Visiting All Nodes (847)**
4. **Minimum Work Sessions (1986)**
5. **Stickers to Spell Word (691)**

## What to remember

The set of what is done is the state. $2^n$ instead of n!. Masks from small to large. n up to about 20. Brackets around `1 << j`.
