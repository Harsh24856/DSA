A flight company adds seats: "flights 1 to 3: plus 2. Flights 2 to 6: plus 5." 100,000 such orders, each over 100,000 flights. If you add to each flight, it takes ten billion steps. With this trick every order costs only **two** steps, no matter how long the range is.

## Write only where something changes

You are on a train. You do not note at each station how many people are inside. You note only: "at station 2, 5 got **on**, at station 7, 5 got **off**".

At the end you walk through once, add up, and know how many were inside at each station.

$$ d[l] \mathrel{+}= v \qquad\qquad d[r + 1] \mathrel{-}= v $$

Then a running sum over $d$ gives the real values.

!viz

## By hand

6 places, all 0. "1 to 3 plus 2", then "2 to 4 plus 5".

| Position | 0 | 1 | 2 | 3 | 4 | 5 |
| After the first | 0 | +2 | 0 | 0 | -2 | 0 |
| After the second | 0 | +2 | +5 | 0 | -2 | -5 |
| Running sum | 0 | 2 | 7 | 7 | 5 | 0 |

Position 3 is in both ranges: 2 + 5 = 7. Position 4 only in the second: 5. Right.

```cpp
vector<int> addRanges(int n, const vector<array<int, 3>>& orders) {
    vector<int> d(n + 1, 0);                    // one more, for r + 1
    for (auto [l, r, v] : orders) { d[l] += v; d[r + 1] -= v; }
    for (int i = 1; i < n; i++) d[i] += d[i - 1];
    d.pop_back();
    return d;
}
int main() {
    for (int x : addRanges(6, {{1, 3, 2}, {2, 4, 5}})) cout << x << " ";
    cout << "\n";
}
```
```out
0 2 7 7 5 0 
```

### Why r + 1?

At position r the value still counts. Only the one **after** it is without it. And if r is the last position, r + 1 is outside of the array. So make the array one longer. That saves an `if`.

But careful, read the question: with passengers who get off **at** station r, they no longer sit there at r. Then it is `d[r] -= v`.

## The mirror of prefix sums

| | Prefix sum | Difference array |
| Many **questions** about ranges | $O(1)$ each | |
| Many **changes** of ranges | | $O(1)$ each |
| Prepared by | adding up | taking differences |

They are opposites. If you take the differences of prefix sums, you get the original array back. Say that in the interview, it shows that you see the connection.

?? You must alternate: change a range, ask for a value, change a range, ask again. Is a difference array good?
* No, each question needs the running sum again
- Yes, always
- Only with positive numbers
= It is only fast if all changes come first and all questions after. For a mix take a Fenwick or segment tree.

## If the positions are huge

Bookings with times up to a billion? No array of this size. Only a few positions matter, so take a **map**: `map<int, int> d`. It is sorted, so walk through it and add up. This is already half of the sweep line pattern.

## How to recognise it

- "add ... to all from l to r", many times, and the result only **at the end**
- "how many are there at the same time?"
- "is each place covered?"

## In which order to practise

1. **All Integers in a Range Covered (1893)**
2. **Corporate Flight Bookings (1109)**: exactly the story above
3. **Car Pooling (1094)**: who gets off when?
4. **Shifting Letters II (2381)**: with mod 26

## What to remember

Plus at the start, minus after the end, add up once. $O(n + q)$ instead of $O(n \cdot q)$. Array of size n + 1. All changes first, then reading.
