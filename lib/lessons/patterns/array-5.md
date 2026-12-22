"Move all zeros to the end. **In place.**" So no second array. You must rearrange the numbers in the array itself, without overwriting anything you still need. The trick is always the same: divide the array into zones, and always know what each zone means.

## Two zones: move zeros

`0 1 0 3 12` becomes `1 3 12 0 0`.

- `write`: everything to the left of it is finished
- `read`: walks over everything

If `read` finds something that is not zero, it swaps it to `write`, and `write` goes one further. That is all.

## Three zones: the Dutch flag

Only 0, 1 and 2 are in the array. Sort in one pass. Now three zones, and in the middle the unknown one:

| 0 to lo-1 | lo to mid-1 | mid to hi | hi+1 to end |
| all 0 | all 1 | **unknown** | all 2 |

`mid` looks at the first unknown:

- **0:** swap with `lo`, both go forward
- **1:** is right already, `mid` goes forward
- **2:** swap with `hi`, `hi` goes back. And `mid` **stays!**

!viz

```cpp
void sortColors(vector<int>& a) {
    int lo = 0, mid = 0, hi = (int)a.size() - 1;
    while (mid <= hi) {
        if (a[mid] == 0) swap(a[lo++], a[mid++]);
        else if (a[mid] == 1) mid++;
        else swap(a[mid], a[hi--]);              // mid stays
    }
}
void rotateRight(vector<int>& a, int k) {
    k %= (int)a.size();
    reverse(a.begin(), a.end());
    reverse(a.begin(), a.begin() + k);
    reverse(a.begin() + k, a.end());
}
int main() {
    vector<int> a{2, 0, 2, 1, 1, 0}, b{1, 2, 3, 4, 5, 6, 7};
    sortColors(a); rotateRight(b, 3);
    for (int x : a) cout << x << " ";
    cout << "\n";
    for (int x : b) cout << x << " ";
    cout << "\n";
}
```
```out
0 0 1 1 2 2 
5 6 7 1 2 3 4 
```

By hand, `2 0 2 1 1 0`:

| Look at | Do | Array after it |
| 2 | swap with the end | 0 0 2 1 1 **2** |
| 0 | swap with lo | 0 0 2 1 1 2 |
| 0 | swap with lo | 0 0 2 1 1 2 |
| 2 | swap with hi | 0 0 1 1 **2** 2 |
| 1, then 1 | go on | 0 0 1 1 2 2 |

### Why does mid stay after a 2?

What comes from the right was in the **unknown** zone. Nobody has looked at it. In the first row a 0 came. If you go on now, it stays in the middle, and the result is wrong. What comes from `lo`, however, was already looked at: it is always a 1 (or itself).

## Rotating with three reversals

`1 2 3 4 5 6 7` by 3 to the right gives `5 6 7 1 2 3 4`.

1. Reverse everything: `7 6 5 4 3 2 1`
2. The first 3: `5 6 7 4 3 2 1`
3. The rest: `5 6 7 1 2 3 4`

It feels like magic. But look: step 1 brings each **block** to the right place, only backwards. Steps 2 and 3 repair the direction.

And always `k %= n` first. k = 10 with 7 numbers is the same as 3.

?? You rearrange in place with `write` and `read`. Can write overtake read?
* No, write moves only when read has moved
- Yes, if there are many zeros
- Yes, at the end
= write is always at or behind read, so it never overwrites something that has not been read yet.

## The array as its own notebook

Numbers from 1 to n? Then you can mark in the array itself: "I have seen 5" becomes a minus sign at position 4. An extra set, without extra memory. The cyclic sort pattern goes further with this idea.

## In which order to practise

1. **Move Zeroes (283)**
2. **Sort Colors (75)**
3. **Rotate Array (189)**
4. **Rotate Image (48)**: transpose, then reverse
5. **Set Matrix Zeroes (73)**: first row and column as a notebook

## What to remember

Write down the zones before the code: "left of lo there are only 0s". If this sentence is true after every step, the program is right. $O(n)$ time, $O(1)$ space.
