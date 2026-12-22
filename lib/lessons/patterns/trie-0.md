You type "ca" into the phone, and it offers: cat, car, card. How does it find all words beginning with "ca" so fast? It does not search through all the words. It has sorted them in a tree in which words with the same beginning **share the same path**. Such a tree is called a **trie** (say "try").

## Letter by letter

Store cat, car, card, dog. From the root one arrow per letter:

- c, then a, then t: **cat**
- c and a are already there. Only r is new: **car**
- c, a, r are already there. Only d is new: **card**
- d, o, g: a completely new path

Four words with 3 + 3 + 4 + 3 = 13 letters, but only 8 nodes. The shared beginnings are there once.

!viz

## The little flag

The path c, a exists. Is "ca" a word? No. So at the end of each word a **flag** is needed: "here a word ends". The r of "car" gets one, although it goes on to "card".

> The path says: something begins like this. The flag says: this **is** a word.

Forgetting the flag is mistake number one.

## The code

```cpp
struct Trie {
    struct Node { Node* kid[26] = {}; bool end = false; };
    Node root;
    void insert(const string& w) {
        Node* p = &root;
        for (char c : w) {
            if (!p->kid[c - 'a']) p->kid[c - 'a'] = new Node();
            p = p->kid[c - 'a'];
        }
        p->end = true;
    }
    Node* walk(const string& s) {
        Node* p = &root;
        for (char c : s) if (!(p = p->kid[c - 'a'])) return nullptr;
        return p;
    }
    bool search(const string& w) { Node* p = walk(w); return p && p->end; }
    bool startsWith(const string& s) { return walk(s); }
};
int main() {
    Trie t;
    for (string w : {"cat", "car", "card", "dog"}) t.insert(w);
    cout << t.search("car") << t.search("ca") << t.startsWith("ca") << t.startsWith("x") << "\n";
}
```
```out
1010
```

| Part | Meaning |
| `kid[26]` | for each letter an arrow, or nothing |
| `insert` | walk along, build what is missing, set the flag at the end |
| `walk` | walk along, `nullptr` if it does not go on |
| `search` | arrived **and** flag |
| `startsWith` | arrived is enough |

Write `walk` once and use it twice. That saves lines and mistakes.

## What does it cost?

Each action takes as many steps as the word has **letters**: O(L). It does not matter if there are a hundred or ten million words in it.

| | Hash set | Trie |
| is the word there? | O(L) | O(L) |
| all words with "ca" | go through **all** | walk 2 steps, then collect |
| memory | little | much: 26 arrows per node |

So if you only need "is it there?", take a hash set. The trie is worth it as soon as **beginnings** matter.

To save memory, take a small map per node instead of 26 arrows.

## Where do I need it?

- Suggestions while typing.
- **Word search in a letter grid**: walk in the grid and in the trie at the same time. If the trie has no arrow for the next letter, turn back at once. No word begins like that, so you save the whole rest.
- Patterns with a wildcard, "c.t": at the dot, try all children.
- **Numbers as bits**: only two arrows, 0 and 1. That is how one finds the largest XOR of two numbers.

?? In the trie are only "apple" and "app". You delete "apple". What must stay?
* a, p, p with the flag at the second p
- Nothing
- All nodes, only the flag goes
= Only l and e are no longer needed. The rest belongs to "app".

## Simply remember

- Same beginning, same path.
- Do not forget the flag.
- O(length), independent of the number of words.
- Only "is it there?": hash set is enough.
