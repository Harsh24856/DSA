A row of buildings: `2 1 5 6 2 3`. You want to hang the largest possible **rectangular** poster on them. How large can it be? The height is limited by the lowest building it covers. That is the famous histogram question. With the waiting people from the monotonic stack it is one pass.

## Turn the question around

Do not ask "which rectangle?", there are far too many. Ask for **each building**: if it is the lowest, how wide can the poster become?

It can grow to the left and to the right, as long as the others are at least as high. It stops at the first **lower** one on each side.

$$ \text{area} = \text{height} \times (\text{first lower right} - \text{first lower left} - 1) $$

The 5 at position 2: lower on the left is the 1 (position 1), lower on the right the 2 (position 4). Width 4 - 1 - 1 = 2. Area 10.

Next lower, previous lower: that is the monotonic stack!

## The stack

Heights in it **grow**. A lower one comes: all higher ones are finished, for them the right border has been found.

And the left border? The one that lies **below** it in the stack. Because everything between them was higher and has already gone.

!viz

```cpp
int largestRectangle(vector<int> h) {
    h.push_back(0);                                    // the lowest of all, so everybody gets finished
    stack<int> st;                                     // positions, heights growing
    int best = 0;
    for (int i = 0; i < (int)h.size(); i++) {
        while (!st.empty() && h[st.top()] >= h[i]) {
            int height = h[st.top()]; st.pop();
            int left = st.empty() ? -1 : st.top();     // the first lower one on the left
            best = max(best, height * (i - left - 1));
        }
        st.push(i);
    }
    return best;
}
int main() {
    cout << largestRectangle({2, 1, 5, 6, 2, 3}) << " " << largestRectangle({2, 2, 2}) << " " << largestRectangle({}) << "\n";
}
```
```out
10 6 0
```

## By hand

| i | Height | Finished | Area |
| 0 | 2 | | |
| 1 | 1 | 2 at 0 | 2 × 1 = 2 |
| 2 | 5 | | |
| 3 | 6 | | |
| 4 | 2 | 6 at 3 | 6 × 1 = 6 |
| 4 | 2 | 5 at 2 | 5 × 2 = 10 |
| 5 | 3 | | |
| 6 | 0 | 3 at 5 | 3 × 1 = 3 |
| 6 | 0 | 2 at 4 | 2 × 4 = 8 |
| 6 | 0 | 1 at 1 | 1 × 6 = 6 |

Look at the 2 at position 4: its width is 4. It goes back over 5 and 6, although these left the stack long ago. That is why the left border is the **new top** and not the own position minus 1.

### Why the 0 at the end?

`1 2 3` only grows. Nobody would ever be finished. The 0 is lower than all, so it clears the stack. Such an artificial end is called a **sentinel**. It saves a second loop.

### Equal heights?

`2 2 2` gives 6. At equal height the older one is popped, with too small a width. Does it matter? No: the **last** of the equal ones gets the full width. The maximum is right.

## A rectangle in a matrix

"The largest rectangle of 1s." Go row by row. In each row, each column has a height: how many 1s are above each other? That is a histogram! So n times the function above. A frightening question becomes a loop around something you already have.

## The sum of all minimums

"For all pieces of the array, add up the smallest number." Again: for each number, **in how many pieces** is it the smallest? Left possibilities times right possibilities. With equal numbers, be strict on one side (`<`) and not on the other (`<=`), otherwise you count some twice.

?? Heights 3, 1, 3. What is the largest rectangle?
* 3
- 6
- 9
= The 1 gives width 3, area 3. Each 3 alone has width 1, area 3 too.

## In which order to practise

1. **Daily Temperatures (739)** first
2. **Largest Rectangle in Histogram (84)**
3. **Maximal Rectangle (85)**
4. **Sum of Subarray Minimums (907)**
5. **Trapping Rain Water (42)**: also possible with a stack

## What to remember

For each bar: how far can it go as the lowest one? The new one is the right border, the one below is the left. Zero at the end. $O(n)$.
