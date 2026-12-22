In a class of 30 pupils everybody has their **own** pen. But there is only **one** blackboard. If somebody writes on it, all see it. A normal field is the pen. A **static** field is the blackboard: it belongs to the class, not to the single object.

## One for all

```cpp
class Ticket {
    static int counter;
    int number;
public:
    Ticket() : number(++counter) {}
    int getNumber() const { return number; }
    static int sold() { return counter; }
};
int Ticket::counter = 0;

int main() {
    Ticket a, b, c;
    cout << a.getNumber() << " " << c.getNumber() << " " << Ticket::sold() << "\n";
}
```
```out
1 3 3
```

| Line | Meaning |
| `static int counter` | exists exactly once, no matter how many tickets |
| `int number` | every ticket has its own |
| `int Ticket::counter = 0` | in C++, the static field is created once outside |
| `Ticket::sold()` | called on the **class**, you do not need a ticket |

!flow

### Why does a static method not know `this`?

`this` means "the object I was called on". `Ticket::sold()` was not called on any object. So there is no `this`, and no `number`: whose number should it be?

> Static belongs to the class. No object, no `this`.

?? A static method wants to print the field `number`. What happens?
* The compiler refuses it
- It prints 0
- It prints the number of the last ticket
= Without an object, it is not clear whose number is meant.

## What may no longer change

### final in Java

| On | Means |
| a variable | can be set only once |
| a method | children may not replace it |
| a class | nobody may inherit from it |

Watch out with the first one:

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        final List<String> names = new ArrayList<>();
        names.add("Asha");
        names.add("Ravi");
        System.out.println(names);
    }
}
```
```out
[Asha, Ravi]
```

The list is `final`, and still we add something! Final means: the variable always points to the **same list**. The list itself may change. Your address stays the same, but you may move the furniture.

### const in C++

C++ is stricter. With `const vector<int> v` you may not change the content either. And `int get() const` promises: this method changes nothing.

## Why is a Java String unchangeable?

`s.toUpperCase()` does not change `s`, it gives you a **new** one. Why was it built like this?

- **Sharing**: the text "hello" is in memory once, and a thousand variables may point to it. If one could change it, all would be affected.
- **Safety**: a file name that has been checked cannot be changed afterwards.
- **HashMap**: a key that changes would no longer be found.

If you want to put together many pieces, use `StringBuilder`. Otherwise each `+` in a loop copies the whole text again.

## Early or late binding

- **Static binding**: the compiler already knows which method is meant. For static, private and final ones.
- **Dynamic binding**: decided at run time, by the real object. For overridden methods ([[polymorphism]]).

!diagram

## What to remember for interviews

- Static: one for the whole class, no `this`.
- `final List` protects the variable, not the content.
- A String never changes, you always get a new one.
