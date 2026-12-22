Until now you had all the intervals at the beginning. In a real booking app they come **one after another**, and you must say yes or no at once. Sorting anew each time would be too slow. We need something that is always sorted, and in which we quickly find the neighbours.

## Only two neighbours are interesting

The bookings are in order and do not overlap. A new one, 15-25, comes. With whom could it clash?

- with the **next** one, if that begins before 25
- with the **one before**, if that ends after 15

Nobody else. All others are further away.

In C++ a `map` (start to end) is always sorted. `lower_bound` finds the next one, one step back is the one before. $O(\log n)$.

!viz

```cpp
class Calendar {
    map<int, int> b;                                          // start to end, [start, end)
public:
    bool book(int s, int e) {
        auto next = b.lower_bound(s);
        if (next != b.end() && next->first < e) return false;
        if (next != b.begin() && prev(next)->second > s) return false;
        b[s] = e;
        return true;
    }
};
class Peak {                                                  // how many at the same time, at most?
    map<int, int> d;
public:
    int book(int s, int e) {
        d[s]++; d[e]--;
        int now = 0, best = 0;
        for (auto [t, c] : d) best = max(best, now += c);
        return best;
    }
};
int main() {
    Calendar c;
    cout << c.book(10, 20) << c.book(15, 25) << c.book(20, 30) << c.book(5, 10) << " ";
    Peak p;
    for (auto [s, e] : vector<pair<int, int>>{{10, 20}, {50, 60}, {10, 40}, {5, 15}, {5, 10}, {25, 55}}) cout << p.book(s, e) << " ";
    cout << "\n";
}
```
```out
1011 1 1 2 3 3 3 
```

By hand:

| Booking | Before | Next | Answer |
| 10-20 | | | yes |
| 15-25 | 10-20 ends after 15 | | **no** |
| 20-30 | 10-20 ends at 20 | | yes |
| 5-10 | | 10-20 begins at 10 | yes |

### Half open: [s, e)

The end does not belong to it. 10-20 and 20-30 do not touch each other. So always `<` and `>` without `=`. The agreement makes the code simpler, and nearly all time questions use it.

### Check begin() and end()

`prev(b.begin())` does not exist, and `b.end()->first` neither. If you forget it, the program crashes, and not in the first test. So before each neighbour the question: is there one?

## Two at the same time are allowed, three are not

Keep two lists: all **bookings**, and all **double** areas. A new one:

1. Does it touch a double area? Then it would be three: no.
2. Otherwise: with each booking the common part (max, min) goes to the double ones. Then enter it.

$O(n)$ per booking, and very easy to explain.

## How many at most?

That is the sweep line, with a map in place of sorting: at the start +1, at the end -1, and walk through each time. $O(n)$ per booking. For really many you need a segment tree with lazy ("plus 1 from s to e", and the maximum stands on top).

| Question | Tool | Per booking |
| no overlap | sorted map | $O(\log n)$ |
| at most double | two lists | $O(n)$ |
| at most k | map with +1 and -1 | $O(n)$ |
| very many | segment tree | $O(\log n)$ |

?? Bookings: 10-20 and 30-40. Somebody wants 20-30. What do you check?
* That the one before ends by 20, and the next begins at 30 or later
- All bookings
- Only the next one
= Both neighbours only touch it, so the answer is yes.

## Ranges that melt

"Add 10-20, remove 14-16, is 12-14 completely in it?" (Range Module.) Again the sorted map with pieces that do not touch. Adding: throw out everything that touches, and enter **one** large piece. Removing: throw out what touches, and enter the remains on the left and on the right. Each piece is entered once and removed once, so it stays fast on average.

## In system design

"Never book a room twice" was a lesson there too. There the database does it: check and enter in one step. Here is the algorithm behind it.

## In which order to practise

1. **My Calendar I (729)**
2. **My Calendar II (731)**
3. **My Calendar III (732)**
4. **Range Module (715)**

## What to remember

Sorted map, look only at the two neighbours, half open borders. $O(\log n)$. For "how many at the same time": +1, -1, add up.
