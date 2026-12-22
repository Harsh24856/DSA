A street with houses in a row, numbered 0, 1, 2, 3. All houses are equally wide. If you know where the street begins, you can walk straight to house 57 without looking at the others. That is an **array**: values side by side in memory, each with a number.

## Why is a[i] so fast?

The computer calculates the address:

$$ \text{address} = \text{start} + i \times \text{size} $$

If the array starts at 1000 and each number needs 4 bytes, then a[3] is at 1000 + 3 × 4 = 1012. One calculation, no matter whether i is 3 or 3 million. That is **O(1)**.

> Jumping to a place is free. Moving things is expensive.

## What is expensive?

In the street all houses stand wall to wall. If you want to build one **in between**, all the houses behind it must move up by one.

| Action | Cost | Why |
| read or write a[i] | O(1) | calculate the address |
| add at the end | O(1) | there is space |
| insert at the front or middle | O(n) | the rest moves |
| delete at the front or middle | O(n) | the rest moves back |
| search a value, not sorted | O(n) | look at each one |
| search, sorted | O(log n) | halve each time |

!viz

## How can a vector grow?

An array has a fixed size. But a `vector` or a Python list lets you add as much as you like. How?

It is like moving house. When the flat is full, you rent one that is **twice** as large and carry everything over. Expensive! But then there is peace for a long time.

```cpp
int main() {
    int cap = 1, size = 0, copies = 0;
    for (int i = 0; i < 1000; i++) {
        if (size == cap) { copies += size; cap *= 2; }
        size++;
    }
    cout << copies << " copies for " << size << " numbers\n";
}
```
```out
1023 copies for 1000 numbers
```

1000 numbers, only about 1000 copies. So **one** per number on average. That is why one says: adding is O(1) **amortized**, spread over all of them.

And if the new flat were only larger by one each time? Then you would move 1000 times, about 500,000 copies.

## The most important helper: the hash map

"Is the value 7 in it?" costs O(n) in an array. In a hash map or set, O(1) on average. So many solutions follow the same plan:

1. First the simple way with two loops, O(n²).
2. Ask: what am I searching for in the inner loop?
3. Remember exactly that in a map. O(n).

You pay with memory and win time. This exchange is the heart of array questions.

```cpp
bool hasDuplicate(const vector<int>& a) {
    unordered_set<int> seen;
    for (int x : a) if (!seen.insert(x).second) return true;
    return false;
}
int main() { cout << hasDuplicate({4, 7, 1, 7}) << hasDuplicate({4, 7, 1}) << "\n"; }
```
```out
10
```

`insert(x).second` says whether x was new. If not, we have seen it before.

?? You delete the first element of an array with a million elements. What does it cost?
* O(n), all others move up by one
- O(1), it is only one element
- O(log n)
= Afterwards there must be no gap, so 999,999 values move.

## The most common mistakes

- **One too far:** n elements have the places 0 to n - 1. If you read `a[i + 1]`, the loop ends at n - 2.
- **Deleting while you walk through:** then you skip the next one. Walk backwards, or build a new list.
- **Overflow:** the sum of many `int` does not fit in an `int`. Take `long long`.
- **Python:** `[[0] * 3] * 2` gives the same row twice.

## Simply remember

- Jump O(1), insert in the middle O(n).
- vector: doubles, so adding is O(1) on average.
- Two loops? Think of a hash map or of sorting.
