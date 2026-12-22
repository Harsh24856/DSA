Crossword: `.at`, the first letter is unknown. `bat`, `cat`, `hat` fit. In a trie you follow one letter after another. But what do you do with a dot? At this place **all** ways are allowed. So you go into each. It is like a maze with a joker: at one crossing you have to try everything.

## Two cases

- Normal letter: exactly one way. Follow it, or it is over.
- Dot: try every child. One hit is enough.

At the end of the pattern: does a word end here?

!viz

```cpp
struct Dict {
    struct Node { map<char, int> next; bool end = false; };
    vector<Node> t{Node()};
    void add(const string& w) {
        int v = 0;
        for (char c : w) {
            auto it = t[v].next.find(c);
            if (it == t[v].next.end()) { int id = (int)t.size(); t[v].next[c] = id; t.push_back(Node()); v = id; }
            else v = it->second;
        }
        t[v].end = true;
    }
    bool match(const string& p, size_t i = 0, int v = 0) const {
        if (i == p.size()) return t[v].end;
        if (p[i] != '.') {
            auto it = t[v].next.find(p[i]);
            return it != t[v].next.end() && match(p, i + 1, it->second);
        }
        for (auto& [c, u] : t[v].next) if (match(p, i + 1, u)) return true;
        return false;
    }
    string root(const string& w) const {               // the shortest stored beginning of w
        int v = 0; string cur;
        for (char c : w) {
            if (t[v].end) return cur;
            auto it = t[v].next.find(c);
            if (it == t[v].next.end()) return w;
            v = it->second; cur += c;
        }
        return w;
    }
};
int main() {
    Dict d;
    for (auto w : {"bad", "dad", "mad"}) d.add(w);
    cout << d.match("pad") << d.match("bad") << d.match(".ad") << d.match("b..") << d.match("b.") << "\n";
    Dict r;
    for (auto w : {"cat", "bat", "rat"}) r.add(w);
    for (auto w : {"the", "cattle", "was", "rattled"}) cout << r.root(w) << " ";
    cout << "\n";
}
```
```out
01110
the cat was rat 
```

By hand, `.ad` with bad, dad, mad: the dot opens three ways b, d, m. The first one, b, then a, then d, end of a word: found. The others are not looked at anymore.

`b.` gives false: after two letters no word ends.

### Why with a map here?

With a dot you go through all children. With an array that is always 26 places, most of them empty. A map contains only the real ones.

## How slow can it get?

Without a dot: $O(L)$. With dots: each dot multiplies. In the worst case, `.....`, you look at the entire tree, 26 to the power of the number of dots, but never more than there are nodes.

It helps to know:

- **Return at once** when one has been found.
- Group the words by **length**: if there is no word with 7 letters at all, you need not search.
- Dots at the beginning are expensive, at the end cheap. At the beginning the tree is not yet narrowed down.

?? The pattern is "a.." and the trie holds 10,000 words, 300 of them begin with a. Where do you search?
* Only in the part below a
- In all 10,000
- Nowhere, dots are not allowed at the end
= The a leads into one branch, and only there do the dots spread out.

## Replacing words by their root

"Replace each word by its **shortest** root": roots cat, bat, rat. `cattle` becomes `cat`. Walk along the word, and as soon as an end mark comes, stop. The first is the shortest, since you come from above. With a hash set you would have to test `c`, `ca`, `cat` ... also possible, and for short words just as good.

## One wrong letter allowed

"Is there a word that differs in **exactly one** letter?" Walk with a counter: how many mistakes have I made? At each letter: the right way without a mistake, all others with one. More than one: back. At the end exactly one.

This is how spelling correction begins.

## Beginning **and** end at the same time

"Word that begins with `ap` and ends with `le`." A trie knows only beginnings. The trick: put the end in front! For `apple` insert `e#apple`, `le#apple`, `ple#apple` and so on. Then search for the beginning `le#ap`. A question about two ends became a question about one beginning.

> If your tool can only do one thing, turn the question into that thing.

## In which order to practise

1. **Replace Words (648)**
2. **Add and Search Words (211)**
3. **Magic Dictionary (676)**
4. **Map Sum Pairs (677)**
5. **Prefix and Suffix Search (745)**

## What to remember

Letter: one way. Dot: all ways, and stop at the first hit. Each dot costs up to 26 times more. End mark at the end.
