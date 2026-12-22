Four people must go to interviews, two to city A and two to city B. Flights to A cost 10, 30, 400, 30, to B 20, 200, 50, 20. Who goes where, so that it is cheapest together? The first idea: whoever is cheap for A goes to A. That is not the right question. The right one is: **who loses the most if they go the other way?**

## The difference decides

Imagine that at first **everybody** goes to B: 20 + 200 + 50 + 20 = 290. Now you must send two of them to A instead. If a person changes, the bill changes by

$$ d = \text{cost A} - \text{cost B} $$

| Person | A | B | d |
| 1 | 10 | 20 | -10 |
| 2 | 30 | 200 | **-170** |
| 3 | 400 | 50 | +350 |
| 4 | 30 | 20 | +10 |

Take the two smallest: person 2 and person 1. 290 - 170 - 10 = 110.

!viz

Person 1 has the cheapest flight to A of all. But that is not the reason why they go there. Look at person 4: also 30 to A, like person 2, but for 4 B would have been just as good.

> Do not sort by the price, but by **what the choice changes**.

```cpp
int twoCities(vector<pair<int, int>> v) {
    sort(v.begin(), v.end(), [](auto& x, auto& y) { return x.first - x.second < y.first - y.second; });
    int sum = 0, n = (int)v.size() / 2;
    for (int i = 0; i < 2 * n; i++) sum += i < n ? v[i].first : v[i].second;
    return sum;
}
int cookies(vector<int> child, vector<int> size) {
    sort(child.begin(), child.end()); sort(size.begin(), size.end());
    size_t i = 0;
    for (int s : size) if (i < child.size() && s >= child[i]) i++;
    return (int)i;
}
int boats(vector<int> w, int limit) {
    sort(w.begin(), w.end());
    int l = 0, r = (int)w.size() - 1, count = 0;
    while (l <= r) { if (w[l] + w[r] <= limit) l++; r--; count++; }
    return count;
}
int main() {
    cout << twoCities({{10, 20}, {30, 200}, {400, 50}, {30, 20}}) << " ";
    cout << cookies({1, 2, 3}, {1, 1}) << " " << cookies({1, 2}, {1, 2, 3}) << " " << boats({3, 2, 2, 1}, 3) << "\n";
}
```
```out
110 1 2 3
```

## What do I sort by?

This is **the** question of this group. Once you have the right key, the rest is a loop.

| Question | Key |
| two cities | the difference |
| trucks with boxes | units **per box** |
| cookies for children | hunger and size, both rising |
| boats for two | weight, then both ends |

### Cookies: just enough

Each child has a hunger, each cookie a size. As many satisfied children as possible. Give the **smallest cookie that is enough** to the least hungry child. A large one would be wasted there.

### Boats: heaviest with lightest

At most two per boat and a weight limit. The heaviest must go anyway. Can the **lightest** come along? Then do that. If not even the lightest fits, nobody fits, and they go alone.

`3 2 2 1`, limit 3: the 3 alone, 2 with 1, 2 alone. Three boats.

?? Two workers: worker X costs 50 for job A and 55 for job B, worker Y 60 for A and 90 for B. One each. Who does A?
* Y, since Y saves 30 with A and X only 5
- X, since X is cheaper for A
- It does not matter
= Y on A and X on B costs 60 + 55 = 115. The other way it costs 50 + 90 = 140.

## The famous trap: the knapsack

A thief with a bag of 50 kg. Things with weight and value: (10, 60), (20, 100), (30, 120).

Value per kg: 6, 5, 4. Greedy takes the first two: 160, and 20 kg remain empty. But the second and the third together: 220!

- May you **cut** things (gold dust)? Then greedy by value per kg is right: the bag always becomes full.
- **Whole** things? Then not. It needs DP.

What breaks greedy is the empty rest. As soon as something does not divide evenly, be careful.

## In which order to practise

1. **Assign Cookies (455)**
2. **Maximum Units on a Truck (1710)**
3. **Boats to Save People (881)**
4. **Two City Scheduling (1029)**
5. **Lemonade Change (860)**

## What to remember

Ask what a choice **changes** and sort by it. $O(n \log n)$. Whole things in a limited bag: DP, not greedy.
