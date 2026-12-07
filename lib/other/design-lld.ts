// System Design chapters, part 5: low-level design (the machine-coding round). Chapters here start with `lld`; case chapters
// have titles starting "LLD: " and follow LLD_FRAME. Numbers come from LLD in design-calc.ts, never typed by hand.
import type { Chapter } from "./types.ts";
import { bestCoinCount, greedyCoins, LLD, PARKING, parkingFee, VENDING, vendingChange } from "./design-calc.ts";

const parkHours = Math.ceil(PARKING.stayMin / 60), parkFee = parkingFee(PARKING.rateMedium, PARKING.stayMin);
const vChange = vendingChange().amount, vCoinList = vendingChange().coins, vCoins = vCoinList.join("+");
const hardGreedy = greedyCoins(VENDING.hardAmount, VENDING.hard), hardBest = bestCoinCount(VENDING.hardAmount, VENDING.hard);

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
  {
    id: "lldparking",
    title: "LLD: Parking lot",
    summary: `Design a parking lot with floors, spots of different sizes, a ticket on entry and a fee on exit. The parts that change are how the fee is worked out and which spot a vehicle gets, so each goes behind an interface. The shared state is the spots of a floor, so each floor gets its own lock.`,
    points: [
      "**Requirements to confirm:** how many floors, which vehicle sizes, how the fee is charged (per started hour, by size), what happens when the lot is full, and whether entries and exits come at the same time. Say that payment and gates are out of scope.",
      "**Entities:** `ParkingLot` owns `Floor`s, a floor owns `Spot`s, a `Spot` has a size and may hold a vehicle, a `Ticket` links a vehicle to its spot and entry time. `FeeStrategy` is the interface for pricing.",
      "**Nearest free spot:** walk the floors from the entrance and take the first free spot that fits (a bike may use a small spot, a car needs a medium one). Within a floor the small spot is checked first, so a bike does not waste a medium spot there. Across floors the nearest floor wins.",
      "**Fee is a Strategy:** `FeeStrategy.fee(size, minutes)` hides the pricing rule. Weekend or per-day pricing is a new class, and `ParkingLot` is not edited.",
      "**Concurrency:** two cars can arrive together and both see the same spot free. Taking a spot is check-then-set, so it must run under the lock of that floor. Different floors do not block each other.",
    ],
    diagram: `classDiagram
  class ParkingLot {
    +park(plate, size, nowMin) Ticket
    +unpark(ticketId, nowMin) int
  }
  class Floor {
    -lock
    +take(size) Spot
  }
  class FeeStrategy {
    <<interface>>
    +fee(size, minutes) int
  }
  class HourlyFee
  ParkingLot --> Floor : many
  ParkingLot --> FeeStrategy
  FeeStrategy <|.. HourlyFee`,
    caption: "The lot owns floors and a fee strategy. Each floor guards its own spots with its own lock.",
    table: { head: ["Class", "Owns", "Why it is a class"], rows: [
      ["ParkingLot", "floors, open tickets, a FeeStrategy", "the entry point: park and unpark"],
      ["Floor", "spots and one lock", "the unit that is locked, so floors run in parallel"],
      ["Spot", "id, size, taken", "knows if a vehicle of a size fits"],
      ["Ticket", "id, plate, spot, entry time", "proof of entry, needed to compute the fee"],
      ["FeeStrategy", "nothing, only the rule", "pricing changes, so it sits behind an interface"],
    ] },
    code: {
      file: "Parking lot: floors, spots, tickets and a fee strategy",
      java: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.ReentrantLock;

public class ParkingLotDemo {
    enum Size { SMALL, MEDIUM }

    interface FeeStrategy { int fee(Size size, int minutes); }

    static class HourlyFee implements FeeStrategy {              // billed by the started hour
        private final Map<Size, Integer> rate;
        HourlyFee(Map<Size, Integer> rate) { this.rate = rate; }
        public int fee(Size size, int minutes) { return (minutes + 59) / 60 * rate.get(size); }
    }

    static class Spot {
        final String id; final Size size; boolean taken;
        Spot(String id, Size size) { this.id = id; this.size = size; }
    }

    static class Floor {
        final List<Spot> spots = new ArrayList<>();
        final ReentrantLock lock = new ReentrantLock();          // one lock per floor guards its spots
        Floor(int no) {
            spots.add(new Spot("F" + no + "-0", Size.SMALL));
            spots.add(new Spot("F" + no + "-1", Size.MEDIUM));
        }
        Spot take(Size need) {
            lock.lock();
            try {
                for (Spot s : spots)                             // check and set under the same lock
                    if (!s.taken && s.size.ordinal() >= need.ordinal()) { s.taken = true; return s; }
                return null;
            } finally { lock.unlock(); }
        }
        void free(Spot s) { lock.lock(); try { s.taken = false; } finally { lock.unlock(); } }
        int freeCount() {
            lock.lock();
            try { int n = 0; for (Spot s : spots) if (!s.taken) n++; return n; } finally { lock.unlock(); }
        }
    }

    static class Ticket {
        final String id, plate; final Size size; final Spot spot; final Floor floor; final int inMin;
        Ticket(String id, String plate, Size size, Spot spot, Floor floor, int inMin) {
            this.id = id; this.plate = plate; this.size = size; this.spot = spot; this.floor = floor; this.inMin = inMin;
        }
    }

    static class ParkingLot {
        private final List<Floor> floors = new ArrayList<>();
        private final Map<String, Ticket> open = new ConcurrentHashMap<>();
        private final AtomicInteger next = new AtomicInteger(1);
        private final FeeStrategy fees;
        ParkingLot(int floorCount, FeeStrategy fees) {
            for (int i = 0; i < floorCount; i++) floors.add(new Floor(i));
            this.fees = fees;
        }
        Ticket park(String plate, Size size, int nowMin) {
            for (Floor f : floors) {                             // nearest floor first
                Spot s = f.take(size);
                if (s != null) {
                    Ticket t = new Ticket("T" + next.getAndIncrement(), plate, size, s, f, nowMin);
                    open.put(t.id, t);
                    return t;
                }
            }
            return null;                                         // lot is full
        }
        int unpark(String ticketId, int nowMin) {
            Ticket t = open.remove(ticketId);
            if (t == null) throw new IllegalArgumentException("unknown ticket " + ticketId);
            t.floor.free(t.spot);
            return fees.fee(t.size, nowMin - t.inMin);
        }
        int freeSpots() { int n = 0; for (Floor f : floors) n += f.freeCount(); return n; }
    }

    public static void main(String[] args) {
        Map<Size, Integer> rate = new EnumMap<>(Size.class);
        rate.put(Size.SMALL, ${PARKING.rateSmall});
        rate.put(Size.MEDIUM, ${PARKING.rateMedium});
        ParkingLot lot = new ParkingLot(${PARKING.floors}, new HourlyFee(rate));
        Ticket bike = lot.park("BIKE-1", Size.SMALL, ${PARKING.inMin});
        Ticket car1 = lot.park("CAR-1", Size.MEDIUM, ${PARKING.inMin});
        Ticket car2 = lot.park("CAR-2", Size.MEDIUM, ${PARKING.inMin});
        for (Ticket t : List.of(bike, car1, car2))
            System.out.println(t.id + " " + t.plate + " parked at " + t.spot.id);
        int fee = lot.unpark(car1.id, ${PARKING.inMin + PARKING.stayMin});
        System.out.println(car1.plate + " left " + car1.spot.id + " after ${PARKING.stayMin} min, fee " + fee);
        System.out.println("free spots: " + lot.freeSpots());
    }
}`,
      cpp: `#include <iostream>
#include <map>
#include <memory>
#include <mutex>
#include <optional>
#include <stdexcept>
#include <string>
#include <vector>

enum class Size { Small, Medium };

struct FeeStrategy {
    virtual ~FeeStrategy() = default;
    virtual int fee(Size size, int minutes) const = 0;
};

struct HourlyFee : FeeStrategy {                                 // billed by the started hour
    std::map<Size, int> rate;
    explicit HourlyFee(std::map<Size, int> r) : rate(std::move(r)) {}
    int fee(Size size, int minutes) const override { return (minutes + 59) / 60 * rate.at(size); }
};

struct Spot {
    std::string id; Size size; bool taken = false;
    Spot(std::string i, Size s) : id(std::move(i)), size(s) {}
};

struct Floor {
    std::vector<Spot> spots;
    std::mutex lock;                                             // one lock per floor guards its spots
    explicit Floor(int no) {
        spots.emplace_back("F" + std::to_string(no) + "-0", Size::Small);
        spots.emplace_back("F" + std::to_string(no) + "-1", Size::Medium);
    }
    Spot* take(Size need) {
        std::lock_guard<std::mutex> g(lock);
        for (auto& s : spots)                                    // check and set under the same lock
            if (!s.taken && static_cast<int>(s.size) >= static_cast<int>(need)) { s.taken = true; return &s; }
        return nullptr;
    }
    void release(Spot* s) { std::lock_guard<std::mutex> g(lock); s->taken = false; }
    int freeCount() {
        std::lock_guard<std::mutex> g(lock);
        int n = 0;
        for (auto& s : spots) if (!s.taken) n++;
        return n;
    }
};

struct Ticket {
    std::string id, plate; Size size{}; Spot* spot = nullptr; Floor* floor = nullptr; int inMin = 0;
};

class ParkingLot {
    std::vector<std::unique_ptr<Floor>> floors;
    std::map<std::string, Ticket> open;
    std::mutex openLock;                                         // guards the ticket map and the counter
    int next = 1;
    std::unique_ptr<FeeStrategy> fees;
public:
    ParkingLot(int floorCount, std::unique_ptr<FeeStrategy> f) : fees(std::move(f)) {
        for (int i = 0; i < floorCount; i++) floors.push_back(std::make_unique<Floor>(i));
    }
    std::optional<Ticket> park(const std::string& plate, Size size, int nowMin) {
        for (auto& f : floors) {                                 // nearest floor first
            Spot* s = f->take(size);
            if (s) {
                std::lock_guard<std::mutex> g(openLock);
                std::string id = "T" + std::to_string(next++);
                Ticket t{id, plate, size, s, f.get(), nowMin};
                open[id] = t;
                return t;                                        // by value: the map entry may be erased by another thread
            }
        }
        return std::nullopt;                                     // lot is full
    }
    int unpark(const std::string& ticketId, int nowMin) {
        Ticket t;
        {
            std::lock_guard<std::mutex> g(openLock);
            auto it = open.find(ticketId);
            if (it == open.end()) throw std::invalid_argument("unknown ticket " + ticketId);
            t = it->second;
            open.erase(it);
        }
        t.floor->release(t.spot);
        return fees->fee(t.size, nowMin - t.inMin);
    }
    int freeSpots() { int n = 0; for (auto& f : floors) n += f->freeCount(); return n; }
};

int main() {
    ParkingLot lot(${PARKING.floors}, std::make_unique<HourlyFee>(std::map<Size, int>{{Size::Small, ${PARKING.rateSmall}}, {Size::Medium, ${PARKING.rateMedium}}}));
    Ticket bike = *lot.park("BIKE-1", Size::Small, ${PARKING.inMin});
    Ticket car1 = *lot.park("CAR-1", Size::Medium, ${PARKING.inMin});
    Ticket car2 = *lot.park("CAR-2", Size::Medium, ${PARKING.inMin});
    for (const Ticket& t : {bike, car1, car2})
        std::cout << t.id << " " << t.plate << " parked at " << t.spot->id << "\\n";
    std::string spotOfCar1 = car1.spot->id;
    int fee = lot.unpark(car1.id, ${PARKING.inMin + PARKING.stayMin});
    std::cout << car1.plate << " left " << spotOfCar1 << " after ${PARKING.stayMin} min, fee " << fee << "\\n";
    std::cout << "free spots: " << lot.freeSpots() << "\\n";
}`,
    },
    cards: [
      { id: "fee-strategy", q: "How do you design the fee so a new pricing rule is easy?", a: `Put it behind \`FeeStrategy.fee(size, minutes)\`. The lot holds one strategy and calls it on exit, and never knows how the number is made. In the program a ${PARKING.stayMin} minute stay is billed as ${parkHours} started hours, and at ${PARKING.rateMedium} rupees an hour for a car the fee is ${parkFee}. A bike at ${PARKING.rateSmall} an hour would pay ${parkingFee(PARKING.rateSmall, PARKING.stayMin)} for the same stay.\n\nA new rule is a new class that implements the same interface, and the lot is not edited.`, trap: "Computing the fee inside `unpark` with an if-else on vehicle type. Every new rule then edits the lot, and the pricing cannot be tested alone." },
      { id: "nearest", q: "How do you pick the nearest free spot?", a: "Keep the floors in order from the entrance and ask each one for a free spot that fits, so the first answer is the nearest. A spot fits if its size is at least the vehicle's size. Because the spots of a floor are kept smallest first, a bike takes that floor's small spot and a car skips it. Across floors the nearest wins, so a bike can take a medium spot on floor 0 while floor 1 still has a small one. That is a fair choice, since walking distance matters to the driver more than the spot size. If medium spots run short, scan every floor for the exact size first.\n\nFor a big lot, keep a min-heap of free spots per size so the nearest comes out in O(log n) instead of a scan. For an interview lot of a few floors, the scan is fine, and you should say so.", trap: "Giving a bike a medium spot on a floor where a small one is free, because medium fits. Then cars arrive, the medium spots are gone, and the lot reports full while small spots sit empty." },
      { id: "concurrency", q: "Two cars arrive together and the last spot is free. What goes wrong and how do you prevent it?", a: "Taking a spot is check-then-set: look at `taken`, then set it. If two threads both see the spot free before either sets it, both get the same spot and two cars share it. That is the race.\n\nThe shared state is the `taken` flag of the spots on one floor, so each floor has its own lock, and `take` runs the check and the set while holding it. The second thread waits, then sees the spot taken and moves on to the next one. Different floors have different locks, so entries on different floors do not wait for each other. Tickets go into a `ConcurrentHashMap` and the ticket number comes from an `AtomicInteger`, so those need no floor lock.", trap: "One lock over the whole lot, which serialises every entry, or no lock because each method looks short. A check done outside the lock is useless, since another thread can take the spot after the check." },
      { id: "extend-ev", q: "Extend it: add EV charging spots.", a: "Add a `SpotType` (regular, EV) next to the size, and let a vehicle say if it needs charging. `Floor.take(size, needsEv)` then matches both. A regular car should not take an EV spot unless the lot is otherwise full, so scan regular spots first for it.\n\nCharging is billed separately, so add a `ChargeStrategy` next to `FeeStrategy`, or make the ticket total the sum of the parking fee and the charge. `ParkingLot` only gains the extra argument and the sum.", trap: "Adding an `isEv` boolean to every if-else in the lot. The right place is the spot match and one more strategy." },
      { id: "extend-fee", q: "Extend it: weekend pricing.", a: "This is the case the Strategy exists for. Write `WeekendFee implements FeeStrategy`, which looks at the day of the entry time and charges a higher rate, and pass it to the lot instead of `HourlyFee`. Nothing in `ParkingLot`, `Floor` or `Spot` changes.\n\nIf weekday and weekend both apply, build a `FeeStrategy` that holds the two and picks by day, or wrap one in a Decorator that adds a surcharge. The entry time is already on the ticket, so the strategy has what it needs.", trap: "Adding `if (isWeekend)` inside `HourlyFee` or `unpark`. That works once, but it is the edit the interviewer is checking you can avoid." },
    ],
  },
  {
    id: "lldvending",
    title: "LLD: Vending machine",
    summary: "Design a vending machine that takes coins, lets you pick an item, gives it out and returns change with the fewest coins. What the machine does with a coin or a button press depends on its state, so each state is a class (State pattern). The inventory and the coin box are plain data owned by the machine.",
    points: [
      "**Requirements to confirm:** which coins, whether the machine keeps its own coins for change, what to do when change cannot be made, whether one item is picked per purchase, and what happens when everything is sold out.",
      "**Entities:** `VendingMachine` (balance, coin box, inventory, current state), `Item` (name, price, stock) and a `State` interface with `Idle`, `HasMoney`, `Dispensing` and `SoldOut`.",
      "**State decides the move:** `insert` in `Idle` takes the coin and moves to `HasMoney`. `select` in `Idle` says insert money first. `SoldOut` gives the coin back. Each illegal move is handled in one place.",
      "**Change with the fewest coins:** take the largest coin that fits, again and again, limited by what the coin box holds. For coins like 10, 5, 2 and 1 this is exactly the fewest.",
      "**Check change before dispensing:** work out the change first. If the box cannot make it, refuse and keep the money, so the item is never given out without the change that is owed.",
    ],
    diagram: `classDiagram
  class VendingMachine {
    -balance
    -state
    +insert(coin)
    +select(code)
  }
  class State {
    <<interface>>
    +insert(machine, coin)
    +select(machine, code)
  }
  class Idle
  class HasMoney
  VendingMachine --> State
  State <|.. Idle
  State <|.. HasMoney`,
    caption: "The machine hands every call to its current state, and the state decides what happens and what the next state is. Dispensing and SoldOut are two more classes of the same shape.",
    table: { head: ["State", "insert coin", "select item"], rows: [
      ["Idle", "take it, go to HasMoney", "say insert money first"],
      ["HasMoney", "add to balance", "dispense if paid and change is possible, then Idle or SoldOut"],
      ["Dispensing", "ask to wait", "ask to wait"],
      ["SoldOut", "give the coin back", "say sold out"],
    ] },
    code: {
      file: "Vending machine: State pattern, inventory and fewest-coin change",
      java: `import java.util.*;

public class VendingDemo {
    static final int[] COINS = {${VENDING.coins.join(", ")}};          // largest first

    interface State {
        String name();
        void insert(Machine m, int coin);
        void select(Machine m, String code);
    }

    static class Item {
        final String name; final int price; int stock;
        Item(String name, int price, int stock) { this.name = name; this.price = price; this.stock = stock; }
    }

    static class Machine {
        final State idle = new Idle(), hasMoney = new HasMoney(), dispensing = new Dispensing(), soldOut = new SoldOut();
        State state = idle;
        int balance;
        final int[] box = {${VENDING.box.join(", ")}};                              // coins held, same order as COINS
        final Map<String, Item> items = new LinkedHashMap<>();

        // synchronized: state, balance and box change together, so two threads cannot spend one balance twice
        synchronized void insert(int coin) { state.insert(this, coin); }
        synchronized void select(String code) { state.select(this, code); }

        void take(int coin) {
            for (int i = 0; i < COINS.length; i++) if (COINS[i] == coin) box[i]++;
            balance += coin;
        }
        List<Integer> change(int amount) {                           // greedy: largest coin first, limited by the box
            List<Integer> out = new ArrayList<>();
            for (int i = 0; i < COINS.length; i++) {
                int n = Math.min(box[i], amount / COINS[i]);
                for (int k = 0; k < n; k++) out.add(COINS[i]);
                amount -= n * COINS[i];
            }
            return amount == 0 ? out : null;                         // null: the box cannot make this change
        }
        void dispense(Item item, List<Integer> change) {
            item.stock--;
            for (int c : change) for (int i = 0; i < COINS.length; i++) if (COINS[i] == c) box[i]--;
            balance = 0;
            StringBuilder sb = new StringBuilder();
            for (int c : change) sb.append(sb.length() == 0 ? "" : "+").append(c);
            System.out.println("dispensed " + item.name + ", change: " + (change.isEmpty() ? "none" : sb));
            boolean any = false;
            for (Item it : items.values()) if (it.stock > 0) any = true;
            state = any ? idle : soldOut;
        }
    }

    static class Idle implements State {
        public String name() { return "Idle"; }
        public void insert(Machine m, int coin) { m.take(coin); m.state = m.hasMoney; }
        public void select(Machine m, String code) { System.out.println("insert money first"); }
    }
    static class HasMoney implements State {
        public String name() { return "HasMoney"; }
        public void insert(Machine m, int coin) { m.take(coin); }
        public void select(Machine m, String code) {
            Item it = m.items.get(code);
            if (it == null || it.stock == 0) { System.out.println(code + " is empty"); return; }
            if (m.balance < it.price) { System.out.println("need " + (it.price - m.balance) + " more"); return; }
            List<Integer> change = m.change(m.balance - it.price);   // work out the change before giving anything out
            if (change == null) { System.out.println("no change, money kept for refund"); return; }
            m.state = m.dispensing;
            m.dispense(it, change);
        }
    }
    static class Dispensing implements State {                       // a real machine is here while the motor runs
        public String name() { return "Dispensing"; }
        public void insert(Machine m, int coin) { System.out.println("please wait"); }
        public void select(Machine m, String code) { System.out.println("please wait"); }
    }
    static class SoldOut implements State {
        public String name() { return "SoldOut"; }
        public void insert(Machine m, int coin) { System.out.println("sold out, coin " + coin + " returned"); }
        public void select(Machine m, String code) { System.out.println("sold out"); }
    }

    public static void main(String[] args) {
        Machine m = new Machine();
        m.items.put("A1", new Item("Chips", ${VENDING.chips}, 1));
        m.items.put("B1", new Item("Juice", ${VENDING.juice}, 1));
        ${VENDING.chipsIn.map((c) => `m.insert(${c});`).join(" ")} m.select("A1");                   // exact money, no change
        ${VENDING.juiceIn.map((c) => `m.insert(${c});`).join(" ")} m.select("B1");                  // change is due
        System.out.println("state: " + m.state.name());
    }
}`,
      cpp: `#include <algorithm>
#include <iostream>
#include <map>
#include <memory>
#include <mutex>
#include <optional>
#include <string>
#include <vector>

const int COINS[] = {${VENDING.coins.join(", ")}};                       // largest first
const int NCOINS = ${VENDING.coins.length};

struct Machine;
struct State {
    virtual ~State() = default;
    virtual std::string name() const = 0;
    virtual void insert(Machine& m, int coin) = 0;
    virtual void select(Machine& m, const std::string& code) = 0;
};
struct Idle : State { std::string name() const override; void insert(Machine&, int) override; void select(Machine&, const std::string&) override; };
struct HasMoney : State { std::string name() const override; void insert(Machine&, int) override; void select(Machine&, const std::string&) override; };
struct Dispensing : State { std::string name() const override; void insert(Machine&, int) override; void select(Machine&, const std::string&) override; };
struct SoldOut : State { std::string name() const override; void insert(Machine&, int) override; void select(Machine&, const std::string&) override; };

struct Item { std::string name; int price; int stock; };

struct Machine {
    Idle idle; HasMoney hasMoney; Dispensing dispensing; SoldOut soldOut;
    State* state = &idle;
    int balance = 0;
    int box[NCOINS] = {${VENDING.box.join(", ")}};                                  // coins held, same order as COINS
    std::map<std::string, Item> items;

    std::mutex lock;                                                 // one lock for state, balance and box
    void insert(int coin) { std::lock_guard<std::mutex> g(lock); state->insert(*this, coin); }
    void select(const std::string& code) { std::lock_guard<std::mutex> g(lock); state->select(*this, code); }

    void take(int coin) {
        for (int i = 0; i < NCOINS; i++) if (COINS[i] == coin) box[i]++;
        balance += coin;
    }
    std::optional<std::vector<int>> change(int amount) const {       // greedy: largest coin first, limited by the box
        std::vector<int> out;
        for (int i = 0; i < NCOINS; i++) {
            int n = std::min(box[i], amount / COINS[i]);
            for (int k = 0; k < n; k++) out.push_back(COINS[i]);
            amount -= n * COINS[i];
        }
        if (amount != 0) return std::nullopt;                        // the box cannot make this change
        return out;
    }
    void dispense(Item& item, const std::vector<int>& change) {
        item.stock--;
        for (int c : change) for (int i = 0; i < NCOINS; i++) if (COINS[i] == c) box[i]--;
        balance = 0;
        std::string s;
        for (int c : change) s += (s.empty() ? "" : "+") + std::to_string(c);
        std::cout << "dispensed " << item.name << ", change: " << (change.empty() ? "none" : s) << "\\n";
        bool any = false;
        for (auto& kv : items) if (kv.second.stock > 0) any = true;
        state = any ? static_cast<State*>(&idle) : &soldOut;
    }
};

std::string Idle::name() const { return "Idle"; }
void Idle::insert(Machine& m, int coin) { m.take(coin); m.state = &m.hasMoney; }
void Idle::select(Machine&, const std::string&) { std::cout << "insert money first\\n"; }

std::string HasMoney::name() const { return "HasMoney"; }
void HasMoney::insert(Machine& m, int coin) { m.take(coin); }
void HasMoney::select(Machine& m, const std::string& code) {
    auto f = m.items.find(code);
    if (f == m.items.end() || f->second.stock == 0) { std::cout << code << " is empty\\n"; return; }
    Item& it = f->second;
    if (m.balance < it.price) { std::cout << "need " << it.price - m.balance << " more\\n"; return; }
    auto change = m.change(m.balance - it.price);                    // work out the change before giving anything out
    if (!change) { std::cout << "no change, money kept for refund\\n"; return; }
    m.state = &m.dispensing;
    m.dispense(it, *change);
}

std::string Dispensing::name() const { return "Dispensing"; }        // a real machine is here while the motor runs
void Dispensing::insert(Machine&, int) { std::cout << "please wait\\n"; }
void Dispensing::select(Machine&, const std::string&) { std::cout << "please wait\\n"; }

std::string SoldOut::name() const { return "SoldOut"; }
void SoldOut::insert(Machine&, int coin) { std::cout << "sold out, coin " << coin << " returned\\n"; }
void SoldOut::select(Machine&, const std::string&) { std::cout << "sold out\\n"; }

int main() {
    Machine m;
    m.items["A1"] = {"Chips", ${VENDING.chips}, 1};
    m.items["B1"] = {"Juice", ${VENDING.juice}, 1};
    ${VENDING.chipsIn.map((c) => `m.insert(${c});`).join(" ")} m.select("A1");                       // exact money, no change
    ${VENDING.juiceIn.map((c) => `m.insert(${c});`).join(" ")} m.select("B1");                      // change is due
    std::cout << "state: " << m.state->name() << "\\n";
}`,
    },
    cards: [
      { id: "state", q: "Why use the State pattern for a vending machine?", a: "Because what a button does depends on the state. A coin in `Idle` starts a purchase, a coin in `SoldOut` is returned, and a coin while dispensing is ignored. With one class per state, each class holds only its own rules, and the machine just forwards `insert` and `select` to its current state.\n\nA new state, such as `OutOfService`, is a new class, and the others are not edited. The illegal moves (dispense with no money) are handled in one place instead of an if-else in every method.", trap: "One `status` enum and a switch in every method. Add a state and you must find and edit all of them, and one missed case is a bug." },
      { id: "change", q: "How do you return change with the fewest coins?", a: `Take the largest coin that fits, then repeat with what is left, using only coins the box still holds. In the program the second customer pays ${VENDING.juiceIn.join(" + ")} for juice that costs ${VENDING.juice}, so ${vChange} rupees are due and the machine returns ${vCoins}, which is ${vCoinList.length} coins.\n\nThis greedy rule is correct for coin sets like ${VENDING.coins.join(", ")}. It is wrong for sets like ${VENDING.hard.join(", ")}: for ${VENDING.hardAmount} greedy gives ${hardGreedy.join("+")} (${hardGreedy.length} coins) but the fewest is ${hardBest} coins (${VENDING.hard[1]}+${VENDING.hard[1]}). For such a set you need dynamic programming.`, trap: "Saying greedy always gives the fewest coins. It holds only for canonical coin systems, and the interviewer may ask for a counterexample." },
      { id: "no-change", q: "What if the machine cannot make the change?", a: "Work out the change before dispensing anything. If the coin box cannot make the amount, refuse the sale and keep the customer's balance for a refund. The item stays in the machine and no coin has left the box, so nothing is half done.\n\nA real machine also shows an \"exact change only\" light when its box is low. That check can be one more state or a flag in `HasMoney`.", trap: "Dispensing first and then finding there is no change to give. The customer has the item and is owed money the machine does not have." },
      { id: "extend-card", q: "Extend it: pay by card.", a: "Pull the payment out as a `PaymentMethod` interface with `coins` and `card` classes. For a card, the balance is the item price after a successful charge, so there is no change and no coin box to touch. The states stay the same, since `HasMoney` now means \"payment accepted\".\n\nThe card class calls a payment gateway and may fail or time out. If it fails, return to `Idle` and do not dispense, so the item is given only after the charge succeeds.", trap: "Adding `if (card)` in `HasMoney.select` and mixing coin logic with the gateway call. A card payment can fail after you asked for it, which coins never do." },
      { id: "extend-refund", q: "Extend it: let the customer cancel and get a refund.", a: "Add `refund()` to the `State` interface. In `Idle` it does nothing, in `HasMoney` it works out the coins for the balance with the same change routine, returns them and goes back to `Idle`, and in `Dispensing` it says please wait because the sale has already started.\n\nBecause change is already a method on the machine, refund is a few lines. That is a good sign the design held.", trap: "Refunding in `Dispensing` as well, so a customer gets the item and the money back." },
    ],
  },
];
