A drawer, a cloakroom and a guest list. In the drawer everything lies in a row, you take the third thing. In the cloakroom you show a number and get your coat. On the guest list you only check: is the name on it or not? These are the three collections you need every day: **list, map, set**.

## Which one do I take?

| Question | Take |
| "What is in place 5?" | list |
| "What belongs to this name?" | map |
| "Has this been here already?" | set |

And in each language:

| | C++ | Java | Python | JavaScript |
| List | `vector` | `ArrayList` | `list` | `Array` |
| Map | `unordered_map` | `HashMap` | `dict` | `Map` |
| Set | `unordered_set` | `HashSet` | `set` | `Set` |
| Sorted map | `map` | `TreeMap` | none | none |

## The list

```python
a = [5, 8, 2]
a.append(9)
a.insert(0, 1)
print(a, a[-1], len(a))
print(8 in a)
```
```out
[1, 5, 8, 2, 9] 9 5
True
```

- Add at the **end**: fast, O(1).
- Insert at the **front**: slow, O(n). Everybody must move up by one.
- `8 in a`: slow, O(n). It looks at one after the other.

## The map: how does the cloakroom work?

How does it find "Asha" among a million names, without searching? With a **hash function**: it turns the name into a number, and the number is the place on the rack.

!flow

What if two names get the same hook? Then two coats hang there, and it has to look at both. That is a **collision**. As long as there are few, everything takes about one step: O(1). If (almost) all hang on the same hook, it is a list again: O(n).

!diagram

### Counting: the most useful pattern

```python
from collections import Counter
word = "banana"
count = {}
for c in word:
    count[c] = count.get(c, 0) + 1
print(count)
print(Counter(word).most_common(1))
```
```out
{'b': 1, 'a': 3, 'n': 2}
[('a', 3)]
```

`count.get(c, 0)`: give me the number so far, or 0 if there is none yet. In C++ `count[c]++` is enough, because a missing one is created as 0.

### A trap in C++

```cpp
int main() {
    unordered_map<string, int> m;
    if (m["ghost"] == 0) cout << m.size() << " ";
    cout << m.count("other") << " " << m.size() << "\n";
}
```
```out
1 0 1
```

Only **looking** with `m["ghost"]` has created an entry! Use `count` or `find` for looking.

## The set

"Is there a duplicate in this list?"

```js
const a = [4, 7, 4, 9];
console.log(new Set(a).size < a.length);
console.log([...new Set(a)]);
```
```out
true
[ 4, 7, 9 ]
```

If the set is smaller than the list, something was there twice.

> "Have I seen this before?" is always a set.

If you test `x in list` in a loop, it is O(n²). With a set O(n). This one change saves many solutions.

## Sorted or not?

A hash map has **no useful order**. If you need "the smallest key" or "the next larger one", take the sorted ones: `map` in C++, `TreeMap` in Java. There each step costs O(log n), because inside there is a tree.

(A Python `dict` and a JavaScript `Map` remember the order in which you put things in. But they are not sorted.)

?? You want to print all words in alphabetical order with their counts, in C++. Which one is easiest?
* map
- unordered_map
- unordered_set
= A map goes through its keys in sorted order by itself.

## What may be a key?

Something that does **not change**. In Python a tuple may be a key, a list may not. If the key changed, its hook would no longer be right.

## Simply remember

- Place: list. Name: map. Been here: set.
- Hash: O(1) on average. Tree: O(log n), but sorted.
- `in` on a list is slow.
