Take 3 digits out of `1432219` so that the smallest possible number remains. All possibilities? With long numbers hopeless. But think of only one thing: which digit hurts the most? A **large one in front of a smaller one**. This single thought is the whole algorithm.

## What makes a number small?

The digits in front count the most. 1999 is less than 2000. So: the front should be as small as possible.

You read `1 4`, and now comes a 3. If you remove the 4, the 3 moves to its place. 13.. instead of 14.. That is better, no matter what comes later.

> A larger one before a smaller one: throw the larger one out, as long as you may.

"As long as" smells of a stack, since the 3 can throw out **several** before it.

!viz

## By hand, k = 3

| Digit | Thrown out | Stack | Still allowed |
| 1 | | 1 | 3 |
| 4 | | 1 4 | 3 |
| 3 | 4 | 1 3 | 2 |
| 2 | 3 | 1 2 | 1 |
| 2 | | 1 2 2 | 1 |
| 1 | 2 | 1 2 1 | 0 |
| 9 | | 1 2 1 9 | 0 |

At the 1, only **one** 2 may go. Then the permissions are used up.

```cpp
string removeK(const string& num, int k) {
    string st;                                          // a string can be a stack
    for (char c : num) {
        while (k > 0 && !st.empty() && st.back() > c) { st.pop_back(); k--; }
        st.push_back(c);
    }
    st.resize(st.size() - k);                           // still some left: from the back
    size_t i = st.find_first_not_of('0');
    return i == string::npos ? "0" : st.substr(i);
}
int main() {
    cout << removeK("1432219", 3) << " " << removeK("10200", 1) << " " << removeK("12345", 2) << " " << removeK("10", 2) << "\n";
}
```
```out
1219 200 123 0
```

### Three things at the end

- **k is left over.** `12345` only grows, nobody is thrown out. Then take away the last ones, they are the largest.
- **Zeros in front.** `10200` without the 1 is `0200`, so 200.
- **Nothing left.** Then the answer is "0", not "".

Each of these has its own test above. In the interview these three lines are what separates "nearly" from "right".

### Why is greedy right here?

Compare two results of the **same length**. The first place where they differ decides. If a larger digit stays before a smaller one although we could remove it, then exactly at this place we are worse. What comes after can no longer repair this.

## The same scheme

**Remove duplicate letters.** `cbacdcbc`: each letter once, the smallest word. A larger one in front may be thrown out, but **only if it comes again later**. Otherwise it would be missing. So: a table "last occurrence" and a set "already in it".

**Largest instead of smallest.** Turn the comparison around. "Combine the maximum number of length k from two arrays" uses this as a building block.

**Remove nodes from a linked list** which have something larger on their right: the same stack with nodes.

**Asteroids.** The right-flying ones wait, a left-flying one destroys the smaller ones. Here both sides decide together.

?? num = "112", k = 1. What comes out?
* 11
- 12
- 112
= Nothing is larger than what follows, so nobody is thrown out. The one that is left over goes from the back.

## How to recognise it

- "the smallest or largest sequence", **the order stays**, some are removed
- "lexicographically smallest"

The order stays: so not sorting. Some must go: so a stack with permissions.

## In which order to practise

1. **Remove K Digits (402)**
2. **Asteroid Collision (735)**
3. **Remove Nodes From Linked List (2487)**
4. **Remove Duplicate Letters (316)**

## What to remember

A smaller one comes: throw out the larger ones before it, as long as permitted. Then care for the rest, the zeros, and the empty case. $O(n)$.
