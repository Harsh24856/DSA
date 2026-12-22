A string is a necklace of letters. And because a letter is only a number inside of the computer, a string is an **array of numbers** in disguise. All you know about arrays holds here too. There are only three new things: letters as numbers, comparing, and one expensive trap.

## Letters are numbers

`'a'` is 97, `'b'` is 98, and so on without a gap. So:

- `c - 'a'` turns a to z into 0 to 25.
- `c - '0'` turns the character '7' into the number 7.

```cpp
int main() {
    string s = "mississippi";
    int count[26] = {};
    for (char c : s) count[c - 'a']++;
    cout << count['s' - 'a'] << " " << count['i' - 'a'] << "\n";
    cout << '7' - '0' + 1 << "\n";
}
```
```out
4 4
8
```

26 boxes instead of a hash map. In half of all string questions you count letters like this.

> Counting letters is the first thing to try.

For example **anagrams**: "listen" and "silent". Do not swap the letters around. Count them. Same counts, same letters.

!viz

## Comparing: like in the dictionary

"apple" and "apply": go from left to right. The first place where they **differ** decides. e comes before y, so "apple" is smaller.

If one ends before a difference comes, the shorter one is smaller: "app" before "apple".

Two surprises:

- Capital letters come before small ones: "Zoo" before "apple", because Z is 90 and a is 97.
- "10" comes before "9", because 1 comes before 9. Compared as text, not as numbers!

And comparing is not free: with long texts up to O(L).

## The expensive trap

In Python and Java a string can never be changed. `s += "x"` makes a completely **new** one and copies everything. In a loop:

1 + 2 + 3 + ... + n letters, so O(n²).

With 100,000 letters that is five billion copies. So collect the pieces in a list and join them **once** at the end: `"".join(parts)`, in Java `StringBuilder`. C++ strings can be changed, there `+=` is fine.

Cutting out copies too: `s[l:r]` or `s.substr(...)` costs the length of the piece. In a loop this makes O(n) quickly into O(n²). So remember two **indexes** instead of cutting.

## Subarray, subsequence, substring

| Word | Meaning | of "abcde" |
| Substring | a piece in one go | "bcd" |
| Subsequence | order stays, gaps allowed | "ace" |
| Prefix | from the beginning | "abc" |
| Suffix | up to the end | "cde" |

If you mix up substring and subsequence, you solve a different problem. For substrings often a sliding window helps, for subsequences two pointers or DP.

## A fingerprint of a text

You want to find a pattern of 1,000 letters in a book. At each place comparing 1,000 letters? Rather turn the text into one **number**, a hash. If two numbers differ, the texts differ for sure.

The trick: from one place to the next, you do not have to recalculate everything. One letter goes out on the left, one comes in on the right. This is a **rolling hash**.

But careful: equal numbers are only **almost** certainly equal texts. So check at a hit.

?? You check in a loop whether s[l:r] is a palindrome, for all l and r. What does the cutting alone cost?
* O(n) each time, together O(n³)
- O(1) each time
- O(log n) each time
= There are about n² pieces, and each is copied. With two indexes nothing is copied.

## Simply remember

- `c - 'a'`: 26 boxes.
- Compared letter by letter, the first difference decides.
- Collect, then join. Indexes instead of cutting.
