Which two numbers from `3 10 5 25 2 8` give the largest XOR? Trying all pairs is $n^2$. But XOR has a simple character: it gives a 1 where the two are **different**. So for a number you look for a partner that is as different as possible, and at the **front** bits first, since those count the most. That is a walk in a tree.

## The front bit beats everything

1000 is 8. 0111 is 7. One 1 further in front is worth more than **all** the ones behind it together.

So greedy: from the front to the back, try each time to get a 1. Never give one up for later ones.

## Numbers as words

Write each number with 5 bits. 25 = `11001`, 5 = `00101`. These are words from the alphabet 0 and 1! Put them all into a trie. Each node has at most two children.

Now you have the 5 = `00101` and look for the best partner:

| Bit of 5 | I want | Is it there? | XOR bit |
| 0 | 1 | yes, 25 begins with 1 | 1 |
| 0 | 1 | yes | 1 |
| 1 | 0 | yes | 1 |
| 0 | 1 | no, only 0 | 0 |
| 1 | 0 | no, only 1 | 0 |

`11100` is 28. And the partner is 25.

!viz

> Want the opposite. If it does not exist, take what is there.

```cpp
struct BitTrie {
    static const int B = 30;                                    // bits 30..0
    vector<array<int, 2>> t{{-1, -1}};
    void add(int x) {
        int v = 0;
        for (int b = B; b >= 0; b--) {
            int d = x >> b & 1;
            if (t[v][d] < 0) { int id = (int)t.size(); t[v][d] = id; t.push_back({-1, -1}); }
            v = t[v][d];
        }
    }
    int best(int x) const {
        int v = 0, r = 0;
        for (int b = B; b >= 0; b--) {
            int d = x >> b & 1;
            if (t[v][!d] >= 0) { r |= 1 << b; v = t[v][!d]; }   // the opposite: a 1 in the result
            else v = t[v][d];
        }
        return r;
    }
};
int maxXor(const vector<int>& a) {
    BitTrie t;
    int r = 0;
    for (int x : a) { t.add(x); r = max(r, t.best(x)); }
    return r;
}
int main() {
    cout << maxXor({3, 10, 5, 25, 2, 8}) << " " << maxXor({7}) << " " << maxXor({14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70}) << "\n";
}
```
```out
28 0 127
```

### Why always 31 bits?

5 is `101` and 25 is `11001`. If you insert them with different lengths, their front bits stand on different levels, and you compare the 4 with the 16. So all **the same length**, filled with zeros in front.

### Add before asking?

In the program first `add`, then `best`. So the first number finds at least itself, and the XOR is 0. If you ask first, the trie is empty at the beginning, and the walk falls into nothing.

## How fast?

31 steps per number, for adding and for asking. $O(31n)$, practically linear. With 100,000 numbers: 3 million steps in place of 5 billion pairs.

## There is also a way without a tree

Decide the answer bit by bit from the front. "Can the first bit be 1?" Put all beginnings into a set. If there are p and q with p XOR q = goal, then q = p XOR goal: look it up, as with Two Sum. Shorter code, the same speed. The trie, however, can do more:

## With an additional condition

**"The best partner, but only among numbers up to m."** Sort the numbers and the questions by m. Before each question add all the numbers that are now allowed. Then ask. This is called **offline**: you may answer the questions in another order than the one they came in.

**"How many pairs have an XOR below a limit?"** Store in each node how many numbers go through. When you walk along the limit, you can add entire branches at once.

**"Only my ancestors in a tree"**: walk with DFS, add when entering, remove when leaving. For removing you need the counters again.

?? x begins with bit 1. In the trie, at this place there is only the child 1. What happens?
* Take the 1, the XOR has a 0 here, go on
- Stop, there is no partner
- Go back and choose differently
= You cannot get a 1 at this place, for nobody. But the later bits still count. Going back is never necessary.

## In which order to practise

1. **Maximum XOR of Two Numbers (421)**
2. **Maximum XOR With an Element (1707)**: offline
3. **Count Pairs With XOR in a Range (1803)**: with counters
4. **Maximum Genetic Difference (1938)**

## What to remember

Numbers are words of 0 and 1, all the same length. From the front, always want the opposite. $O(31)$ per question.
