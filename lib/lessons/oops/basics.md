You want to bake cookies. You have a **cutter** in the form of a star. The cutter itself you cannot eat. But with it you can cut out as many stars as you like, and each one can get its own icing. The cutter is a **class**. The cookies are **objects**.

## Class and object

```cpp
class Dog {
public:
    string name;
    int age = 0;
    void bark() { cout << name << " says woof\n"; }
};

int main() {
    Dog a, b;
    a.name = "Bruno";
    b.name = "Tara";
    a.age = 3;
    a.bark();
    b.bark();
    cout << a.age << " " << b.age << "\n";
}
```
```out
Bruno says woof
Tara says woof
3 0
```

| Line | What it means |
| `class Dog` | the cutter: what does every dog have, what can it do? |
| `string name` | a **field**: what it knows (state) |
| `void bark()` | a **method**: what it can do (behaviour) |
| `Dog a, b` | two cookies |
| `a.age = 3` | only a gets older, b stays at 0 |

The last output line is the important one. Each object has its **own** data. The code of `bark` exists only once, and the object that calls it says whose name is used.

!flow

## Why do we do this at all?

Without classes you have data here and functions there. Everybody can change everything. In a small program that is fine. With 100,000 lines nobody knows any more who changed the balance.

With classes you put the data and the functions that may touch it **into one box**. If the balance is wrong, you look into one box.

## The four pillars

Every interviewer asks for them. Learn each with one picture:

| Pillar | In one sentence | Picture |
| **Encapsulation** | the data is protected in the box | a vending machine: buttons outside, money inside |
| **Abstraction** | show what, hide how | you drive a car without knowing the engine |
| **Inheritance** | take over from the parent and add something | a dog is an animal |
| **Polymorphism** | same command, everyone does it their own way | "Make a sound!" The dog barks, the cat meows |

!diagram

> Hide the data, hide the details, reuse, and let everybody react in their own way.

The first two are often confused. Encapsulation is about **protecting** the data. Abstraction is about making it **simple** for the user. The vending machine does both: you cannot reach the money, and you do not have to know how it works.

Each has its own lesson: [[encapsulation]], [[abstraction]], [[inheritance]], [[polymorphism]].

?? You press the brake pedal and do not care if the car has disc or drum brakes. Which pillar is it?
* Abstraction
- Inheritance
- Encapsulation
= You see what it does, not how. Encapsulation would be that you cannot reach the brake fluid by accident.

## Does a class need memory?

The class itself needs no memory for its fields. Only when an object is created, there is space for its fields. A plan of a house takes up no land.

In Java `new Dog()` creates the object on the heap, and your variable is only a note with the address. In C++ `Dog a;` puts the whole dog directly on the stack.

## What to remember for interviews

- Class: the cutter. Object: the cookie, with its own data.
- Fields are what it knows, methods what it can do.
- Four pillars, each with one example of your own.
