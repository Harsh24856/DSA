An assembly line in a factory. Potatoes come in. Station 1 sorts out the bad ones. Station 2 peels. Station 3 puts them all into one sack. No station knows the others. Many problems with lists are such an assembly line: **filter, map, reduce**.

## Three stations

| Station | Does | In | Out |
| **filter** | keep what fits | 6 | perhaps 3 |
| **map** | change each one | 3 | 3 |
| **reduce** | make one out of all | 3 | 1 |

Task: from 1 to 6 take the even ones, square them, add them up.

```js
const nums = [1, 2, 3, 4, 5, 6];
const even = nums.filter((x) => x % 2 === 0);
const squares = even.map((x) => x * x);
const sum = squares.reduce((total, x) => total + x, 0);
console.log(even, squares, sum);
```
```out
[ 2, 4, 6 ] [ 4, 16, 36 ] 56
```

4 + 16 + 36 = 56.

!flow

### How does reduce work?

It carries a bag. At the beginning there is 0 in it. At each number it looks into the bag, adds the number and puts the new result in:

| x | Bag before | Bag after |
| 4 | 0 | 4 |
| 16 | 4 | 20 |
| 36 | 20 | 56 |

The 0 at the end of the line is the start value. Never leave it out. With an empty list you get an error otherwise.

## The same in Python and Java

```python
nums = [1, 2, 3, 4, 5, 6]
print([x * x for x in nums if x % 2 == 0])
print(sum(x * x for x in nums if x % 2 == 0))
```
```out
[4, 16, 36]
56
```

This is a **comprehension**. Read it like an English sentence: "x times x, for each x in nums, if x is even". Python programmers take it almost always instead of `map` and `filter`.

```java
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        int sum = IntStream.rangeClosed(1, 6)
            .filter(x -> x % 2 == 0)
            .map(x -> x * x)
            .sum();
        System.out.println(sum);
    }
}
```
```out
56
```

!diagram

## Why not a normal loop?

A loop says **how**: counter, if, add. The line says **what**: even, square, sum. You read it faster, and nothing outside is changed.

But do not overdo it. If somebody has to look at your line for a minute, a loop would have been better.

## Lazy or diligent?

JavaScript is diligent: `filter` first makes a complete new list, then `map` makes the next.

Java streams and Python generators are **lazy**: nothing happens until somebody asks for the result. Then one potato runs through **all** stations before the next one starts.

```python
def numbers():
    n = 1
    while True:
        print("make", n)
        yield n
        n += 1

for x in numbers():
    if x == 3:
        break
print("stopped")
```
```out
make 1
make 2
make 3
stopped
```

An endless list, and yet the program ends! `yield` means: give out one, and then **wait** until somebody asks again. Only what is needed is made.

> Lazy: work only when somebody asks for the result.

That is how you go through a file of 50 GB with little memory.

?? `[1, 2, 3].map(x => x > 1)` gives what?
* [false, true, true]
- [2, 3]
- 2
= map changes each one, it does not throw anything away. For [2, 3] you need filter.

## Simply remember

- filter keeps, map changes, reduce sums up.
- reduce with a start value.
- Python: comprehension. Big data: generator.
