You have one meeting room and ten requests. You want as many meetings as possible. Greedy means: take the choice that looks best **now**, never look back. That is fast and short. But it is only right if "best now" is also "best in the end". So this lesson is about two things: the rule, and how you convince somebody that it works.

## What greedy is, and what it is not

:::
#### Greedy
One choice at each step. Never undone.

Fast, often only a sort and a loop.
#### Dynamic programming
Try all choices and keep the best.

Slower, but always right.
:::

A simple example where greedy fails: coins 1, 5, 11 and the amount 15. Greedy takes 11, then four ones: 5 coins. But 5 + 5 + 5 needs 3. The big coin looked good and led into a dead end.

> Greedy needs a reason. "It feels right" is not one.

## The meeting room

Which meeting do you take first? Try the ideas on small examples:

| Rule | Example | Result |
| starts first | 1-10, 2-3, 4-5 | takes 1, possible are 2 |
| shortest | 1-5, 4-7, 6-10 | takes 1, possible are 2 |
| **ends first** | both | 2 and 2 |

Whoever ends first leaves the most time for the others.

!viz

```cpp
int maxMeetings(vector<pair<int, int>> v) {
    sort(v.begin(), v.end(), [](auto& a, auto& b) { return a.second < b.second; });
    int count = 0, freeAt = INT_MIN;
    for (auto [s, e] : v)
        if (s >= freeAt) { count++; freeAt = e; }
    return count;
}
int main() {
    cout << maxMeetings({{1, 10}, {2, 3}, {4, 5}}) << " "
         << maxMeetings({{1, 5}, {4, 7}, {6, 10}}) << " "
         << maxMeetings({{1, 2}, {3, 4}, {0, 6}, {5, 7}, {8, 9}, {5, 9}}) << "\n";
}
```
```out
2 2 4
```

The last example by hand, sorted by end:

| Meeting | Room free at | Take? |
| 1-2 | start | yes |
| 3-4 | 2 | yes |
| 0-6 | 4 | no, starts at 0 |
| 5-7 | 4 | yes |
| 8-9 | 7 | yes |
| 5-9 | 9 | no |

## Why is this right? The exchange argument

Take any best plan. Say its first meeting is X. Ours is E, the one that ends first of all.

E ends no later than X. So take X out and put E in. Everything after it still fits, and the number is the same. So there **is** a best plan that starts with E.

After E the same question remains, only smaller. Again the same argument. Done.

This is the standard proof for greedy: *"swap my choice into any best answer, and it does not get worse."* Four sentences. Learn them.

## How do I test a greedy idea?

1. Look for a **counterexample** with 3 elements. Most wrong rules die here.
2. Try the exchange argument.
3. If both leave you unsure: DP is the safe way.

Do step 1 aloud in the interview. It shows more than a lucky right answer.

?? Coins 1, 5, 10, 25 and the amount 30. Does "largest coin first" give the best answer?
* Yes, 25 + 5, and for this coin system it always works
- No, never use greedy for coins
- Yes, and it works for all coin systems
= For 1, 5, 10, 25 it is right. For 1, 5, 11 it is not. It depends on the coins, so the general question needs DP.

## Words that point to greedy

"As many as possible", "as few as possible", "as large as possible", together with a **sorting** that suggests itself. And n up to 100,000, so there is no time for $n^2$.

If instead it says "count the ways" or each thing has its **own value**, it is usually DP.

## In which order to practise

1. **Non-overlapping Intervals (435)**
2. **Minimum Arrows (452)**
3. **Maximum Length of Pair Chain (646)**
4. **Queue Reconstruction by Height (406)**: which order makes the rest easy?

## What to remember

One choice, never back. First look for a counterexample, then exchange. For meetings: sort by the end. $O(n \log n)$.
