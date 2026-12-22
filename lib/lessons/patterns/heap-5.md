Stones with the weights 2 7 4 1 8 1. You always take the **two heaviest** and smash them together, the difference remains. What is left at the end? Sorting once does not help: after each hit a new stone is created, and the order is wrong again. "Always the largest of what is there **now**": that is the sentence for a heap.

## Sorting or heap?

- Everything is known, nothing changes: **sort** once.
- Something is added while working: **heap**.

!viz

By hand:

| Stones | Hit | Remains |
| 8 7 4 2 1 1 | 8, 7 | 1 |
| 4 2 1 1 1 | 4, 2 | 2 |
| 2 1 1 1 | 2, 1 | 1 |
| 1 1 1 | 1, 1 | nothing |
| 1 | | **1** |

```cpp
int lastStone(const vector<int>& a) {
    priority_queue<int> h(a.begin(), a.end());
    while (h.size() > 1) {
        int x = h.top(); h.pop();
        int y = h.top(); h.pop();
        if (x > y) h.push(x - y);
    }
    return h.empty() ? 0 : h.top();
}
string reorganize(const string& s) {
    int n = (int)s.size();
    vector<int> c(26, 0);
    for (char ch : s) c[ch - 'a']++;
    priority_queue<pair<int, char>> h;
    for (int i = 0; i < 26; i++) if (c[i]) h.push({c[i], char('a' + i)});
    if (h.top().first > (n + 1) / 2) return "impossible";
    string out;
    pair<int, char> wait{0, '?'};                       // just used, must sit out one round
    while (!h.empty()) {
        auto [k, ch] = h.top(); h.pop();
        out += ch;
        if (wait.first > 0) h.push(wait);
        wait = {k - 1, ch};
    }
    return out;
}
int main() {
    cout << lastStone({2, 7, 4, 1, 8, 1}) << " " << reorganize("aab") << " " << reorganize("aaab") << "\n";
}
```
```out
1 aba impossible
```

## No two equal ones next to each other

`aab` becomes `aba`. The idea: always take the letter of which there are the **most** left. That one is the greatest danger, it must be used up early.

But not the one just used! So it goes into a **waiting seat** for one round, and then back into the heap. That is the variable `wait`.

### When is it impossible?

n = 4 places: an a can stand at most at place 1 and 3. So at most $\lceil n / 2 \rceil$ of them, `(n + 1) / 2`. With `aaab` there are three: impossible. Check that first.

## Scheduling tasks

"Tasks A A A B B B, and between equal ones at least 2 units of time." The waiting seat becomes a waiting **queue**: who has worked must wait 2 rounds. In the heap are those who may work now.

Or calculate it. The most frequent task forms a frame:

$$ A \, \_ \, \_ \, A \, \_ \, \_ \, A $$

$$ (\text{max} - 1) \cdot (n + 1) + \text{number of those with max} $$

Three A and three B, n = 2: 2 × 3 = 6, then + 2, that makes 8. The rest fits into the gaps. If there are more tasks than places, no pauses are needed: the answer is the larger one of this number and the number of tasks.

Show the heap first, since it can be explained. Then the formula as an extra.

## Greedy: why is it right?

"Always the most frequent." With greedy they always ask why. A short argument: if we take a rarer one although the frequent one is possible, the frequent one remains with **more** pieces and **fewer** places. It can only become worse, never better.

?? Which question needs a heap and not only sorting?
* After each step the result goes back into the pile
- Take the k largest once
- Sum up everything
= Only when new values appear between the steps, the order must be kept up to date.

## In which order to practise

1. **Last Stone Weight (1046)**
2. **Reorganize String (767)**
3. **Task Scheduler (621)**
4. **Minimum Cost to Hire K Workers (857)**: sort **and** heap

## What to remember

"Always the largest of what is there now": heap. Whoever must pause waits outside. Check first whether it is possible at all. $O(n \log n)$.
