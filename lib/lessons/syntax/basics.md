A variable is a box with a label. On the label it says `age`, inside is 20. All languages agree on that. They argue about one question: does the **box** decide what may go in, or not?

## Two families

:::
#### Statically typed
The box has a type: "only whole numbers". Whoever puts in a text gets an error **before** the program runs. C++, Java, TypeScript, Rust.
#### Dynamically typed
Any box takes anything. Only the **content** has a type. Mistakes show up while running. Python, JavaScript.
:::

!diagram

```python
x = 5
print(type(x).__name__)
x = "hello"
print(type(x).__name__)
```
```out
int
str
```

In Python that is fine. In C++, `int x = 5; x = "hello";` does not even compile.

Which is better? With types, the compiler finds many mistakes for free. Without them, you write faster. For 50 lines Python, for 50,000 lines types.

## The same thing in five languages

| | Variable | Constant |
| C++ | `int age = 20;` or `auto age = 20;` | `const int MAX = 10;` |
| Java | `int age = 20;` or `var age = 20;` | `final int MAX = 10;` |
| Python | `age = 20` | `MAX = 10` (only a custom) |
| JavaScript | `let age = 20;` | `const MAX = 10;` |
| TypeScript | `let age: number = 20;` | `const MAX = 10;` |

`auto` and `var` do **not** mean "any type". The compiler looks at the right side and decides once and for all.

## How large can a number get?

An `int` in C++ and Java has 32 bits. The largest is 2,147,483,647, about 2 billion. And one more?

```java
public class Main {
    public static void main(String[] args) {
        int x = 2147483647;
        x = x + 1;
        System.out.println(x);
        long y = 2147483647L + 1;
        System.out.println(y);
    }
}
```
```out
-2147483648
2147483648
```

Like the kilometre counter in an old car: after 999999 comes 000000. This is called **overflow**. Java starts again at the bottom without a word. In C++ it is even undefined, anything may happen.

> If the result can be above 2 billion, take `long long` or `long`.

- Python: numbers grow without limit. No problem.
- JavaScript: every number is a floating-point number. Exact up to 2 to the power 53. Above that, `BigInt`.

?? You add up 100,000 numbers, each up to 100,000. Which type in C++?
* long long
- int
- char
= 100,000 × 100,000 = 10,000,000,000, that is 10 billion. Too much for int.

## Three traps

### Dividing

```python
print(7 / 2, 7 // 2, -7 // 2)
```
```out
3.5 3 -4
```

In C++ and Java `7 / 2` gives 3, because both are whole numbers. And `-7 / 2` gives -3 there, but in Python `-7 // 2` is -4. Python rounds **down**, the others towards zero.

### Decimal numbers

```js
console.log(0.1 + 0.2 === 0.3);
console.log(0.1 + 0.2);
```
```out
false
0.30000000000000004
```

It is like 1/3 in our system: 0.333..., never exact. In binary, 0.1 is such a number. So never compare with `==`, but check if the difference is tiny. And money is counted in paise, as whole numbers.

### == in JavaScript

```js
console.log("5" == 5, "5" === 5, 0 == "", null == undefined);
```
```out
true false true true
```

`==` first tries to make the types equal, and that gives strange results. So always `===`.

### let, const, var

Take `const`. If it must change, `let`. Never `var`: it ignores the braces and is visible in the whole function.

## Simply remember

- Static: the box has a type. Dynamic: only the content.
- int up to 2 billion.
- `===` and `const` in JavaScript.
