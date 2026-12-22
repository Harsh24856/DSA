All subsets of `a b c`. For each letter you decide: in or out. Yes or no, 1 or 0. Three letters, three bits. So each subset **is** a number from 0 to 7! Then you do not need recursion: just count.

## Counting is choosing

| Number | Bits | Subset |
| 0 | 000 | nothing |
| 1 | 001 | a |
| 2 | 010 | b |
| 3 | 011 | a b |
| 4 | 100 | c |
| 5 | 101 | a c |
| 6 | 110 | b c |
| 7 | 111 | a b c |

Bit 0 belongs to a, bit 1 to b, bit 2 to c. When you count from 0 to $2^n - 1$, every combination comes exactly once. The counting does the work.

!viz

```cpp
int main() {
    vector<string> items{"a", "b", "c"};
    int n = (int)items.size();
    for (int mask = 0; mask < (1 << n); mask++) {
        string s;
        for (int i = 0; i < n; i++) if (mask >> i & 1) s += items[i];
        cout << "[" << s << "]";
    }
    cout << "\n";

    auto letters = [](const string& w) { int m = 0; for (char c : w) m |= 1 << (c - 'a'); return m; };
    cout << ((letters("abcw") & letters("xtfn")) == 0) << ((letters("abcw") & letters("baz")) == 0) << "\n";
}
```
```out
[][a][b][ab][c][ac][bc][abc]
10
```

## How large may n be?

$2^{20}$ is a million, times 20 for the inner loop: 20 million. All right. $2^{30}$ is a billion: too much.

> n up to 20 in the question? That is a hint. They are telling you: "try all subsets."

Look at the limits **first**. They often give away the solution.

## A set in one number

The second use is even more common. A set of up to 32 things fits into one int. And operations on sets become **one** instruction:

| Set | Bits |
| together | `a \| b` |
| in both | `a & b` |
| nothing in common | `(a & b) == 0` |
| in a but not in b | `a & ~b` |
| is a contained in b? | `(a & b) == a` |
| how many? | count the ones |

"Do two words have a letter in common?" Without bits: compare letters, 26 steps or more. With bits: turn each word into a mask once, then one AND per pair. In the program: `abcw` and `xtfn` have nothing in common, `abcw` and `baz` do.

## A visited list as a number

In the travelling salesman question, the state is "where am I, and **which cities have I already been to**?" A set cannot be an index in an array. But a mask can! `dp[mask][city]`. This is bitmask DP, and it has its own lesson in the DP topic.

?? You have 4 items. Which mask takes the first and the last item?
* 9
- 5
- 8
= Item 0 is bit 0, worth 1, and item 3 is bit 3, worth 8. 1 + 8 = 9, that is 1001.

## Mask or recursion?

:::
#### Bitmask loop
Short, no stack, simple.

Always looks at all $2^n$.
#### Backtracking
A bit longer.

Can **cut off** early: "the sum is already too large, stop here."
:::

If much can be cut off, take backtracking. If everything must be seen anyway, take the loop.

## In which order to practise

1. **Subsets (78)**
2. **Maximum Product of Word Lengths (318)**
3. **Maximum Length with Unique Characters (1239)**
4. **Partition to K Equal Sum Subsets (698)**

## What to remember

A mask is a set, bit i is the i-th thing. Count from 0 to `1 << n`: all subsets, $O(n \cdot 2^n)$. n up to about 20. And comparing sets costs one instruction.
