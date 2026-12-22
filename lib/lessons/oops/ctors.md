You buy a new phone. Before you hold it in your hands, somebody has put in the battery, installed the system and checked it. A phone without a battery never leaves the factory. In a class, this is the job of the **constructor**: no object is born half finished.

## Birth and death

```cpp
class Phone {
    string owner;
public:
    Phone(string o) : owner(o) { cout << "born: " << owner << "\n"; }
    ~Phone() { cout << "gone: " << owner << "\n"; }
};

int main() {
    Phone a("Asha");
    {
        Phone b("Ravi");
    }
    cout << "end of main\n";
}
```
```out
born: Asha
born: Ravi
gone: Ravi
end of main
gone: Asha
```

| Line | What happens |
| `Phone(string o)` | constructor: same name as the class, no return type |
| `: owner(o)` | fill the field directly at birth |
| `~Phone()` | destructor: is called by itself at the end |
| the inner `}` | Ravi's phone dies here, before the end of main |

!flow

In Java there is no destructor. The **garbage collector** fetches objects that nobody knows any more, some time later. So for files and connections you use `try-with-resources`, which closes them for sure.

## The big trap: copying

A class has a pointer. Now you write `b = a`. What is copied?

:::
#### Shallow copy
Only the **address** is copied. Two people have a key to the same flat. If one repaints it, the other sees it too.
#### Deep copy
A **new flat** with the same furniture. From now on each is on its own.
:::

If you say nothing, C++ copies shallow. Then two objects point to the same memory, and in the end both want to delete it. The second `delete` crashes.

!diagram

Here it is done right:

```cpp
class Box {
    int* data;
public:
    Box(int v) : data(new int(v)) {}
    Box(const Box& other) : data(new int(*other.data)) {}
    Box& operator=(const Box& other) { *data = *other.data; return *this; }
    ~Box() { delete data; }
    void set(int v) { *data = v; }
    int get() const { return *data; }
};

int main() {
    Box a(5);
    Box b = a;
    b.set(9);
    cout << a.get() << " " << b.get() << "\n";
}
```
```out
5 9
```

The copy constructor asks for **new** memory and puts the value in. So a stays at 5 when b becomes 9.

### The rule of three

> If you need one of destructor, copy constructor or copy assignment, you need all three.

Why? If you must clean up yourself, you own something. And if you own something, the normal copying is wrong. Since C++11 there are two more for moving, hence the **rule of five**.

The best way is the rule of **zero**: use `vector`, `string` and `unique_ptr`. They do it all for you.

?? A class has only a vector<int> as a field. Do you need your own copy constructor?
* No, vector copies itself deeply
- Yes, always
- Yes, because vector uses the heap
= vector owns its memory and knows how to copy it. You have nothing to do.

## RAII: the best trick in C++

Get something in the constructor, give it back in the destructor. A file, a lock, memory. As the destructor always runs, even in case of an exception, you can never forget it.

It is like a hotel room where the light goes out by itself when you leave.

## Order in a family

- **Birth**: parent first, then child. The foundation before the roof.
- **Death**: the other way round. Roof first.

And one more: a class with children needs a **virtual destructor**. Otherwise, `delete` through a parent pointer cleans up only the parent's part. The child's memory is lost ([[polymorphism]]).

## What to remember for interviews

- Constructor: no object is half finished. Destructor: cleans up by itself.
- Shallow: same address. Deep: own copy.
- Rule of three, better the rule of zero.
