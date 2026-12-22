`2 + 3 * 4`. You know that times comes first. The computer reads from left to right: at the `+` it does not know yet whether something more important is coming. So it has to **wait** with something. And things that wait lie on a stack.

## The easy form: postfix

There is a way to write it that needs no brackets and no rules: the operator comes **after** its numbers.

`2 1 + 3 *` means (2 + 1) * 3.

- Number: on the stack.
- Operator: take two down, calculate, put the result back.

!viz

### Which one is the left?

`6 2 -`. On top lies the 2, below it the 6. The first one you take is the **right** one!

```text
b = pop()     // the right one
a = pop()     // the left one
push(a - b)   // 6 - 2, not 2 - 6
```

For plus it does not matter. For minus and divided it does, and this is the mistake that everybody makes once.

## The normal form, with times before plus

`14 - 3 * 2`. A trick for this: put on the stack only things that are **added** at the end.

- `+ 5`: push 5
- `- 5`: push **-5**
- `* 5`: take the top, times 5, put it back **at once**
- `/ 5`: the same

At the end add everything. Times has been done immediately, plus has waited. So the order is right by itself.

```cpp
int calculate(const string& s) {
    vector<int> st;
    int num = 0;
    char op = '+';                                       // the operator BEFORE the current number
    for (size_t i = 0; i <= s.size(); i++) {
        char c = i < s.size() ? s[i] : '+';              // one at the end, to finish the last number
        if (isdigit((unsigned char)c)) { num = num * 10 + (c - '0'); continue; }
        if (c == ' ') continue;
        if (op == '+') st.push_back(num);
        else if (op == '-') st.push_back(-num);
        else if (op == '*') st.back() *= num;
        else st.back() /= num;
        op = c; num = 0;
    }
    return accumulate(st.begin(), st.end(), 0);
}
int main() {
    cout << calculate("14 - 3 * 2") << " " << calculate("3+2*2") << " " << calculate("100/7/2") << "\n";
}
```
```out
8 7 7
```

By hand, `14 - 3 * 2`:

| Read | Old op | Do | Stack |
| 14 then - | + | push 14 | 14 |
| 3 then * | - | push -3 | 14 -3 |
| 2 then end | * | -3 times 2 | 14 -6 |

14 - 6 = 8.

### Why the operator before?

When you see the `*`, you know that the 3 is finished. But what you have to do with the 3 is said by the sign **in front** of it: minus. So always act one step late. If you understand this sentence, you can write every calculator.

## With brackets

`2 * (3 + 4)`. A bracket is a small own calculation. So: recursion. At `(` call yourself, at `)` return the result, and it is then a normal number. Or put the state by hand on the stack: what have I so far, which sign is waiting.

"3[a2[c]]" becomes `accaccacc`: exactly the same. At `[` save the number and the text so far, at `]` take them back.

## Paths

`/a/./b/../c`: cut at the `/`. A name: push. `..`: pop, if something is there. `.` or empty: nothing. Result `/a/c`.

?? In postfix you read "8 2 /". You pop 2 first and then 8. What do you calculate?
* 8 / 2
- 2 / 8
- It does not matter
= The first popped is the right operand. Second popped divided by first popped.

## Common bugs

- Numbers with several digits: `num = num * 10 + digit`.
- The **last** number is forgotten, because no operator comes after it. So one more round at the end.
- Dividing negative numbers: C++ rounds towards zero, Python's `//` rounds down. -7 / 2 is -3 or -4.

## In which order to practise

1. **Reverse Polish Notation (150)**
2. **Simplify Path (71)**
3. **Decode String (394)**
4. **Basic Calculator II (227)**
5. **Basic Calculator (224)**: brackets

## What to remember

Postfix: two down, one up, the first popped is the right one. Normal: times at once, plus waits, act with the operator **before** the number. $O(n)$.
