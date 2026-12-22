You have a floor of 252 by 105 cm, and want to lay **square** tiles that fit exactly, as large as possible. How large? You look for the largest number that divides both. Try all from 105 down to 1? Euclid had a better idea 2,300 years ago, and it fits into one line.

## The idea with the tiles

Lay squares of 105 × 105 in the floor. Two fit in, 210. A strip of 42 × 105 remains.

And now the thought: tiles that fit into the whole floor must also fit into the **strip**. So solve the smaller problem: 105 and 42.

$$ \gcd(a, b) = \gcd(b, \; a \bmod b) $$

!viz

By hand:

| a | b | a mod b |
| 252 | 105 | 42 |
| 105 | 42 | 21 |
| 42 | 21 | 0 |
| 21 | 0 | finished: 21 |

252 = 12 × 21, 105 = 5 × 21. Three steps.

```cpp
int gcd2(int a, int b) { return b == 0 ? a : gcd2(b, a % b); }
long long lcm2(int a, int b) { return (long long)a / gcd2(a, b) * b; }       // first divide
string gcdOfStrings(const string& a, const string& b) {
    if (a + b != b + a) return "";
    return a.substr(0, gcd2((int)a.size(), (int)b.size()));
}
int main() {
    cout << gcd2(252, 105) << " " << gcd2(7, 0) << " " << lcm2(4, 6) << "\n";
    int g = 0;
    for (int x : {12, 18, 30}) g = gcd2(g, x);
    cout << g << " " << gcdOfStrings("ababab", "abab") << "\n";
}
```
```out
21 7 12
6 ab
```

### What if a is smaller than b?

gcd(105, 252): 105 mod 252 is 105. So the next is gcd(252, 105). It turns itself around. No `if` needed.

### Why so fast?

After two steps, the larger number is at most **half**. So about $2 \log_2$ steps. For numbers in the billions, about 40 to 60 at most.

## The least common multiple

Two buses leave every 4 and 6 minutes. When do they leave together again? After 12.

$$ \text{lcm}(a, b) = \frac{a \cdot b}{\gcd(a, b)} $$

**Divide first**, then multiply. `a * b` may overflow, although the result would fit.

## More than two

One after another: gcd(gcd(12, 18), 30). Begin with 0, since gcd(0, x) = x. So 0 is the "neutral" beginning, as 0 is for the sum.

## Where it is hidden

- **Cards into equal groups:** counts 4, 6, 2. Is there a group size of at least 2 which divides all? gcd = 2: yes.
- **The gcd of strings:** `ababab` and `abab` consist of the same block. If a + b = b + a, there is a block, and its length is the gcd of the lengths. A question that shows how gcd means "the largest common building block".
- **Rotating an array** in circles: there are exactly gcd(n, k) circles.
- **Fractions:** shorten 252/105 to 12/5.

> "Fits into both", "same groups", "common block": think of gcd.

?? How many steps does gcd(13, 8) need until b is 0?
* 5
- 2
- 13
= 13,8 then 8,5 then 5,3 then 3,2 then 2,1 then 1,0. Neighbouring Fibonacci numbers are the slowest case.

## In C++

`std::gcd` and `std::lcm` are in `<numeric>`. In the interview, say that you know them, and write the one line anyway.

## In which order to practise

1. **GCD of Array (1979)**
2. **X of a Kind (914)**
3. **GCD of Strings (1071)**

## What to remember

`gcd(a, b) = gcd(b, a % b)`, until b is 0. $O(\log)$. Lcm: divide first. Begin with 0 for many numbers.
