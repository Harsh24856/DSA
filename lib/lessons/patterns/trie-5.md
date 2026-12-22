"**How many** words begin with `ap`?" With the normal trie you walk to `ap` and then count everything below it. If half of the dictionary is there, that takes long. But when inserting, each word **came past** there. If somebody had counted at each node, you would only have to read the number.

## A counter at the door

Imagine at each node a turnstile. Every word that walks through pushes it on by one.

- `pass`: so many words go through here
- `end`: so many words end here

`apple`, `app`, `apply`, `bat`: at `ap` stands 3, at `app` stands 3 with one ending, at `b` stands 1.

!viz

```cpp
struct Trie {
    struct Node { array<int, 26> next; int pass = 0, end = 0; Node() { next.fill(-1); } };
    vector<Node> t{Node()};
    int walk(const string& w) const { int v = 0; for (char c : w) { v = t[v].next[c - 'a']; if (v < 0) return -1; } return v; }
    void insert(const string& w) {
        int v = 0;
        for (char c : w) {
            if (t[v].next[c - 'a'] < 0) { t[v].next[c - 'a'] = (int)t.size(); t.push_back(Node()); }
            v = t[v].next[c - 'a'];
            t[v].pass++;
        }
        t[v].end++;
    }
    int countWord(const string& w) const { int v = walk(w); return v < 0 ? 0 : t[v].end; }
    int countPrefix(const string& p) const { int v = walk(p); return v < 0 ? 0 : t[v].pass; }
    void erase(const string& w) {
        if (!countWord(w)) return;                       // never remove what is not there
        int v = 0;
        for (char c : w) { v = t[v].next[c - 'a']; t[v].pass--; }
        t[v].end--;
    }
};
int main() {
    Trie t;
    for (auto w : {"apple", "app", "apply", "bat", "app"}) t.insert(w);
    cout << t.countPrefix("ap") << " " << t.countWord("app") << " " << t.countWord("ap") << " ";
    t.erase("app"); t.erase("cat");
    cout << t.countPrefix("ap") << " " << t.countWord("app") << "\n";
}
```
```out
4 2 0 3 1
```

By hand:

| Word | a | ap | app | rest |
| apple | 1 | 1 | 1 | l, e |
| app | 2 | 2 | 2, end 1 | |
| apply | 3 | 3 | 3 | l, y |
| app | 4 | 4 | 4, end 2 | |

### Count after the step, not before

`pass++` stands **after** moving to the child. So the counter belongs to the node that the word enters. If you do it before, everything is shifted by one level, and `ap` shows the number for `a`.

## Now deleting is possible

In a simple trie, deleting is unpleasant: which nodes may go? With counters: walk along, minus one everywhere. If a node has 0, nobody uses it anymore, and it counts as not existing.

**But first check whether the word is there at all.** Otherwise you subtract from words that you never added, and the numbers become wrong or negative. Quietly, without a crash. That is the worst kind of bug.

A node with 0 remains in memory. When you walk later, "exists" must mean: `pass > 0`. In `countPrefix` this happens by itself, since the counter gives 0.

> Store at the node the answer that you would have to calculate below it.

This is a general idea. Not only the number is possible:

| At the node | Question |
| how many | words with this beginning |
| sum of the values | Map Sum Pairs |
| the largest value | the best suggestion |
| the three best words | autocomplete |

## Map Sum Pairs

`insert("apple", 3)`, `sum("ap")` = 3. And now `insert("apple", 5)`: the value is **replaced**, not added. So calculate the difference, 5 - 3 = 2, and add only that along the way. For this you must remember the old value of each word in a map.

?? All words have been inserted. How do you find the longest common beginning of all n words?
* Walk as long as a child has pass equal to n
- Take the deepest node
- Take the shortest word
= If all n words go through a node, its letter belongs to all of them. As soon as the number is smaller, they part.

## The shortest clear abbreviation

"For each word, the shortest beginning that no other word has." Walk along the word until `pass` is 1: from here I am alone. Precisely this is what git does with its short commit numbers.

## Is a hash map enough?

For all beginnings: `count["a"]`, `count["ap"]`, `count["app"]` ... Yes, it works, and in five lines. A word of length L produces L keys, and copying them costs $L^2$. For short words this is a perfectly good solution. The trie wins with long words and when you go letter by letter.

## In which order to practise

1. **Map Sum Pairs (677)**
2. **Sum of Prefix Scores (2416)**
3. **Longest Common Prefix (14)** with counters
4. **Count Pairs With XOR in a Range (1803)**: counters in a bit trie

## What to remember

Each node counts who passes through. Then "how many begin with this" is just reading. Check before deleting. $O(L)$ each.
