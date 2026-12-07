// Step-by-step versions of the low-level design chapters (method, patterns and the LLD cases). Merged by design.ts.
// Numbers come from LLD in design-calc.ts, never typed by hand.
import { BLOCK_FRAME, framed, LLD } from "./design-calc.ts";
import type { Step } from "./types.ts";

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
};
