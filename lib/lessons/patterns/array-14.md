With prefix sums every range is one subtraction. But then somebody **changes** a number. All sums behind it are wrong, and you calculate up to n of them again. If changes and questions alternate, that is slow. We need something in the middle: not everything summed up, and not nothing. The Fenwick tree does both in $\log n$.

## Two extremes and the middle

| | Change a number | Sum of the first i |
| Plain array | $O(1)$ | $O(n)$ |
| Prefix sums | $O(n)$ | $O(1)$ |
| **Fenwick tree** | $O(\log n)$ | $O(\log n)$ |

For a million numbers, log n is 20.

## The idea: packages

How do you pay 13 rupees? 8 + 4 + 1. With few coins of the sizes 1, 2, 4, 8 you can pay any sum.

In the same way we store sums of **blocks** with the lengths 1, 2, 4, 8. The sum of the first 13 numbers: a block of 8, one of 4, one of 1. Three additions and not thirteen.

Which block stands at position i? As long as the **last 1 bit** of i:

| i | Binary | Length | Covers |
| 1 | 0001 | 1 | 1 |
| 2 | 0010 | 2 | 1 to 2 |
| 4 | 0100 | 4 | 1 to 4 |
| 6 | 0110 | 2 | 5 to 6 |
| 7 | 0111 | 1 | 7 |
| 8 | 1000 | 8 | 1 to 8 |

You get the last 1 bit with a small trick: `i & -i`.

## The two walks

**Sum of the first 7:** block 7 (only 7), then away with the last bit: 6 (5 to 6), then 4 (1 to 4), then 0, finished.

$$ 7 \to 6 \to 4 \to 0 $$

**Number 5 changes:** which blocks contain it? 5, then **plus** the last bit: 6, then 8.

$$ 5 \to 6 \to 8 $$

Down to ask, up to change. That is everything.

!viz

```cpp
struct Fenwick {
    vector<long long> t;
    Fenwick(int n) : t(n + 1, 0) {}
    void add(int i, long long d) {                    // position i, 0-based
        for (i++; i < (int)t.size(); i += i & -i) t[i] += d;
    }
    long long prefix(int i) const {                   // sum of the first i numbers
        long long s = 0;
        for (; i > 0; i -= i & -i) s += t[i];
        return s;
    }
    long long range(int l, int r) const { return prefix(r + 1) - prefix(l); }
};
int main() {
    vector<int> a{5, 2, 9, -3, 5, 20, 10, -7};
    Fenwick f((int)a.size());
    for (int i = 0; i < (int)a.size(); i++) f.add(i, a[i]);
    cout << f.range(1, 6) << " ";
    f.add(2, 100 - 9);                                // a[2] becomes 100
    cout << f.range(1, 6) << "\n";
}
```
```out
43 134
```

Check by hand: 2 + 9 - 3 + 5 + 20 + 10 = 43. And with 100 instead of 9: 43 + 91 = 134.

### Why does it count from 1?

What is the last 1 bit of 0? There is none. `0 & -0` is 0, and `i += 0` never ends. So inside it always begins with 1.

### add means "plus", not "set"

"a[2] is now 100" means plus the **difference**: 100 - 9 = 91. For that you must remember the old value in your own array. This is mistake number one.

?? The prefix sum of 12 (binary 1100) reads which positions?
* 12, then 8
- 12, 11, 10, down to 1
- 12, then 6, then 3
= Remove the last 1 bit each time: 1100, 1000, 0. Two blocks of the lengths 4 and 8.

## The other great use: counting

Use the **values** as positions. "How many numbers up to 50 have I seen?" is `prefix(50)`. So you count inversions, or "how many smaller ones after me", simply from right to left.

Are the values huge? Only their order matters: sort them and take the rank. This is called **compression**.

## Fenwick or segment tree?

Fenwick: sums, ten lines, quick. But for a maximum it does not work, since you cannot subtract a maximum. Then take the segment tree.

## In which order to practise

1. **Range Sum Query (303)**: first with prefix sums
2. then **Range Sum Query - Mutable (307)**: the real one
3. **Corporate Flight Bookings (1109)** and **Shifting Letters II (2381)**: changing ranges

## What to remember

`i -= i & -i` asks, `i += i & -i` changes. Everything from 1, `add` takes the difference. Both $O(\log n)$. Two loops that you can learn by heart.
