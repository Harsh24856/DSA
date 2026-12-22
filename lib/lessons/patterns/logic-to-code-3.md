"One 1", "two 1s", "one 2, one 1". The sequence 1, 11, 21, 1211: each line **describes** the one before. Nobody asks you for a formula. You should simply play it: from the state now, build the next state. n times. The Game of Life, Pascal's triangle, text formatting: all the same scheme.

## The scheme

```text
state = beginning
repeat n times:
    next = empty
    build next, reading only from state
    state = next
```

The most important word is **only**. Read from the old one, write into the new one. Never into the same.

## Example: count and say

`21` reads "one 2, one 1", so `1211`. What do we do in the head? We form **groups** of equal digits, and say: how many, what.

!viz

The scheme for groups is one you will need very often:

```text
i = 0
while i < n:
    j = i
    while j < n and s[j] == s[i]: j++
    // the group goes from i to j - 1, its length is j - i
    i = j
```

```cpp
string nextState(const string& s) {
    string out;
    for (size_t i = 0, j; i < s.size(); i = j) {
        j = i;
        while (j < s.size() && s[j] == s[i]) j++;
        out += to_string(j - i) + s[i];
    }
    return out;
}
int main() {
    string s = "1";
    for (int k = 1; k <= 6; k++) { cout << s << " "; s = nextState(s); }
    cout << "\n";
}
```
```out
1 11 21 1211 111221 312211 
```

By hand, `111221`:

| Group | Length | Written |
| 111 | 3 | 31 |
| 22 | 2 | 22 |
| 1 | 1 | 11 |

Together `312211`.

### Why `i = j` and not `i++`?

j already stands at the beginning of the next group. With `i++` you would count the group `111` as 3, then as 2, then as 1.

## The classic trap: changing in place

Game of Life: each cell looks at its 8 neighbours, and then lives or dies. **All at the same time.** If you change cell 1 at once, cell 2 sees the new neighbour and not the old one. Wrong.

Two ways out:

- a **second** board (simple, $O(n)$ memory)
- **both** states in one number: old in bit 0, new in bit 1. While counting look only at bit 0. At the end shift everything by one. $O(1)$ memory, and a trick that makes an impression.

## Text justification

It has a reputation for being terrible, and it is only this scheme with more rules. Separate it:

1. Which words fit into this line? (a loop)
2. How many spaces remain? Distribute them: each gap gets `spaces / gaps`, and the first `spaces % gaps` one more.
3. Special: the last line, and a line with only one word: left aligned.

Three small functions. Whoever writes everything in one loop gets lost.

> If a simulation gets long, cut it into questions, and give each a function with a name.

?? In Game of Life you write the new values into the same board while reading. What happens?
* Later cells count neighbours that have already changed
- Nothing, the order does not matter
- It becomes slower
= All cells must see the same old state. So a second board, or two bits per cell.

## How far does it grow?

Always ask: how large does the state get? With count and say, each step about 30% longer. For n = 30 that is several thousand characters, no problem. If the state doubles in every step, simulation is impossible after 30 steps, and you must look for a pattern or a cycle.

## In which order to practise

1. **Pascal's Triangle (118)**
2. **Summary Ranges (228)**: groups
3. **Count and Say (38)**
4. **Game of Life (289)**
5. **Text Justification (68)**

## What to remember

Old state, new state, change over. Groups with i and j, then `i = j`. Rules in small functions. And test the last group: that is where many loops forget something.
