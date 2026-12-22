A palindrome reads the same from both sides: `level`, `abba`. Checking one is easy. But what is the **longest** one inside of `babad`? There are $n^2/2$ pieces, and checking each takes n more: $O(n^3)$. One small change of the point of view saves a whole n.

## From the inside to the outside

When checking, we go from outside to inside. For **finding**, turn it around: every palindrome has a **middle**. Stand on the middle and grow as long as both sides are equal.

`babad`, middle at position 1: a. Left b, right b: equal. `bab`. Further: left nothing. Finished, length 3.

!viz

### There are two kinds of middle

`aba` has a letter in the middle. `abba` has the middle **between** two letters. So for each position try both:

- `grow(i, i)`: odd length
- `grow(i, i + 1)`: even length

If you forget the second, you never find `abba`. It is the most common mistake here.

```cpp
string longestPalindrome(const string& s) {
    int at = 0, len = 0, count = 0;
    auto grow = [&](int l, int r) {
        while (l >= 0 && r < (int)s.size() && s[l] == s[r]) { l--; r++; count++; }
        if (r - l - 1 > len) { len = r - l - 1; at = l + 1; }     // l and r are one too far
    };
    for (int i = 0; i < (int)s.size(); i++) { grow(i, i); grow(i, i + 1); }
    cout << count << " palindromes, longest ";
    return s.substr(at, len);
}
int main() {
    cout << longestPalindrome("babad") << "\n";
    cout << longestPalindrome("abba") << "\n";
}
```
```out
7 palindromes, longest bab
6 palindromes, longest abba
```

### Why r - l - 1?

The loop stops when it no longer fits. So `l` and `r` are both one too far. Inside are the letters from l + 1 to r - 1, and these are r - l - 1. Test: l = 0, r = 4, inside 1, 2, 3: 4 - 0 - 1 = 3.

## How many are there?

Each successful step while growing **is** one palindrome: `a`, `bab`, and so on. So count the steps. In `abba`: a, b, b, a, bb, abba. That is 6.

## Subsequence instead of substring

"The longest palindromic **subsequence**": now you may leave letters out. `bbbab` gives `bbbb`. Growing from the middle does not work now, since we do not know what to leave out. So DP:

- the letters at both ends are equal: 2 + the best inside
- not equal: leave out the left or the right, take the better

Read the question exactly: **substring** is in one piece, **subsequence** may have gaps. That one word decides between two completely different programs.

## Cut into palindromes

"All ways to cut `aab` into palindromes." `a a b` and `aa b`. That is backtracking: try each first piece that is a palindrome, and solve the rest in the same way.

?? How many middles does a string of length 5 have?
* 9
- 5
- 10
= 5 letters and 4 gaps between them: 2n - 1.

## Numbers

Is 121 a palindrome? Without a string: take the digits from behind and build the reverse, but only **half**. When the reverse is as large as the rest, you are in the middle. So nothing can overflow.

## In which order to practise

1. **Palindrome Number (9)**
2. **Palindromic Substrings (647)**
3. **Longest Palindromic Substring (5)**
4. **Palindrome Partitioning (131)**
5. **Longest Palindromic Subsequence (516)**

## What to remember

2n - 1 middles, grow from each: $O(n^2)$ time, $O(1)$ space. In an interview this is enough. There is a way in $O(n)$, Manacher, and it is enough to know its name.
