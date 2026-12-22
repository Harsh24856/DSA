Think of a number between 1 and 100, and I need at most 7 questions. "Is it larger than 50?" Each answer throws away **half**. In an array with a million numbers, 20 steps are enough. The idea takes a minute. And still most people write it wrong the first time. So here we take care of the edges.

## Half and half

`1 3 5 7 9 11 13 15 17`, we look for 15.

!viz

| lo | hi | mid | Value | |
| 0 | 8 | 4 | 9 | too small, right half |
| 5 | 8 | 6 | 13 | too small, right half |
| 7 | 8 | 7 | 15 | found |

$$ \log_2(1{,}000{,}000) \approx 20 $$

## One template for everything

There are ten versions of binary search, and mixing them gives endless loops. Learn **one**: "find the first place where something is true".

Imagine the array as answers: no no no **yes** yes yes. We look for the first yes.

```cpp
// first index where a[i] >= x, or n if there is none
int firstAtLeast(const vector<int>& a, int x) {
    int lo = 0, hi = (int)a.size();              // hi may be the answer "nowhere"
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] >= x) hi = mid;               // yes: mid could be the first
        else lo = mid + 1;                       // no: surely behind mid
    }
    return lo;
}
int koko(const vector<int>& piles, int hours) {
    int lo = 1, hi = *max_element(piles.begin(), piles.end());
    while (lo < hi) {
        int speed = lo + (hi - lo) / 2;
        long long need = 0;
        for (int p : piles) need += (p + speed - 1) / speed;
        if (need <= hours) hi = speed;           // fast enough: maybe slower also works
        else lo = speed + 1;
    }
    return lo;
}
int main() {
    vector<int> a{1, 3, 3, 3, 7};
    cout << firstAtLeast(a, 3) << " " << firstAtLeast(a, 4) << " " << firstAtLeast(a, 9) << "\n";
    cout << koko({3, 6, 7, 11}, 8) << "\n";
}
```
```out
1 4 5
4
```

### Why `hi = mid`, but `lo = mid + 1`?

- Yes at `mid`: it may be the first yes. So **keep** it.
- No at `mid`: it is certainly not the answer. So **throw it away**.

And with `lo = mid` instead of `mid + 1`? Take lo = 3, hi = 4. mid is 3. Again lo = 3. For ever.

### Why not (lo + hi) / 2?

Two large ints can overflow. `lo + (hi - lo) / 2` cannot.

With this one function you also get: the first and the last position of x (`firstAtLeast(x)` and `firstAtLeast(x + 1) - 1`), and whether x is there at all. C++ has it built in: `lower_bound`.

## The real power: search the answer

Koko eats bananas. Piles of 3, 6, 7, 11, and she has 8 hours. How slowly may she eat? There is no sorted array here. Or is there?

| Speed | 1 | 2 | 3 | 4 | 5 | 6 |
| Hours | 27 | 15 | 10 | 8 | 8 | 6 |
| Enough? | no | no | no | **yes** | yes | yes |

no no no yes yes yes! We look for the first yes, among all **possible answers**.

> If "it works with x" implies "it works with more than x", you can search the answer.

You recognise it by words such as "smallest speed so that", "minimise the largest". Write a function `works(x)`, and put the template around it.

?? A search never ends when lo = 5 and hi = 6. What is the reason?
* lo = mid is written instead of lo = mid + 1
- The array is not sorted
- hi is too large
= mid is 5 again, and lo stays 5. The range must get smaller in every step.

## Rotated: 4 5 6 7 0 1 2

It is no longer sorted. But cut it in the middle: **one half is always sorted**. Which? Compare `a[lo]` with `a[mid]`. Is the target inside the sorted half? Go there. If not, to the other one.

## In which order to practise

1. **Binary Search (704)**
2. **Search Insert Position (35)**
3. **First and Last Position (34)**
4. **Koko Eating Bananas (875)**
5. **Rotated Array (33)**
6. **Find Peak Element (162)**: no sorted array at all, only an uphill

## What to remember

"First yes": `lo < hi`, `hi = mid`, `lo = mid + 1`, answer in `lo`. $O(\log n)$. Test with 1 and 2 elements, there all mistakes show.
