In a cloakroom, coat number 5 hangs on hook 5. If a hook is empty or the wrong coat is on it, you see at once what is missing. When an array of length n holds numbers from **1 to n**, each number has its own hook. Put each one on its hook, and the array answers the question by itself.

## Each number has a home

The value $v$ belongs to position $v - 1$, because we count from 0.

`4 3 -1 1 7 2`: the 4 belongs to position 3, the 3 to position 2. The -1 and the 7 have no home, since there are only 6 hooks.

1. Look at position i.
2. Does its number have a home, and is it not there yet? Swap it home.
3. Something **new** has arrived at i. Look again, without going on.
4. Only when nothing can be done here: go on.

!viz

Then walk through once: the first hook with the wrong number is the answer. Position 4 holds a 7 and not a 5. So the smallest missing positive number is 5.

```cpp
int firstMissing(vector<int> a) {
    int n = (int)a.size();
    for (int i = 0; i < n; i++)
        while (a[i] >= 1 && a[i] <= n && a[a[i] - 1] != a[i])
            swap(a[i], a[a[i] - 1]);
    for (int i = 0; i < n; i++) if (a[i] != i + 1) return i + 1;
    return n + 1;
}
int main() {
    cout << firstMissing({4, 3, -1, 1, 7, 2}) << " " << firstMissing({1, 2, 3}) << " " << firstMissing({2, 2}) << "\n";
}
```
```out
5 4 1
```

| Line | What it does |
| `a[i] >= 1 && a[i] <= n` | does it have a home at all? |
| `a[a[i] - 1] != a[i]` | is its home not yet right? |
| `swap(...)` | send it home |
| `return n + 1` | all hooks are right, so the next number is missing |

### Why not simply ask "a[i] != i + 1"?

Take `2 2`. Position 0 holds a 2, its home is position 1. There is already a 2. Swap: 2 and 2. Nothing changed. And again. **For ever.** So do not ask "am I at home?" but "is my number already at my home?".

### A while inside a for. O(n²)?

No. Each swap brings one number home **for good**. It never leaves again. So at most n swaps in the whole run. The same thought as in the sliding window: count how often something happens **altogether**, not per round.

## Why not a hash set?

A set would be simple: put all in, then ask for 1, 2, 3. $O(n)$ time, but $O(n)$ memory. The question then says "constant space", and that is the hint to use the array as its own set.

## What you can find like this

After the sorting, everything that stands wrong tells you something:

| Question | Answer after the pass |
| The missing number | the position that is wrong |
| All missing ones | all wrong positions |
| The duplicates | the **numbers** standing there |

?? In 3, 1, 3, 4 (numbers 1 to 4), what is true after cyclic sort?
* Position 1 holds a 3: 2 is missing and 3 is double
- Everything is right
- 3 is missing
= The array is 1 3 3 4. The hook of 2 holds a 3, so one number tells what is missing and what is double.

## If you may not change the array

"Find the duplicate, without changing the array, $O(1)$ space." Then look at it as a linked list: from position i, go to position a[i]. Two positions with the same number point to the same place: a **cycle**. And you know how to find the beginning of a cycle, with fast and slow. A lovely question, since it connects two topics.

## In which order to practise

1. **Missing Number (268)**
2. **All Numbers Disappeared (448)**
3. **Find the Duplicate (287)**: with the cycle
4. **First Missing Positive (41)**: the full version

## What to remember

"n numbers from 1 to n" and "$O(1)$ space": send everybody home. Swap until nothing changes, then go on. $O(n)$ time. The guard against duplicates is the most important line.
