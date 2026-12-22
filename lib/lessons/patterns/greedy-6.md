Walls of different heights stand in a row: `4 1 3`. It rains. How much water stays? Over the 1 in the middle: on the left a 4, on the right a 3. The water rises until it flows over the **lower** one. So up to 3, minus the ground 1, makes 2. With this one thought you can solve the famous "Trapping Rain Water".

## Water over one place

$$ \text{water}[i] = \min(\text{highest left}, \; \text{highest right}) - h[i] $$

Not the neighbours count, but the highest on each side, no matter how far away.

The simple way: for each place look for both maxima. $O(n^2)$. Better: prepare two arrays, once from the left, once from the right. $O(n)$ time and $O(n)$ memory. This solution is perfectly good. Say it first.

## Without additional memory

Two fingers, one on the left, one on the right. Each side knows the highest that **it** has seen so far: `L` and `R`.

Look at the smaller one of the two. Say L = 2, R = 5. For the left place the highest on its left is exactly 2. On its right there is **at least** a 5. More we do not have to know! The minimum is certainly 2. So calculate the water there and move on.

> The lower side decides. The other one only has to be high enough.

!viz

```cpp
int trap(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1, L = 0, R = 0, water = 0;
    while (l <= r) {
        if (L <= R) { L = max(L, h[l]); water += L - h[l++]; }
        else        { R = max(R, h[r]); water += R - h[r--]; }
    }
    return water;
}
int container(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1, best = 0;
    while (l < r) {
        best = max(best, (r - l) * min(h[l], h[r]));
        if (h[l] < h[r]) l++; else r--;
    }
    return best;
}
int main() {
    cout << trap({0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1}) << " " << trap({4, 1, 3}) << " " << container({1, 8, 6, 2, 5, 4, 8, 3, 7}) << "\n";
}
```
```out
6 2 49
```

By hand, `4 1 3`:

| L | R | Side | Place | Water |
| 0 | 0 | left | the 4 | 0 |
| 4 | 0 | right | the 3 | 0 |
| 4 | 3 | right | the 1 | 3 - 1 = 2 |

### Why first the maximum, then subtract?

If the place itself is the highest, L becomes equal to h and the water is 0. If you subtract first, you get negative water.

## A related question: the container

Two walls, choose them so that as much water as possible fits **between** them. The walls in the middle do not disturb.

$$ \text{area} = \text{width} \cdot \min(h_l, h_r) $$

Start with the widest. Then move the **lower** wall inwards. Why? With the lower one no other partner can be better: the width only gets smaller, and the height is at most its own. So this wall is finished with. The higher one still has a chance.

This is throwing away with a reason, as with the gas stations: one comparison rules out many pairs.

:::
#### Trapping rain
Every place counts, add up everything.

Highest on both sides.
#### Container
Only two walls, one best pair.

Everything between does not matter.
:::

They sound similar and are confused all the time. Draw both.

?? L = 6, R = 4, the next right place has height 1. How much water is there?
* 3
- 5
- It cannot be known yet
= The right side is lower, so 4 decides: 4 - 1 = 3. On the left there is already a 6, that is enough.

## A third way: with a stack

You can also collect the water in horizontal layers with a decreasing stack. You know it from the stack lessons. It is worth knowing that all three ways exist. In the interview: first the two arrays, then the two fingers.

## In which order to practise

1. **Container With Most Water (11)**
2. **Longest Mountain (845)**
3. **Trapping Rain Water (42)**
4. **Trapping Rain Water II (407)**: the same thought in 2D, with a heap, always the lowest edge first

## What to remember

Water = the lower one of the two highest, minus the ground. The lower side is decided and may move. $O(n)$, $O(1)$.
