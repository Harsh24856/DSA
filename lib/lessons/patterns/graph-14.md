Draw a house without lifting the pen and without drawing a line twice. As a child you tried it out. Euler thought about it in 1736 with the bridges of Königsberg and found out: you do not have to try. Counting at the corners is enough. Attention: here every **edge** is used exactly once, not every node.

## When is it possible?

Look at a corner. Each time you come in, you must go out again. So the lines come in **pairs**. Only at the start and at the end is one left over.

| Undirected graph | |
| all degrees even | a round trip, start anywhere |
| exactly two odd | a way from one odd one to the other |
| otherwise | impossible |

For **directed** edges (flights): out minus in. The start has one more **out**, the end one more **in**, all others are balanced.

That is the counting. Now the finding.

## Just run? You get stuck

Tickets: 0 to 1, 1 to 2, 2 to 3, 3 to 1, 1 to 4. Run from 0 to 1. Take 4, and you are at the end: dead end, although 1 to 2 to 3 to 1 has not been used.

Hierholzer's idea: that does not matter. The dead end is simply the **end** of the trip. Write it down, go one back, and use up what remains there. The loop is inserted at the right place by itself.

> Write a node down only when nothing goes on from there. Then turn the list around.

!viz

```cpp
vector<string> itinerary(const vector<pair<string, string>>& tickets) {
    map<string, priority_queue<string, vector<string>, greater<>>> g;      // smallest goal first
    for (auto& [a, b] : tickets) g[a].push(b);
    vector<string> out, st{"JFK"};
    while (!st.empty()) {
        string v = st.back();
        if (!g[v].empty()) { st.push_back(g[v].top()); g[v].pop(); }       // use a ticket
        else { out.push_back(v); st.pop_back(); }                          // nothing goes on: write down
    }
    reverse(out.begin(), out.end());
    return out;
}
int main() {
    for (auto& s : itinerary({{"JFK", "KUL"}, {"JFK", "NRT"}, {"NRT", "JFK"}})) cout << s << " ";
    cout << "| ";
    for (auto& s : itinerary({{"MUC", "LHR"}, {"JFK", "MUC"}, {"SFO", "SJC"}, {"LHR", "SFO"}})) cout << s << " ";
    cout << "\n";
}
```
```out
JFK NRT JFK KUL | JFK MUC LHR SFO SJC 
```

By hand, the first one:

| Stack | Do | Written |
| JFK | KUL is smaller, go | |
| JFK KUL | dead end, write | KUL |
| JFK | NRT, go | KUL |
| JFK NRT | JFK, go | KUL |
| JFK NRT JFK | nothing left, write | KUL JFK |
| JFK NRT | write | KUL JFK NRT |
| JFK | write | KUL JFK NRT JFK |

Turned around: JFK NRT JFK KUL.

### Why is it still the smallest in alphabetical order?

We always **try** the smallest first. If it leads into a dead end, it must be at the end: there is no other possibility. In all other cases it stays in front. So the result is the smallest possible trip.

### Every ticket once

`g[v].pop()` removes the edge at the moment it is used. For **undirected** edges it stands in two lists. Then give it a number, and mark the number as used. Otherwise you walk over the same bridge twice.

?? A graph has the degrees 3, 3, 2, 4. Can it be drawn in one line?
* Yes, from one node with degree 3 to the other
- Yes, starting anywhere
- No
= Exactly two are odd, so they are the start and the end.

## Counting is not everything

Two separate circles: all degrees are even, and still it does not work, since you cannot get from one to the other. So at the end check: does the result contain **all** the edges? The length must be E + 1.

## Euler or Hamilton?

:::
#### Euler
every **edge** once

easy: $O(E)$
#### Hamilton
every **node** once

very hard, no fast method known
:::

They sound the same and are worlds apart. Sometimes a question can be turned from one into the other. "Arrange dominoes so that the ends match": domino = node? Then it is Hamilton, hopeless. Domino = **edge** between its two numbers? Euler, easy!

> If "use each thing once" seems too difficult: make the things into edges.

The same with the safe: "the shortest digit sequence in which every code of 4 digits occurs." Codes as edges between groups of 3 digits. Done.

## In which order to practise

1. **Reconstruct Itinerary (332)**
2. **Valid Arrangement of Pairs (2097)**: find the start by counting
3. **Cracking the Safe (753)**

## What to remember

Count degrees: at most two odd ones. Walk, use up edges, write down on leaving, turn around. $O(E)$, with sorting $O(E \log E)$.
