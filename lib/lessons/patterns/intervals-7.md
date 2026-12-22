A film from 0 to 10 minutes must be covered with clips: 0-2, 1-9, 4-6, 5-10, 8-10. As **few** clips as possible. You stand at 0. Several clips would fit. Which one do you take? The one that brings you **furthest**. It sounds obvious, and this time the obvious is even right.

## Like crossing a river

You jump over stones. From where you stand you can reach several. Choose the one from which you get furthest. How near or how beautiful it is does not matter.

Now I am covered up to `reach`. All clips that begin at the latest there are possible. Among them the one with the largest end.

!viz

By hand:

| Covered up to | Possible | Best end | Clips |
| 0 | 0-2 | 2 | 1 |
| 2 | 1-9 | 9 | 2 |
| 9 | 4-6, 5-10, 8-10 | 10 | 3 |

Three clips.

```cpp
int cover(vector<pair<int, int>> v, int goal) {
    sort(v.begin(), v.end());
    int count = 0, reach = 0, best = 0;
    size_t i = 0;
    while (reach < goal) {
        while (i < v.size() && v[i].first <= reach) best = max(best, v[i++].second);   // all possible ones
        if (best == reach) return -1;                                                   // a gap
        reach = best;
        count++;
    }
    return count;
}
int jumps(const vector<int>& a) {
    int count = 0, reach = 0, best = 0;
    for (int i = 0; i + 1 < (int)a.size(); i++) {
        best = max(best, i + a[i]);
        if (i == reach) { count++; reach = best; }                                      // must jump now
    }
    return count;
}
int main() {
    cout << cover({{0, 2}, {4, 6}, {8, 10}, {1, 9}, {5, 10}}, 10) << " ";
    cout << cover({{0, 3}, {5, 9}}, 9) << " " << jumps({2, 3, 1, 1, 4}) << "\n";
}
```
```out
3 -1 2
```

### Why is greedy right?

Whoever takes another one at this point ends earlier. Everything that this other clip makes possible is possible for mine too, since I am further on. So I never have a disadvantage. The exchange argument again, as with the lectures.

### The gap

0-3 and 5-9: at 3 nothing goes on. `best` stays equal to `reach`. If you do not check this, the loop runs for ever. So the check stands **before** counting.

### Two loops, and still O(n)?

`i` never goes back. Each clip is looked at once. Only the sorting costs $O(n \log n)$.

## Jump game is the same

"From place i you may jump up to a[i] far. As few jumps as possible." Place i **is** an interval: from i to i + a[i]. And it is already sorted! So no sorting, $O(n)$.

`reach`: how far I get with the jumps made. `best`: how far I would get with one more. When I arrive at `reach`, I **have to** jump.

Note `i + 1 < size`: at the goal you do not jump anymore. If you forget that, one jump too many comes out.

"Can I get there at all?" is even simpler: keep only `best`, and if i is ever larger than `best`, it is over.

## Taps in a garden

Tap i waters from i - r to i + r. Turn them into intervals, cut off below at 0, and it is the film.

> First translate into intervals. Then the question is an old one.

?? Covered up to 5. Possible are 3-7, 4-12, 6-20. Which one do you take?
* 4-12
- 6-20
- 3-7
= 6-20 begins at 6, after 5, so there would be a gap. Of the other two, 4-12 reaches further.

## Three greedy rules, side by side

| Question | Rule |
| as many as possible without overlap | the earliest **end** |
| cover with as few as possible | the furthest **end** among the reachable |
| as few rooms as possible | the room that is **free first** |

They are easy to mix up. For each keep one small example in your head.

## In which order to practise

1. **Jump Game (55)**
2. **Jump Game II (45)**
3. **Video Stitching (1024)**
4. **Minimum Taps (1326)**

## What to remember

Of all that you can reach, take the one that gets furthest. Nothing gets further? Then there is a gap. $O(n \log n)$, or $O(n)$ if it is already in order.
