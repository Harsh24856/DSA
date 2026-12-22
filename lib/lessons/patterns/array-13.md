In an election, one candidate has **more than half** of all votes. You must find out who, but you may remember only one name and one number. It sounds impossible. Boyer and Moore found a way so simple that nobody believes it at first.

## Everyone cancels one

Imagine all voters in a hall. Two people with **different** opinions find each other, and both leave the hall. At the end some people are left, all with the same opinion.

Whose? If one side has more than half, all others **together** are not enough to cancel it. So it is left over.

## With one name and one counter

- The counter is 0: the next one becomes the candidate.
- The same name: plus 1.
- A different one: minus 1. (That is the pair leaving the hall.)

!viz

By hand, `2 2 1 1 1 2 2`:

| Vote | Candidate | Count |
| 2 | 2 | 1 |
| 2 | 2 | 2 |
| 1 | 2 | 1 |
| 1 | 2 | 0 |
| 1 | **1** | 1 |
| 2 | 1 | 0 |
| 2 | **2** | 1 |

In between, the 1 was the candidate, and that is all right. At the end the 2 is left, with 4 of 7 votes.

```cpp
int majority(const vector<int>& a) {
    int cand = 0, count = 0;
    for (int x : a) {
        if (count == 0) cand = x;
        count += (x == cand) ? 1 : -1;
    }
    return cand;
}
int main() {
    cout << majority({2, 2, 1, 1, 1, 2, 2}) << " " << majority({3}) << "\n";
    cout << majority({1, 2, 3}) << " (nobody has a majority here)\n";
}
```
```out
2 3
3 (nobody has a majority here)
```

### Look at the last test

`1 2 3`: the answer is 3, and that is **wrong**. Nobody has more than half. The algorithm only says: "**If** somebody has a majority, it is this one."

> Is a majority guaranteed? Read the question. If not, count the candidate in a second pass.

### Is the final count the number of votes?

No. In the example it is 1, although there are 4 votes. It is only what is left after cancelling.

## Why not a hash map?

It works: count all, $O(n)$ time. But $O(n)$ memory. And sorting? Then the middle element is the answer: $O(n \log n)$. Say both, then come with Boyer-Moore: $O(n)$ and $O(1)$.

## More than a third

"All that occur more than $n / 3$ times." How many can there be? At most 2, since three of them would be more than everything. So **two** candidates, two counters. And now three **different** ones leave the hall together.

The order of the questions is important:

1. Is it candidate 1? Plus.
2. Is it candidate 2? Plus.
3. Is counter 1 at 0? New candidate 1.
4. Is counter 2 at 0? New candidate 2.
5. Otherwise: **both** minus 1.

If you ask 3 before 2, the same number can become candidate twice. And at the end you must **always** count again here.

?? 7 votes: A A A B B C C. A has the most. Does Boyer-Moore surely find A?
* No, A has no majority
- Yes, A has the most votes
- Yes, but only sorted
= 3 of 7 is not more than half. It finds a majority, not the most frequent one.

## In general

For "more than $n / k$" there are at most $k - 1$ candidates. In the world of data streams this is called Misra-Gries, and with it you find the frequent elements of a stream that is too large to store. If you mention this, you connect it with system design.

## In which order to practise

1. **Majority Element (169)**
2. **Majority Element II (229)**
3. **Minimum Index of a Valid Split (2780)**: find the majority, then prefix counts

## What to remember

Different ones cancel each other, the majority is left. One pass, $O(1)$ space. And the sentence for the interview: "Since it is not guaranteed, I verify with a second pass."
