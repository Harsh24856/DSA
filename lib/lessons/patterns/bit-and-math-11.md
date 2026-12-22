In bitmask enumeration we ran through **all** subsets of a set. Now something finer: only the subsets of a **certain** subset. "Which groups can I make from exactly these people?" It is a loop with a strange looking step, and it is worth understanding, since bitmask DP needs it all the time.

## The loop

The set is m = `1011` (bits 0, 1 and 3). Its subsets: `1011`, `1010`, `1001`, `1000`, `0011`, `0010`, `0001`, `0000`. Eight, always smaller. How do we get from one to the next?

$$ s' = (s - 1) \; \& \; m $$

- `s - 1`: the next smaller number
- `& m`: delete everything that does not belong to the set

By hand: from `1000`, minus 1 is `0111`. But bit 2 is not in m. With AND it becomes `0011`. Correct, exactly the next.

```cpp
int main() {
    int m = 0b1011;
    for (int s = m;; s = (s - 1) & m) {
        cout << bitset<4>(s) << " ";
        if (s == 0) break;                       // use the empty one, then stop
    }
    cout << "\n";

    vector<int> F{3, 1, 4, 1, 5, 9, 2, 6};       // one value per mask of 3 bits
    for (int b = 0; b < 3; b++)
        for (int mask = 0; mask < 8; mask++)
            if (mask >> b & 1) F[mask] += F[mask ^ (1 << b)];
    for (int x : F) cout << x << " ";
    cout << "\n";
}
```
```out
1011 1010 1001 1000 0011 0010 0001 0000 
3 4 7 9 8 18 14 31 
```

### Why the break inside?

(0 - 1) & m = m. After the empty set it would begin from the front. For ever. So treat 0 first, then stop.

### How much work for all sets together?

For every mask all its submasks. Think of each element: it is not in the mask, or in the mask but not in the submask, or in both. **Three** possibilities:

$$ 3^n \quad \text{and not} \quad 4^n $$

For n = 15 that is 14 million instead of a billion. It decides whether the program runs.

## The faster way for sums: SOS

"For **each** mask, the sum over all its subsets." With the loop $3^n$. It is possible in $n \cdot 2^n$.

The idea: allow one bit after another to be missing. For bit 0: the mask `111` gets what stands at `110`. Then the same for bit 1, then for bit 2.

!viz

It is a **prefix sum in n dimensions**. In a 2D table you add up first along the rows, then along the columns. Here each bit is a direction, with only the two places 0 and 1.

At the end `F[111]` contains the sum of everything: 31.

### Bits outside, masks inside

If you exchange the loops, some are counted twice. First the **whole** table for bit 0, then for bit 1. As with 2D: first finish all rows, then the columns.

And for "all supersets" turn the condition around: masks **without** the bit get from the one **with** it.

?? s = 0100, m = 0111. What is the next submask?
* 0011
- 0110
- 0000
= 0100 minus 1 is 0011, and all these bits are in m.

## Where you need it

"Tasks into work sessions, as few as possible": best(mask) = the minimum over all submasks that fit into one session of best(rest) + 1. The rest is `mask ^ s`. Exactly this loop is inside.

The words that tell you: "divide n things into groups", with n up to about 15.

## In which order to practise

1. **Subsets (78)** with masks
2. **Maximum Product of Word Lengths (318)**
3. **Minimum Number of Work Sessions (1986)**: here you need it

## What to remember

`s = (s - 1) & m` runs through all submasks, stop after 0. All together $3^n$. For sums over subsets: one bit after another, $n \cdot 2^n$. In normal interviews it is rare, in contests common.
