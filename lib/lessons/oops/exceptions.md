You ask a colleague to fetch a file from the cellar. The cellar is locked. What do they do? They could come back with an empty hand and say nothing, and you would only notice hours later. Or they call out at once: "Locked!" An **exception** is this call. It cannot be ignored by accident.

## Throw and catch

```cpp
#include <stdexcept>
int divide(int a, int b) {
    if (b == 0) throw invalid_argument("division by zero");
    return a / b;
}

int main() {
    try {
        cout << divide(10, 2) << "\n";
        cout << divide(1, 0) << "\n";
        cout << "never reached\n";
    } catch (const exception& e) {
        cout << "caught: " << e.what() << "\n";
    }
    cout << "goes on\n";
}
```
```out
5
caught: division by zero
goes on
```

1. `throw` stops everything at this point.
2. The program goes back up: who has a `try`?
3. The fitting `catch` takes over.
4. Afterwards it goes on **after** the try block, not in it.

If nobody catches it, the program ends.

## The way back up

On the way up all functions in between are left. What happens to their open files and locks? In C++ every local object is cleaned up: its destructor runs. This is called **stack unwinding**.

```cpp
struct Door {
    string name;
    Door(string n) : name(n) { cout << "open " << name << "\n"; }
    ~Door() { cout << "close " << name << "\n"; }
};
void cellar() { Door d("cellar"); throw 1; }
void stairs() { Door d("stairs"); cellar(); }

int main() {
    try { stairs(); } catch (int) { cout << "out again\n"; }
}
```
```out
open stairs
open cellar
close cellar
close stairs
out again
```

Nobody wrote "close". It happened by itself, in the reverse order. That is why C++ needs no `finally`.

!flow

> C++: the destructor cleans up. Java: `finally` or `try-with-resources`.

## Java: checked and unchecked

:::
#### Checked
Things that can go wrong even if you did everything right: file missing, network down. The compiler **forces** you to catch or to declare them. `IOException`.
#### Unchecked
Mistakes in your program: null, index too large. Nobody forces you, because you should fix the bug. `NullPointerException`.
:::

### Does finally always run?

```java
public class Main {
    static int test() {
        try {
            return 1;
        } finally {
            System.out.println("finally");
        }
    }
    public static void main(String[] args) {
        System.out.println(test());
    }
}
```
```out
finally
1
```

Yes, even after a `return`. Only if the whole program is switched off (`System.exit`), it does not. And never write a `return` **into** finally: it would swallow the exception.

## Who cleans up the memory?

:::
#### Java: garbage collector
A cleaning person walks through from time to time and takes away what nobody can reach any more. Comfortable. But you do not know **when**.
#### C++: the owner
Whoever owns it cleans up, at a certain place. More work, but exactly predictable.
:::

In C++ you no longer write `delete` by hand. You use **smart pointers**:

| Pointer | Who owns it? | Picture |
| `unique_ptr` | exactly one | a key that exists once |
| `shared_ptr` | several, the last one turns off the light | a counter: 3, 2, 1, gone |
| `weak_ptr` | nobody, only watches | "is it still there?" |

What is weak_ptr for? If two objects hold each other with shared_ptr, the counter never reaches 0. Both live for ever, although nobody needs them. If one of them only watches, the circle is broken.

!diagram

?? An object with one single owner. Which pointer?
* unique_ptr
- shared_ptr, to be safe
- a raw pointer with delete
= It costs nothing extra and says clearly who is responsible. Take shared_ptr only if there really are several owners.

## Good manners

- Do not catch what you cannot repair. Let it go up.
- Never an empty `catch`. That is the colleague who says nothing.
- In C++ catch by reference: `const exception& e`, otherwise it is sliced ([[polymorphism]]).

## What to remember for interviews

- throw, back up, clean up, catch.
- finally also runs after return.
- unique_ptr by default, shared_ptr for real sharing, weak_ptr against circles.
