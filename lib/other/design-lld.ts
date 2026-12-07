// System Design chapters, part 5: low-level design (the machine-coding round). Chapters here start with `lld`; case chapters
// have titles starting "LLD: " and follow LLD_FRAME. Numbers come from LLD in design-calc.ts, never typed by hand.
import type { Chapter } from "./types.ts";
import { LLD } from "./design-calc.ts";

export const MORE_LLD: Chapter[] = [
  {
    id: "lldmethod",
    title: "How to run an LLD and machine-coding round",
    summary: `A low-level design round asks you to build a small system as real classes and run it, in ${LLD.roundLo} to ${LLD.roundHi} minutes. It is not a drawing exercise: the interviewer wants working code, a clean split of responsibilities, and a design that survives the next requirement they throw at you.`,
    points: [
      "**What it is:** a design round (HLD) is about servers, storage and scale. An LLD round is about one process: the classes, their methods and how they talk. You write code, run it, and then extend it.",
      `**The first ${LLD.clarify} minutes decide the round:** ask what is in scope, what is out (no UI, no database unless told), and what must work. Write the use cases on the screen. Most failed rounds start coding the wrong problem.`,
      "**Entities from nouns, behaviour from verbs:** underline the nouns in the requirements (Vehicle, Slot, Ticket) and make them classes. The verbs (park, unpark, pay) become methods on the class that owns the data they need.",
      "**Interfaces where the rule can change:** pricing, payment mode, slot choice and notification are the usual parts that change. Put each behind an interface so a new rule is a new class, not an edit in an if-else.",
      "**Concurrency is a requirement, not a bonus:** ask who calls this at the same time. If two users can book the last seat, say which lock or atomic step prevents the double booking.",
      "**Test with a main:** finish with a small `main` that runs the main flow, one failure and one edge case, and prints what happens. Running code is what separates a pass from a diagram.",
    ],
    diagram: `flowchart TB
  A["Requirements and use cases"] --> B["Entities from nouns"]
  B --> C["Relationships and interfaces"]
  C --> D["Patterns where rules change"]
  D --> E["Concurrency on shared state"]
  E --> F["Main that runs the flow"]:::ok`,
    caption: "The order to work in. Each step is a short pass, and you can say it out loud so the interviewer follows.",
    table: { head: ["Graded on", "Looks good", "Looks bad"], rows: [
      ["Runnable code", "compiles, a main shows the flow", "half a design, nothing runs"],
      ["Separation of concerns", "each class has one job", "one huge Manager class"],
      ["Extensibility", "a new rule is a new class", "an if-else edited for every change"],
      ["Naming", "the nouns of the problem", "Data, Helper, Util, Process"],
    ] },
    cards: [
      { id: "lld-vs-hld", q: "How is an LLD round different from a system design (HLD) round?", a: "HLD is about the whole system: load balancers, databases, caches, and what happens at a million users. LLD is about the code inside one service: which classes exist, what each one owns and how they call each other. In HLD you draw boxes and justify numbers. In LLD you write classes, run them, and justify why a responsibility sits where it does.\n\nA good LLD answer still mentions scale in one line (\"this is in memory, a real one would persist to a database\") and then stays in the code.", trap: "Drawing servers and queues in an LLD round. The interviewer asked for classes, so a database box instead of a Repository interface answers a different question." },
      { id: "first-15-min", q: `What do you do in the first ${LLD.clarify} minutes?`, a: `Do not write code yet. Ask what is in scope, which operations must work, and what can be left out (payments, UI, persistence). Write the use cases as a short list on the screen, then list the nouns and the questions that change the design: can two people do this at once, is there a limit, what happens on failure.\n\nThat list is your contract. When the interviewer adds a requirement later, you can point to it and say whether it changes the design or only adds a class.`, trap: "Starting to code in the first minute. Ten minutes later you find the problem needed multiple levels or concurrent users, and the structure cannot take it." },
      { id: "over-pattern", q: "Should I use as many design patterns as I can?", a: "No. A pattern is a name for a fix to a problem you already have. Use Strategy when a rule really has several versions, Factory when the caller should not know the concrete class, Observer when many parts must react to one event. If a class has one implementation and no reason to change, a plain class is better.\n\nSay the reason out loud each time: \"payment mode will change, so it is an interface\". An interviewer hears judgement, not a memorised list.", trap: "Forcing Singleton, Factory and Observer into a parking lot because they are on the syllabus. Unneeded layers make the code longer and show you cannot tell a problem from a pattern." },
      { id: "test-main", q: "Why end with a main that runs the flow?", a: `Because the round asks for working code. A short main proves the classes fit together: create the objects, run the main flow, then one failure (a full lot, a declined payment) and one edge case. Print what happens so the interviewer can read the result without reading the code.\n\nKeep the last ${LLD.extend} minutes free for it, since the interviewer will usually ask you to run it and then extend it.`, trap: "Ending with a class diagram and \"it should work\". If it does not run, you cannot show that the design handles even the first use case." },
      { id: "extend-ask", q: "The interviewer adds a requirement at the end. What do you do?", a: "Say which class changes before you touch the keyboard. If the design held, the answer is \"a new class that implements the existing interface, plus one line where it is created\". That is the open/closed idea in practice: you add code, you do not edit working code.\n\nIf the change really hits many classes, say so honestly and name what you would restructure. Showing that you see the cost is better than hiding it.", trap: "Patching the new rule into the old method with another if-else. It works once, but it proves the design was not extensible." },
    ],
  },
  {
    id: "lldpatterns",
    title: "The patterns you will actually use",
    summary: "Out of the many named patterns, a machine-coding round needs a handful: Strategy, Factory, Singleton, Observer, State, Builder, Decorator and Command. Know what problem each solves, the one-line way it shows up in an LLD problem, and the mistake that goes with it.",
    points: [
      "**Strategy:** put each version of a rule behind one interface and pass it in. LLD use: payment mode, pricing rule, slot choice, ride matching.",
      "**Factory:** one place decides which concrete class to create from a name or a type, so callers never write `new` on a concrete class. LLD use: build the right payment mode, vehicle or notifier.",
      "**Singleton:** exactly one instance, created lazily and safely. LLD use: a registry, a config or the parking lot itself. It is global state, so use it sparingly.",
      "**Observer:** many listeners react when one object changes, without it knowing who they are. LLD use: notify users when a seat frees, a ride is matched or an order ships.",
      "**State:** an object changes behaviour with its state, each state a class. LLD use: a vending machine, an elevator, an order that moves from placed to shipped.",
      "**Builder:** build an object with many optional fields step by step. LLD use: a search filter, a request, a pizza with toppings.",
      "**Decorator:** wrap an object to add behaviour while keeping its interface. LLD use: add toppings and taxes to a price, or logging to a service.",
      "**Command:** turn an action into an object so it can be queued, logged or undone. LLD use: undo in an editor, a job queue, a remote control.",
    ],
    diagram: `classDiagram
  class PaymentMode {
    <<interface>>
    +pay(rupees) String
  }
  class Upi
  class Card
  class Wallet
  class PaymentFactory {
    +of(name) PaymentMode
  }
  PaymentMode <|.. Upi
  PaymentMode <|.. Card
  PaymentMode <|.. Wallet
  PaymentFactory ..> PaymentMode : creates`,
    caption: "Strategy plus Factory: checkout depends only on PaymentMode, and the factory is the one place that knows the concrete classes.",
    table: { head: ["Pattern", "Problem it solves", "One-line LLD use"], rows: [
      ["Strategy", "a rule has several versions", "payment mode, pricing"],
      ["Factory", "caller should not name the concrete class", "create a payment mode from a string"],
      ["Singleton", "exactly one shared instance", "registry, config"],
      ["Observer", "many react to one change", "notify on seat free"],
      ["State", "behaviour depends on state", "vending machine, order status"],
      ["Builder", "many optional fields", "search filter"],
      ["Decorator", "add behaviour by wrapping", "toppings, taxes"],
      ["Command", "an action as an object", "undo, job queue"],
    ] },
    code: {
      file: "Strategy plus Factory: payment modes",
      java: `public class Payments {
    interface PaymentMode { String pay(int rupees); }

    static class Upi implements PaymentMode {
        public String pay(int rupees) { return "UPI paid " + rupees; }
    }
    static class Card implements PaymentMode {
        public String pay(int rupees) { return "Card paid " + rupees + " (fee " + rupees / 50 + ")"; }
    }
    static class Wallet implements PaymentMode {
        private int balance = 500;
        public String pay(int rupees) {
            if (rupees > balance) return "Wallet declined " + rupees;
            balance -= rupees;
            return "Wallet paid " + rupees + " (left " + balance + ")";
        }
    }

    static class PaymentFactory {                          // the only place that names the concrete classes
        static PaymentMode of(String name) {
            switch (name) {
                case "upi": return new Upi();
                case "card": return new Card();
                case "wallet": return new Wallet();
                default: throw new IllegalArgumentException("unknown mode " + name);
            }
        }
    }

    public static void main(String[] args) {
        PaymentMode wallet = PaymentFactory.of("wallet");
        System.out.println(PaymentFactory.of("upi").pay(200));
        System.out.println(PaymentFactory.of("card").pay(1000));
        System.out.println(wallet.pay(300));
        System.out.println(wallet.pay(300));               // declined: each strategy owns its own rule
    }
}`,
      cpp: `#include <iostream>
#include <memory>
#include <stdexcept>
#include <string>

struct PaymentMode {
    virtual ~PaymentMode() = default;
    virtual std::string pay(int rupees) = 0;
};

struct Upi : PaymentMode {
    std::string pay(int rupees) override { return "UPI paid " + std::to_string(rupees); }
};
struct Card : PaymentMode {
    std::string pay(int rupees) override { return "Card paid " + std::to_string(rupees) + " (fee " + std::to_string(rupees / 50) + ")"; }
};
struct Wallet : PaymentMode {
    int balance = 500;
    std::string pay(int rupees) override {
        if (rupees > balance) return "Wallet declined " + std::to_string(rupees);
        balance -= rupees;
        return "Wallet paid " + std::to_string(rupees) + " (left " + std::to_string(balance) + ")";
    }
};

// the only place that names the concrete classes
std::unique_ptr<PaymentMode> makePayment(const std::string& name) {
    if (name == "upi") return std::make_unique<Upi>();
    if (name == "card") return std::make_unique<Card>();
    if (name == "wallet") return std::make_unique<Wallet>();
    throw std::invalid_argument("unknown mode " + name);
}

int main() {
    auto wallet = makePayment("wallet");
    std::cout << makePayment("upi")->pay(200) << "\\n";
    std::cout << makePayment("card")->pay(1000) << "\\n";
    std::cout << wallet->pay(300) << "\\n";
    std::cout << wallet->pay(300) << "\\n";          // declined: each strategy owns its own rule
}`,
    },
    cards: [
      { id: "strategy", q: "What is the Strategy pattern and where would you use it?", a: "Strategy puts each version of a rule in its own class behind one interface, and the caller gets the one it needs. Checkout calls `mode.pay(amount)` and does not know if it is UPI, card or wallet. Adding net banking is a new class, and checkout is not edited.\n\nUse it for payment modes, pricing and discount rules, slot allocation and ride matching: any place the rule is likely to change or have several versions.", trap: "Using Strategy when there is one rule and no sign of another. Then it is just an interface with one implementation and extra files." },
      { id: "factory", q: "Why add a Factory next to Strategy?", a: "Strategy lets you swap behaviour, but something still has to choose which class to create. The factory is that one place: `PaymentFactory.of(\"upi\")` returns a `PaymentMode`, and the rest of the code never writes `new Upi()`. A new mode touches the factory and its own class, nothing else.\n\nThe program above shows both together.", trap: "Scattering `new Upi()` and `new Card()` through checkout code, and then adding a switch on the mode string in five places." },
      { id: "singleton", q: "How do you write a thread-safe Singleton in Java and C++?", a: "In C++ use a function-local static: `static Registry instance;` inside `get()`. Since C++11 the compiler guarantees it is initialised exactly once even if many threads arrive together, so you write no lock.\n\nIn Java the common way is double-checked locking: check the field, take the lock, check again, then create. The field must be `volatile`. Without it, the JVM may let another thread see the reference before the constructor has finished, and that thread would use a half-built object. (A static holder class is the simpler alternative.)", trap: "Double-checked locking without `volatile`, or a plain `if (instance == null) instance = new ...` with no lock. Both can create two instances or expose a half-built one under threads.", code: {
        file: "Thread-safe Singleton",
        java: `public class Registry {
    private static volatile Registry instance;             // volatile: no thread sees a half-built object
    private Registry() {}
    static Registry get() {
        if (instance == null) {                            // first check, no lock
            synchronized (Registry.class) {
                if (instance == null) instance = new Registry();   // second check, under the lock
            }
        }
        return instance;
    }

    public static void main(String[] args) {
        System.out.println(get() == get());                // true
    }
}`,
        cpp: `#include <iostream>

class Registry {
    Registry() = default;
public:
    Registry(const Registry&) = delete;
    Registry& operator=(const Registry&) = delete;
    static Registry& get() {
        static Registry instance;                          // initialised once, thread-safe since C++11
        return instance;
    }
};

int main() {
    std::cout << std::boolalpha << (&Registry::get() == &Registry::get()) << "\\n";   // true
}`,
      } },
      { id: "observer", q: "When do you use Observer?", a: "When one change must reach many parts, and the source should not know who they are. A seat becomes free, and the waiting-list notifier, the email sender and the app badge all react. The subject keeps a list of observers and calls `update(event)` on each. Adding a new listener does not touch the subject.\n\nIn LLD it is the answer to \"notify the user when...\".", trap: "Notifying inside the same call while holding a lock, so a slow listener blocks everyone. Also forgetting to remove observers, which leaks them." },
      { id: "state", q: "When is State better than an if-else on a status field?", a: "When behaviour changes with status and the rules differ per status. A vending machine in the idle state accepts a coin; in the dispensing state it ignores one. Make each state a class with the same methods, and the machine hands each call to its current state, which also decides the next state.\n\nThen a new state is a new class, and the illegal moves (dispense with no coin) live in one place instead of being checked all over the code.", trap: "A giant switch on a status enum copied into every method. Each new status then means editing all of them, and one forgotten case is a bug." },
      { id: "builder", q: "What does the Builder pattern fix?", a: "Objects with many optional fields. Instead of a constructor with eight parameters, many of them null, you write `new Filter.Builder().city(\"Pune\").maxPrice(500).build()`. Each call names what it sets, and `build()` checks the combination is valid and returns an object that cannot change afterwards.\n\nUse it for search filters, requests and configuration. For three fields, a plain constructor is fine.", trap: "Using a builder for a class with two required fields. Also letting build() return an object that is still half-valid." },
      { id: "decorator", q: "How does Decorator differ from inheritance?", a: "Decorator adds behaviour by wrapping an object that has the same interface, at run time and in any combination. A `Coffee` wrapped in `Milk` wrapped in `Sugar` still looks like a `Coffee`, and its `cost()` adds each layer. Inheritance would need a class for every combination (MilkSugarCoffee, MilkCoffee, and so on).\n\nUse it for toppings, taxes, logging and caching around a service.", trap: "Building a subclass for every combination of extras. The number of classes multiplies with every new option." },
      { id: "command", q: "What is the Command pattern used for?", a: "It turns an action into an object with an `execute()` method, and often `undo()`. Because the action is now a value, you can put it in a queue, log it, retry it or push it on an undo stack. A text editor stores each edit as a command, and undo pops the stack and calls `undo()`.\n\nIt also separates who asks for the action from who does it, which suits job queues and remote controls.", trap: "Writing undo that only reverses the last visible effect and ignores state the command changed, so undo then redo gives a different result." },
    ],
  },
];
