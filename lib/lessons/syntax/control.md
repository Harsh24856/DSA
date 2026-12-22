A recipe has three kinds of instructions. "Do this, then that." "**If** the dough is too dry, add water." "Stir **until** it is smooth." Every program in the world consists of these three: one after the other, choose, repeat.

## Choosing

```python
marks = 72
if marks >= 90:
    print("A")
elif marks >= 60:
    print("B")
else:
    print("C")
```
```out
B
```

It is tested from top to bottom, and the **first** one that fits wins. That is why the largest must come first. If `>= 60` were first, nobody would ever get an A.

In C++, Java and JavaScript there are braces `{ }` and `else if`. In Python the **indentation** is the brace. One space too few, and it means something different.

## Repeating

:::
#### for
You know how often, or you go through a list.
#### while
You only know when to stop.
:::

```cpp
int main() {
    vector<int> a = {4, 7, 9};
    int sum = 0;
    for (int i = 0; i < 3; i++) sum += a[i];
    for (int x : a) sum += x;
    int n = 100, steps = 0;
    while (n > 1) { n /= 2; steps++; }
    cout << sum << " " << steps << "\n";
}
```
```out
40 6
```

| Line | Meaning |
| `int i = 0; i < 3; i++` | start; how long; what after each round |
| `int x : a` | take each element, without a counter |
| `while (n > 1)` | halve until 1 remains: 50, 25, 12, 6, 3, 1 |

The sum was added up twice: 4 + 7 + 9 = 20, and 20 again.

!flow

### Off by one

The most common mistake of all. An array with 3 elements has the places 0, 1, 2. So `i < 3`, not `i <= 3`.

Picture a fence: 10 metres, a post every metre. How many posts? 11, not 10. If you are not sure, try it with n = 1.

### break and continue

- `break`: out of the loop at once.
- `continue`: skip only this round.

## Going through a list in each language

| Language | Elements | With number |
| C++ | `for (int x : a)` | `for (int i = 0; ...)` |
| Java | `for (int x : a)` | `for (int i = 0; ...)` |
| Python | `for x in a` | `for i, x in enumerate(a)` |
| JavaScript | `for (const x of a)` | `a.forEach((x, i) => ...)` |

### The trap in JavaScript

```js
const a = ["x", "y"];
for (const v of a) console.log("of", v);
for (const k in a) console.log("in", k, typeof k);
```
```out
of x
of y
in 0 string
in 1 string
```

`of` gives the **values**. `in` gives the **keys**, and as text! For lists always `of`.

## switch: choose from many

```cpp
int main() {
    int day = 2;
    switch (day) {
        case 1: cout << "Mon ";
        case 2: cout << "Tue ";
        case 3: cout << "Wed "; break;
        default: cout << "other";
    }
    cout << "\n";
}
```
```out
Tue Wed
```

Tuesday, but Wednesday too! Without `break` it simply runs on into the next case. This is called **fall-through**. In C++, Java and JavaScript every case needs its `break`.

The new form in Java, `case 2 -> "Tue";`, does not have this problem. Neither does Python's `match`.

!diagram

?? How often does `for (int i = 1; i <= 10; i += 3)` run?
* 4 times
- 3 times
- 10 times
= i is 1, 4, 7, 10. At 13 it stops.

## Simply remember

- With if, the first match wins.
- `i < n`, not `i <= n`.
- `of` for values, `in` for keys.
- In switch, think of `break`.
