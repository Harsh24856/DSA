The longest palindrome in $O(n^2)$: grow from each middle. You can do that already. Manacher does it in $O(n)$. You will hardly ever write it in an interview. But the idea is beautiful, and you have just seen it with the Z-function: **do not calculate again what the mirror tells you**.

## First: only one kind of middle

Odd and even palindromes are annoying. So put a `#` between all letters:

`abba` becomes `# a # b # b # a #`

Now the middle of `abba` is a `#`. **Every** palindrome has odd length. One case, not two. (And `^` and `$` at the ends, both different, so that growing stops by itself.)

`p[i]` is how far you can grow from i. With the `#` in between, this is exactly the length of the palindrome in the original.

## The mirror

Say you have found a large palindrome with the middle c that reaches to r. Now you come to a place i inside of it, on the right of c.

On the left of c, at the same distance, is its mirror place:

$$ \text{mirror} = 2c - i $$

What stands around i stands also around the mirror, since the large one is symmetric. And for the mirror we already know the answer! So we begin with `p[mirror]` and not with 0.

One limit, like with the Z-function: outside of r we know nothing.

$$ p[i] \ge \min(r - i, \; p[\text{mirror}]) $$

Then grow on normally.

!viz

```cpp
string longestPalindrome(const string& s) {
    string t = "^#";
    for (char ch : s) { t += ch; t += '#'; }
    t += '$';
    int n = (int)t.size(), c = 0, r = 0, best = 0;
    vector<int> p(n, 0);
    for (int i = 1; i < n - 1; i++) {
        if (i < r) p[i] = min(r - i, p[2 * c - i]);          // the mirror
        while (t[i + p[i] + 1] == t[i - p[i] - 1]) p[i]++;   // grow
        if (i + p[i] > r) { c = i; r = i + p[i]; }
        if (p[i] > p[best]) best = i;
    }
    return s.substr((best - p[best] - 1) / 2, p[best]);
}
int main() {
    cout << longestPalindrome("babad") << " " << longestPalindrome("cbbd") << " " << longestPalindrome("a") << "\n";
}
```
```out
bab bb a
```

## Three cases for the mirror

:::
#### The mirror's palindrome lies completely inside
Then p[i] is exactly the same. Growing fails at once.
#### It reaches beyond the edge
Then p[i] is exactly r - i. If it were more, the large one would have been larger.
#### It ends exactly at the edge
Now, and only now, can it really grow. And then r moves to the right.
:::

So each successful comparison moves r, and r goes only forward. At most about 2n successes: $O(n)$. The same argument for the third time. If you have understood it once, you can prove half of all linear algorithms.

## Back to the original

`best` is a place in the long string with `^` and `#`. Subtract the radius, and you are at the `#` before the first letter. Everything is doubled and moved by one, therefore

$$ \text{start} = \frac{\text{best} - p[\text{best}] - 1}{2} $$

Test: in `^#b#a#b#a#d#$` the best place is 4 (the a), with p = 3. 4 - 3 - 1 = 0, and half of 0 is 0. Right, `bab` starts at 0.

?? Why are ^ and $ different characters?
* So that growing over both ends fails and never leaves the string
- They mark the longest palindrome
- They make the length even
= If both were the same, they would match each other, and the next step would read outside.

## When do you need it?

- n is up to a million, and $O(n^2)$ is too slow.
- You need for **all** middles how large the palindrome is. For example to cut a text into palindromes.

In the interview: write the $O(n^2)$ version, clean and quick. Then say: "It can be done in linear time with Manacher, which reuses the mirror inside the largest palindrome." That is a very good answer.

## In which order to practise

1. **Longest Palindromic Substring (5)**
2. **Palindromic Substrings (647)**: the sum of (p + 1) / 2
3. **Palindrome Partitioning II (132)**

## What to remember

`#` between the letters, so there is only one case. The mirror gives a start, at most up to the edge. $O(n)$ time and space.
