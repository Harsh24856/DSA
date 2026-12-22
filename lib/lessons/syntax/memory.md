You write a shopping list. You give your friend a **photo** of it. Your friend crosses something out: your list does not change. Or you give the friend a **link** to an online list. They cross something out, and it is gone for you too. Almost every mysterious bug comes from the fact that somebody thought it was a photo, and it was a link.

## Two names, one list

```python
a = [1, 2, 3]
b = a
b.append(4)
print(a)
print(a is b)
```
```out
[1, 2, 3, 4]
True
```

`b = a` copies nothing. It only gives the same list a second name. `is` asks: is it the same object?

!flow

A real copy:

```python
a = [1, 2, 3]
b = a.copy()
b.append(4)
print(a, b)
```
```out
[1, 2, 3] [1, 2, 3, 4]
```

## What is a photo, what is a link?

| Language | Copied | Only the link |
| Java | `int`, `double`, `boolean` | all objects and arrays |
| JavaScript | numbers, texts, booleans | objects, arrays |
| Python | nothing, always a link | but numbers and texts cannot be changed anyway |
| C++ | **everything**, also vector | only with `&` or `*` |

C++ is the exception: `vector<int> b = a;` really copies all elements. This is safe, but with large lists expensive. So take `const vector<int>&` for parameters.

!diagram

## Shallow and deep

A list in a list. Is `copy()` enough?

```python
import copy
a = [[1, 2], [3]]
shallow = a.copy()
deep = copy.deepcopy(a)
a[0].append(99)
print(shallow)
print(deep)
```
```out
[[1, 2, 99], [3]]
[[1, 2], [3]]
```

- **Shallow**: the outer list is new, but in it are links to the **same** inner lists.
- **Deep**: everything new, down to the bottom.

> Shallow copies the box. Deep also copies what is in it.

The famous Python trap with the 2D grid:

```python
grid = [[0] * 3] * 2
grid[0][0] = 7
print(grid)
good = [[0] * 3 for _ in range(2)]
good[0][0] = 7
print(good)
```
```out
[[7, 0, 0], [7, 0, 0]]
[[7, 0, 0], [0, 0, 0]]
```

In the first one there is the same row twice. In the second a new one is made each time.

In JavaScript: `{...obj}` and `[...arr]` are shallow, `structuredClone(obj)` is deep.

## Stack and heap

:::
#### Stack
The pile of sheets for function calls. Small, very fast, tidies itself up.
#### Heap
The big store room. For everything that must live longer or whose size is not known. Somebody must tidy up.
:::

## Who tidies up?

**Java, Python, JavaScript**: the garbage collector. How does it know what may go? It starts with what you still have in your hand (local variables, globals) and follows all links. Whatever it does **not reach** is rubbish.

Can you still have a leak? Yes: a global list into which you keep putting things and never take them out. Everything in it is reachable, so it stays.

**C++**: the owner. `unique_ptr` for one owner, `shared_ptr` for several, a plain pointer only for looking.

```cpp
#include <memory>
int main() {
    auto a = make_shared<int>(5);
    auto b = a;
    *b = 9;
    cout << *a << " " << a.use_count() << "\n";
    auto u = make_unique<int>(1);
    auto v = std::move(u);
    cout << (u == nullptr) << " " << *v << "\n";
}
```
```out
9 2
1 1
```

`shared_ptr` counts its owners: 2. `unique_ptr` cannot be copied, only **handed over** with `move`. Afterwards the old one is empty.

?? JavaScript: `const b = {...a}; b.address.city = "Pune"`. Is a.address.city changed?
* Yes, the copy is only shallow
- No, ... makes a full copy
- An error because of const
= The address is an object of its own, and both have the link to it.

## Simply remember

- `=` gives a second name, except in C++.
- Shallow: outer box only. Deep: everything.
- What cannot be reached is cleaned up.
