A lecture hall and many requests: 1-2, 2-3, 3-4, 1-3. You want to hold as **many** as possible, no two at the same time. Which one first? The one that begins earliest? The shortest? Both sound sensible, and both are wrong. The right rule is just as short, and this lesson is about **why** it is the right one.

## Three rules in a test

**The one that begins first:** `1-10, 2-3, 4-5`. You take 1-10, and nothing else fits. 1 instead of 2.

**The shortest:** `1-5, 4-7, 6-10`. You take 4-7, and it blocks both others. 1 instead of 2.

**The one that ends first:** `2-3`, then `4-5`: 2. And `1-5`, then `6-10`: 2.

> Who finishes first leaves the most room for the rest.

!viz

## Why is that always right?

A short proof that you should be able to tell:

Take any best solution. Its first lecture is X. Ours is the one that ends first, call it E. E ends **no later** than X. So replace X by E: everything that came after X still fits after E. The number stays the same.

So there is a best solution that begins with E. And then the same argument again for the rest. This is called an **exchange argument**, and it is **the** answer to "why may you be greedy?".

```cpp
int keep(vector<pair<int, int>> v) {
    sort(v.begin(), v.end(), [](auto& a, auto& b) { return a.second < b.second; });    // by END
    int count = 0;
    long long end = LLONG_MIN;
    for (auto [s, e] : v) if (s >= end) { count++; end = e; }
    return count;
}
int arrows(vector<pair<int, int>> v) {
    sort(v.begin(), v.end(), [](auto& a, auto& b) { return a.second < b.second; });
    int count = 0;
    long long at = LLONG_MIN;
    for (auto [s, e] : v) if (s > at) { count++; at = e; }                              // shoot at its end
    return count;
}
int main() {
    vector<pair<int, int>> v{{1, 2}, {2, 3}, {3, 4}, {1, 3}};
    cout << keep(v) << " kept, " << v.size() - keep(v) << " removed, ";
    cout << arrows({{10, 16}, {2, 8}, {1, 6}, {7, 12}}) << " arrows\n";
}
```
```out
3 kept, 1 removed, 2 arrows
```

By hand, sorted by end: 1-2, 2-3, 1-3, 3-4.

| Lecture | Begins at or after the end? | End |
| 1-2 | yes | 2 |
| 2-3 | yes | 3 |
| 1-3 | no | 3 |
| 3-4 | yes | 4 |

## "How few must I remove?"

Sounds different, is the same: all minus those that are kept. If a question sounds difficult, turn it around: "remove as few as possible" is "keep as many as possible".

## Balloons and arrows

Balloons hang on a wall, each covers an interval. An arrow shot upwards bursts all of them there. How few arrows?

Sort by end. Shoot exactly at the **end** of the first: later is not possible, otherwise it is missed, and earlier would hit fewer. All balloons that begin until then are burst too. The next one that begins later needs a new arrow.

It is the same program. Only `>` in place of `>=`: a balloon that **touches** the arrow bursts.

## By start or by end?

| You want | Sort by |
| melt together | start |
| as many as possible without overlap | **end** |
| fewest rooms | start |

If you are unsure: take the three examples above and try it.

?? Requests 1-4, 2-3, 3-5. How many can you keep?
* 2
- 1
- 3
= By end: 2-3 first, then 1-4 does not fit, then 3-5 begins exactly at 3 and fits.

## And if each lecture brings money?

Then greedy no longer works: a long expensive one can be better than two short cheap ones. Sort by end, and for each: take it (plus the best before its start, with binary search) or do not. DP. Recognise the word: **weights** or profit means DP.

## In which order to practise

1. **Non-overlapping Intervals (435)**
2. **Arrows (452)**
3. **Pair Chain (646)**
4. **Remove Covered Intervals (1288)**
5. **Job Scheduling (1235)**: with money

## What to remember

Sort by the end, take what fits. $O(n \log n)$. And have the exchange argument ready: "Whoever ends earliest can replace any first one."
