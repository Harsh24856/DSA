Ana and Ben write in the same document. Ana types at the beginning, Ben deletes something at the end, in the same second. Nobody waits, nobody loses a letter, and both see the same text afterwards. How is that possible? First we look at how it goes wrong.

## The simple ways that fail

- **Lock it:** only one may write. Then it is not writing together.
- **Send the whole text:** the last one wins, the other's sentence is gone.
- **Send only the change:** better. But look:

The text is `CAT`. Positions 0, 1, 2.

- Ana: insert `S` at position 0.
- Ben: delete position 2 (the `T`).

Both at the same time. On Ana's computer the text is already `SCAT`. Now Ben's "delete position 2" arrives. Position 2 is now `A`! She gets `SCT`. Ben gets `SCA`. **Two different texts**, and from now on it only gets worse.

> A position is only right for the text it was made for.

## Way 1: correct the position (OT)

Operational Transformation. When Ben's change arrives, we ask: what has happened since he made it? Ana inserted one letter **before** it. So move his position by one: delete position 3.

Now both have `SCA`. That is all. The rules are simple:

| Happened before my position | My position |
| insert of n letters | plus n |
| delete of n letters | minus n |
| something behind it | stays |

```js
const run = (s, o) => o.type === "ins" ? s.slice(0, o.at) + o.ch + s.slice(o.at) : s.slice(0, o.at) + s.slice(o.at + 1);
const shift = (o, other) => other.at > o.at || (other.at === o.at && other.type === "del") ? o
  : { ...o, at: o.at + (other.type === "ins" ? 1 : -1) };

const ana = { type: "ins", at: 0, ch: "S" }, ben = { type: "del", at: 2 };
console.log("without:", run(run("CAT", ana), ben), run(run("CAT", ben), ana));
console.log("with:   ", run(run("CAT", ana), shift(ben, ana)), run(run("CAT", ben), shift(ana, ben)));
```
```out
without: SCT SCA
with:    SCA SCA
```

With many people, somebody must say in which order things happened. So there is **one server per document** that gives each change a number. Google Docs works like this.

!flow

## Way 2: give every letter a name (CRDT)

Why do we use positions at all? They move. Give each letter a **fixed name** instead: C is `a1`, A is `a2`, T is `a3`. Now Ben says "delete `a3`". It does not matter what else happens. There is nothing to correct.

And insert? "Put S before `a1`", and S gets its own name.

| | OT | CRDT |
| Needs a central server | yes | no |
| Works offline for a week | badly | well |
| Extra data | little | a name per letter |
| Used by | Google Docs | many newer and offline-first tools |

?? Why does a CRDT not need to correct positions?
* Letters are addressed by fixed ids, not by positions
- It locks the text
- The server does it
= The id of a letter never changes, whatever is inserted before it.

## How it feels fast

If every key had to go to the server first, typing would be slow. So your own letter appears **at once**, and is sent in the background. If something from others arrives meanwhile, your app transforms it against your letters that are not confirmed yet.

## Storing

Not a new copy for each key. We keep a **log** of the changes, and now and then a full copy, a snapshot. Opening: load the last snapshot, add the changes since. "Show me the version of yesterday": the same with an earlier end. You know this from [[wallet]]: event sourcing.

## Cursors

Where is Ben's cursor? Also a position, so it is moved with the same rules. But it is not saved. If one gets lost, the next comes in a second.

## If the server of this document dies

Another one takes over: loads the snapshot, plays the log. The apps reconnect and say "I have up to change 812". Again the cursor trick.

## What to remember for interviews

Draw `CAT` and show how it breaks. Then: "OT shifts positions and needs one server per document that orders everything. CRDTs give every letter an id and merge without a server, with more metadata. Local first, a log plus snapshots." The small example is worth more than the big words.
