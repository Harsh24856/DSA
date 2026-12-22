You type "how to t" and the box already offers "how to tie a tie". After **every letter**, in under 100 ms. If the server started to search among billions of queries now, it would be far too late. So the trick must be: the answer was ready **before** you asked.

## Numbers first

10 million users, 10 searches each, about 20 letters: 2 billion requests a day. About 23,000 per second, double at peak. 20 times more than the search itself.

## Way 1: ask the database

```text
SELECT q FROM queries WHERE q LIKE 'how to t%' ORDER BY count DESC LIMIT 5
```

It works for ten thousand rows. With billions it finds a million rows starting with "how to t" and sorts them. Each time. For each letter.

## Way 2: a trie

A tree in which every edge is a letter. Follow h, o, w, and you stand on the node "how". Everything below begins with "how".

Finding the node: as many steps as letters. Quick. But then you must look through the **whole** tree below for the five best. For "h" that is a tenth of all.

## The key idea: write the answer into the node

Every node stores its five best completions.

| Node | Best five (stored) |
| t | the weather, tie a tie, train times, ... |
| ti | tie a tie, time in london, ... |
| tie | tie a tie, tie dye, ... |

Now a request is: walk down, read the list. Finished.

> We pay with memory and work beforehand, and get speed when it counts. This exchange returns in every design.

!flow

```js
class Trie {
  root = { next: {}, best: [] };
  add(q, count) {
    let n = this.root;
    for (const c of q) {
      n = n.next[c] ??= { next: {}, best: [] };
      n.best = [...n.best, { q, count }].sort((a, b) => b.count - a.count).slice(0, 2);
    }
  }
  suggest(p) {
    let n = this.root;
    for (const c of p) if (!(n = n.next[c])) return [];
    return n.best.map((x) => x.q);
  }
}
const t = new Trie();
for (const [q, c] of [["tea", 50], ["team", 20], ["ten", 90], ["to", 10]]) t.add(q, c);
console.log(t.suggest("te"), t.suggest("tea"), t.suggest("x"));
```
```out
[ 'ten', 'tea' ] [ 'tea', 'team' ] []
```

## Where do the counts come from?

Must the tree change with every search? No! Whether "tie a tie" was asked 1,000,000 or 1,000,001 times changes nothing. So:

1. All searches go into a log.
2. Once a day (or hour) a job counts them.
3. It builds a **new** tree.
4. The servers load it and switch over.

The online part only reads. Nothing can go wrong there.

But today a footballer broke his leg, and everyone searches it. Tomorrow is too late. So a small second list counts the last hour, and we mix it in.

?? Why does each node store its top five?
* So that no search below the node is needed at request time
- To save memory
- To make updates easier
= It uses more memory and makes updates harder. The gain is that a request only reads one list.

## Too big for one machine?

Split by the first letters. But not A to M and N to Z: far more words begin with "s" than with "x". Look at the real traffic and cut so that each part gets the same amount.

## Small things with a big effect

- The browser waits 50 ms before it asks. Fast typists skip half of the requests.
- The browser keeps the answers: go back one letter, no request.
- Block bad suggestions, when building **and** when answering.

## And the crawler?

The other half of a search engine collects the pages. It has its own lesson, [[crawler]].

## What to remember for interviews

"A trie with the top five in each node, built offline from the logs, kept in memory, with a small live layer for trends. The online side only reads." The chain: too slow, so trie; still too slow, so store the answer; updates hard, so build offline.
