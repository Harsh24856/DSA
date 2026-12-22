"No lemon, no melon." Read it backwards. It is the same, if you ignore spaces, commas and capital letters. How does a program check that? You could build the reverse and compare. But with two fingers you need no second string at all.

## Fingers from outside to inside

Left finger on the first letter, right finger on the last.

- Is it no letter and no digit? Skip it, only that finger.
- Both are letters: compare them, without upper and lower case.
- Different: not a palindrome, finished.
- Same: both go inwards.

!viz

```cpp
bool isPalindrome(const string& s) {
    int l = 0, r = (int)s.size() - 1;
    while (l < r) {
        if (!isalnum((unsigned char)s[l])) l++;
        else if (!isalnum((unsigned char)s[r])) r--;
        else if (tolower(s[l]) != tolower(s[r])) return false;
        else { l++; r--; }
    }
    return true;
}
int main() {
    cout << isPalindrome("No lemon, no melon") << isPalindrome("race a car") << isPalindrome(".,") << "\n";
}
```
```out
101
```

Notice: **one** step per round, with `else if`. Many people write inner loops for skipping, and then the inner loops run past the end. In this version `l < r` is checked before each step.

## One mistake is allowed

"Is it a palindrome if you may delete **one** letter?" `abca`: a and a fit. b and c do not. Now there are exactly two possibilities:

- delete the left one: is `c` a palindrome?
- delete the right one: is `b` a palindrome?

One of them is enough. You must try **both**: you cannot see from the letters which is the right one. And because only one deletion is allowed, the rest is an ordinary check. So $O(n)$ remains.

## From behind is sometimes easier

`#` means "delete the last letter". Are `ab#c` and `ad#c` equal?

From the front, you write something and do not know whether it will be deleted later. From **behind**, you see the `#` first. So you know: skip the next one. Count the open `#` and go on.

> If something at the end changes what stands before it, read from behind.

## Reverse the words

`the sky is blue` becomes `blue is sky the`. You know this trick from rotating arrays:

1. Reverse everything: `eulb si yks eht`
2. Reverse each word for itself: `blue is sky the`

Without a second string, if the language allows changing strings. C++ does. In Java and Python strings are fixed, so there you need $O(n)$ anyway. Say that.

?? In the check with one deletion, the letters l and r do not fit. What do you do?
* Check l+1 to r, and l to r-1, one must be a palindrome
- Always delete the left one
- Return false
= You cannot know which of the two is too much. Only one deletion exists, so two simple checks are enough.

## Common bugs

- Skipping without `l < r`: with `".,"` you run out of the string.
- `s.size() - 1` for an empty string: `size()` has no sign, so 0 - 1 becomes huge. Turn it into an int first.
- Forgetting digits. "0P" is no palindrome.

## In which order to practise

1. **Reverse String (344)**
2. **Valid Palindrome (125)**
3. **Valid Palindrome II (680)**
4. **Backspace String Compare (844)**
5. **Reverse Words (151)**

## What to remember

From outside to inside, one step per round, always check `l < r`. $O(n)$ time, $O(1)$ space. If you get stuck, try from behind.
