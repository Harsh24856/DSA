Your data lives on several machines now ([[data]]). Suddenly the cable between two data centres breaks. Both are alive, but they cannot talk. A customer in Mumbai wants to withdraw money. Mumbai does not know what Delhi has just paid out. **What should it answer?** That one question is this lesson.

## CAP: you have to choose

Mumbai has exactly two possibilities:

:::
#### Refuse
"Sorry, please try later."

Nobody sees wrong data. You chose **consistency**.
#### Answer
"Here you are."

Service goes on, perhaps with old data. You chose **availability**.
:::

There is no third one. That is the whole CAP theorem: during a **partition** (P), choose C or A.

People say "pick two of three". That is misleading. You do not choose P. Cables break whether you like it or not.

> CAP is a question for the bad day: when the network is split, do you refuse or do you guess?

### And on normal days? PACELC

Even when everything works, asking the other data centre takes time, about 150 ms between continents. So you still choose: **wait** for the others, or answer quickly. That is the second half of PACELC: else, latency or consistency.

## It is not one choice for the whole app

| Feature | Old data for 5 seconds? | Choose |
| Account balance | terrible | strong |
| Last cinema seat | terrible | strong |
| Your own profile after you edited it | confusing | read your own writes |
| Number of likes | nobody cares | eventual |

**Eventual consistency** means: if nobody writes for a moment, all copies become equal. Not now, but soon.

Say in the interview: "Payments strong, likes eventual." One sentence, and they know you understood it.

## Quorums: a dial instead of a switch

We have $N$ copies. A write waits for $W$ of them. A read asks $R$ of them and takes the newest answer. The rule:

$$ W + R > N \quad \Rightarrow \quad \text{a read always sees the last write} $$

Why? Take N = 3, W = 2, R = 2. The write is on two of three. You ask two of three. They **must** share at least one, and that one knows. 2 + 2 = 4, more than 3.

With W = 1 and R = 1: written on A, read from C. Bad luck, old data.

| N, W, R | Sum | What you get |
| 3, 2, 2 | 4 | fresh, one machine may die |
| 3, 3, 1 | 4 | fresh, fast reads, writes stop if one dies |
| 3, 1, 1 | 2 | fast, may be old |

!lab

?? N = 5, W = 3. Which R gives fresh reads?
* 3
- 2
- 1
= 3 + 3 = 6 is more than 5. With R = 2 the sum is 5, which is not enough.

## Two writes at the same moment

During the split, Ana puts milk in the cart in Mumbai, and Ben puts bread in the same cart in Delhi. The network comes back. Which one is right?

- **Last write wins:** compare the clocks, throw one away. Simple, and the milk is silently gone. And clocks of two machines are never exactly equal.
- **Keep both** and merge: milk and bread. Version vectors tell you that neither of them knew the other.

Amazon's cart chose the second. For a cart, that is clearly better.

## What to remember for interviews

"During a partition I must refuse or risk old data. Money refuses, the feed answers." Then the quorum rule with 3, 2, 2. And one sentence most people forget: even without a partition, strong consistency costs a round trip.
