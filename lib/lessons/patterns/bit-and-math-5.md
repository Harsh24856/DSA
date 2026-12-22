You know prefix sums: prepare once, then each range is one subtraction. Does that also work with XOR? For sums you need a way to **take away** the beginning again, and that is minus. With XOR it is even nicer: XOR is its own opposite.

## Prefix XOR

$X[i]$ is the XOR of the first i numbers, and $X[0] = 0$.

What is the XOR from l to r? In $X[r + 1]$ is everything up to r. In $X[l]$ is the beginning that we do not want. XOR both: the beginning appears twice, and **pairs disappear**.

$$ \text{xor}(l, r) = X[r + 1] \oplus X[l] $$

!viz

By hand, `1 3 4 8`:

| i | 0 | 1 | 2 | 3 | 4 |
| $X[i]$ | 0 | 1 | 2 | 6 | 14 |

From 1 to 2: X[3] ^ X[1] = 6 ^ 1 = 7. And directly: 3 ^ 4 = 7. Right.

## Counting pieces with a certain XOR

"How many pieces have XOR equal to k?" The same as "sum equals k", word for word. You are at a prefix `x` and look for an earlier one `x ^ k`:

```cpp
int countXor(const vector<int>& a, int k) {
    unordered_map<int, int> seen{{0, 1}};
    int x = 0, count = 0;
    for (int v : a) { x ^= v; if (seen.count(x ^ k)) count += seen[x ^ k]; seen[x]++; }
    return count;
}
int rangeAnd(int m, int n) {
    int shift = 0;
    while (m < n) { m >>= 1; n >>= 1; shift++; }       // cut until both are the same
    return m << shift;
}
int main() {
    cout << countXor({4, 2, 2, 6, 4}, 6) << " " << rangeAnd(5, 7) << " " << rangeAnd(12, 12) << " " << rangeAnd(1, 1000) << "\n";
}
```
```out
4 4 12 0
```

If you can do "Subarray Sum Equals K", you can do this one too. Only the plus and the minus have both become `^`.

### Triplets with equal XOR

"Pieces $[i, j)$ and $[j, k]$ with the same XOR." Equal means: together they give 0. So look for pieces with XOR **0**. And then every position in between is a possible j. A piece with length L gives L - 1 triplets. The question looked three-dimensional and is one-dimensional.

## AND over a whole range

"What is 5 & 6 & 7?" Up to a billion numbers, so not one by one.

`101`, `110`, `111`. A bit survives an AND only if it is **always** 1. The last bits change all the time while counting: they contain a 0 somewhere. What survives? Only the **common beginning** of the first and the last number.

5 = `101`, 7 = `111`: only the first 1 is in common. Result `100`, that is 4.

So cut off both on the right, until they are the same. Then fill up with zeros again.

> When counting, the right bits flicker, the left ones are quiet. Only the quiet ones survive.

?? What is the AND of all numbers from 7 to 8?
* 0
- 7
- 8
= 0111 and 1000 have no common beginning, so every bit is 0 somewhere.

## Can it be done with AND or OR too, a prefix?

No. A sum you can take away with minus. XOR with XOR. But from "a OR b" you cannot calculate b back when you know a. There is no opposite. So prefix works for +, ×  (without zeros), XOR, but not for AND, OR, max, min. There you need a sparse table or a segment tree. That is a good question for understanding: **does the operation have an opposite?**

## In which order to practise

1. **XOR Queries of a Subarray (1310)**
2. **Count Triplets (1442)**
3. **Bitwise AND of Numbers Range (201)**
4. **Decode XORed Permutation (1734)**

## What to remember

Prefix XOR works exactly like prefix sums, and $\oplus$ is both plus and minus. The AND of a range is the common beginning. Do not forget the 0 at the start.
