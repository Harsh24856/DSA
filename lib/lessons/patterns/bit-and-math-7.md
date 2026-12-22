How many prime numbers are there below a million? You could test each one: is it divisible by 2, by 3, by 5? A million tests. Eratosthenes turned it around: do not ask each number, but let each prime **cross out** its own multiples. What is left is prime.

## Cross out

Write down 2 to 30.

1. 2 is there: prime. Cross out 4, 6, 8, 10 ...
2. 3 is there: prime. Cross out 9, 12, 15 ...
3. 4 is crossed out. Go on.
4. 5 is there: prime. Cross out 25, 30.
5. 6 is crossed out. 7: 7 × 7 = 49, that is more than 30. **Finished.**

!viz

Everything that is not crossed out is prime: 2 3 5 7 11 13 17 19 23 29.

### Why does 3 begin at 9 and not at 6?

6 = 3 × 2. The 2 has already crossed it out. In general: $p \times k$ with a k smaller than p has a smaller prime factor, and that one was there earlier. So begin at $p^2$.

### Why stop at p² > n?

From the same reason. If n is not prime, it is $a \times b$, and one of them is at most $\sqrt n$. After this, nobody finds anything new.

```cpp
int countPrimes(int n) {                                   // below n
    vector<bool> prime(max(n, 2), true);
    prime[0] = prime[1] = false;
    for (long long p = 2; p * p < n; p++)
        if (prime[p]) for (long long m = p * p; m < n; m += p) prime[m] = false;
    return (int)count(prime.begin(), prime.end(), true);
}
bool isPrime(int x) {
    if (x < 2) return false;
    for (long long d = 2; d * d <= x; d++) if (x % d == 0) return false;
    return true;
}
int main() {
    cout << countPrimes(30) << " " << countPrimes(1000000) << " " << isPrime(97) << isPrime(91) << isPrime(1) << "\n";
}
```
```out
10 78498 100
```

(91 looks prime, but it is 7 × 13.)

## How fast is it?

The 2 crosses out n/2, the 3 n/3, the 5 n/5:

$$ n \left( \frac{1}{2} + \frac{1}{3} + \frac{1}{5} + \dots \right) \approx n \log \log n $$

For a million, log log n is about 3. Practically linear.

## Which tool when?

| Question | Tool |
| Is **one** number prime? | test divisors up to $\sqrt n$ |
| **All** primes up to n | sieve |
| Decompose many numbers | sieve that remembers the smallest divisor |

The last one: instead of only "crossed out", note **who** crossed it out first. Then you decompose 84 in a moment: smallest divisor 2, leaves 42, again 2, leaves 21, then 3, then 7.

?? You use the sieve for "primes below n" and create an array of size n. Is n itself in it?
* No, indices go from 0 to n - 1, which is right here
- Yes
- Only if n is prime
= "Below n" needs size n. For "up to and including n" you need n + 1. Read it exactly.

## Common bugs

- `int p; p * p` can overflow for a large n. So `long long`.
- 1 is **not** a prime number, and 0 is not either.
- `n < 2` is an empty question. The answer is 0, and an array of size 0 crashes at `prime[1]`.

## Not every list needs a sieve

"Ugly numbers have only the divisors 2, 3 and 5." Do not cross out here, but **build**: each new one is an old one times 2, 3 or 5. Three pointers into the result list, always take the smallest. It is merging, as with lists.

## In which order to practise

1. **Count Primes (204)**
2. **Prime Number of Set Bits (762)**: only few primes needed
3. **Prime Arrangements (1175)**

## What to remember

Each prime crosses out from $p^2$ on, stop when $p^2$ exceeds n. $O(n \log \log n)$ time, $O(n)$ space. For one number: divisors up to the root.
