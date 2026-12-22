You throw a stone into water. The ring gets larger: first everything at 1 metre, then at 2, then at 3. When the ring reaches the shore, you know the **shortest** distance, since it would have been there earlier otherwise. BFS is this ring. Therefore: "fewest steps" means BFS.

## From DFS to BFS: only the container changes

DFS takes the newest node (stack). BFS takes the **oldest** (queue). First in, first out. So first all the neighbours, then the neighbours' neighbours.

1. Put the start in the queue, distance 0.
2. Take out the front one.
3. Every new neighbour: distance + 1, to the back.

!viz

By hand, A-B, A-C, B-D, C-D, D-E:

| Out | Queue afterwards | New distances |
| A | B C | B 1, C 1 |
| B | C D | D 2 |
| C | D | |
| D | E | E 3 |
| E | | |

```cpp
vector<int> distances(const vector<vector<int>>& g, int s) {
    vector<int> d(g.size(), -1);                       // -1: not seen
    queue<int> q;
    q.push(s); d[s] = 0;
    while (!q.empty()) {
        int v = q.front(); q.pop();
        for (int u : g[v]) if (d[u] < 0) { d[u] = d[v] + 1; q.push(u); }
    }
    return d;
}
int ladder(const string& from, const string& to, const vector<string>& list) {
    unordered_set<string> words(list.begin(), list.end());
    queue<pair<string, int>> q;
    q.push({from, 1});
    while (!q.empty()) {
        auto [w, k] = q.front(); q.pop();
        if (w == to) return k;
        for (char& c : w) {
            char old = c;
            for (c = 'a'; c <= 'z'; c++) if (words.erase(w)) q.push({w, k + 1});
            c = old;
        }
    }
    return 0;
}
int main() {
    for (int x : distances({{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}}, 0)) cout << x << " ";
    cout << "| " << ladder("hit", "cog", {"hot", "dot", "dog", "lot", "log", "cog"}) << " " << ladder("hit", "cog", {"hot", "dot"}) << "\n";
}
```
```out
0 1 1 2 3 | 5 0
```

### Mark on putting in, not on taking out

D is a neighbour of B **and** of C. If you only mark it when taking it out, it goes into the queue twice. With large graphs the queue explodes. So: set the distance = seen, at the moment when it goes in.

### Why is it the shortest?

In the queue the distances are always in order: first all with 2, then all with 3. So when somebody is reached for the first time, it is from the nearest possible one. It cannot get better later.

> This only holds if every step costs the **same**. With different costs: Dijkstra.

## Recognising a graph where none is

"From `hit` to `cog`, change one letter each time, only words from the list." No nodes, no edges. Or are there?

- Node: a word
- Edge: differs in one letter
- Question: fewest steps

So BFS. The same with a combination lock (node = the four digits), with a chess knight (node = square), with a puzzle (node = the whole position).

> "Fewest steps from this state to that one": BFS over **states**.

### Neighbours of a word: build or compare?

Comparing with all the words: 5,000 words, 5,000 comparisons each. Building instead: 5 letters times 26 = 130 attempts and look each up in a set. Much faster. In the program `words.erase(w)` does two things: "is it in there?" and "mark as seen".

## The shortest **way**, not only its length

Remember for each node **who** discovered it. At the end walk back from the goal to the start and turn the list around.

## Rounds

"After how many minutes?" Then count the rings: note the size of the queue, work through exactly that many, minute + 1. You know this from the levels of a tree.

## From both sides

Start and goal known, and many neighbours each? Search from both ends and meet in the middle. With 10 neighbours and distance 6: a million nodes from one side, twice a thousand from both.

?? Which question is NOT a normal BFS?
* The cheapest route, with roads of different prices
- The fewest changes on the underground
- The fewest moves of a knight
= Prices differ, so a way with more roads may be cheaper. That needs Dijkstra.

## In which order to practise

1. **Path Exists (1971)**
2. **Rotting Oranges (994)**: rounds
3. **01 Matrix (542)**
4. **Open the Lock (752)**
5. **Word Ladder (127)**

## What to remember

Queue, mark on putting in, distance + 1. Fewest steps when all cost the same. States can be nodes. $O(V + E)$.
