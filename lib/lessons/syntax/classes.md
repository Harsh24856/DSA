The ideas behind classes you find in the subject Object-oriented programming. Here it is only about the **writing**: the same small zoo in several languages. It is like the same sentence in French and Spanish. If you understand one, you almost understand the others.

## In Python

```python
class Animal:
    def __init__(self, name):
        self.name = name

    def sound(self):
        raise NotImplementedError

    def speak(self):
        return f"{self.name} says {self.sound()}"


class Dog(Animal):
    def sound(self):
        return "woof"


class Cat(Animal):
    def sound(self):
        return "meow"


for a in [Dog("Bruno"), Cat("Mia")]:
    print(a.speak())
```
```out
Bruno says woof
Mia says meow
```

| Part | Meaning |
| `__init__` | the constructor |
| `self` | this object. Must be written everywhere |
| `class Dog(Animal)` | Dog inherits from Animal |
| `self.sound()` | asks the real object: woof or meow |

!flow

## The same in Java

```java
abstract class Animal {
    protected final String name;
    Animal(String name) { this.name = name; }
    abstract String sound();
    String speak() { return name + " says " + sound(); }
}

class Dog extends Animal {
    Dog(String name) { super(name); }
    @Override String sound() { return "woof"; }
}

public class Main {
    public static void main(String[] args) {
        Animal a = new Dog("Bruno");
        System.out.println(a.speak());
    }
}
```
```out
Bruno says woof
```

New here: the **types**, `abstract` for "the children must do that", `super(name)` for the parent's constructor, and `@Override` as a safety belt.

## And in JavaScript

```js
class Animal {
  #secret = 42;
  constructor(name) { this.name = name; }
  speak() { return `${this.name} says ${this.sound()}`; }
  get code() { return this.#secret; }
}
class Dog extends Animal {
  sound() { return "woof"; }
}
const d = new Dog("Bruno");
console.log(d.speak(), d.code);
```
```out
Bruno says woof 42
```

`#secret` with a hash is really private. `get code()` looks like a field from outside, but it is a method.

## A dictionary

| Idea | C++ | Java | Python | JavaScript |
| Constructor | `Dog()` | `Dog()` | `__init__` | `constructor` |
| This object | `this->` | `this.` | `self.` | `this.` |
| Inherit | `: public Animal` | `extends` | `(Animal)` | `extends` |
| Call the parent | `Animal(n)` | `super(n)` | `super().__init__(n)` | `super(n)` |
| Private | `private:` | `private` | `_name` (a request) | `#name` |
| Must be overridden | `= 0` | `abstract` | `@abstractmethod` | none |

!diagram

Interesting: Python has **no** real private. `_name` only says: "please do not touch".

## Python's double underscores

They are called **dunder** methods. With them you teach your object the normal signs:

```python
class Money:
    def __init__(self, amount):
        self.amount = amount

    def __add__(self, other):
        return Money(self.amount + other.amount)

    def __eq__(self, other):
        return self.amount == other.amount

    def __repr__(self):
        return f"Money({self.amount})"


print(Money(5) + Money(7), Money(3) == Money(3))
```
```out
Money(12) True
```

- `__add__`: what does `+` do?
- `__eq__`: when are two equal? Without it only the same object is equal.
- `__repr__`: what does it look like when printed?

In C++ this is `operator+`, in Java `equals` and `toString`. (Java: whoever writes `equals` must also write `hashCode`, otherwise a HashMap does not find the object any more.)

?? Python: you write `def speak():` in a class and call `d.speak()`. What happens?
* An error, because self is missing
- It works
- It prints None
= Python puts the object in the first slot by itself. There must be a slot for it.

## JavaScript: what is behind it

`class` is only a nicer spelling. In truth, each object has a link to a **prototype**, another object. If it does not have a method itself, it looks there, and then further up. A chain, just like the search in the parent class.

## Simply remember

- `self` in Python is written, `this` elsewhere is just there.
- Python's private is only a request.
- Equality must be taught to an object: `__eq__`, `equals`, `operator==`.
