You have a list of daily profits: `-2 1 -3 4 -1 2 1 -5 4`. Which days **in a row** together brought the most? Try all pieces? There are about n²/2. Kadane's idea needs one pass and two variables. And it begins with a question to yourself on each day.

## The question

You stand on a day and carry the sum of the days before. Today's number is 4. The carried sum is -2.

- Take it along: -2 + 4 = 2
- Start new: 4

Start new, of course. A **negative** past only pulls you down.

$$ \text{run} = \max(x, \; \text{run} + x) $$

`run` is the best sum of a piece that **ends exactly here**. And because the best piece must end somewhere, we keep the largest `run` we have seen.

!viz

## By hand

| x | run + x | run | best |
| -2 | | -2 | -2 |
| 1 | -1 | **1** new | 1 |
| -3 | -2 | -2 | 1 |
| 4 | 2 | **4** new | 4 |
| -1 | 3 | 3 | 4 |
| 2 | 5 | 5 | 5 |
| 1 | 6 | 6 | 6 |
| -5 | 1 | 1 | 6 |
| 4 | 5 | 5 | 6 |

The answer 6 is the piece `4 -1 2 1`.

Look at the -1. It hurts, and still we take it, because after it something good comes. We only stop when the **whole** sum before us is negative.

```cpp
int maxSubArray(const vector<int>& a) {
    int run = a[0], best = a[0];
    for (int i = 1; i < (int)a.size(); i++) {
        run = max(a[i], run + a[i]);
        best = max(best, run);
    }
    return best;
}
int main() {
    cout << maxSubArray({-2, 1, -3, 4, -1, 2, 1, -5, 4}) << " " << maxSubArray({-3, -1, -2}) << "\n";
}
```
```out
6 -1
```

### Why start with a[0] and not with 0?

`-3 -1 -2`. The best piece is -1. If you start with 0, you get 0, an **empty** piece that was not allowed. It is the classic mistake, and every interviewer tests it.

## This is dynamic programming

It does not look like it, but it is. "Best answer that ends at i", calculated from "best answer that ends at i - 1". Because we only need the last one, a variable is enough and not an array. When DP frightens you later, think back to these two lines.

## Variations

**The product instead of the sum.** -2 × -3 = 6: the smallest suddenly becomes the largest! So carry **both** along, the largest and the smallest. With a negative number, swap them.

**The array is a circle.** The best piece may go over the edge. Then what is **not** in it is a normal piece in the middle, and it must be as small as possible:

$$ \text{answer} = \max(\text{Kadane}, \; \text{total} - \text{smallest piece}) $$

One exception: all are negative. Then the smallest piece is everything, and nothing would remain. Then take the normal answer.

**Buy and sell a stock.** The same in disguise. Look at the daily changes: the best piece of changes is the best trade.

?? run is -4 and the next number is -1. What is the new run?
* -1
- -5
- 0
= max(-1, -4 + -1 = -5) is -1. We start anew, although the number itself is negative.

## In which order to practise

1. **Maximum Subarray (53)**
2. **Buy and Sell Stock (121)**
3. **Maximum Product Subarray (152)**
4. **Circular Subarray (918)**

## What to remember

"Is my past worth something? If not, start new." $O(n)$ time, $O(1)$ space. Begin with the first element. If they also want the positions: note the start whenever you start new.
