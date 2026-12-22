You want to take "Machine Learning". For it you need Statistics, for that Mathematics. In which order do you take the courses? You begin with a course that needs **nothing**. When it is finished, others become possible. And so on. If nothing is possible anymore although courses are left, somebody is waiting for somebody who is waiting for them: a circle.

## Counting what is missing

For each course a number: how many prerequisites are still open? This is called **in-degree**, the number of arrows that arrive.

1. All with 0 go into a queue.
2. Take one out, it is next in the order.
3. For everyone who was waiting for it: number minus 1. Has it become 0? Into the queue.

!viz

By hand: math before dsa and ml, prog before dsa, dsa before os.

| Take | math | prog | dsa | ml | os |
| start | 0 | 0 | 2 | 1 | 1 |
| math | done | 0 | 1 | 0 | 1 |
| prog | | done | 0 | 0 | 1 |
| ml | | | 0 | done | 1 |
| dsa | | | done | | 0 |
| os | | | | | done |

```cpp
vector<int> order(int n, const vector<pair<int, int>>& before) {     // {a, b}: a comes before b
    vector<vector<int>> g(n);
    vector<int> open(n, 0);
    for (auto [a, b] : before) { g[a].push_back(b); open[b]++; }
    queue<int> q;
    for (int v = 0; v < n; v++) if (!open[v]) q.push(v);
    vector<int> out;
    while (!q.empty()) {
        int v = q.front(); q.pop();
        out.push_back(v);
        for (int u : g[v]) if (--open[u] == 0) q.push(u);
    }
    if ((int)out.size() < n) out.clear();                            // a circle: impossible
    return out;
}
int main() {
    vector<string> name{"math", "prog", "dsa", "ml", "os"};
    for (int v : order(5, {{0, 2}, {0, 3}, {1, 2}, {2, 4}})) cout << name[v] << " ";
    cout << "| " << order(3, {{0, 1}, {1, 2}, {2, 0}}).size() << "\n";
}
```
```out
math prog ml dsa os | 0
```

### How does it notice a circle?

A waits for B, B waits for A. Neither ever reaches 0, so they never go into the queue. At the end there are too few in the order. No separate check: **count**.

This is a frequent question on its own: "Is there a circle in the directed graph?" Topological sorting answers it for free.

## Which way does the arrow go?

In "Course Schedule" stands `[a, b]`: to take a, you must first have b. So the arrow is **b to a**, the reverse of how it is written! Half of all mistakes are here. Say it in a sentence: "b is finished, therefore a becomes possible."

> An arrow points from "must be first" to "comes afterwards".

## There are several right orders

math and prog can be exchanged. The question usually accepts each. If the **smallest** one is asked for: a min-heap instead of the queue.

And if exactly **one** order must be possible: the queue may never contain more than one element.

## The other way: DFS

Go deep, and write a node down **when leaving**. Then turn the list around. Whoever is finished last has nobody before them. It is shorter, but you need the three colours for circles. The version with counting is easier to explain.

## How long does it take in total?

"Each course takes some months, and you may take any number at the same time. When are you finished?" Walk in the topological order:

$$ \text{done}[u] = \max(\text{done of all prerequisites}) + \text{duration}[u] $$

This is DP on a graph without circles. The topological order says in which order to fill the table.

?? 5 courses, but the order only contains 3 at the end. What do you know?
* The other two are in a circle or wait for one
- Two courses have no prerequisites
- The program has a mistake
= Their number never became 0. Perhaps only some form the circle and others depend on it.

## Dressed up differently

- **Alien dictionary:** sorted words in an unknown alphabet. Compare neighbours: the **first** different letter gives an arrow. Then sort topologically.
- **Safe nodes:** which nodes never lead into a circle? Turn all arrows around and begin at the ends.
- **Build systems, spreadsheets, package managers:** exactly this.

## In which order to practise

1. **Course Schedule (207)**
2. **Course Schedule II (210)**
3. **Eventual Safe States (802)**
4. **Minimum Height Trees (310)**: peel off the leaves
5. **Alien Dictionary (269)**

## What to remember

Count what is missing, take the ones with 0, and count down. Too few at the end: circle. Watch the direction of the arrow. $O(V + E)$.
