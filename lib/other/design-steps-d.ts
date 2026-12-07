// Step-by-step versions of the low-level design chapters (method, patterns and the LLD cases). Merged by design.ts.
// Numbers come from LLD in design-calc.ts, never typed by hand.
import { BLOCK_FRAME, BOOKING, bookingPlan, SPLIT, splitPlan, framed, LLD, LLD_FRAME, PARKING, parkingFee, VENDING, vendingChange } from "./design-calc.ts";
import type { Step } from "./types.ts";

const bp = bookingPlan(), sp = splitPlan();

export const STEPS_D: Record<string, Step[]> = {
  lldmethod: framed(BLOCK_FRAME, [
    "In a machine-coding round you get a small problem, such as a parking lot, and must turn it into classes that run. Candidates fail by coding too early, putting everything in one class, or ending with code that does not run.",
    "Work in short passes and say each one out loud: **requirements, entities, relationships, interfaces, patterns, concurrency, then a main that runs it**. The interviewer follows your thinking and can steer you early.",
    "Underline the nouns in the requirements and make them classes. Give each verb to the class that owns the data it needs. Put an interface where a rule can change, then ask who calls this at the same time and protect the shared state.",
    "A plain class when nothing varies. Strategy for a rule with versions, Factory to choose the class, Observer for notifications, State for status-driven behaviour. Pick a pattern only when you can name the problem it solves.",
    `The round is **${LLD.roundLo} to ${LLD.roundHi} minutes**. Spend the first **${LLD.clarify}** on requirements and keep the last **${LLD.extend}** for running the main and one extension. Graded on running code, separation of concerns, extensibility and naming.`,
    "Starting to code at once and finding a missing requirement late, a Manager class that does everything, patterns forced where nothing varies, and no main to show it works. A new rule that needs an edited if-else shows the design was not extensible.",
    "\"Let me list the use cases first. The nouns give me my classes, and the rules that may change go behind interfaces. I will protect the shared state with a lock, run a main with one failure case, and then show how a new rule is one new class.\"",
  ]),
  lldpatterns: framed(BLOCK_FRAME, [
    "Every LLD problem has a part that changes (payment mode, pricing, who gets notified) and a part that should not. Without a pattern, the changing part is an if-else edited every time a requirement arrives.",
    "A pattern is a **named fix for a common problem**, so you and the interviewer can say it in one word. You do not need many. Eight cover almost every machine-coding round.",
    "Strategy hides a rule behind an interface, and Factory chooses which class to build. Singleton gives one safe shared instance. Observer notifies many listeners, State changes behaviour with status, Builder builds a many-field object, Decorator wraps to add behaviour, Command makes an action an object.",
    "Prefer an interface plus small classes (Strategy, State) when behaviour varies, and wrapping (Decorator) when extras combine. For Singleton, a function-local static in C++ or double-checked locking with a `volatile` field in Java; a plain class when none of this is needed.",
    "The sample program runs Strategy plus Factory for three payment modes: adding a fourth mode is one new class and one line in the factory, and checkout is not edited. Each mode keeps its own rule, so the wallet declines the second payment when the balance runs out.",
    "Double-checked locking without `volatile` can expose a half-built object. A Singleton hides global state and makes tests hard. Observers that are never removed leak. A pattern used with no reason adds files and no value.",
    "\"Payment mode will change, so it is a Strategy and a factory picks the class. The registry is a thread-safe Singleton. I only use a pattern when I can name the change it protects against.\"",
  ]),
  lldparking: framed(LLD_FRAME, [
    `Park and unpark vehicles on a lot with ${PARKING.floors} floors, small and medium spots, a ticket on entry and a fee on exit. Confirm what is out of scope (gates, payment), how the fee is charged and what happens when the lot is full.`,
    "`ParkingLot`, `Floor`, `Spot` and `Ticket` come from the nouns (the vehicle is just a plate and a size on the ticket). The verbs go to the owner of the data: a floor takes and frees its spots, the lot issues and closes tickets, the fee strategy prices a stay.",
    "`ParkingLot` holds floors, open tickets and a `FeeStrategy`. `park(plate, size, nowMin)` asks floors in order for a spot that fits and returns a `Ticket`, and `unpark(ticketId, nowMin)` frees the spot and returns the fee. The clock is passed in so the run is the same every time.",
    `**Strategy** for the fee: \`HourlyFee\` bills each started hour, so a ${PARKING.stayMin} minute car stay at ${PARKING.rateMedium} rupees an hour costs ${parkingFee(PARKING.rateMedium, PARKING.stayMin)}. A weekend rule is another class. Nearest free spot is a scan in floor order, smallest fitting size first.`,
    "The shared state is the `taken` flag of the spots on a floor. Two cars can both see a spot free, so check and set run together under **one lock per floor**. Different floors use different locks, and tickets use a concurrent map and an atomic counter.",
    "EV charging adds a spot type and a charge strategy. Weekend pricing is one new `FeeStrategy`. A different spot choice (cheapest, nearest to the lift) is a second strategy. Each should touch one class, plus one line where it is created.",
    `"Floors own their spots and lock them. The lot gives out tickets and asks a fee strategy for the price, so new pricing is a new class. The main parks ${PARKING.vehicles} vehicles, lets ${PARKING.left} leave and prints its fee, so you can see it run."`,
  ]),
  lldvending: framed(LLD_FRAME, [
    `A machine takes coins, lets the customer pick an item, gives it out and returns change. Confirm the coins (${VENDING.coins.join(", ")} rupees), whether the machine keeps coins for change, and what happens when it cannot make change or sells out.`,
    "`VendingMachine`, `Item` with a price and a stock, the coin box, and one class per state. The machine owns the balance, the inventory and the box, and hands every action to its current state.",
    "`State` has `insert(coin)` and `select(code)`. `Idle`, `HasMoney`, `Dispensing` and `SoldOut` each decide what the action means and which state comes next. `change(amount)` is a method on the machine, so a refund can reuse it.",
    `**State pattern** for the status-driven behaviour. Change takes the largest coin first, which gives the fewest coins for ${VENDING.coins.join(", ")}: the second purchase returns ${vendingChange().coins.join("+")}. Greedy is wrong for sets like ${VENDING.hard.join(", ")}.`,
    "The shared state is the machine's current state, the balance and the coin box. Two `select` calls at once could both see the balance as enough and both dispense, spending one balance twice and giving change from coins already handed out. So `insert` and `select` run under **one lock on the machine** (`synchronized` in Java, one `std::mutex` in C++), and the machine moves to `Dispensing` before it gives anything out.",
    "Card payment is a payment interface with a gateway that can fail, so the item is given only after the charge succeeds. Refund is a new method on `State` that returns the balance using the change routine. A new state is a new class.",
    "\"Each state is a class, so a coin or a button means what the current state says. Change is worked out before the item is given out, using the largest coin first, which is right for these coins. The main shows an exact sale and a sale with change.\"",
  ]),
  lldbooking: framed(LLD_FRAME, [
    `Book a seat for a show: hold it for ${BOOKING.holdMin} minutes, then confirm it, and never sell one seat twice. Confirm that payment is outside the class, that only the holder can confirm, and that an expired hold frees the seat. The load and queue side is the chapter "Case study: flash sales and ticket booking", which comes later in the roadmap.`,
    "`Show` owns the seat map and one lock, `Seat` has a holder, a hold expiry and a booked flag, and `Booking` records a confirmed seat. A seat is free, held or booked, and a hold counts only while its expiry is in the future.",
    "`hold(seat, user, now)` returns the expiry or refuses. `confirm(seat, user, now)` checks that this user holds it, the hold is live and the seat is not booked. `freeCount(now)` counts seats that are not booked and have no live hold. The clock is passed in, so every run prints the same lines.",
    `No heavy pattern is needed: the design is one class with a lock and a clock. The lazy expiry is the idea to say out loud: a hold stores \`now + ${BOOKING.holdMin}\` and is checked on use, so ${BOOKING.users.first}'s hold on ${bp.seat} that ended at ${bp.firstUntil} just stops counting, with no timer.`,
    `The shared state is the seat map. \`hold\` reads whether a seat is free and then writes the holder, so two threads can both see it free. The check and the set run under **one lock per show** (\`ReentrantLock\` in Java, \`std::mutex\` in C++), and the race on ${bp.raceSeat} always ends with one hold granted and ${BOOKING.users.racers.length - 1} rejected.`,
    "Extending a hold is one method under the same lock, with a cap. Coupons and pricing go to a price strategy that the confirm asks, and a single-use coupon is marked used in the same step as the booking. A different seat choice (best seats together) is a separate class.",
    `"A hold is a lock with an expiry, checked on use. Check and set run under one lock per show, so two users cannot both get a seat. The main shows a hold expiring, a second user taking the seat, and a race that always has one winner."`,
  ]),
  lldsplit: framed(LLD_FRAME, [
    `Share expenses in a group of ${SPLIT.friends.length} friends: a bill is paid by one person and split equally, by exact amounts or by percent, and the app shows who owes whom. Confirm whole rupees or paise, one payer per bill, and whether the app should suggest settling up.`,
    "`Group` holds the people and one net balance each, `Expense` has a payer, a total and the shares, and `SplitStrategy` turns a total into shares. The balance is what a person paid minus what they owe, so the balances of a group add to zero.",
    "`SplitStrategy.shares(total, n)` returns an integer share per person, and `Group.addExpense(payer, total, strategy)` credits the payer and debits each share. `settle()` reads the balances and prints the transfers. Wrong totals or percents are refused before any balance changes.",
    `**Strategy** for the split rule, so a new type is a new class. Settling matches the largest creditor with the largest debtor, so ${SPLIT.friends.length} people need at most ${SPLIT.friends.length - 1} transfers: here ${sp.transfers.length}. Money is integers, with leftover rupees given one each to the first people.`,
    "The shared state is the balance array. If two expenses are added at once, a read-modify-write on a balance can lose an update, so `addExpense` and `settle` run under one lock per group (`synchronized` in Java, a `std::mutex` in C++), and the balances never show half an expense. The programs call it from one thread to keep the output fixed.",
    `Split by shares is a new strategy. Several groups are one \`Group\` per id, each with its own lock. Foreign currency converts to one group currency when the expense is added, with the rate stored. Greedy is not always the fewest transfers: for ${SPLIT.hard.join(", ")} it takes ${sp.hardGreedy} but ${sp.hardBest} is possible.`,
    `"Each bill is a strategy that returns integer shares, and each person has one balance. Settling is greedy, so at most n-1 transfers, and I would say it is not always the minimum. The main prints the shares, the balances and the transfers."`,
  ]),
};
