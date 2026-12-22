"How many numbers from 0 to 31415 have the digit sum 10?" You could go through all of them. But with a limit of $10^{18}$? Impossible. Instead **write** the number, digit by digit from the front, and ask at each place: which digits may I still take, and what of the past do I have to know? It is backtracking with memory.

## Writing digit by digit

The limit is 31415. First digit: 0, 1, 2 or 3.

- You take 0, 1 or 2: then you are **certainly below** it. All other digits are free, 0 to 9.
- You take the 3: you are still **exactly on the limit**. The next one may be at most 1.

This is the only difficulty: "am I still tied to the limit?" It is called **tight**.

!viz

And the rest is a question of what to remember. For the digit sum: how much is still missing.

$$ f(\text{place}, \; \text{rest}, \; \text{tight}) $$

```cpp
struct DigitSum {
    string s; map<array<int, 3>, long long> memo;
    long long f(int i, int rest, bool tight) {
        if (rest < 0) return 0;
        if (i == (int)s.size()) return rest == 0;
        array<int, 3> key{i, rest, tight};
        if (auto it = memo.find(key); it != memo.end()) return it->second;
        long long sum = 0;
        int top = tight ? s[i] - '0' : 9;
        for (int d = 0; d <= top; d++) sum += f(i + 1, rest - d, tight && d == top);
        return memo[key] = sum;
    }
};
long long count(long long n, int target) { DigitSum x{to_string(n), {}}; return n < 0 ? 0 : x.f(0, target, true); }
int main() {
    long long slow = 0;
    for (int x = 0; x <= 31415; x++) { int s = 0; for (int y = x; y; y /= 10) s += y % 10; slow += s == 10; }
    cout << count(31415, 10) << " " << slow << " " << count(31415, 10) - count(999, 10) << " " << count(1'000'000'000'000'000'000, 10) << "\n";
}
```
```out
727 727 664 8436267
```

The second number is the slow count, for checking. The last one goes up to $10^{18}$ and is still finished at once.

| Line | What it does |
| `top` | tied: only up to the digit of the limit |
| `tight && d == top` | stay tied only if you take the highest one |
| `rest == 0` at the end | does this number fulfil the wish? |

### Why is it fast?

19 places, 11 different rests, tied or not: about 400 states, 10 digits each. 4,000 steps in place of $10^{18}$. After "15..." and "24..." the same is missing, so the same question, already answered.

## From L to R

You only count from 0 on. For a range subtract:

$$ \text{count}(L..R) = f(R) - f(L - 1) $$

Prefix sums again. The third number above: from 1,000 to 31,415.

Mind that f also counts the **0**. For ranges it disappears by itself. If only positive numbers are asked for, think about it.

## Leading zeros

We write 42 as `00042`. For the digit sum that does not matter. But "**no digit twice**"? Then 00042 would have three zeros and be thrown out, although 42 is fine. So a further flag: "has the number already **begun**?" Before that, zeros do not count.

Always ask: "Do the zeros in front disturb my property?"

## What do I have to remember?

| Property | State |
| digit sum | the rest |
| divisible by 7 | the remainder up to now |
| no digit twice | mask with 10 bits |
| no two ones next to each other | the last digit |
| number of ones | the count up to now |

As little as possible! For "divisible by 7" the number itself is not necessary, only its remainder: 7 values.

> "How many numbers up to N have the property ...", and N is huge: digit DP.

?? The limit is 527. You have written 52 up to now. Which digits are allowed next?
* 0 to 7
- 0 to 9
- Only 7
= Both digits are equal to the limit, so you are still tied to it.

## Sometimes simple counting is enough

"Numbers with different digits, up to 3 places": 9 × 9 × 8 for three-digit ones. Without a limit such as 527 no DP is needed. And if the limit is a power of ten, "tight" is not needed either. First look whether multiplying is enough.

## In which order to practise

1. **Unique Digits (357)**: multiply
2. **Numbers At Most N (902)**
3. **Number of Digit One (233)**
4. **Consecutive Ones (600)**: the same in binary
5. **Count Special Integers (2376)**

## What to remember

Place, tight, and as little as possible of the past. Range = f(R) - f(L - 1). Watch the leading zeros. $O(\text{places} \cdot \text{states} \cdot 10)$.
