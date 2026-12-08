// System Design chapters, part 5: low-level design (the machine-coding round). Chapters here start with `lld`; case chapters
// have titles starting "LLD: " and follow LLD_FRAME. Numbers come from LLD in design-calc.ts, never typed by hand.
import type { Chapter } from "./types.ts";
import { bestCoinCount, BOOKING, bookingPlan, ELEVATOR, elevatorPlan, LRU, lruPlan, greedyCoins, LLD, SPLIT, splitPlan, PARKING, parkingFee, VENDING, vendingChange } from "./design-calc.ts";

const parkHours = Math.ceil(PARKING.stayMin / 60), parkFee = parkingFee(PARKING.rateMedium, PARKING.stayMin);
const vChange = vendingChange().amount, vCoinList = vendingChange().coins, vCoins = vCoinList.join("+");
const hardGreedy = greedyCoins(VENDING.hardAmount, VENDING.hard), hardBest = bestCoinCount(VENDING.hardAmount, VENDING.hard);

const p = bookingPlan(), sp = splitPlan(), ep = elevatorPlan(), lr = lruPlan();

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
  {
    id: "lldbooking",
    title: "LLD: Movie ticket booking (seat lock)",
    summary: "Design the seat-booking core of a movie ticket app: a show has seats, a customer holds a seat for a few minutes, then confirms it, and two customers must never get the same seat. A hold is a lock with an expiry, so an abandoned checkout frees the seat by itself. The load, queues and payment side belongs to the HLD chapter on ticketing, which comes later in the roadmap (\"Case study: flash sales and ticket booking\"); here the question is one process and one correct seat map.",
    points: [
      `**Requirements to confirm:** one show at a time, seats are hold-then-confirm, a hold lasts ${BOOKING.holdMin} minutes, only the holder can confirm, an expired hold frees the seat, and payment is outside the class (the caller confirms after it succeeds).`,
      "**Entities:** `Show` (the seat map and the lock), `Seat` (id, holder, hold expiry, booked flag) and `Booking` (the confirmed seat and user). A seat is free, held or booked, and a hold counts only while its expiry is in the future.",
      "**A hold is a lock with a clock:** `hold(seat, user, now)` succeeds if the seat is not booked and has no live hold. It records the user and `now + hold time`. Passing `now` in keeps the demo the same every run, and a real service passes the system clock.",
      "**Confirm checks three things:** the hold belongs to this user, it has not expired, and the seat is not already booked. Any one failing refuses the confirm, so a slow payment cannot take a seat that someone else now holds.",
      "**Atomic check and set:** the check (is it free) and the set (record the holder) run under one lock per show. Without it, two threads both see the seat free and both win.",
    ],
    diagram: `classDiagram
  class Show {
    -seats
    -lock
    +hold(seat, user, now)
    +confirm(seat, user, now)
    +freeCount(now)
  }
  class Seat {
    -holder
    -holdUntil
    -booked
  }
  class Booking {
    +seat
    +user
  }
  Show --> Seat
  Show --> Booking`,
    caption: "The show owns every seat and the lock, so no seat is ever changed without holding it. A booking is created only when a confirm passes.",
    table: { head: ["Seat state", "hold", "confirm by the holder"], rows: [
      ["Free (no hold, or hold expired)", "granted, expiry set", "refused, no hold"],
      ["Held, not expired", "refused, someone has it", "booked"],
      ["Held, expired", "granted to the new user", "refused, hold expired"],
      ["Booked", "refused", "refused"],
    ] },
    code: {
      file: "Seat hold with expiry, confirm, and a two-thread race for one seat",
      java: `import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.ReentrantLock;

public class BookingDemo {
    static final int HOLD_MIN = ${BOOKING.holdMin};

    static class Seat {
        String holder; int holdUntil; boolean booked;
        boolean live(int now) { return holder != null && now < holdUntil; }
    }
    record Booking(String seat, String user) {}

    static class Show {
        final Map<String, Seat> seats = new LinkedHashMap<>();
        final List<Booking> bookings = new ArrayList<>();
        final ReentrantLock lock = new ReentrantLock();      // one lock per show: check and set happen together

        Show(String... ids) { for (String id : ids) seats.put(id, new Seat()); }

        int hold(String id, String user, int now) {          // returns the expiry, or -1 when refused
            lock.lock();
            try {
                Seat s = seats.get(id);
                if (s.booked || s.live(now)) return -1;
                s.holder = user; s.holdUntil = now + HOLD_MIN;
                return s.holdUntil;
            } finally { lock.unlock(); }
        }
        boolean confirm(String id, String user, int now) {
            lock.lock();
            try {
                Seat s = seats.get(id);
                if (s.booked || !user.equals(s.holder) || !s.live(now)) return false;
                s.booked = true;
                bookings.add(new Booking(id, user));
                return true;
            } finally { lock.unlock(); }
        }
        int freeCount(int now) {
            lock.lock();
            try {
                int n = 0;
                for (Seat s : seats.values()) if (!s.booked && !s.live(now)) n++;
                return n;
            } finally { lock.unlock(); }
        }
    }

    static void tryHold(Show show, String id, String user, int now) {
        int until = show.hold(id, user, now);
        System.out.println(until < 0 ? user + " cannot hold " + id : user + " holds " + id + " until " + until);
    }

    public static void main(String[] args) throws InterruptedException {
        Show show = new Show(${BOOKING.seats.map((s) => `"${s}"`).join(", ")});
        tryHold(show, "${p.seat}", "${BOOKING.users.first}", ${BOOKING.firstHoldAt});
        AtomicInteger granted = new AtomicInteger(), rejected = new AtomicInteger();
        Thread[] racers = new Thread[${BOOKING.users.racers.length}];
        ${BOOKING.users.racers.map((u, i) => `racers[${i}] = new Thread(() -> { if (show.hold("${p.raceSeat}", "${u}", ${BOOKING.firstHoldAt}) >= 0) granted.incrementAndGet(); else rejected.incrementAndGet(); });`).join("\n        ")}
        for (Thread t : racers) t.start();
        for (Thread t : racers) t.join();
        System.out.println("holds granted: " + granted + ", rejected: " + rejected);
        System.out.println("${BOOKING.users.first} confirms ${p.seat} at ${p.lateAt}: " + show.confirm("${p.seat}", "${BOOKING.users.first}", ${p.lateAt}));
        tryHold(show, "${p.seat}", "${BOOKING.users.second}", ${p.lateAt});
        System.out.println("${BOOKING.users.second} confirms ${p.seat} at ${p.confirmAt}: " + show.confirm("${p.seat}", "${BOOKING.users.second}", ${p.confirmAt}));
        System.out.println("free seats at ${p.confirmAt}: " + show.freeCount(${p.confirmAt}));
    }
}`,
      cpp: `#include <atomic>
#include <iostream>
#include <map>
#include <mutex>
#include <string>
#include <thread>
#include <vector>

const int HOLD_MIN = ${BOOKING.holdMin};

struct Seat {
    std::string holder; int holdUntil = 0; bool booked = false;
    bool live(int now) const { return !holder.empty() && now < holdUntil; }
};
struct Booking { std::string seat, user; };

class Show {
    std::map<std::string, Seat> seats;
    std::vector<Booking> bookings;
    std::mutex lock;                                     // one lock per show: check and set happen together
public:
    explicit Show(const std::vector<std::string>& ids) { for (auto& id : ids) seats[id]; }

    int hold(const std::string& id, const std::string& user, int now) {   // returns the expiry, or -1 when refused
        std::lock_guard<std::mutex> g(lock);
        Seat& s = seats.at(id);
        if (s.booked || s.live(now)) return -1;
        s.holder = user; s.holdUntil = now + HOLD_MIN;
        return s.holdUntil;
    }
    bool confirm(const std::string& id, const std::string& user, int now) {
        std::lock_guard<std::mutex> g(lock);
        Seat& s = seats.at(id);
        if (s.booked || s.holder != user || !s.live(now)) return false;
        s.booked = true;
        bookings.push_back({id, user});
        return true;
    }
    int freeCount(int now) {
        std::lock_guard<std::mutex> g(lock);
        int n = 0;
        for (auto& kv : seats) if (!kv.second.booked && !kv.second.live(now)) n++;
        return n;
    }
};

void tryHold(Show& show, const std::string& id, const std::string& user, int now) {
    int until = show.hold(id, user, now);
    if (until < 0) std::cout << user << " cannot hold " << id << "\\n";
    else std::cout << user << " holds " << id << " until " << until << "\\n";
}

int main() {
    Show show({${BOOKING.seats.map((s) => `"${s}"`).join(", ")}});
    tryHold(show, "${p.seat}", "${BOOKING.users.first}", ${BOOKING.firstHoldAt});
    std::atomic<int> granted{0}, rejected{0};
    std::vector<std::thread> racers;
    for (const char* u : {${BOOKING.users.racers.map((u) => `"${u}"`).join(", ")}})
        racers.emplace_back([&show, &granted, &rejected, u] { if (show.hold("${p.raceSeat}", u, ${BOOKING.firstHoldAt}) >= 0) granted++; else rejected++; });
    for (auto& t : racers) t.join();
    std::cout << "holds granted: " << granted << ", rejected: " << rejected << "\\n";
    std::cout << "${BOOKING.users.first} confirms ${p.seat} at ${p.lateAt}: " << std::boolalpha << show.confirm("${p.seat}", "${BOOKING.users.first}", ${p.lateAt}) << "\\n";
    tryHold(show, "${p.seat}", "${BOOKING.users.second}", ${p.lateAt});
    std::cout << "${BOOKING.users.second} confirms ${p.seat} at ${p.confirmAt}: " << show.confirm("${p.seat}", "${BOOKING.users.second}", ${p.confirmAt}) << "\\n";
    std::cout << "free seats at ${p.confirmAt}: " << show.freeCount(${p.confirmAt}) << "\\n";
}`,
    },
    cards: [
      { id: "hold-confirm", q: "Why a hold and then a confirm, instead of booking the seat at once?", a: `Payment takes time, and the customer may abandon it. If the seat were booked at the first click, abandoned checkouts would leave seats sold to nobody. If it stayed free until payment, two people could pay for one seat. A **hold** reserves the seat for ${BOOKING.holdMin} minutes, and **confirm** turns it into a booking only for the holder.\n\nIn the program ${BOOKING.users.first} holds ${p.seat} until ${p.firstUntil} and confirms at ${p.lateAt}, which is too late, so the confirm returns false. ${BOOKING.users.second} can then hold the seat, and confirms it at ${p.confirmAt}. The same seat is sold once.`, trap: "Confirming without checking that the hold is still live. A slow payment then books a seat that another user has meanwhile held and may have paid for." },
      { id: "concurrency", q: "Two users tap the last seat together. What goes wrong and how do you stop it?", a: `The seat is shared state, and \`hold\` is check-then-set: read whether it is free, then write the holder. If two threads both read "free" before either writes, both get a hold and the seat is sold twice. That is the race.\n\nThe lock is one per show (\`ReentrantLock\` in Java, \`std::mutex\` in C++), and the check and the set run while holding it. The second thread waits, then sees a live hold and is refused. The program starts ${BOOKING.users.racers.length} threads for ${p.raceSeat} and always prints \`holds granted: 1, rejected: ${BOOKING.users.racers.length - 1}\`, though which thread wins can differ, so the demo never prints it.\n\nFor many shows, each show has its own lock, so a busy show does not slow another. A multi-server version needs the database to do this atomically, which is the HLD chapter.`, trap: "Checking `isFree()` and then calling `book()` as two separate locked calls. Each is safe alone, but another thread can slip in between them." },
      { id: "expiry", q: "How does a hold expire, and who clears it?", a: `Nobody clears it. A hold stores \`holdUntil = now + ${BOOKING.holdMin}\`, and every check asks \`live(now)\`, which is true only while \`now < holdUntil\`. When the time passes, the seat simply counts as free: the program shows ${BOOKING.users.second} holding ${p.seat} at ${p.lateAt}, after ${BOOKING.users.first}'s hold ran out at ${p.firstUntil}, and ${p.raceSeat}, held at ${BOOKING.firstHoldAt} in the race, is free again at ${p.confirmAt}, so ${p.freeAtEnd} of ${BOOKING.seats.length} seats are free.\n\nThis lazy expiry needs no timer thread and has no window where a timer is late. A background sweep is only needed to tell users or to free memory.`, trap: "A timer thread that clears holds. It adds a second writer on the seat map, and a seat stays blocked if the timer is late." },
      { id: "extend-hold-expiry", q: "Extend it: let the user extend the hold, and show a countdown.", a: "Add `extend(seat, user, now)` on `Show`. Under the same lock it checks that this user holds the seat and the hold is live, and then moves `holdUntil` forward, up to a maximum so one person cannot hold a seat all evening. An expired hold cannot be extended, since someone else may have taken it.\n\nThe countdown is `holdUntil - now`, returned from `hold` or a `remaining` method. The client counts down on its own, and the server stays the judge when the confirm arrives.", trap: "Extending a hold that already expired. The seat may be held by another user, and you would overwrite their hold." },
      { id: "extend-coupons", q: "Extend it: add coupons and pricing at confirm.", a: "Price is a separate concern from the seat. Add a `PriceStrategy` (flat price, weekend price, coupon discount) that the booking asks when the confirm runs, and store the price paid on the `Booking`. `Show` only decides if the seat is available, and the price object decides the amount.\n\nA coupon has its own rules (valid dates, one use per user), so keep it as a class checked before the confirm, and mark it used in the same step as the booking.", trap: "Reading the coupon in one step and marking it used in another. Two confirms can then use one single-use coupon." },
    ],
  },
  {
    id: "lldsplit",
    title: "LLD: Expense sharing",
    summary: "Design an expense-sharing app for a group of friends: someone pays a bill, it is split among the group by equal, exact or percent rules, and the app shows who owes whom. The split rule is a Strategy, each person ends with one net balance, and settling up means turning those balances into as few payments as possible. Money is kept as integers, never floating point.",
    points: [
      "**Requirements to confirm:** the split types (equal, exact, percent), whether one person pays each expense, whether amounts are whole rupees or paise, and what the app shows (balances, or a list of who pays whom).",
      "**Entities:** `Group` (people and expenses), `Expense` (payer, total, shares per person) and a `SplitStrategy` with `Equal`, `Exact` and `Percent`. The strategy returns each person's share, and the group turns shares into balances.",
      "**Balance per person:** what they paid minus what they owe. Positive means the group owes them, negative means they owe the group, and all balances add to zero. That one number per person is all the settle step needs.",
      "**Shares must add up:** equal and percent shares are rounded down, and the leftover rupees go one each to the first people, so the shares always add to the total. An exact split with the wrong sum or the wrong number of amounts, or percents not adding to 100, is rejected.",
      "**Settle with a greedy match:** repeatedly let the largest creditor receive from the largest debtor, as much as both allow. This gives at most one transfer fewer than the number of people, but not always the fewest possible.",
    ],
    diagram: `classDiagram
  class Group {
    -people
    -net
    +addExpense(payer, total, split)
    +settle()
  }
  class SplitStrategy {
    <<interface>>
    +shares(total, n)
  }
  class Equal
  class Percent
  Group --> SplitStrategy
  SplitStrategy <|.. Equal
  SplitStrategy <|.. Percent`,
    caption: "The group never knows how a bill is divided: it asks the strategy for shares and updates balances. Exact is a third class of the same shape. A new split type is a new class.",
    table: { head: ["Step", "What happens", "Result"], rows: [
      ["Add expense", "strategy gives shares, payer is credited the total, each person is debited a share", "balances change"],
      ["Show balances", "read the net of each person", "positive owed to them, negative they owe"],
      ["Settle", "match largest creditor with largest debtor, repeat", `at most ${SPLIT.friends.length - 1} transfers for ${SPLIT.friends.length} people`],
    ] },
    code: {
      file: "Split strategies (equal, exact, percent), balances and greedy settle",
      java: `import java.util.*;

public class SplitDemo {
    static final String[] NAMES = {${SPLIT.friends.map((f) => `"${f}"`).join(", ")}};

    interface SplitStrategy {
        String name();
        int[] shares(int total, int n);
    }

    static int[] fill(int total, int[] shares) {                 // leftover rupees go one each to the first people
        int left = total;
        for (int s : shares) left -= s;
        for (int i = 0; left > 0; i = (i + 1) % shares.length, left--) shares[i]++;
        return shares;
    }
    static class Equal implements SplitStrategy {
        public String name() { return "equal"; }
        public int[] shares(int total, int n) { int[] s = new int[n]; Arrays.fill(s, total / n); return fill(total, s); }
    }
    static class Exact implements SplitStrategy {
        final int[] amounts;
        Exact(int... amounts) { this.amounts = amounts; }
        public String name() { return "exact"; }
        public int[] shares(int total, int n) {
            int sum = 0;
            for (int a : amounts) sum += a;
            if (amounts.length != n || sum != total) throw new IllegalArgumentException("exact amounts must be one per person and add to the total");
            return amounts.clone();
        }
    }
    static class Percent implements SplitStrategy {
        final int[] percents;
        Percent(int... percents) { this.percents = percents; }
        public String name() { return "percent"; }
        public int[] shares(int total, int n) {
            int sum = 0;
            for (int p : percents) sum += p;
            if (percents.length != n || sum != 100) throw new IllegalArgumentException("percents must be one per person and add to 100");
            int[] s = new int[n];
            for (int i = 0; i < n; i++) s[i] = total * percents[i] / 100;
            return fill(total, s);
        }
    }

    static class Group {
        final int[] net = new int[NAMES.length];                  // paid minus owed, in whole rupees
        synchronized void addExpense(int payer, int total, SplitStrategy split) {
            int[] s = split.shares(total, NAMES.length);
            net[payer] += total;
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < s.length; i++) { net[i] -= s[i]; sb.append(i == 0 ? "" : " ").append(s[i]); }
            System.out.println(NAMES[payer] + " paid " + total + ", " + split.name() + ": " + sb);
        }
        synchronized void settle() {                               // largest creditor with largest debtor, ties to the lowest index
            int[] b = net.clone();
            while (true) {
                int c = 0, d = 0;
                for (int i = 0; i < b.length; i++) { if (b[i] > b[c]) c = i; if (b[i] < b[d]) d = i; }
                if (b[c] == 0) return;
                int amount = Math.min(b[c], -b[d]);
                b[c] -= amount; b[d] += amount;
                System.out.println(NAMES[d] + " pays " + NAMES[c] + " " + amount);
            }
        }
    }

    public static void main(String[] args) {
        Group g = new Group();
        ${SPLIT.expenses.map((e) => `g.addExpense(${e.payer}, ${e.total}, new ${e.kind === "equal" ? "Equal()" : e.kind === "exact" ? `Exact(${e.data.join(", ")})` : `Percent(${e.data.join(", ")})`});`).join("\n        ")}
        try { g.addExpense(0, ${SPLIT.expenses[1].total}, new Exact(${SPLIT.bad.join(", ")})); }
        catch (IllegalArgumentException e) { System.out.println("rejected: " + e.getMessage()); }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < NAMES.length; i++) sb.append(i == 0 ? "" : ", ").append(NAMES[i]).append(g.net[i] > 0 ? " +" : " ").append(g.net[i]);
        System.out.println("balances: " + sb);
        g.settle();
    }
}`,
      cpp: `#include <algorithm>
#include <iostream>
#include <memory>
#include <mutex>
#include <stdexcept>
#include <string>
#include <vector>

const std::vector<std::string> NAMES = {${SPLIT.friends.map((f) => `"${f}"`).join(", ")}};

std::vector<int> fill(int total, std::vector<int> shares) {      // leftover rupees go one each to the first people
    int left = total;
    for (int s : shares) left -= s;
    for (size_t i = 0; left > 0; i = (i + 1) % shares.size(), left--) shares[i]++;
    return shares;
}

struct SplitStrategy {
    virtual ~SplitStrategy() = default;
    virtual std::string name() const = 0;
    virtual std::vector<int> shares(int total, int n) const = 0;
};
struct Equal : SplitStrategy {
    std::string name() const override { return "equal"; }
    std::vector<int> shares(int total, int n) const override { return fill(total, std::vector<int>(n, total / n)); }
};
struct Exact : SplitStrategy {
    std::vector<int> amounts;
    explicit Exact(std::vector<int> a) : amounts(std::move(a)) {}
    std::string name() const override { return "exact"; }
    std::vector<int> shares(int total, int n) const override {
        int sum = 0;
        for (int a : amounts) sum += a;
        if ((int)amounts.size() != n || sum != total) throw std::invalid_argument("exact amounts must be one per person and add to the total");
        return amounts;
    }
};
struct Percent : SplitStrategy {
    std::vector<int> percents;
    explicit Percent(std::vector<int> p) : percents(std::move(p)) {}
    std::string name() const override { return "percent"; }
    std::vector<int> shares(int total, int n) const override {
        int sum = 0;
        for (int p : percents) sum += p;
        if ((int)percents.size() != n || sum != 100) throw std::invalid_argument("percents must be one per person and add to 100");
        std::vector<int> s(n);
        for (int i = 0; i < n; i++) s[i] = total * percents[i] / 100;
        return fill(total, s);
    }
};

struct Group {
    std::vector<int> net = std::vector<int>(NAMES.size(), 0);    // paid minus owed, in whole rupees
    mutable std::mutex lock;                                      // one lock per group: balances change together
    void addExpense(int payer, int total, const SplitStrategy& split) {
        std::lock_guard<std::mutex> g(lock);
        std::vector<int> s = split.shares(total, (int)NAMES.size());
        net[payer] += total;
        std::string line;
        for (size_t i = 0; i < s.size(); i++) { net[i] -= s[i]; line += (i ? " " : "") + std::to_string(s[i]); }
        std::cout << NAMES[payer] << " paid " << total << ", " << split.name() << ": " << line << "\\n";
    }
    void settle() const {                                          // largest creditor with largest debtor, ties to the lowest index
        std::lock_guard<std::mutex> g(lock);
        std::vector<int> b = net;
        while (true) {
            size_t c = 0, d = 0;
            for (size_t i = 0; i < b.size(); i++) { if (b[i] > b[c]) c = i; if (b[i] < b[d]) d = i; }
            if (b[c] == 0) return;
            int amount = std::min(b[c], -b[d]);
            b[c] -= amount; b[d] += amount;
            std::cout << NAMES[d] << " pays " << NAMES[c] << " " << amount << "\\n";
        }
    }
};

int main() {
    Group g;
    ${SPLIT.expenses.map((e) => `g.addExpense(${e.payer}, ${e.total}, ${e.kind === "equal" ? "Equal()" : e.kind === "exact" ? `Exact({${e.data.join(", ")}})` : `Percent({${e.data.join(", ")}})`});`).join("\n    ")}
    try { g.addExpense(0, ${SPLIT.expenses[1].total}, Exact({${SPLIT.bad.join(", ")}})); }
    catch (const std::invalid_argument& e) { std::cout << "rejected: " << e.what() << "\\n"; }
    std::string line;
    for (size_t i = 0; i < NAMES.size(); i++) line += (i ? ", " : "") + NAMES[i] + (g.net[i] > 0 ? " +" : " ") + std::to_string(g.net[i]);
    std::cout << "balances: " << line << "\\n";
    g.settle();
}`,
    },
    cards: [
      { id: "strategy", q: "How do you support equal, exact and percent splits?", a: `Make the split rule a \`SplitStrategy\` with one method, \`shares(total, n)\`, that returns what each person owes. \`Equal\`, \`Exact\` and \`Percent\` implement it, and \`Group.addExpense\` calls it without knowing which one it has. In the program the three expenses give ${sp.shares.map((s) => s.join("/")).join(", ")}.\n\nA fourth type, like split by shares or by weights, is one new class. The group, the balances and the settle step are not edited.`, trap: "One `addExpense` with an if-else on a split type string. Every new type edits it, and the validation for each type ends up tangled together." },
      { id: "integers", q: "Why keep money as integers and not double?", a: `Floating point cannot hold most decimal amounts exactly, so 0.1 + 0.2 is not 0.3, and shares that should add to the total can be off by a tiny amount. Then balances do not add to zero and the settle step never ends cleanly. Store money in the smallest unit (paise) as an integer, and print it as rupees only on screen. The programs use whole rupees as integers to keep the example short, and the code is the same for paise.\n\nDividing also leaves a remainder: ${SPLIT.expenses[0].total} among ${SPLIT.friends.length} is ${Math.floor(SPLIT.expenses[0].total / SPLIT.friends.length)} each with ${SPLIT.expenses[0].total % SPLIT.friends.length} left over. Give the leftover to the first people one at a time, so the shares are ${sp.shares[0].join(", ")} and add up exactly.`, trap: "Using `double` and rounding each share. The shares can add to one paisa more or less than the bill, and the app slowly drifts from the truth." },
      { id: "settle", q: "How do you minimise the number of payments, and is your answer the best?", a: `Each person has one balance, paid minus owed: here ${SPLIT.friends.map((f, i) => `${f} ${sp.net[i] > 0 ? "+" : ""}${sp.net[i]}`).join(", ")}, adding to zero. Take the largest creditor and the largest debtor, let the debtor pay as much as both allow (the smaller of the two amounts), and repeat until all balances are zero. Each step clears at least one person, so with ${SPLIT.friends.length} people it takes at most ${SPLIT.friends.length - 1} transfers. In the program that is ${sp.transfers.map((t) => `${SPLIT.friends[t.from]} pays ${SPLIT.friends[t.to]} ${t.amount}`).join(" and ")}.\n\nBe honest about the limit: greedy is **not always the fewest**. The true minimum is the number of people minus the most groups of people whose balances add to zero inside the group, and finding such groups is NP-hard. For balances ${SPLIT.hard.join(", ")}, greedy uses ${sp.hardGreedy} transfers, but pairing ${SPLIT.hard[2]} with ${SPLIT.hard[3]}, and the rest among themselves, needs only ${sp.hardBest}. For a friend group, greedy is the answer to give, and you can name the limit.`, trap: "Claiming greedy gives the minimum number of transfers. It gives at most n-1, and a counterexample is easy to build." },
      { id: "extend-groups", q: "Extend it: many groups, and a person in more than one.", a: "Add a `Group` id and keep one `Group` object per id, each with its own people and balances. A person is an id that can appear in many groups, and the app shows the net per group and the total across groups. Settling stays inside a group, since friends in a trip group do not pay for a flatmates' group.\n\nIf two groups are updated at once, each group has its own lock, so a busy group does not block another. An expense is applied to one group under that group's lock, so the balances never show half an expense.", trap: "One global list of balances for all groups. Settling mixes up people's money from different groups." },
      { id: "extend-currency", q: "Extend it: expenses in different currencies.", a: "Store each amount with its currency, as integers in that currency's smallest unit. Choose one **group currency** and convert each expense into it when it is added, using the rate of that day, and keep the original amount and the rate on the expense so it can be shown and audited. Balances are then in one currency and the settle step is unchanged.\n\nRates come from a `RateProvider` interface, so a test can give fixed rates. Rounding after the conversion is done with the same rule as shares, so the total still matches.", trap: "Converting at settle time with today's rate. The same trip then settles for a different amount each day." },
    ],
  },  {
    id: "lldelevator",
    title: "LLD: Elevator system",
    summary: `Design the control logic of a building with ${ELEVATOR.cars.length} elevator cars and ${ELEVATOR.floors} floors: a rider presses up or down on a floor, and the system decides which car comes. The choice is a Strategy, tried in order: the nearest idle car, then a car already moving the rider's way (SCAN), then the nearest car. A Dispatcher owns the cars and one lock.`,
    points: [
      "**Requirements to confirm:** only hall calls (up or down on a floor) or also the buttons inside the car, how many cars, whether cars can be out of service, and whether you simulate time. The program does not simulate time: all the calls arrive before any car moves, so the output is only which car is sent for each call.",
      "**Entities:** `Car` (name, floor, direction, target, queued stops), `Request` (floor and the direction the rider wants), `Strategy` (picks a car) and `Dispatcher` (owns the cars and the list of strategies). The dispatcher does not know how any rule works.",
      "**The rule, in order:** the nearest idle car first. If none is idle, the nearest car already moving in the rider's direction and not yet past the floor, because it can stop on the way. If there is none of those, the nearest car, which queues the stop for later. Ties go to the first car in the list.",
      `**SCAN is the elevator idea you already know:** the OS chapter "File systems and disk scheduling" has the same rule for a disk head, which sweeps one way serving every request on the path before it turns around. Here a car that is going up picks up every rider who wants up and is above it.`,
      "**One lock covers the whole decision:** reading the cars and changing the chosen one happen together under one lock on the dispatcher, so two riders pressing at once cannot send the same idle car.",
    ],
    diagram: `classDiagram
  class Dispatcher {
    -cars
    -chain
    +dispatch(request)
  }
  class Strategy {
    <<interface>>
    +pick(cars, request)
    +assign(car, request)
  }
  class NearestIdle
  class Scan
  Dispatcher --> Strategy
  Strategy <|.. NearestIdle
  Strategy <|.. Scan`,
    caption: "The dispatcher asks each strategy in turn and uses the first car one returns. Nearest is a third class of the same shape. A new rule is a new class in the list.",
    table: { head: ["Request", "Who is asked", "Car and rule"], rows: ELEVATOR.requests.map((r, i) => [`floor ${r.floor} ${r.up ? "up" : "down"}`, i === 0 ? "nearest idle" : "in order until one answers", `car ${ep.lines[i].car} (${ep.lines[i].by})`]) },
    code: {
      file: "Dispatcher with pluggable strategies (nearest idle, SCAN, nearest)",
      java: `import java.util.*;
import java.util.function.Predicate;

public class ElevatorDemo {
    static class Car {
        final String name;
        int floor, dir, target, queued;                           // dir: 1 up, -1 down, 0 idle
        Car(String name, int floor) { this.name = name; this.floor = floor; this.target = floor; }
    }
    record Request(int floor, boolean up) { int dir() { return up ? 1 : -1; } }

    static Car nearest(List<Car> cars, int floor, Predicate<Car> ok) {   // ties go to the first car in the list
        Car best = null;
        for (Car c : cars) if (ok.test(c) && (best == null || Math.abs(c.floor - floor) < Math.abs(best.floor - floor))) best = c;
        return best;
    }

    interface Strategy {
        String name();
        Car pick(List<Car> cars, Request r);                      // null when this rule has no car
        void assign(Car c, Request r);
    }
    static class NearestIdle implements Strategy {
        public String name() { return "nearest idle"; }
        public Car pick(List<Car> cars, Request r) { return nearest(cars, r.floor(), c -> c.dir == 0); }
        public void assign(Car c, Request r) { c.dir = Integer.signum(r.floor() - c.floor); c.target = r.floor(); }
    }
    static class Scan implements Strategy {
        public String name() { return "scan"; }
        public Car pick(List<Car> cars, Request r) {
            return nearest(cars, r.floor(), c -> c.dir == r.dir() && (r.up() ? c.floor <= r.floor() : c.floor >= r.floor()));
        }
        public void assign(Car c, Request r) { c.target = r.up() ? Math.max(c.target, r.floor()) : Math.min(c.target, r.floor()); }
    }
    static class Nearest implements Strategy {
        public String name() { return "nearest"; }
        public Car pick(List<Car> cars, Request r) { return nearest(cars, r.floor(), c -> true); }
        public void assign(Car c, Request r) { c.queued++; }      // the car finishes its trip first
    }

    static class Dispatcher {
        private final List<Car> cars;
        private final List<Strategy> chain;
        Dispatcher(List<Car> cars, List<Strategy> chain) { this.cars = cars; this.chain = chain; }
        synchronized void dispatch(Request r) {                   // one lock: pick and assign together
            for (Strategy s : chain) {
                Car c = s.pick(cars, r);
                if (c == null) continue;
                s.assign(c, r);
                System.out.println("floor " + r.floor() + (r.up() ? " up" : " down") + " -> car " + c.name + " (" + s.name() + ")");
                return;
            }
        }
        synchronized void report() {
            for (Car c : cars) System.out.println("car " + c.name + ": floor " + c.floor + ", " + (c.dir > 0 ? "up" : c.dir < 0 ? "down" : "idle") + ", target " + c.target + ", queued " + c.queued);
        }
    }

    public static void main(String[] args) {
        Dispatcher d = new Dispatcher(List.of(${ELEVATOR.cars.map((c) => `new Car("${c.name}", ${c.floor})`).join(", ")}), List.of(new NearestIdle(), new Scan(), new Nearest()));
        ${ELEVATOR.requests.map((r) => `d.dispatch(new Request(${r.floor}, ${r.up}));`).join("\n        ")}
        d.report();
    }
}`,
      cpp: `#include <algorithm>
#include <cstdlib>
#include <iostream>
#include <memory>
#include <mutex>
#include <string>
#include <vector>

struct Car {
    std::string name;
    int floor;
    int dir = 0;                                                  // 1 up, -1 down, 0 idle
    int target;
    int queued = 0;
    Car(std::string n, int f) : name(std::move(n)), floor(f), target(f) {}
};
struct Request {
    int floor;
    bool up;
    int dir() const { return up ? 1 : -1; }
};

template <class Ok>
Car* nearest(std::vector<Car>& cars, int floor, Ok ok) {          // ties go to the first car in the list
    Car* best = nullptr;
    for (Car& c : cars) if (ok(c) && (!best || std::abs(c.floor - floor) < std::abs(best->floor - floor))) best = &c;
    return best;
}

struct Strategy {
    virtual ~Strategy() = default;
    virtual std::string name() const = 0;
    virtual Car* pick(std::vector<Car>& cars, const Request& r) const = 0;   // null when this rule has no car
    virtual void assign(Car& c, const Request& r) const = 0;
};
struct NearestIdle : Strategy {
    std::string name() const override { return "nearest idle"; }
    Car* pick(std::vector<Car>& cars, const Request& r) const override { return nearest(cars, r.floor, [](const Car& c) { return c.dir == 0; }); }
    void assign(Car& c, const Request& r) const override { c.dir = (r.floor > c.floor) - (r.floor < c.floor); c.target = r.floor; }
};
struct Scan : Strategy {
    std::string name() const override { return "scan"; }
    Car* pick(std::vector<Car>& cars, const Request& r) const override {
        return nearest(cars, r.floor, [&r](const Car& c) { return c.dir == r.dir() && (r.up ? c.floor <= r.floor : c.floor >= r.floor); });
    }
    void assign(Car& c, const Request& r) const override { c.target = r.up ? std::max(c.target, r.floor) : std::min(c.target, r.floor); }
};
struct Nearest : Strategy {
    std::string name() const override { return "nearest"; }
    Car* pick(std::vector<Car>& cars, const Request& r) const override { return nearest(cars, r.floor, [](const Car&) { return true; }); }
    void assign(Car& c, const Request&) const override { c.queued++; }       // the car finishes its trip first
};

class Dispatcher {
    std::vector<Car> cars_;
    std::vector<std::unique_ptr<Strategy>> chain_;
    std::mutex lock_;
public:
    Dispatcher(std::vector<Car> cars, std::vector<std::unique_ptr<Strategy>> chain) : cars_(std::move(cars)), chain_(std::move(chain)) {}
    void dispatch(const Request& r) {                             // one lock: pick and assign together
        std::lock_guard<std::mutex> g(lock_);
        for (auto& s : chain_) {
            Car* c = s->pick(cars_, r);
            if (!c) continue;
            s->assign(*c, r);
            std::cout << "floor " << r.floor << (r.up ? " up" : " down") << " -> car " << c->name << " (" << s->name() << ")\\n";
            return;
        }
    }
    void report() {
        std::lock_guard<std::mutex> g(lock_);
        for (const Car& c : cars_) std::cout << "car " << c.name << ": floor " << c.floor << ", " << (c.dir > 0 ? "up" : c.dir < 0 ? "down" : "idle") << ", target " << c.target << ", queued " << c.queued << "\\n";
    }
};

int main() {
    std::vector<std::unique_ptr<Strategy>> chain;
    chain.push_back(std::make_unique<NearestIdle>());
    chain.push_back(std::make_unique<Scan>());
    chain.push_back(std::make_unique<Nearest>());
    Dispatcher d({${ELEVATOR.cars.map((c) => `Car("${c.name}", ${c.floor})`).join(", ")}}, std::move(chain));
    ${ELEVATOR.requests.map((r) => `d.dispatch({${r.floor}, ${r.up}});`).join("\n    ")}
    d.report();
}`,
    },
    cards: [
      { id: "strategy", q: "How do you make the car choice pluggable?", a: `Make the rule a \`Strategy\` with \`pick(cars, request)\`, which returns a car or nothing, and \`assign(car, request)\`, which updates that car. The \`Dispatcher\` keeps an ordered list and uses the first strategy that returns a car. In the program the ${ELEVATOR.requests.length} requests go to ${ep.lines.map((l) => `car ${l.car} (${l.by})`).join(", ")}.\n\nA new rule, like prefer the car with the fewest riders, is a new class put in the list. The dispatcher is not edited.`, trap: "An if-else inside `dispatch` that checks idle, then direction, then distance. Each new rule edits it and the order of the rules gets lost in nested conditions." },
      { id: "scan", q: "Which car do you send when none is idle, and how is that SCAN?", a: `Send the nearest car that is already moving the rider's way and has not passed the floor, because it can stop on the way at no extra trip. For the request to floor ${ELEVATOR.requests[2].floor} going ${ELEVATOR.requests[2].up ? "up" : "down"}, car ${ep.lines[2].car} is moving ${ep.state(ep.lines[2].car).dir} from floor ${ELEVATOR.cars.find((c) => c.name === ep.lines[2].car)!.floor} and takes it, and its target stays ${ep.state(ep.lines[2].car).target}. A car going the other way or already past the floor does not count.\n\nThis is the SCAN idea from the OS chapter "File systems and disk scheduling": the head, or the car, sweeps one way serving everything on the path, then turns. It avoids the long back and forth of serving requests strictly by arrival.`, trap: "Picking the nearest car even if it is moving away. The rider waits for it to turn around while a car coming their way goes past." },
      { id: "fallback", q: "What if no car is idle and none is moving the right way?", a: `Fall back to the nearest car and queue the stop: the car finishes its current trip and then goes there. The last request, floor ${ELEVATOR.requests[3].floor} going ${ELEVATOR.requests[3].up ? "up" : "down"}, goes to car ${ep.lines[3].car} by the "${ep.lines[3].by}" rule, and the report shows queued ${ep.state(ep.lines[3].car).queued} for it, with its direction (${ep.state(ep.lines[3].car).dir}) and target (${ep.state(ep.lines[3].car).target}) unchanged.\n\nThe program only counts queued stops, and it has model limits you should name: \`NearestIdle\` sets the direction toward the pickup floor, not the rider's direction, and a call from the floor where an idle car already stands leaves its direction at idle, so the car stays put and opens its doors. A real car keeps a sorted set of stops for each direction, so the stops at the end of a trip are served in order as it turns.`, trap: "Changing the car's direction and target to the new stop. It abandons the riders already inside it." },
      { id: "extend-vip", q: "Extend it: a VIP or service car that only some people can use.", a: "Add a `VipStrategy` at the front of the chain that picks only from cars marked as reserved, and only when the request says it is a VIP call. The other strategies skip reserved cars by a shared filter. The `Dispatcher`, `Car` movement and the existing rules are not edited, which is the point of the list.\n\nAsk what happens when no reserved car is free: either the call waits, or it falls through to the normal rules. That is one line in the strategy, and you should say which you chose.", trap: "Adding a `riderType` check inside every strategy. The same condition is repeated and one of the copies gets forgotten." },
      { id: "extend-maintenance", q: "Extend it: a car goes out of service.", a: "Give `Car` an in-service flag and have every strategy ignore cars that are not in service, through the shared `nearest` helper. A car taken out of service finishes the stops it already has, takes no new ones, and the dispatcher keeps it in the list so its riders and queued stops are not lost.\n\nBringing it back is flipping the flag. Both the flag and the pick run under the same dispatcher lock, so a car cannot be chosen at the moment it is being taken out.", trap: "Removing the car from the list. Its current riders and queued stops disappear with it." },
    ],
  },
  {
    id: "lldlru",
    title: "LLD: LRU cache with TTL",
    summary: `Design an in-memory cache of fixed size ${LRU.capacity}: \`get\` and \`put\` are O(1), the least recently used entry is dropped when the cache is full, and each entry also expires ${LRU.ttl} ticks after it was last put. The answer is a hash map for lookup and a doubly linked list for recency order. Expiry is checked lazily, when an entry is read, using a logical clock passed in so every run is the same.`,
    points: [
      "**Why two structures:** a hash map finds an entry in O(1) but has no order. A doubly linked list keeps the order and moves or removes a node in O(1) once you hold it. The map stores the node, so you get both. This is the LeetCode 146 problem \"LRU Cache\", whose solution is in the solve sheet.",
      "**Sentinel head and tail:** two dummy nodes at the ends mean unlinking or inserting never checks for null. The front is the most recently used and the node before the tail is the next victim.",
      "**Get and put:** a get that hits moves the node to the front. A put of a new key adds at the front and, if the cache was full, removes the node before the tail and its map entry first. A put of an existing key updates the value and the expiry and moves it to the front.",
      "**Lazy expiry:** each node stores `now + ttl` when it is put. A get that finds a node past its time removes it and reports a miss. No timer runs, so there is nothing to race with, but an expired entry that nobody reads still takes a slot until it is read or evicted.",
      "**Thread-safe wrapper:** the map and the list change together, so a wrapper puts one lock around each `get` and `put`. Even a get writes, because it moves the node, so a read lock would not be enough.",
    ],
    diagram: `classDiagram
  class SafeLruCache {
    -lock
    +get(key, now)
    +put(key, value, now)
  }
  class LruCache {
    -map
    -head
    -tail
    +get(key, now)
    +put(key, value, now)
  }
  class Node {
    key
    value
    expiresAt
  }
  SafeLruCache --> LruCache
  LruCache --> Node`,
    caption: "The wrapper only adds the lock. The cache holds the map from key to node and the list the nodes sit in, with a head and a tail that never hold data.",
    table: { head: ["Operation", "Map", "List", "Cost"], rows: [
      ["get hit", "find node", "unlink, add at front", "O(1)"],
      ["get expired", "find node, erase", "unlink", "O(1)"],
      ["put new, full", "erase victim, insert", "unlink node before tail, add at front", "O(1)"],
      ["put existing", "find node, update value and expiry", "unlink, add at front", "O(1)"],
    ] },
    code: {
      file: "LRU cache with TTL: map plus doubly linked list, and a locked wrapper",
      java: `import java.util.*;
import java.util.function.BiConsumer;

public class LruDemo {
    static class Node {
        final String key;
        int value, expiresAt;
        Node prev, next;
        Node(String key, int value, int expiresAt) { this.key = key; this.value = value; this.expiresAt = expiresAt; }
    }

    static class LruCache {
        private final int capacity, ttl;
        private final Map<String, Node> map = new HashMap<>();
        private final Node head = new Node(null, 0, 0), tail = new Node(null, 0, 0);   // sentinels: no null checks
        private final BiConsumer<String, String> onRemove;
        LruCache(int capacity, int ttl, BiConsumer<String, String> onRemove) {
            this.capacity = capacity; this.ttl = ttl; this.onRemove = onRemove;
            head.next = tail; tail.prev = head;
        }
        private void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
        private void addFront(Node n) { n.prev = head; n.next = head.next; head.next.prev = n; head.next = n; }

        Integer get(String key, int now) {
            Node n = map.get(key);
            if (n == null) return null;
            if (now >= n.expiresAt) {                             // lazy expiry: checked only when read
                unlink(n); map.remove(key); onRemove.accept(key, "expired");
                return null;
            }
            unlink(n); addFront(n);
            return n.value;
        }
        void put(String key, int value, int now) {
            Node n = map.get(key);
            if (n != null) { n.value = value; n.expiresAt = now + ttl; unlink(n); addFront(n); return; }
            if (map.size() == capacity) {
                Node victim = tail.prev;                          // least recently used
                unlink(victim); map.remove(victim.key); onRemove.accept(victim.key, "evicted");
            }
            n = new Node(key, value, now + ttl);
            map.put(key, n); addFront(n);
        }
        String order() {
            StringBuilder sb = new StringBuilder();
            for (Node n = head.next; n != tail; n = n.next) sb.append(n == head.next ? "" : " ").append(n.key);
            return sb.toString();
        }
    }

    static class SafeLruCache {                                   // one lock: get also writes, so every call takes it
        private final LruCache cache;
        SafeLruCache(LruCache cache) { this.cache = cache; }
        synchronized Integer get(String key, int now) { return cache.get(key, now); }
        synchronized void put(String key, int value, int now) { cache.put(key, value, now); }
        synchronized String order() { return cache.order(); }
    }

    static final int[] counts = new int[2];                       // evicted, expired
    static final SafeLruCache cache = new SafeLruCache(new LruCache(${LRU.capacity}, ${LRU.ttl}, (key, why) -> {
        System.out.println("  " + why + " " + key);
        counts[why.equals("evicted") ? 0 : 1]++;
    }));

    static void put(String key, int value, int now) {
        System.out.println("put " + key + "=" + value + " @" + now);
        cache.put(key, value, now);
    }
    static void get(String key, int now) {
        System.out.println("get " + key + " @" + now);
        Integer v = cache.get(key, now);
        System.out.println("  = " + (v == null ? "miss" : v));
    }

    public static void main(String[] args) {
        ${LRU.ops.map((o) => (o.op === "put" ? `put("${o.k}", ${o.v}, ${o.t});` : `get("${o.k}", ${o.t});`)).join("\n        ")}
        System.out.println("evicted " + counts[0] + ", expired " + counts[1]);
        System.out.println("newest first: " + cache.order());
    }
}`,
      cpp: `#include <functional>
#include <iostream>
#include <memory>
#include <mutex>
#include <optional>
#include <string>
#include <unordered_map>

struct Node {
    std::string key;
    int value = 0;
    int expiresAt = 0;
    Node* prev = nullptr;
    Node* next = nullptr;
};

class LruCache {
public:
    using Listener = std::function<void(const std::string&, const char*)>;
    LruCache(size_t capacity, int ttl, Listener onRemove) : capacity_(capacity), ttl_(ttl), onRemove_(std::move(onRemove)) {
        head_.next = &tail_; tail_.prev = &head_;                 // sentinels: no null checks
    }
    LruCache(const LruCache&) = delete;                           // the nodes point at head_ and tail_
    LruCache& operator=(const LruCache&) = delete;

    std::optional<int> get(const std::string& key, int now) {
        auto it = map_.find(key);
        if (it == map_.end()) return std::nullopt;
        Node* n = it->second.get();
        if (now >= n->expiresAt) {                                // lazy expiry: checked only when read
            unlink(n);
            std::string k = key;
            map_.erase(it);
            onRemove_(k, "expired");
            return std::nullopt;
        }
        unlink(n); addFront(n);
        return n->value;
    }
    void put(const std::string& key, int value, int now) {
        auto it = map_.find(key);
        if (it != map_.end()) {
            Node* n = it->second.get();
            n->value = value; n->expiresAt = now + ttl_;
            unlink(n); addFront(n);
            return;
        }
        if (map_.size() == capacity_) {
            Node* victim = tail_.prev;                            // least recently used
            std::string k = victim->key;
            unlink(victim);
            map_.erase(k);
            onRemove_(k, "evicted");
        }
        auto n = std::make_unique<Node>();
        n->key = key; n->value = value; n->expiresAt = now + ttl_;
        addFront(n.get());
        map_[key] = std::move(n);
    }
    std::string order() const {
        std::string s;
        for (const Node* n = head_.next; n != &tail_; n = n->next) s += (n == head_.next ? "" : " ") + n->key;
        return s;
    }
private:
    static void unlink(Node* n) { n->prev->next = n->next; n->next->prev = n->prev; }
    void addFront(Node* n) { n->prev = &head_; n->next = head_.next; head_.next->prev = n; head_.next = n; }

    size_t capacity_;
    int ttl_;
    Listener onRemove_;
    std::unordered_map<std::string, std::unique_ptr<Node>> map_;
    Node head_, tail_;
};

class SafeLruCache {                                              // one lock: get also writes, so every call takes it
public:
    SafeLruCache(size_t capacity, int ttl, LruCache::Listener on) : cache_(capacity, ttl, std::move(on)) {}
    std::optional<int> get(const std::string& key, int now) { std::lock_guard<std::mutex> g(lock_); return cache_.get(key, now); }
    void put(const std::string& key, int value, int now) { std::lock_guard<std::mutex> g(lock_); cache_.put(key, value, now); }
    std::string order() { std::lock_guard<std::mutex> g(lock_); return cache_.order(); }
private:
    std::mutex lock_;
    LruCache cache_;
};

int main() {
    int evicted = 0, expired = 0;
    SafeLruCache cache(${LRU.capacity}, ${LRU.ttl}, [&](const std::string& key, const char* why) {
        std::cout << "  " << why << " " << key << "\\n";
        (std::string(why) == "evicted" ? evicted : expired)++;
    });
    auto put = [&](const std::string& key, int value, int now) {
        std::cout << "put " << key << "=" << value << " @" << now << "\\n";
        cache.put(key, value, now);
    };
    auto get = [&](const std::string& key, int now) {
        std::cout << "get " << key << " @" << now << "\\n";
        auto v = cache.get(key, now);
        std::cout << "  = " << (v ? std::to_string(*v) : "miss") << "\\n";
    };
    ${LRU.ops.map((o) => (o.op === "put" ? `put("${o.k}", ${o.v}, ${o.t});` : `get("${o.k}", ${o.t});`)).join("\n    ")}
    std::cout << "evicted " << evicted << ", expired " << expired << "\\n";
    std::cout << "newest first: " << cache.order() << "\\n";
}`,
    },
    cards: [
      { id: "structure", q: "Why a hash map and a doubly linked list, and why sentinels?", a: `A map alone gives O(1) lookup but no order, and a list alone gives order but O(n) lookup. The map stores a pointer to each node, so a get finds the node in O(1) and the doubly linked list unlinks it and moves it to the front in O(1). A singly linked list cannot unlink a node without finding its previous one. In the program the cache of ${LRU.capacity} ends as "${lr.newest.join(" ")}" newest first.\n\nTwo **sentinel** nodes, a head and a tail that hold no data, remove every null check: the first and last real node always have a neighbour. The LeetCode 146 solution "LRU Cache" in the solve sheet uses the same shape, without the expiry.\n\nIf the interviewer asks whether you can use the library: in Java, \`LinkedHashMap\` with \`accessOrder\` set to true and \`removeEldestEntry\` overridden to return true when the size passes the capacity is a working LRU in a few lines, and you should say so. Then say that you will build the list by hand because that is the question, and that the TTL, the listener and the lock are yours to add either way.`, trap: "A singly linked list, or an array that shifts on every access. Moving a node becomes O(n) and the design is no better than a scan. The other trap is answering with only the library class: interviewers usually want the hand-built list." },
      { id: "lazy-ttl", q: "How do you add a TTL, and why check it lazily?", a: `Store \`now + ttl\` in the node when it is put, and compare on a get: if \`now\` is at or past it, remove the node and report a miss. In the program the TTL is ${LRU.ttl} ticks, so ${lr.expiries.map((k) => `\`${k}\``).join(" and ")} were found expired when read, and counted as ${lr.expired} expiries. The clock is passed in as \`now\`, so the same calls always print the same lines and tests need no sleeping.\n\nNo timer thread means no extra race and no cost when nobody reads. The price is that an expired entry nobody reads keeps its slot: in the program the expired \`${lr.stale.staleHeld}\` still holds a slot when \`${lr.stale.putKey}\` is put, so the entry that is evicted is \`${lr.stale.victim}\`, which is still valid, because it was the least recently used.`, trap: "Checking expiry only in a background sweep. A read can return a stale value in the gap, and the sweep thread needs the lock too." },
      { id: "locking", q: "How do you make it thread-safe, and why not a read lock?", a: "The map and the list must change together, so one lock wraps `get` and `put` in a small wrapper class: `synchronized` methods in Java, a `std::mutex` with `lock_guard` in C++. A `get` is not a read-only call here, because a hit moves the node to the front and an expired hit removes it, so even gets write to the list.\n\nThe race without the lock: two threads call `put` on a full cache, both see it full, and both unlink the same victim, so the list is corrupted. The programs call the wrapper from one thread so the lines are the same every time, but the lock is real in both. If one lock becomes the limit, split the cache into shards by key hash, each with its own lock and list.\n\nOne more trap in the programs: the eviction listener runs while the lock is held. A listener that calls back into the cache, or waits on another lock, can deadlock or re-enter. Real code collects the removed keys and calls listeners after releasing the lock.", trap: "Using `ConcurrentHashMap` and calling it safe. The map is, but the list that holds the order is not, and the two can disagree." },
      { id: "extend-lfu", q: "Extend it: least frequently used instead of least recently used.", a: "Make eviction a small `EvictionPolicy` with `onGet`, `onPut` and `victim`. LRU is the list as it is. LFU keeps a count for each key and groups keys by count, one list per count, with the lowest count remembered, so the victim is the oldest key in the lowest-count list, still O(1). The map, the TTL and the lock do not change.\n\nSay what you do on a tie, here the least recently used among the lowest count, and note that an old popular key can stay forever, so some systems decay the counts.", trap: "Copying the whole cache class for LFU. The map, TTL and locking are duplicated and the two copies drift apart." },
      { id: "extend-ttl", q: "Extend it: a different TTL for each entry, and expired entries that free their slot.", a: "Add an optional `ttl` parameter to `put` and store the expiry in the node, which the node already does. To free slots without waiting for a read, keep a **min-heap of expiry times** (with the key), and at the start of each `put` pop the entries whose time has passed. That costs O(log n) per entry, not O(1), and an entry that was updated needs its old heap item ignored or removed.\n\nA background sweeper thread is the other option, and it must take the same lock. Lazy expiry plus a sweep at put time is usually enough and has no extra thread.", trap: "One timer or thread per entry. A cache of a million entries makes a million timers, and each one needs the lock." },
    ],
  },
];
