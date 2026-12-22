Comparing two strings of length 1,000 costs 1,000 steps. Comparing two **numbers** costs one. So why not turn each piece of text into a number, and compare numbers? The art is: when the window moves by one letter, calculate the new number from the old one, and not from the beginning.

## A string is a number

What is 352? 3 × 100 + 5 × 10 + 2. Letters are the same, only with another base. With a = 1, b = 2, c = 3 and base 31:

$$ \text{hash}(cab) = 3 \cdot 31^2 + 1 \cdot 31 + 2 $$

The number would become gigantic. So we only keep the remainder modulo a large prime.

## Rolling

With 352 followed by a 7: how do you get from 352 to 527?

1. Take the 3 away: 352 - 300 = 52
2. Move left: 52 × 10 = 520
3. Add the 7: 527

Three steps, no matter how long the window is. With letters exactly the same:

$$ h' = (h - \text{out} \cdot B^{m-1}) \cdot B + \text{in} $$

!viz

```cpp
vector<int> search(const string& s, const string& p) {
    const long long B = 31, M = 1'000'000'007;
    int n = (int)s.size(), m = (int)p.size();
    vector<int> out;
    if (m > n) return out;
    auto val = [](char c) { return (long long)(c - 'a' + 1); };
    long long hp = 0, h = 0, top = 1;
    for (int i = 0; i < m; i++) {
        hp = (hp * B + val(p[i])) % M;
        h = (h * B + val(s[i])) % M;
        if (i) top = top * B % M;                                 // B to the power m - 1
    }
    for (int i = 0;; i++) {
        if (h == hp && s.compare(i, m, p) == 0) out.push_back(i); // same number? look closely
        if (i + m == n) break;
        h = ((h - val(s[i]) * top % M + M) * B + val(s[i + m])) % M;
    }
    return out;
}
int main() {
    for (int i : search("abracadabra", "abra")) cout << i << " ";
    cout << "\n";
}
```
```out
0 7 
```

### Why "+ M"?

In C++ `-5 % 7` is -5, not 2. After subtracting, the number can be negative. So add M once, and it is positive.

### Same number, different text?

It happens. There are more texts than numbers. This is a **collision**. So when the numbers are equal, compare the letters once. When the numbers are **different**, the texts are certainly different, and that is the case nearly always.

> Different numbers: surely different. Equal numbers: probably equal, look.

If looking is too expensive, take two hashes with two primes. Then an accident is practically impossible.

### Why does 'a' become 1 and not 0?

With 0, "a", "aa" and "aaa" would all be 0.

## What it is really good for

For searching **one** pattern, KMP is safer. The hash wins here:

- **Many patterns** of the same length: put all their hashes into a set, and roll once.
- **What occurs twice?** Repeated DNA: hash of each window of 10 letters into a set.
- **The longest common piece:** guess the length with binary search. "Is there a common piece of length 50?" If yes, longer, if no, shorter. Each test $O(n)$, together $O(n \log n)$.

This last combination, **binary search plus hash**, is worth remembering. It is behind some hard questions.

?? Hashes of two windows are equal. What do you know?
* They are probably equal, compare the letters
- They are surely equal
- Nothing
= Different texts can have the same remainder. If they were different texts of different hash, you would know it surely.

## Common bugs

- Overflow: multiply two numbers below a billion: use `long long`.
- `top` is $B^{m-1}$, not $B^m$. Check it with the example 352: the 3 stands at 100, not at 1000.

## In which order to practise

1. **Repeated DNA Sequences (187)**
2. **First Occurrence (28)** with rolling
3. **Maximum Length of Repeated Subarray (718)** with binary search

## What to remember

Away with the left one, times the base, plus the right one. $O(1)$ per step, $O(n + m)$ on average. If they are equal, verify.
