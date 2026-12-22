A socket in the wall. You plug in a lamp, a phone, a fridge. The socket does not know what is coming. The fridge does not know where the electricity comes from. Both only know the **agreement**: two holes, 230 volts. In code, such an agreement is called an **interface**.

## Say what, not how

```cpp
class Shape {
public:
    virtual double area() const = 0;
    virtual ~Shape() {}
};
class Square : public Shape {
    double side;
public:
    Square(double s) : side(s) {}
    double area() const override { return side * side; }
};
class Rectangle : public Shape {
    double w, h;
public:
    Rectangle(double a, double b) : w(a), h(b) {}
    double area() const override { return w * h; }
};

double total(const vector<Shape*>& all) {
    double sum = 0;
    for (auto s : all) sum += s->area();
    return sum;
}

int main() {
    Square a(3);
    Rectangle b(2, 5);
    cout << total({&a, &b}) << "\n";
}
```
```out
19
```

3 × 3 = 9 and 2 × 5 = 10, together 19.

| Line | Meaning |
| `= 0` | a **pure virtual** method: "every shape has an area, but I do not know how" |
| `Shape` | because of that it is **abstract**. You cannot create a "Shape", only a real one |
| `total(...)` | works with every shape, also with those invented next year |

!flow

If a child forgets to write `area`, it is abstract itself, and the compiler does not let you create one. The agreement is checked for you.

> An interface is a promise. The class keeps it.

## Abstract class or interface?

:::
#### Abstract class
A half-finished building. It has fields, a constructor, some finished methods. The children complete it.
#### Interface
Only a contract. "Whoever signs this can do that." No fields of its own.
:::

| | Abstract class | Interface (Java) |
| Own fields | yes | only constants |
| Constructor | yes | no |
| Finished methods | yes | only default and static ones |
| How many | one | as many as you like |

!diagram

### How do I decide?

Ask two questions:

1. Are they **relatives** and share data? Dog and Cat both have a name and an age: abstract class.
2. Can they only do the **same thing**? A bird, an aeroplane and a kite can fly, but are not relatives: interface `Flyable`.

And both together is fine: `class Duck extends Animal implements Flyable, Swimmable`.

C++ has no word `interface`. You write a class in which **everything** is pure virtual, plus a virtual destructor. Like Shape above.

?? A Report, an Invoice and a Photo shall all be printable. What do you choose?
* An interface Printable
- An abstract class with the three as children
- One big class with a type field
= They have nothing in common except this one ability. That is what an interface is for.

## Can an abstract class have a constructor?

Yes, although you cannot create one directly. The child calls it to fill the common part, for example the name. An unfinished house also needs a foundation.

## Why is this so useful?

You write the shop against the interface `Payment`. In the shop there is only `payment.pay(100)`. Today it is a card, tomorrow UPI, in the test a fake that only counts. The shop does not have to change.

## What to remember for interviews

- Pure virtual (`= 0`) or `abstract`: what, but not how.
- Relatives with common data: abstract class. Same ability: interface.
- One parent class, many interfaces.
