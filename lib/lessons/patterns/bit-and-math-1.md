For you, 44 is a number. For the computer it is a row of switches: `101100`. Most of the time you do not care. But sometimes one operation on all switches at once replaces a whole loop. In this lesson you learn five small moves. Everything later is made from them.

## Reading the row

$$ 44 = 32 + 8 + 4 $$

| Bit | 5 | 4 | 3 | 2 | 1 | 0 |
| Worth | 32 | 16 | 8 | 4 | 2 | 1 |
| 44 | 1 | 0 | 1 | 1 | 0 | 0 |

We count from the **right**, and we begin with 0.

## The mask: 1 << i

`1 << 3` is a 1, moved three places to the left: `1000`. This is a finger pointing to bit 3. With it and one operator you can do everything:

| Move | Code | Why |
| Ask | `(x >> i) & 1` | brings bit i to the end |
| Switch on | `x \| (1 << i)` | with a 1, OR always gives 1 |
| Switch off | `x & ~(1 << i)` | everything stays except this one |
| Turn over | `x ^ (1 << i)` | XOR with 1 changes it |
| Delete the lowest 1 | `x & (x - 1)` | see below |

!viz

### The best one: x & (x - 1)

x = 44 is `101100`. What is 43? `101011`. Subtracting 1 turns the lowest 1 into a 0, and the zeros behind it into ones. **Everything in front stays the same.** With AND only this front remains: `101000`, that is 40.

So: the lowest 1 is gone.

## Counting ones

You could look at 32 bits. Or: delete the lowest one until nothing is left, and count how often. With three ones it is three rounds.

```cpp
int countOnes(unsigned x) { int c = 0; while (x) { x &= x - 1; c++; } return c; }
vector<int> countAll(int n) {
    vector<int> c(n + 1, 0);
    for (int i = 1; i <= n; i++) c[i] = c[i >> 1] + (i & 1);
    return c;
}
unsigned reverseBits(unsigned x) {
    unsigned r = 0;
    for (int i = 0; i < 32; i++) { r = (r << 1) | (x & 1); x >>= 1; }
    return r;
}
int main() {
    cout << countOnes(44) << " " << (44 | (1 << 4)) << " " << (44 & ~(1 << 3)) << " " << (44 ^ (1 << 2)) << "\n";
    for (int c : countAll(8)) cout << c << " ";
    cout << "\n" << reverseBits(1) << "\n";
}
```
```out
3 60 36 40
0 1 1 2 1 2 2 3 1 
2147483648
```

## Count for all numbers from 0 to n

Do not start again for each number. 13 is `1101`. Without the last bit it is `110`, that is 6. So:

$$ \text{ones}(13) = \text{ones}(6) + 1 $$

Always "half of it, plus the last bit". That is a DP in one line.

?? How do you find out whether bit 0 of x is 1, and what does it mean?
* x & 1, and it means that x is odd
- x | 1, and it means that x is odd
- x & 1, and it means that x is even
= All other bits are worth 2, 4, 8 ... which are even. Only bit 0 is worth 1.

## Common bugs

- `x & 1 == 0` in C++ means `x & (1 == 0)`. Always write brackets: `(x & 1) == 0`.
- `1 << 31` is too large for an int. Write `1u << 31` or `1LL << i`.
- Moving a negative number to the right brings in ones. Use `unsigned`.
- When reversing bits, always 32 rounds. If you stop when x is 0, the zeros are missing.

## In which order to practise

1. **Number of 1 Bits (191)**
2. **Counting Bits (338)**
3. **Hamming Distance (461)**: XOR, then count
4. **Reverse Bits (190)**

## What to remember

`1 << i` is the finger. AND asks and deletes, OR switches on, XOR turns over. And `x & (x - 1)` deletes the lowest 1. You need that last one again and again.
