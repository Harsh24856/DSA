A child has the eyes of the mother, and adds something of its own. Nobody has to invent eyes again. In code: you have a class `Animal` that can eat and sleep. A `Dog` can do that too, and it can bark. So you write only the barking.

## Taking over

```cpp
class Animal {
protected:
    string name;
public:
    Animal(string n) : name(n) {}
    void eat() { cout << name << " eats\n"; }
};

class Dog : public Animal {
public:
    Dog(string n) : Animal(n) {}
    void bark() { cout << name << " barks\n"; }
};

int main() {
    Dog d("Bruno");
    d.eat();
    d.bark();
}
```
```out
Bruno eats
Bruno barks
```

| Line | Meaning |
| `: public Animal` | Dog takes over everything (in Java: `extends Animal`) |
| `: Animal(n)` | first build the parent part (in Java: `super(n)`) |
| `protected` | children may see it, strangers may not |
| `d.eat()` | not written in Dog, so it is found in Animal |

How is `eat` found? Look in Dog. Not there? Go up to Animal. There it is.

!flow

## The test: "is a"

Before you inherit, say the sentence aloud:

- A dog **is an** animal. Good.
- A car **is an** engine? No. A car **has an** engine. So engine becomes a field.

> "is a": inherit. "has a": a field.

## The diamond problem

In C++ a class may have two parents. That can go wrong:

- `Machine` has a field `power`.
- `Printer` and `Scanner` both inherit from it.
- `Copier` inherits from Printer **and** Scanner.

Now draw it: Machine at the top, two in the middle, Copier at the bottom. A diamond. The Copier has the `power` **twice**. Which one do you mean? The compiler says: ambiguous.

!diagram

### The solutions

:::
#### C++
Write `virtual`: `class Printer : virtual public Machine`. Then both share one single Machine.
#### Java
Forbids two parent classes from the start. You may only implement several interfaces, and they have no fields.
:::

If two Java interfaces both have a default method with the same name, the class must write its own version. The compiler forces you to decide.

?? Why does Java not have the diamond problem with fields?
* A class can have only one parent class
- Java has no inheritance
- Java deletes the second copy
= Fields come only from classes, and there is only one line upwards.

## Rather composition

You will hear the sentence "favour composition over inheritance". Why?

Inheritance is the closest connection there is. If something changes in the parent, all children feel it, even those you had forgotten. And you get everything, also what you do not want.

An example: `class Stack extends ArrayList`. Now the stack can also do `add(0, x)`, insert at the bottom. That is no stack any more. Better: the stack **has** a list inside and shows only push and pop.

- Inherit if the child can really be used **everywhere** in place of the parent.
- Otherwise put it inside as a field.

## Kinds of inheritance

| Kind | Example |
| single | Dog from Animal |
| multilevel | Puppy from Dog from Animal |
| hierarchical | Dog and Cat from Animal |
| multiple | Copier from Printer and Scanner (only C++) |
| hybrid | a mixture, for example the diamond |

## What to remember for interviews

- "is a" inherits, "has a" becomes a field.
- Diamond: the grandparent twice. C++ solves it with virtual inheritance, Java does not allow it.
- Do not inherit only to save typing.
