You type `ca` in the search field, and there appear `car`, `cart`, `cat`. How does the phone find them so fast among a million words? A hash set does not help: it only knows whole words. You need something that understands **beginnings**. The idea is simple: words that begin in the same way share the beginning.

## A tree of letters

`car`, `cart`, `cat`, `dog`:

```text
root
 ├─ c ─ a ─ r •─ t •
 │         └ t •
 └─ d ─ o ─ g •
```

A word is a **way** from the top. `c-a` exists only once, although three words begin with it. The point • means: here a word ends.

!viz

### Why do we need the mark?

If you insert only `cart`, there is also the way c-a-r. Is `car` a word then? No, only a beginning. Without the mark you could not distinguish the two. Forgetting it is the most common mistake.

## Three operations, one walk

```cpp
struct Trie {
    struct Node { array<int, 26> next; bool end = false; Node() { next.fill(-1); } };
    vector<Node> t{Node()};
    void insert(const string& w) {
        int v = 0;
        for (char c : w) {
            if (t[v].next[c - 'a'] < 0) { t[v].next[c - 'a'] = (int)t.size(); t.push_back(Node()); }
            v = t[v].next[c - 'a'];
        }
        t[v].end = true;
    }
    int walk(const string& w) const {                 // the node at the end of w, or -1
        int v = 0;
        for (char c : w) { v = t[v].next[c - 'a']; if (v < 0) return -1; }
        return v;
    }
    bool search(const string& w) const { int v = walk(w); return v >= 0 && t[v].end; }
    bool startsWith(const string& p) const { return walk(p) >= 0; }
    void collect(int v, string& cur, vector<string>& out, size_t limit) const {
        if (v < 0 || out.size() == limit) return;
        if (t[v].end) out.push_back(cur);
        for (int c = 0; c < 26; c++)
            if (t[v].next[c] >= 0) { cur += char('a' + c); collect(t[v].next[c], cur, out, limit); cur.pop_back(); }
    }
};
int main() {
    Trie t;
    for (auto w : {"cat", "car", "cart", "dog"}) t.insert(w);
    cout << t.search("car") << t.search("ca") << t.startsWith("ca") << t.startsWith("cb") << " | ";
    string cur = "ca"; vector<string> out;
    t.collect(t.walk("ca"), cur, out, 3);
    for (auto& w : out) cout << w << " ";
    cout << "| " << t.t.size() << " nodes\n";
}
```
```out
1010 | car cart cat | 9 nodes
```

| Line | What it does |
| `next.fill(-1)` | no way leads on yet |
| `if (... < 0)` | if the way is missing, build it |
| `t[v].end = true` | here a word ends |
| `walk` | follow the letters, or fall off |

`search` and `startsWith` differ only in the last question: "does a word end here?" That is why both use `walk`.

## How fast?

A word with 5 letters: 5 steps. **No matter how many words there are.** One million or ten, always 5.

| | Hash set | Trie |
| does the word exist? | $O(L)$ | $O(L)$ |
| all words with this beginning | look at all | $O(L)$ + the answers |
| in alphabetical order | sort | by itself |
| memory | small | large |

So if you only ask "does the word exist?", take a hash set. A trie is worth it for **beginnings**.

## The price: memory

Each node has room for 26 children, most of them empty. A million words can cost hundreds of megabytes. Therefore a `map` per node in place of the array: slower, but only what is needed. Or put chains with only one child together into one node (radix tree). That is good to mention.

?? "apple" was inserted. What do search("app") and startsWith("app") answer?
* false and true
- true and true
- false and false
= The way a-p-p exists, but no word ends there.

## Autocomplete

Walk to the end of the beginning, then collect everything below, `a` before `b`: alphabetical by itself. With a limit you stop early.

If it must be **very** fast: store the three best words directly **in the node**. Then the answer is just read. More memory for less time. You know this from the system design chapter on typeahead.

## In which order to practise

1. **Implement Trie (208)**
2. **Longest Common Prefix (14)**
3. **Search Suggestions (1268)**
4. **Remove Sub-Folders (1233)**: letters can also be whole folder names

## What to remember

A word is a way, equal beginnings are shared, a mark for the end. $O(L)$, independent of the number of words. "Prefix" in the question: think of a trie.
