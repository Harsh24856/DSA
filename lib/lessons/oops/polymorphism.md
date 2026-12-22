The teacher says: "Everybody, make your sound!" The dog barks, the cat meows, the duck quacks. The teacher gave **one** command. They did not have to ask "are you a dog? then bark". Everybody knew what to do. This is **polymorphism**: one call, many behaviours.

## Two kinds

:::
#### At compile time: overloading
Same name, different parameters. `add(int, int)` and `add(double, double)`. The compiler chooses.
#### At run time: overriding
The child replaces a method of the parent. Which one runs is decided only when the program runs.
:::

When interviewers say polymorphism, they usually mean the second one.

## The word virtual

```cpp
class Animal {
public:
    virtual string sound() { return "..."; }
    string kind() { return "animal"; }
    virtual ~Animal() {}
};
class Dog : public Animal {
public:
    string sound() override { return "woof"; }
    string kind() { return "dog"; }
};
class Cat : public Animal {
public:
    string sound() override { return "meow"; }
};

int main() {
    Dog d;
    Cat c;
    vector<Animal*> zoo = {&d, &c};
    for (Animal* a : zoo) cout << a->sound() << " " << a->kind() << "\n";
}
```
```out
woof animal
meow animal
```

Look at the first line of the output. `sound` says woof, that is right. But `kind` says animal, although it is a dog!

- `sound` is **virtual**: it asks "what are you really?"
- `kind` is not: the compiler sees `Animal*` and takes the version of Animal.

In Java all normal methods are virtual by themselves. In C++ you must write it.

And `override` is a safety belt: if you mistype the name, the compiler complains, instead of quietly making a new method.

> Virtual: the object decides. Not virtual: the type of the pointer decides.

## What is it good for?

Without it you would write: if dog then ..., else if cat then ... And with every new animal you must search for all these places. With polymorphism you write a new class, and the loop stays **unchanged**.

## How does it work inside? The vtable

This is a favourite question. The idea is simple:

1. For each class with virtual methods, the compiler makes a small table: which method is where. This is the **vtable**.
2. Each object carries a hidden pointer to the table of its class.
3. When you call `a->sound()`, the program follows the pointer into the table, reads the address and jumps there.

The dog object points to the dog table. So it barks, no matter how you call it.

!lab

What does it cost? One pointer per object (8 bytes) and one extra jump per call. Very little.

?? How many vtables are there with 1 class Dog and 1000 dog objects?
* 1, and every object has a pointer to it
- 1000
- None, only Animal has one
= The table belongs to the class. The objects only point to it.

## Two traps

### Slicing

```cpp
class Animal { public: virtual string sound() { return "..."; } virtual ~Animal() {} };
class Dog : public Animal { public: string sound() override { return "woof"; } };

int main() {
    Dog d;
    Animal copy = d;
    Animal& same = d;
    cout << copy.sound() << " " << same.sound() << "\n";
}
```
```out
... woof
```

`Animal copy = d` makes a new, real Animal and copies only the animal part. The dog part is cut off, **sliced**. Always use a pointer or a reference.

### The destructor

`Animal* a = new Dog(); delete a;` Without a **virtual** destructor only the Animal part is cleaned up. So: as soon as there is one virtual method, the destructor is virtual too.

## Overloading and overriding side by side

| | Overloading | Overriding |
| Parameters | must be **different** | must be the **same** |
| Where | same class | parent and child |
| Who decides | the compiler | the object at run time |

In Java, `static`, `private` and `final` methods cannot be overridden.

## What to remember for interviews

- One call, everybody reacts in their own way.
- The vtable: one per class, a pointer in each object.
- Pointer or reference, otherwise slicing. And a virtual destructor.
