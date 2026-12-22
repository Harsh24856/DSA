A sorted array, and you look for two numbers with the sum 14. Try all pairs? With 100,000 numbers that is five billion. But the array is **sorted**, and we have not used that yet. If you use it, one single pass is enough.

## One from the left, one from the right

`1 2 4 6 8 11 15`, target 14. Put a finger on the smallest and one on the largest.

1 + 15 = 16. Too large. What now?

- Move the left finger? Then the sum gets even larger. Useless.
- Move the right one? Smaller. **That** is the only sensible thing.

!viz

And when it is too small: the left finger, one to the right. So each comparison tells you exactly what to do.

### Why do we miss nothing?

1 + 15 is too large. And 1 is the **smallest** of all. So 15 with anything is too large. We can cross out the 15 for ever, with all its pairs, and not only this one.

> Each step throws away a whole row of pairs. That is why n steps are enough for n² pairs.

If somebody asks "why is it correct?", this is the answer.

```cpp
pair<int, int> twoSum(const vector<int>& a, int target) {
    int l = 0, r = (int)a.size() - 1;
    while (l < r) {
        int s = a[l] + a[r];
        if (s == target) return {a[l], a[r]};
        if (s < target) l++;                    // need more
        else r--;                               // need less
    }
    return {-1, -1};
}
int main() {
    auto [x, y] = twoSum({1, 2, 4, 6, 8, 11, 15}, 14);
    cout << x << " " << y << "\n";
}
```
```out
6 8
```

## Three numbers

Look for all triples with the sum 0. Take one number, and it becomes the old question: two numbers with the sum "minus this one". So: sort, a loop for the first, two pointers for the rest. $O(n^2)$ instead of $O(n^3)$.

### No triple twice

`-1 -1 0 1`. The first number is -1, and then again -1. Same triples. So two rules:

- first number the same as the one before it? Skip.
- after a hit: move the left finger past all equal numbers.

People always forget one of the two. Test with `0 0 0 0`.

## It is not always about sums

**Container with most water:** two walls, and the area is width times the **lower** one. Which finger moves? The one at the lower wall. If you move the higher one, the width gets smaller and the height is still limited by the lower wall. It can only get worse.

**Trapping rain water:** over each place stands water up to the lower one of "highest on the left" and "highest on the right". Again, the lower side decides and moves.

Do you see the same argument each time? *Which side cannot improve anymore? That one may go.*

?? Unsorted array, two numbers with a given sum, and you need the original positions. What do you take?
* A hash map
- Two pointers
- Binary search
= Two pointers need order, and sorting would destroy the positions. The map finds the partner in O(1).

## The other kind: same direction

Sometimes both start on the left: a fast one reads, a slow one writes. That is how you remove duplicates or move zeros **in place**. You will find it under in-place rearrangement.

## Common bugs

- `l <= r`: then a number is paired with itself.
- The array is not sorted. Ask first.
- An overflow with `a[l] + a[r]` for large numbers: use `long long`.

## In which order to practise

1. **Two Sum (1)** with a map, for comparison
2. **Valid Palindrome (125)**
3. **Container With Most Water (11)**
4. **3Sum (15)**
5. **Trapping Rain Water (42)**

## What to remember

Sorted, and a pair: fingers from both sides. $O(n)$ time, $O(1)$ space. And always be able to say **why** the finger you move may move.
