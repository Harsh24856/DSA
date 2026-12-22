$3^{13}$. Multiply 13 times? For 13 that is all right. For $3^{1{,}000{,}000{,}000}$ it is not. But if I know $3^4$, I get $3^8$ with a **single** multiplication: times itself. In this way we do not go step by step, but in giant leaps.

## Doubling

3, 9, 81, 6561: that is $3^1, 3^2, 3^4, 3^8$. Each time squared, and three multiplications are enough for $3^8$.

And 13? Write it in binary: `1101`, that is 8 + 4 + 1.

$$ 3^{13} = 3^8 \cdot 3^4 \cdot 3^1 $$

So: square again and again, and **collect** where the binary number has a 1.

!viz

By hand:

| Rest of n | Last bit | Result | Base after it |
| 13 | 1 | 3 | 9 |
| 6 | 0 | 3 | 81 |
| 3 | 1 | 3 × 81 = 243 | 6561 |
| 1 | 1 | 243 × 6561 = 1594323 | |

Four rounds instead of thirteen. For a billion there are 30.

```cpp
long long power(long long x, long long n, long long mod) {
    long long r = 1;
    x %= mod;
    while (n > 0) {
        if (n & 1) r = r * x % mod;      // this bit is 1: collect
        x = x * x % mod;                 // square
        n >>= 1;                         // next bit
    }
    return r;
}
double myPow(double x, long long n) {
    if (n < 0) { x = 1 / x; n = -n; }
    double r = 1;
    for (; n; n >>= 1, x *= x) if (n & 1) r *= x;
    return r;
}
int main() {
    cout << power(3, 13, 1'000'000'007) << " " << power(2, 1'000'000'000, 1'000'000'007) << " ";
    cout << myPow(2, -2) << " " << myPow(2, 10) << "\n";
}
```
```out
1594323 140625001 0.25 1024
```

### Why % after every multiplication?

$2^{1{,}000{,}000{,}000}$ has 300 million digits. The question then says "modulo $10^9 + 7$". You may take the remainder after each step, the result stays right:

$$ (a \cdot b) \bmod m = ((a \bmod m) \cdot (b \bmod m)) \bmod m $$

Two numbers below $10^9 + 7$ multiplied are about $10^{18}$. This just fits into `long long`. Not into int.

### Negative exponents

$2^{-2} = (1/2)^2$. So turn x around and make n positive. But careful: n = -2147483648. Its positive counterpart does not fit into an int! That is why n is `long long` here. An old favourite of the interviewers.

## The same with recursion

$x^n = (x^{n/2})^2$, and times x if n is odd. Short and easy to explain. Calculate the half **once** and square it. If you call the function twice, everything you gained is lost.

## The idea is larger than numbers

It works with everything that you can combine one after another. For example with **matrices**. The Fibonacci numbers are

$$ \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}^n $$

So the billionth Fibonacci number in 30 matrix multiplications. "n up to $10^{18}$" in a counting question is a strong hint for this.

> Repeating the same thing n times? Perhaps you can double it.

?? How many squarings are needed for x to the power of 1000?
* About 10
- 1000
- About 500
= 1000 has 10 binary digits, so 10 rounds, plus the collecting.

## In which order to practise

1. **Pow(x, n) (50)**
2. **Count Good Numbers (1922)**: with modulo
3. **Super Pow (372)**

## What to remember

Square at each step, collect where the bit is 1. $O(\log n)$. Modulo after each multiplication, `long long`, and think of a negative n.
