On each square stands a number: how far you may jump from here **at most**. `2 3 1 1 4`. Do you reach the last square? You could try all ways of jumping. But the question does not ask **which** way you take. It only asks whether you get there. For that, one number is enough.

## One number: how far could I get?

Walk from left to right and keep `reach`, the farthest square that you could reach so far.

- Standing on i, you can get to `i + a[i]`. Is that farther? Then update.
- Is i itself farther than `reach`? Then you can never stand here. Over.

!viz

By hand:

| i | a[i] | i + a[i] | reach |
| 0 | 2 | 2 | 2 |
| 1 | 3 | 4 | 4, that is the goal |

And `3 2 1 0 4`: 3, 3, 3, 3, and then i = 4 is beyond 3. The zero is a hole you cannot jump over.

```cpp
bool canReach(const vector<int>& a) {
    int reach = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        if (i > reach) return false;
        reach = max(reach, i + a[i]);
    }
    return true;
}
int minJumps(const vector<int>& a) {
    int jumps = 0, end = 0, best = 0;
    for (int i = 0; i + 1 < (int)a.size(); i++) {
        best = max(best, i + a[i]);
        if (i == end) { jumps++; end = best; }
    }
    return jumps;
}
int gasStation(const vector<int>& gas, const vector<int>& cost) {
    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < (int)gas.size(); i++) {
        int d = gas[i] - cost[i];
        total += d; tank += d;
        if (tank < 0) { start = i + 1; tank = 0; }
    }
    return total < 0 ? -1 : start;
}
int main() {
    cout << canReach({2, 3, 1, 1, 4}) << canReach({3, 2, 1, 0, 4}) << " " << minJumps({2, 3, 1, 1, 4}) << " ";
    cout << gasStation({1, 2, 3, 4, 5}, {3, 4, 5, 1, 2}) << " " << gasStation({2, 3, 4}, {3, 4, 3}) << "\n";
}
```
```out
10 2 3 -1
```

### Why is one number enough?

If you can reach square 7, you can also reach 6, 5 and all before it: just jump shorter. So the reachable squares are always **one connected piece from the start**. And a piece is described by its end.

## With as few jumps as possible

Think in waves, like BFS. Wave 0 is the start. Wave 1 is everything that you reach with one jump, wave 2 with two.

- `end`: here ends the wave I am in.
- `best`: here will end the next one.

When you arrive at `end`, a new jump is due. By hand for `2 3 1 1 4`: wave 0 is square 0, wave 1 is squares 1 and 2, wave 2 reaches square 4. Two jumps.

**The loop stops before the last square.** On the goal you do not jump. If it runs to the end, you count one too many exactly when `end` is the goal.

## The gas station: throw away many starts at once

Round trip with stations. At each you get gas, and the way to the next costs some. Where must you start?

Trying each start costs $n^2$. The thought that saves you:

You start at A and run dry before D. Could B, between A and D, be a good start? You arrived at B with **zero or more** in the tank. Starting there with zero is not better. So B fails too, and C as well.

> If A fails at D, then all between A and D fail. Go on right after.

And when is there a solution at all? When all the gas together covers all the costs. That is why we carry `total`.

?? On the way from station 2 your tank is empty before station 6. Which start do you try next?
* 6
- 3
- 1
= Stations 3, 4 and 5 would have arrived with even less, so none of them can do better.

## Jumps over a garden

"Taps with a radius, cover the garden with as few as possible" is the same as the fewest jumps: for each left end, remember how far you get from there at best. Then it is an array of jumps.

## In which order to practise

1. **Jump Game (55)**
2. **Jump Game II (45)**
3. **Gas Station (134)**
4. **Minimum Taps (1326)**

## What to remember

Do not follow ways, follow the **farthest reach**. For the number of jumps, waves with `end` and `best`. $O(n)$ time, $O(1)$ memory.
