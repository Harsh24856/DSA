`{[()]}` is right. `([)]` is wrong. Why? Because a bracket must close the one that was opened **last**. The last one in is the first one out. That is a stack, word for word. If you see this connection once, you will see stacks in many places.

## The rule

- Open bracket: put it on the stack.
- Closing bracket: does it fit the top one? Away with it. If not: wrong.
- At the end the stack must be **empty**.

!viz

```cpp
bool valid(const string& s) {
    stack<char> open;
    for (char c : s) {
        if (c == '(') open.push(')');             // push what must come
        else if (c == '[') open.push(']');
        else if (c == '{') open.push('}');
        else {
            if (open.empty() || open.top() != c) return false;
            open.pop();
        }
    }
    return open.empty();
}
int main() {
    cout << valid("{[()]}") << valid("([)]") << valid("(((") << valid(")") << "\n";
}
```
```out
1000
```

A nice trick: do not push the open one, but the closing one you **expect**. Then comparing is just `!=`.

### Three ways to be wrong

| Example | What goes wrong | Which line catches it |
| `([)]` | does not fit | `open.top() != c` |
| `)` | nothing is open | `open.empty()` |
| `(((` | something remains | the return at the end |

Most people forget the second or the third. Test all three, always.

## Only one kind of bracket? Then a number is enough

With only `(` and `)`, the stack contains only equal things. So count: open plus 1, close minus 1.

- It becomes negative: a `)` too many.
- At the end it is more than 0: a `(` too many.

"How many must be added to make it right?" Both together: the ones too many of both kinds. $O(1)$ space.

## Remove the wrong ones

`lee(t(c)o)de)`: which bracket must go? Put the **positions** on the stack. A `)` without a partner: mark it. Who is still in the stack at the end: mark it. Then build the string without the marked ones.

This step, from the character to the position, makes more possible. You see it again in the next one.

## The longest right piece

`)()())` has the answer 4. Now we need lengths, so positions. And a trick: at the bottom lies the position **before** the right piece begins. At the start that is -1.

- `(`: push the position.
- `)`: pop. Is it now empty? Then this `)` is the new bottom. Otherwise: length = i - top.

By hand:

| i | Character | Stack | Length |
| start | | -1 | |
| 0 | ) | 0 | |
| 1 | ( | 0 1 | |
| 2 | ) | 0 | 2 - 0 = 2 |
| 3 | ( | 0 3 | |
| 4 | ) | 0 | 4 - 0 = 4 |
| 5 | ) | 5 | |

At i = 4 the two pieces `()` and `()` have grown together by themselves, since we measure from the bottom.

?? The input is "]". What does a program without open.empty() do?
* It reads the top of an empty stack and may crash
- It returns true
- It returns false
= In C++ top() on an empty stack is undefined behaviour. The check must stand first in the condition.

## Where it is hidden

HTML tags, nested comments, functions that call functions, "undo". Everything that is nested. When you hear "nested", think stack (or recursion, which is a stack too).

## In which order to practise

1. **Valid Parentheses (20)**
2. **Minimum Add (921)**: only count
3. **Minimum Remove (1249)**: positions
4. **Longest Valid Parentheses (32)**: positions with a bottom

## What to remember

Last opened, first closed. Push the expected one. Ask "is it empty?" before each `top`. And at the end: is it empty? $O(n)$ time and space.
