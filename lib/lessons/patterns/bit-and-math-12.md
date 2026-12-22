"How many ways are there? Give the answer modulo $10^9 + 7$." With plus and times this is easy: take the remainder after each step. But choosing 2 out of 6 is 720 / (2 × 24), and there is a **division** in it. 720 mod 13 divided by 48 mod 13? This goes wrong. How do we divide in a world of remainders?

## Why simple dividing goes wrong

6! = 720, and 720 mod 13 = 5. 2! × 4! = 48, and 48 mod 13 = 9. 5 / 9? Not a whole number. But the right answer is 15 mod 13 = 2.

So we need something in place of dividing.

## Dividing is multiplying with the opposite

In normal life: dividing by 5 is the same as times 0.2, because 5 × 0.2 = 1. Is there also such an opposite among the remainders? A number that times 5 gives **1** modulo 13?

$$ 5 \cdot 8 = 40 = 3 \cdot 13 + 1 $$

Yes: 8! It is called the **modular inverse**. "Divided by 5" means here: times 8.

And how do we find it, without trying? A theorem of Fermat, if p is a prime number:

$$ a^{p-1} \equiv 1 \pmod p \quad \Rightarrow \quad a^{p-2} \text{ is the inverse of } a $$

And high powers are fast, you know that from fast exponentiation.

## Many questions: prepare once

$$ \binom{n}{k} = \frac{n!}{k! \, (n-k)!} $$

1. All factorials up to n, mod p.
2. The inverse of the **largest** factorial, with one power.
3. All the others from it, backwards: the inverse of 5! is the inverse of 6! times 6.
4. Each question: three numbers, two multiplications. $O(1)$.

!viz

```cpp
const long long P = 1'000'000'007;
long long power(long long x, long long n) { long long r = 1; for (x %= P; n; n >>= 1, x = x * x % P) if (n & 1) r = r * x % P; return r; }

struct Choose {
    vector<long long> f, inv;
    Choose(int n) : f(n + 1, 1), inv(n + 1, 1) {
        for (int i = 1; i <= n; i++) f[i] = f[i - 1] * i % P;
        inv[n] = power(f[n], P - 2);
        for (int i = n; i > 0; i--) inv[i - 1] = inv[i] * i % P;
    }
    long long operator()(int n, int k) const { return k < 0 || k > n ? 0 : f[n] * inv[k] % P * inv[n - k] % P; }
};
int main() {
    Choose C(1000);
    cout << C(6, 2) << " " << C(5, 7) << " " << C(1000, 500) << "\n";
    cout << 5 * power(5, P - 2) % P << "\n";
}
```
```out
15 0 159835829
1
```

The last line is the test: a number times its inverse gives 1.

### Step 3, by hand

1/5! is the same as 6/6!, since 6! = 6 × 5!. So: inverse of 5! = inverse of 6! times 6. In this way we save n - 1 powers.

## Without all that: Pascal's triangle

For n up to about 2,000 you do not need an inverse. Each number is the sum of the two above it, only plus:

$$ \binom{n}{k} = \binom{n-1}{k-1} + \binom{n-1}{k} $$

$O(n^2)$ time and memory. In the interview this is often enough and quicker to explain: "the last person is in the group, or is not."

| n | Take |
| up to 60 | normal `long long`, no modulo |
| up to 2,000 | Pascal |
| up to a few million | factorials and inverses |

?? Modulo 7: what is the inverse of 3?
* 5
- 4
- 1/3
= 3 × 5 = 15 = 2 × 7 + 1, so the remainder is 1.

## Common bugs

- p must be **prime**, and a must not be divisible by p. $10^9 + 7$ is prime, therefore everyone uses it.
- After each multiplication `% P`. Three factors at once overflow.
- Subtracting: `(a - b + P) % P`.
- k > n: 0 possibilities, not a crash.

## Where it occurs

Paths in a grid: from m + n - 2 steps, choose the m - 1 down. Distribute n equal balls into k boxes: `C(n + k - 1, k - 1)`. If a counting DP is too slow, ask whether there is a "choose" behind it.

## In which order to practise

1. **Unique Paths (62)**: once with DP, once with choose
2. **Count Good Numbers (1922)**
3. **Prime Arrangements (1175)**

## What to remember

Modulo a prime, dividing by a is multiplying by $a^{p-2}$. Prepare factorials and their inverses once, then each question is $O(1)$.
