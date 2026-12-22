A window of size 3 slides over `1 3 -1 -3 5 3 6 7`. What is the **maximum** in each window? For a sum you could say "plus the new one, minus the old one". But a maximum? If the largest goes out on the left, which is the largest now? You no longer know. So we must remember more. But not everything.

## Who can never win again?

Queue at the casting: only the tallest gets the part. You are 1.70. A new person of 1.80 comes **behind** you, and will also stay **longer** than you. Do you still have a chance? No. Go home.

> If a new value is larger, all smaller ones before it are useless. For ever.

So we keep a list of candidates. A new one comes:

1. Throw out all at the **back** that are smaller or equal.
2. Put the new one at the back.
3. Is the **front** too old, out of the window? Throw it out.
4. The front is the maximum.

What remains always gets smaller from front to back. Therefore the name **monotonic** deque.

!viz

## By hand, k = 3

| New | Deque (values) | Maximum |
| 1 | 1 | |
| 3 | 3, the 1 is gone | |
| -1 | 3 -1 | 3 |
| -3 | 3 -1 -3 | 3 |
| 5 | 5, all are gone | 5 |
| 3 | 5 3 | 5 |
| 6 | 6 | 6 |
| 7 | 7 | 7 |

```cpp
vector<int> windowMax(const vector<int>& a, int k) {
    deque<int> q;                                        // positions, values falling
    vector<int> out;
    for (int i = 0; i < (int)a.size(); i++) {
        while (!q.empty() && a[q.back()] <= a[i]) q.pop_back();
        q.push_back(i);
        if (q.front() <= i - k) q.pop_front();           // too old
        if (i >= k - 1) out.push_back(a[q.front()]);
    }
    return out;
}
int main() {
    for (int x : windowMax({1, 3, -1, -3, 5, 3, 6, 7}, 3)) cout << x << " ";
    cout << "\n";
}
```
```out
3 3 5 5 6 7 
```

### Why positions and not values?

You need to know whether the front is still **inside** the window. Only the position tells you. The value you get from the position with `a[...]`, but never the other way round.

### Why is it O(n)?

Each element goes in once and out at most once. Together at most 2n. It does not matter that sometimes five fly out at once: they had to come in first.

### And a heap?

It works too: always the largest on top, and if it is too old, throw it away. $O(n \log n)$. Mention it as the first idea, then improve it. That is a good story in an interview.

?? A new value 4 comes, and the deque holds the values 9, 6, 4, 2. What does it look like after that?
* 9, 6, 4
- 9, 6, 4, 2, 4
- 4
= The 2 and the old 4 go out (smaller or equal), the new 4 is added.

## Minimum, or both

For the minimum turn the sign around. "Longest piece in which max - min is at most 5": two deques, one for the largest, one for the smallest, and an ordinary sliding window around them.

## Faster DP

"You may jump at most k forward, and collect points." The best value at i is `a[i]` plus the **maximum of the last k**. That is our window again. When you see in a DP "best of the last k", replace the inner loop by a deque, and $O(nk)$ becomes $O(n)$.

## In which order to practise

1. **Sliding Window Maximum (239)**
2. **Longest Subarray With Limit (1438)**: two deques
3. **Jump Game VI (1696)**: DP
4. **Shortest Subarray with Sum at Least K (862)**: hard, over prefix sums

## What to remember

Behind: throw out what is weaker. In front: throw out what is too old. The front wins. $O(n)$ time, $O(k)$ space. It is the monotonic stack with a second door.
