A row of light switches. Each is on or off, 1 or 0. That is all a computer has. The number 13 is four switches: on, on, off, on. If you think in switches, some tasks that need a loop take a single step.

## Numbers as switches

From the right the switches are worth 1, 2, 4, 8, 16, always double. So

$$ 13 = 8 + 4 + 1 = 1101_2 $$

And back? Divide by 2 again and again and write down the remainders: 13, 6, 3, 1 leave 1, 0, 1, 1. Read from behind: 1101.

## The tools

| Sign | Rule for each pair of switches | 12 (1100) with 10 (1010) |
| `&` and | both on | 1000 = 8 |
| `\|` or | at least one on | 1110 = 14 |
| `^` xor | exactly one on (different) | 0110 = 6 |
| `~` not | turn all over | |
| `<<` | push left: times 2 | 5 << 1 = 10 |
| `>>` | push right: divided by 2 | 5 >> 1 = 2 |

```cpp
int main() {
    cout << (12 & 10) << " " << (12 | 10) << " " << (12 ^ 10) << " " << (1 << 5) << "\n";
}
```
```out
8 14 6 32
```

Always put brackets! `x & 1 == 0` is read as `x & (1 == 0)`.

!viz

## Work on one single switch

Let `1 << i` be a finger that points to switch i.

- **Is it on?** `(x >> i) & 1`
- **Switch on:** `x | (1 << i)`
- **Switch off:** `x & ~(1 << i)`
- **Turn over:** `x ^ (1 << i)`

You do not have to learn these by heart. Read them: "x **or** finger" switches on.

## The magic of XOR

Two rules: `a ^ a = 0` and `a ^ 0 = a`. Whatever comes twice **cancels out**.

"In a list everything is there twice, only one number once. Which one?" XOR everything:

4 ^ 7 ^ 4 = 7. The two 4s have disappeared. O(n) time, no extra memory.

## The magic of n - 1

What happens to 12 = 1100 if you subtract 1? 11 = 1011. The **last** 1 goes off, everything to the right of it goes on. So

`n & (n - 1)` deletes the last 1.

- If it gives 0, there was only one switch on: a **power of two**.
- Repeat until 0 and count: so many switches were on.

```cpp
int main() {
    int n = 44, ones = 0;
    for (int x = n; x; x &= x - 1) ones++;
    cout << ones << " " << ((64 & 63) == 0) << " " << ((44 & 43) == 0) << "\n";
}
```
```out
3 1 0
```

44 = 32 + 8 + 4, so three switches.

## A set in one number

n things, in or out? That is n switches, so one number from 0 to $2^n - 1$. So a simple loop goes through **all subsets**. Good up to about n = 20, because 2 to the power 20 is a million.

## A little mathematics

### Greatest common divisor

Tiles for a floor of 48 × 18, as large as possible. Lay 18s: twice, 12 remain. Now 18 by 12: 6 remain. 12 by 6: fits. So 6. In code: `gcd(a, b) = gcd(b, a % b)`. Only O(log n) steps.

### Prime?

Test divisors only up to the **root**. If 100 = 4 × 25, you have already met the 25 with the 4. So O(√n).

### Remainders of huge numbers

"Answer modulo 1,000,000,007." You may take the remainder after **every** step, with plus and times:

$$ (a \times b) \bmod m = ((a \bmod m) \times (b \bmod m)) \bmod m $$

With minus add m once, so that it does not become negative. With division it does not work that easily.

### Large powers

$3^{13}$ with 13 multiplications? 13 = 8 + 4 + 1. So $3^8 \times 3^4 \times 3^1$, and each comes from squaring the one before. About log n steps.

?? How do you test whether n is even, with bits?
* (n & 1) == 0
- (n | 1) == 0
- (n >> 1) == 0
= The last switch is worth 1. Only it can make the number odd.

## Simply remember

- Finger: `1 << i`.
- XOR: twice cancels out.
- `n & (n - 1)` deletes the last 1.
- Always brackets.
