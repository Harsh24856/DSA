In a drawer are socks, all in pairs, only one is alone. Which one? You could make a list of all socks. But there is an operator that makes pairs **disappear**. You throw in everything, and what remains is the single sock. No list, no memory.

## XOR: the operator that cancels

XOR asks: "Are you different?" Different gives 1, equal gives 0. From this follow three rules:

- $a \oplus a = 0$: a pair disappears
- $a \oplus 0 = a$: nothing changes a
- The order does not matter

By hand, `4 1 2 1 2`. Because the order does not matter, sort it in your head:

$$ 4 \oplus (1 \oplus 1) \oplus (2 \oplus 2) = 4 \oplus 0 \oplus 0 = 4 $$

!viz

```cpp
int single(const vector<int>& a) { int x = 0; for (int v : a) x ^= v; return x; }
int missing(const vector<int>& a) {                 // 0..n, one is missing
    int x = (int)a.size();
    for (int i = 0; i < (int)a.size(); i++) x ^= i ^ a[i];
    return x;
}
pair<int, int> twoSingles(const vector<int>& a) {
    unsigned both = 0;
    for (int v : a) both ^= v;
    unsigned bit = both & -both;                    // one place where the two differ
    int x = 0, y = 0;
    for (int v : a) (v & bit ? x : y) ^= v;
    return {min(x, y), max(x, y)};
}
int main() {
    cout << single({4, 1, 2, 1, 2}) << " " << missing({3, 0, 1}) << " ";
    auto [x, y] = twoSingles({1, 2, 1, 3, 2, 5});
    cout << x << "," << y << "\n";
}
```
```out
4 2 3,5
```

## A missing number

From 0 to n one is missing. Make pairs artificially: XOR all the numbers **and** all the positions 0 to n. Each number appears twice, only the missing one appears once.

(You can also take the sum: $n(n+1)/2$ minus the sum. That works, but can overflow. XOR cannot.)

## Two single ones

Now two are alone: 3 and 5. XOR of everything gives 3 ^ 5 = 6, `110`. A mixture of the two. How do we separate them?

Look at one 1 in the result. It means: **here the two differ**. One has a 1 there, the other a 0. So divide **all** numbers into two groups by this bit.

- 3 and 5 land in different groups.
- Each pair lands together, since equal numbers have equal bits.

Now each group has exactly one single sock. Solved twice.

`x & -x` gives the lowest 1. You know it from the Fenwick tree.

> Two unknown ones? Find something in which they differ, and divide by it.

## Everything three times, one once

XOR does not help: three equal ones leave one behind. So look at each bit separately. How often is bit 0 a 1? With triples a multiple of 3, plus the single one:

$$ \text{count} \bmod 3 = \text{the bit of the single one} $$

32 bits, each one pass. $O(32n)$, no memory. (There is a version with two variables that fits into two lines. Impressive, but in an interview nobody can explain it calmly. Take the counting.)

?? You XOR 5, 7, 5, 7, 7. What comes out?
* 7
- 0
- 5
= The fives cancel. Of the three sevens two cancel, and one remains.

## A useful side effect

If $a \oplus b = c$, then also $a \oplus c = b$. So you can "undo" XOR, by using it again. This is behind encryption with a key, and behind RAID disks: if one disk fails, XOR of the others gives it back.

## In which order to practise

1. **Single Number (136)**
2. **Missing Number (268)**
3. **Find the Difference (389)**
4. **Single Number III (260)**
5. **Single Number II (137)**

## What to remember

Equal ones cancel, the order does not matter. "All twice, one once", "$O(1)$ space": XOR. With two single ones, separate by a differing bit.
