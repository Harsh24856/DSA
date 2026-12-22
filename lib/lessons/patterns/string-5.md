You search for `aabaaab` in a long text. Six letters fit, the seventh does not. The simple way: go back, one further, begin from the start. But you have **already read** those six letters. You know what they are. Why look at them again? KMP uses what you know, and never goes back in the text.

## What do we know at a mismatch?

Pattern `abcabd`, five letters fit: `abcab`. Then comes something else than d.

Look at the end of what fitted: `ab`. And the pattern **begins** with `ab`! So we do not have to start from zero. These two letters already count as the beginning of the next try. We go on with the third.

> How much of the end is at the same time a beginning? That number is everything we need.

## The table: lps

For each beginning of the **pattern**: the length of the longest piece that is a real beginning and also the end. "Real" means: not the whole thing.

| Position | 0 | 1 | 2 | 3 | 4 | 5 |
| Letter | a | b | c | a | b | d |
| lps | 0 | 0 | 0 | 1 | 2 | 0 |

At position 4, `abcab`: beginning `ab`, end `ab`. So 2.

!viz

## The code

Building the table and searching are nearly the same loop. In the first the pattern searches for itself.

```cpp
vector<int> table(const string& p) {
    vector<int> lps(p.size(), 0);
    for (int i = 1, k = 0; i < (int)p.size(); i++) {
        while (k > 0 && p[i] != p[k]) k = lps[k - 1];     // try the next shorter one
        if (p[i] == p[k]) k++;
        lps[i] = k;
    }
    return lps;
}
int find(const string& s, const string& p) {
    auto lps = table(p);
    for (int i = 0, k = 0; i < (int)s.size(); i++) {      // i never goes back
        while (k > 0 && s[i] != p[k]) k = lps[k - 1];
        if (s[i] == p[k]) k++;
        if (k == (int)p.size()) return i - k + 1;
    }
    return -1;
}
int main() {
    for (int x : table("aabaaab")) cout << x << " ";
    cout << "\n" << find("aabaabaaab", "aabaaab") << " " << find("abc", "x") << "\n";
}
```
```out
0 1 0 1 2 2 3 
3 -1
```

### The strange line: k = lps[k - 1]

k letters fitted, and the next does not. The second longest possibility is: the longest beginning **of the beginning** which is also its end. That is in the table, for k letters at position k - 1. If it does not fit either, again. Until 0.

At the third letter of `aab`: k was 1 (`a`), and `b` is not `a`. lps[0] = 0. So 0.

### Why O(n + m)?

`k` goes up by at most 1 per letter. And each round of the `while` makes it smaller. It cannot go down more often than up. Again: count altogether, not per round.

## A lovely side effect

Does `abcabcabc` consist of repetitions? lps of the last position is 6. The length is 9. 9 - 6 = 3: the smallest building block has the length 3. And 9 can be divided by 3. So yes.

$$ n \bmod (n - \text{lps}_{last}) = 0 \text{ and } \text{lps}_{last} > 0 $$

## A small trick: rotation

Is `cdeab` a rotation of `abcde`? Write the first one twice: `abcdeabcde`. All rotations are in it! So only search, and compare the lengths.

?? Pattern "aaaa". What is its table?
* 0 1 2 3
- 1 2 3 4
- 0 0 0 0
= For "aaaa" the beginning "aaa" is also the end. The whole word itself does not count.

## Do you need it in an interview?

Rarely by heart. `s.find(p)` is allowed most of the time, and the simple way with two loops is usually fast enough. But you should be able to explain **why** KMP never goes back.

## In which order to practise

1. **First Occurrence (28)**: simple first, then KMP
2. **Rotate String (796)**
3. **Repeated Substring Pattern (459)**
4. **Repeated String Match (686)**

## What to remember

lps: the longest real beginning that is also the end. On a mismatch, `k = lps[k - 1]`, and the text goes only forward. $O(n + m)$.
