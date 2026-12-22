You build a box for apples. Then one for books. Then one for shoes. After the third you notice: the box is always the same, only the content is different. So you write on it: "box for **T**", and T is decided later. This is **generics**.

## One box for all

```cpp
template <typename T>
T largest(const vector<T>& a) {
    T best = a[0];
    for (const T& x : a) if (x > best) best = x;
    return best;
}

int main() {
    cout << largest(vector<int>{3, 9, 4}) << "\n";
    cout << largest(vector<string>{"kiwi", "pear", "fig"}) << "\n";
}
```
```out
9
pear
```

`T` is a placeholder. With the first call T is `int`, with the second `string`. Written once, used for everything that has a `>`.

You have known it for a long time: `vector<int>`, `List<String>`, `Map<string, number>`.

## Why not simply "anything"?

You could take a type that fits everything, `Object` in Java. But then:

- You put in a number by mistake, and nobody complains.
- When taking it out, you do not know what it is and must convert.

> Generics: flexible for the writer, strict for the user.

## In each language

| Language | Writing | What happens |
| C++ | `template <typename T>` | the compiler makes a **copy for each type** |
| Java | `<T> T first(List<T> a)` | checked, then **forgotten** (erasure) |
| TypeScript | `function first<T>(a: T[]): T` | checked, then gone |
| Python | `def first[T](a: list[T]) -> T` | only a hint, nobody checks at run time |
| JavaScript | nothing | takes anything |

!diagram

### Erasure in Java

At run time a `List<String>` and a `List<Integer>` are the same, simply `List`. Therefore:

```java
import java.util.*;

public class Main {
    static <T> T first(List<T> a) { return a.get(0); }

    public static void main(String[] args) {
        List<String> a = List.of("x");
        List<Integer> b = List.of(1);
        System.out.println(a.getClass() == b.getClass());
        System.out.println(first(a) + first(b));
    }
}
```
```out
true
x1
```

What follows from that? `new T()` is not possible, and `x instanceof List<String>` for an unknown object is not either. The information is no longer there. And `List<int>` does not work, only `List<Integer>`.

### Copies in C++

C++ really builds `largest_int` and `largest_string`. That is fast, because each is made to measure. The price: longer compiling, larger programs, and the famous endless error messages.

## Setting conditions

Not everything can be compared. So you say what T must be able to do:

```ts
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}
console.log(longest("kiwi", "fig"));
console.log(longest([1], [1, 2, 3]));
```
```out
kiwi
[ 1, 2, 3 ]
```

`T extends { length: number }`: anything, as long as it has a length. In Java `<T extends Comparable<T>>`, in C++20 `template <std::totally_ordered T>`.

?? Why is it better to return T than Object?
* The caller gets the exact type back without converting
- The program becomes shorter
- Object is slower
= Put in a list of texts, and you get a text, not "something".

## TypeScript's ready-made tools

From one type you can make others:

- `Partial<User>`: everything may be missing. For updates.
- `Pick<User, "id" | "name">`: only these.
- `Omit<User, "password">`: everything but this one.
- `Record<string, number>`: a map from text to number.

## Simply remember

- T is a placeholder that is decided later.
- C++ makes copies, Java forgets, TypeScript only checks.
- With `extends` you say what T must be able to do.
