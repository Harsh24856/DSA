A drawer in which everything lies: scissors, batteries, old keys, a sandwich. It works, until you look for something. **SOLID** are five rules for a tidy house. Each one is a simple idea. Only the names sound difficult.

## The five in one table

| Letter | Name | In plain words |
| **S** | Single responsibility | one class, one job |
| **O** | Open/closed | add new things without touching old code |
| **L** | Liskov substitution | a child must be able to stand in for the parent |
| **I** | Interface segregation | several small contracts instead of one huge one |
| **D** | Dependency inversion | depend on the socket, not on the power station |

!diagram

## S: one job

A class `User` that stores the name, writes to the database **and** sends emails. If the email text changes, you touch the User. If the database changes, too. Three reasons to change, so three classes: User, UserRepository, Mailer.

Test: describe the class in one sentence. Do you need the word "and"? Then split it.

## O: extend without changing

```text
if (type == "circle") ... else if (type == "square") ...
```

With every new shape you must open this place again, and you may break something. Better: every shape knows its own area ([[abstraction]]). A new shape is a new class. The old code stays closed.

## L: the child stands in

If a function works with the parent, it must also work with the child. Sounds obvious, but look:

```cpp
class Rectangle {
protected:
    int w = 0, h = 0;
public:
    virtual void setWidth(int x) { w = x; }
    virtual void setHeight(int x) { h = x; }
    int area() const { return w * h; }
    virtual ~Rectangle() {}
};
class Square : public Rectangle {
public:
    void setWidth(int x) override { w = h = x; }
    void setHeight(int x) override { w = h = x; }
};

int areaOf(Rectangle& r) {
    r.setWidth(5);
    r.setHeight(4);
    return r.area();
}

int main() {
    Rectangle r;
    Square s;
    cout << areaOf(r) << " " << areaOf(s) << "\n";
}
```
```out
20 16
```

Everybody expects 5 × 4 = 20. The square gives 4 × 4 = 16, because it always changes both sides. In mathematics a square is a rectangle. In code it breaks the promise.

> A child may do more, but it must not break a promise of the parent.

## I: small contracts

An interface `Machine` with print, scan and fax. Your simple printer must now also write a `fax()` that only throws an error. Better three small ones: Printer, Scanner, Fax. Each class signs only what it can do.

## D: depend on the contract

```cpp
class Sender { public: virtual void send(string text) = 0; virtual ~Sender() {} };
class Email : public Sender { public: void send(string t) override { cout << "email: " << t << "\n"; } };
class Sms : public Sender { public: void send(string t) override { cout << "sms: " << t << "\n"; } };

class Shop {
    Sender& sender;
public:
    Shop(Sender& s) : sender(s) {}
    void sell(string item) { sender.send("sold " + item); }
};

int main() {
    Email e;
    Sms s;
    Shop(e).sell("pen");
    Shop(s).sell("book");
}
```
```out
email: sold pen
sms: sold book
```

The shop does not know Email or Sms. It knows only `Sender`, and gets the right one **from outside**. This is called **dependency injection**. In a test you simply give it a fake one.

!flow

?? OrderService writes `new MySqlDatabase()` in its constructor. Which rule does it break?
* D, it depends on a concrete class
- L, the child breaks a promise
- I, the interface is too big
= It cannot be tested without MySQL, and it cannot be exchanged. Give it an interface from outside.

## Four patterns to know

| Pattern | Problem | Picture |
| **Singleton** | there must be only one | the one principal of a school |
| **Factory** | who decides which class is created? | you order "a pizza", the kitchen decides how |
| **Observer** | many want to know when something happens | subscribing to a channel |
| **Strategy** | exchange the way of doing something | by car, by train or on foot |

Do not overdo it. A pattern is a medicine: only if there is a disease.

## What to remember for interviews

- One job, extend instead of changing, keep promises, small contracts, depend on interfaces.
- The square is the example for L.
- Know four patterns with one example each.
