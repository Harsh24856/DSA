A grid full of letters and a list of 10,000 words. Which of them are hidden in the grid? You can already search for one word with DFS. So do that 10,000 times? Then you start 10,000 times from each cell. But `oath`, `oat` and `oak` all begin in the same way. Search for **all at once** and share the beginnings.

## Turn it around

Not: "Is this word in the grid?" But: "I walk through the grid. Is what I am spelling at the moment still the beginning of **any** word?"

The second question is answered by a trie in one step. If the answer is no, turn back at once.

!viz

You stand on a cell **and** at the same time on a node of the trie. Both move together:

- Cell goes to a neighbour.
- Node goes to the child with this letter. No such child? Then this neighbour does not count.

```cpp
struct Finder {
    struct Node { map<char, int> next; string word; };
    vector<Node> t{Node()};
    vector<string> g, found;
    void add(const string& w) {
        int v = 0;
        for (char c : w) {
            if (!t[v].next.count(c)) { int id = (int)t.size(); t[v].next[c] = id; t.push_back(Node()); }
            v = t[v].next[c];
        }
        t[v].word = w;
    }
    void dfs(int r, int c, int v) {
        if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size()) return;
        char ch = g[r][c];
        auto it = t[v].next.find(ch);
        if (it == t[v].next.end()) return;                    // no word goes on like this
        int u = it->second;
        if (!t[u].word.empty()) { found.push_back(t[u].word); t[u].word.clear(); }
        g[r][c] = '#';                                        // in use
        dfs(r + 1, c, u); dfs(r - 1, c, u); dfs(r, c + 1, u); dfs(r, c - 1, u);
        g[r][c] = ch;                                         // free again
    }
    vector<string> run(vector<string> grid, const vector<string>& words) {
        g = move(grid);
        for (auto& w : words) add(w);
        for (int r = 0; r < (int)g.size(); r++) for (int c = 0; c < (int)g[0].size(); c++) dfs(r, c, 0);
        sort(found.begin(), found.end());
        return found;
    }
};
int main() {
    for (auto& w : Finder().run({"oaan", "etae", "ihkr", "iflv"}, {"oath", "pea", "eat", "rain", "oat"})) cout << w << " ";
    cout << "\n";
}
```
```out
eat oat oath 
```

By hand, starting from the `o` at the top left:

| Cell | Spelled | In the trie? |
| (0,0) o | o | yes |
| (0,1) a | oa | yes |
| (1,1) t | oat | yes, **a word** |
| (2,1) h | oath | yes, **a word** |
| (1,0) e | oe | no, back |

### Why store the whole word in the node?

When you arrive, you need the word for the answer. You could carry the letters along. But if it already stands in the node, you just read it. And you need no separate mark: "not empty" means a word ends here.

### Why delete it after finding?

`oath` could be in the grid twice. It should be reported only once. Cleared means: already found. That saves a set.

### Do not stop after a hit

After `oat` comes `oath`. If you `return` at the first hit, you lose the longer one. So note it and **go on**.

## Backtracking, as always

`#` in the cell: this letter is in use, a word may not use a cell twice. After the four calls **put it back**. If you forget that, the grid is destroyed for all later searches. Choose, go on, undo.

## How much does it save?

At the start you try each cell. From there up to 4 directions, then 3 (not back), so in the worst case $\text{cells} \cdot 4 \cdot 3^{L-1}$. But the trie cuts off nearly everything. After two or three letters usually nothing goes on.

An addition for the maximum speed: if a node has no children anymore after its word has been found, remove it. Then nobody runs in there again.

?? The words are "abc" and "abd". The grid begins with "ax". What happens at the x?
* Back at once, since no word begins with ax
- Go on, perhaps a b comes later
- Search again for the second word
= The node a has only the child b, so x is a dead end for all words at the same time.

## When is a trie too much here?

For **one** word: simple DFS, comparing letter by letter. Only with many words does sharing help.

## Related

**Longest word that can be built letter by letter:** `w`, `wo`, `wor`, `worl`, `world` must all exist. In the trie: walk only over nodes with an end mark.

**Concatenated words:** is `catsdog` made of `cat`, `cats`, `dog`? In the trie: at each end mark you may jump back to the root. Together with memoisation.

## In which order to practise

1. **Word Search (79)**: one word
2. **Longest Word in Dictionary (720)**
3. **Word Search II (212)**
4. **Concatenated Words (472)**

## What to remember

Cell and trie node move together. No child: back at once. Note the word, delete it, go on. Free the cell again.
