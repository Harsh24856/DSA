"Restaurants within 2 km." You have 200 million places, each with a latitude and a longitude. How do you find the near ones without looking at all 200 million? That is the whole problem, and the answer is a pretty idea: turn two numbers into **one**.

## Why a normal index is not enough

```text
WHERE lat BETWEEN 28.60 AND 28.64 AND lng BETWEEN 77.18 AND 77.22
```

An index on `lat` gives you all places in this strip **around the whole earth**. An index on `lng` gives a strip from pole to pole. Each strip has a million rows, and the database must intersect them.

An index is a sorted list. It can sort by **one** thing. A map has two.

## Geohash: a map in one word

Cut the world in half: left is 0, right is 1. Cut your half again, this time top and bottom. And again left and right. Each cut gives a bit. Five bits make a letter.

After some cuts, Delhi is `ttnfv`. And now the point:

> Places that are near have words that **start the same**. "Near" has become "same beginning", and that is what a sorted index can do.

| Length | Size of the box |
| 4 | 39 × 20 km |
| 5 | 4.9 × 4.9 km |
| 6 | 1.2 × 0.6 km |
| 7 | 153 × 153 m |

For 2 km take length 5.

!play

## The trap: the edge

You stand at the edge of your box. The best pizza is 50 metres away, but in the **next** box, and that has another word. Perhaps a completely different one!

So always read **nine** boxes: your own and its 8 neighbours. Then calculate the real distance for the few hundred candidates, throw away what is too far, sort.

This order, first rough and cheap, then exact, is worth remembering. You saw it in vector search too.

?? Why do we also read the 8 neighbour cells?
* A near place can lie just across the edge of our cell
- To have more results
- The geohash is not exact
= Two points a few metres apart can have different prefixes when a cell border runs between them.

## The other way: quadtree

In the middle of Mumbai one box holds 5,000 restaurants, in the desert 0. A **quadtree** adapts: a box with more than 100 places is split into four, and those again if necessary.

| | Geohash | Quadtree |
| Box size | fixed | small where it is crowded |
| Lives in | a normal database column | memory, must be built |
| Changing a place | easy | tree may change |
| Say in the interview | the default | when density differs a lot |

(Google uses S2, which is based on a similar idea but on a sphere.)

## The rest is easy

100 million users with 5 searches: about 5,800 per second. The places change rarely. So:

- a **location service** that only reads, from replicas, as many copies as you want
- a **business service** for owners who change their opening hours, on the primary

It is no problem if a new place appears tomorrow.

What do we cache? Not "28.6139, 77.2090", because nobody stands on exactly the same spot. Cache by **box**: `ttnfv` gives a list. Everybody in the box shares it.

And if we find only 2? Take one letter less, and the box is about 32 times larger.

## What to remember for interviews

"Geohash turns two dimensions into a prefix. I read my cell and 8 neighbours, then filter by real distance. Read replicas and a cache per cell." If the points **move** every few seconds, that is another problem: [[nearby]].
