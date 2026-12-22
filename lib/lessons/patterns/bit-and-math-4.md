"Is it a power of two?" and "Add two numbers **without** plus." The second sounds like a joke. But inside the processor there is no plus sign, only switches. When you solve this question, you build what the chip does.

## Power of two: exactly one bit

1, 2, 4, 8, 16. In bits: `1`, `10`, `100`, `1000`. Always exactly **one** 1.

You know the move that deletes the lowest 1: `x & (x - 1)`. If there was only one, nothing is left:

$$ x > 0 \text{ and } x \; \& \; (x - 1) = 0 $$

!viz

18 is `10010`, two ones. After deleting one, `10000` is left. So no.

### Why x > 0?

0 has no 1 at all, and `0 & -1` is 0. Without the check, 0 would be a power of two.

**Power of four?** One single 1, and in addition at an even place: 1, 4, 16 are bits 0, 2, 4. The mask `0x55555555` has ones exactly there.

## Adding without plus

Add 13 and 11 as at school, but in two separate passes:

- Add **without** carrying: 3 + 1 = 4, 1 + 1 = 2. (With bits: 1 and 1 gives 0. That is XOR.)
- Which places **carry**? Where both are 1. (That is AND, and it goes one place to the left.)

Then add these two results. Again with the same method. Until nothing is carried.

By hand, 5 + 3 = `101` and `011`:

| a | b | without carry `a ^ b` | carry `(a & b) << 1` |
| 101 | 011 | 110 | 010 |
| 110 | 010 | 100 | 100 |
| 100 | 100 | 000 | 1000 |
| 000 | 1000 | 1000 | 0 |

`1000` is 8.

```cpp
bool isPow2(int x) { return x > 0 && (x & (x - 1)) == 0; }
int add(int a, int b) {
    while (b) {
        unsigned carry = (unsigned)(a & b) << 1;
        a ^= b;
        b = (int)carry;
    }
    return a;
}
int divide(int a, int b) {
    if (a == INT_MIN && b == -1) return INT_MAX;            // the only overflow
    long long x = llabs((long long)a), y = llabs((long long)b), q = 0;
    for (int k = 31; k >= 0; k--)
        if ((y << k) <= x) { x -= y << k; q += 1LL << k; }
    return (int)((a < 0) == (b < 0) ? q : -q);
}
int main() {
    for (int x : {16, 18, 32, 7, 0}) cout << isPow2(x);
    cout << " " << add(5, 3) << " " << add(-7, 4) << " " << divide(43, 5) << " " << divide(-7, 2) << "\n";
}
```
```out
10100 8 -3 8 -3
```

### Does it end?

Yes. The carry moves at least one place to the left each time, and gets a new 0 at the end. After at most 32 rounds nothing is left.

### And negative numbers?

They work by themselves. The computer stores -7 so that the same addition is right (two's complement: turn over all bits, plus 1). In Python you have to cut it off to 32 bits yourself, since numbers there have no end.

## Dividing without dividing

43 / 5: subtract 5, count, again. 8 rounds. But 2 billion / 1? Two billion rounds. Too slow.

Better: subtract **large packages**. 5 doubled: 10, 20, 40. 40 fits into 43, that is 8 times at once. 3 remain, nothing fits anymore. Answer 8.

> Doubling instead of counting. From n steps you get log n. This idea returns in fast exponentiation.

?? What does a ^ b calculate when adding?
* The sum of each place without the carries
- The carries
- The whole sum
= 0+0 gives 0, 1+0 gives 1, and 1+1 gives 0 with a carry. That is exactly XOR.

## The trap in dividing

The smallest int is -2147483648, the largest +2147483647. So `INT_MIN / -1` does not fit. It is the only case, and it is asked **every time**.

## In which order to practise

1. **Power of Two (231)**
2. **Power of Four (342)**
3. **Power of Three (326)**: no bit trick, divide in a loop
4. **Sum of Two Integers (371)**
5. **Divide Two Integers (29)**

## What to remember

One bit set: power of two. XOR is adding without carry, AND is the carry. Doubling makes dividing fast. And think of INT_MIN.
