KMP asks at each place: "How much of the **end** fits the beginning?" The Z-function asks something simpler: "If I start reading **here**, how long does it look like the beginning of the string?" Many people find that easier to understand, and you can solve the same questions with it.

## The table

`aabxaabxcaab`. Position 4: from there on `aabx c...`. The beginning is `aabx a...`. Four letters fit. So z[4] = 4.

| Position | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
| Letter | a | a | b | x | a | a | b | x | c | a | a | b |
| z | 12 | 1 | 0 | 0 | 4 | 1 | 0 | 0 | 0 | 3 | 1 | 0 |

z[0] is the whole length, by agreement.

## Searching with it

You search for the pattern `p` in the text `s`. Put them together, with a character between them that occurs nowhere:

$$ p \; \# \; s $$

Where z is as long as p, there is a match. That is all!

Why the `#`? So that nothing fits beyond the border. No z can become longer than p.

## Quick: use what you have already compared

Comparing letter by letter at each place would be $O(n^2)$. The trick is a window $[l, r)$: the piece furthest to the right that we **know** to be equal to the beginning.

Now we are at place i inside of this window. The piece from l on looks like the beginning. So place i looks like place **i - l** at the front. And z of that we know already! Take it as a start.

But careful: we only know something up to `r`. So

$$ z[i] = \min(r - i, \; z[i - l]) $$

and from there compare on normally.

!viz

```cpp
vector<int> zTable(const string& s) {
    int n = (int)s.size();
    vector<int> z(n, 0);
    z[0] = n;
    for (int i = 1, l = 0, r = 0; i < n; i++) {
        if (i < r) z[i] = min(r - i, z[i - l]);              // a gift from the mirror
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
        if (i + z[i] > r) { l = i; r = i + z[i]; }           // the window moves right
    }
    return z;
}
int main() {
    for (int x : zTable("aabxaabxcaab")) cout << x << " ";
    cout << "\n";
    string p = "aab", s = "aabxaabxcaab", all = p + "#" + s;
    auto z = zTable(all);
    for (int i = 4; i < (int)all.size(); i++) if (z[i] == 3) cout << i - 4 << " ";
    cout << "\n";
}
```
```out
12 1 0 0 4 1 0 0 0 3 1 0 
0 4 9 
```

### By hand: place 5

The window is [4, 8), from place 4. i = 5 is inside. The mirror is 5 - 4 = 1, and z[1] = 1. So we begin with 1 and not with 0. The next letter does not fit: finished. z[5] = 1.

### Why O(n)?

Each successful comparison pushes `r` to the right. It never comes back. At most n successes, and at most one failure per place.

?? z[i - l] is 5, but r - i is only 3. With what do you begin?
* 3
- 5
- 0
= Beyond r nothing has been compared. The mirror says more than we know, so cut it off.

## Which is better, KMP or Z?

| | KMP | Z |
| The question | the end is a beginning | from here, how long like the beginning |
| Works letter by letter on a stream | yes | no, needs everything |
| Many find easier | | yes |

Both $O(n + m)$. Learn **one** really well.

## What else you can do with it

- Is it a repetition? If for some k, a divisor of n: k + z[k] = n, then a block of length k repeats.
- All places where the beginning occurs again.

## In which order to practise

The same questions as with KMP: 1. **First Occurrence (28)**, 2. **Repeated Substring (459)**, 3. **Rotate String (796)**.

## What to remember

z[i]: how long does it look from i on like the beginning. A window with known letters gives a start for free, but at most up to its edge. Pattern, `#`, text, and look for z equal to the length of the pattern.
