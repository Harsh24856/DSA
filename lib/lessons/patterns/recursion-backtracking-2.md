Turn the word `hello` around. Swap the two outer letters: `oellh`. What remains is the inner part, `ell`, and it is **the same problem**, only shorter. If after one step you see the same problem again in a smaller form, recursion nearly writes itself.

## The problem has two borders

We describe what is still to do with two numbers: `l` and `r`. At the beginning everything, at the end nothing.

- **Done** if `l >= r`: no letter or only one is left.
- Otherwise: swap, and then the part from l + 1 to r - 1.

!viz

```cpp
void rev(string& s, int l, int r) {
    if (l >= r) return;
    swap(s[l], s[r]);
    rev(s, l + 1, r - 1);
}
bool pal(const string& s, int l, int r) {
    return l >= r || (s[l] == s[r] && pal(s, l + 1, r - 1));
}
int search(const vector<int>& a, int x, int l, int r) {
    if (l > r) return -1;                          // empty: not there
    int m = l + (r - l) / 2;
    if (a[m] == x) return m;
    return a[m] < x ? search(a, x, m + 1, r) : search(a, x, l, m - 1);
}
int main() {
    string s = "hello";
    rev(s, 0, 4);
    cout << s << " " << pal("abba", 0, 3) << pal("abca", 0, 3) << " ";
    cout << search({1, 3, 5, 7, 9}, 7, 0, 4) << " " << search({1, 3, 5, 7, 9}, 4, 0, 4) << "\n";
}
```
```out
olleh 10 3 -1
```

### Why l >= r and not l == r?

`abba`: 0 and 3, then 1 and 2, then **2 and 1**. They have passed each other! With `==` you would miss that and run out of the string. With an odd length they meet, with an even length they pass.

In the search it is `l > r`: there a part with one element (l equal to r) must still be looked at. So ask yourself each time: **what does "empty" mean here?**

## Pass on numbers, not pieces

Beginners like to write `rev(s.substr(1, n - 2))`. It works. But each call copies the string: n + (n - 2) + (n - 4) ... that is $O(n^2)$.

> Leave the thing where it is, and pass on only the borders.

This rule applies to nearly every recursion on arrays and strings.

## Three things in one line

Read `pal` aloud: "It is a palindrome if nothing is left, **or** the outer ones are equal **and** the inner part is a palindrome." It is the definition, word for word. That is what is beautiful in recursion: you write **what** it is and not how to calculate it.

And `&&` stops at the first difference. The rest is not looked at.

## Half or minus two?

| | What remains | Depth |
| reverse, palindrome | n - 2 | n/2, that is $O(n)$ |
| binary search | n/2 | $O(\log n)$ |

The first has with a million letters a pile of 500,000 calls: dangerous. The second has 20: harmless.

?? How deep does the search in 1,000 elements go?
* About 10
- 500
- 1,000
= Each call halves the range, and 2 to the power of 10 is 1,024.

## Recursion or two pointers?

Honestly: for reversing and palindromes the loop with two fingers is better, $O(1)$ memory. So why learn it? Because "a range from l to r" returns, and then the loop does not help anymore:

- "the longest palindromic subsequence between l and r"
- "the best way to burst the balloons between l and r"
- "build a tree from the part l to r"

There, a range becomes **two** parts, or several. That is interval DP and divide and conquer. Here you practise it in easy surroundings.

## In which order to practise

1. **Reverse String (344)**
2. **Valid Palindrome (125)**
3. **Binary Search (704)**: once with a loop, once with recursion

## What to remember

State = two borders. Ask what empty means. Pass on indices and never copies.
