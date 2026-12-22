"What is the sum from position 1 to 4?" Easy, add four numbers. "And from 0 to 5? And 2 to 3?" With 100,000 questions on 100,000 numbers that is ten billion additions. We will prepare something **once**, and then answer each question with a single subtraction.

## The idea: a running total

Think of the kilometre stones on a road. How far is it from stone 12 to stone 30? You do not measure. You calculate 30 - 12 = 18.

We put such stones on the array. $P[i]$ is the sum of the **first i** numbers.

| i | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| Number before it | | 3 | 1 | 4 | 1 | 5 | 9 |
| $P[i]$ | 0 | 3 | 4 | 8 | 9 | 14 | 23 |

The sum from position $l$ to $r$, both included:

$$ \text{sum}(l, r) = P[r + 1] - P[l] $$

Positions 1 to 4 are 1 + 4 + 1 + 5 = 11. And with stones: 14 - 3 = 11.

!viz

### Why does P have one more place?

$P[0] = 0$ is the sum of **nothing**. Without it, each range starting at 0 would need an `if`. With it, one formula is enough for all.

## The stronger trick: how many subarrays have the sum k?

Now we do not know $l$ and $r$. We are looking for all pairs with

$$ P[r + 1] - P[l] = k $$

Stand at the right end. You know the current total, call it `sum`. Then you are looking for an **earlier** total of

$$ P[l] = \text{sum} - k $$

"How often have I already seen this number?" That is a question for a **hash map**. You know the trick from Two Sum.

By hand, `1 2 1 2`, k = 3:

| Number | sum | sum - 3 | Seen before | Total found |
| start | 0 | | 0 once | 0 |
| 1 | 1 | -2 | 0 times | 0 |
| 2 | 3 | 0 | 1 time | 1 |
| 1 | 4 | 1 | 1 time | 2 |
| 2 | 6 | 3 | 1 time | 3 |

```cpp
int subarraySum(const vector<int>& a, int k) {
    unordered_map<int, int> seen{{0, 1}};       // the empty prefix
    int sum = 0, count = 0;
    for (int x : a) {
        sum += x;
        auto it = seen.find(sum - k);           // first look
        if (it != seen.end()) count += it->second;
        seen[sum]++;                            // then write
    }
    return count;
}
int main() {
    cout << subarraySum({1, 2, 1, 2}, 3) << "\n";
    cout << subarraySum({1, -1, 1, -1}, 0) << "\n";
}
```
```out
3
4
```

### Why does the map start with {0: 1}?

For subarrays that start at the **very beginning**. In the table, the first hit came from there. If you forget it, exactly those are missing, and the small tests often still pass.

### Why not a sliding window?

A window needs the promise "longer means more". With negative numbers this is false: the sum can go down when you add. Prefix sums do not care.

?? You first write seen[sum]++ and then look up sum - k. When is that wrong?
* When k is 0
- When k is negative
- Never
= With k = 0 you would find yourself, the empty subarray. So look first, then write.

## Variations

- **Divisible by k:** two totals with the same **remainder**. Store `((sum % k) + k) % k`, since in C++ the remainder can be negative.
- **Longest instead of how many:** store the **first** position, not the count.
- **As many 0s as 1s:** count a 0 as -1, then look for sum 0.
- **Product except self:** a prefix from the left and one from the right.
- **2D:** the same with rectangles: whole, minus above, minus left, plus corner.

## In which order to practise

1. **Range Sum Query (303)**
2. **Find Pivot Index (724)**
3. **Subarray Sum Equals K (560)**: the most important
4. **Continuous Subarray Sum (523)**: remainders
5. **Range Sum 2D (304)**

## What to remember

One pass to prepare, then $O(1)$ per question. "Subarray" plus "sum equals" plus "negative numbers" means prefix and map. And if the numbers **change** in between, you need a Fenwick tree, a few patterns further on.
