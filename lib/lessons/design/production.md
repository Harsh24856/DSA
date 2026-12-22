Your design is drawn, the interviewer nods. "And how do you **release** a new version on Friday?" Now most people are silent. But look at the big outages of the last years: nearly none came from too many users. Most came from a **change** that somebody made. So this lesson is about changing things without falling over.

## The rule behind everything

> Small, visible, reversible.

A change with 20 lines: you can read it, understand it, undo it. A change with 20,000 lines after three months: when something breaks, nobody knows which line it was.

## From your computer to the user

!flow

### Tests

On every change, automatically. And please also for **configuration**. A wrong line in a config file reaches all servers in one second, faster than any code, and has taken down half of the internet more than once.

### Dark: feature flags

```text
if (flag("new_checkout", user)) { ... } else { ... }
```

The code is there, but switched off. So "deploy" and "release" are two different things. And the way back is a **switch** and not a new deployment.

(And delete old flags. 200 forgotten switches are their own nightmare.)

### Canary

First 1% of the users. Compare them with the others: more errors? Slower? Then 10%, 50%, 100%. If something is wrong, 1% had a bad minute, not all.

The name comes from the miners who took a bird with them into the mine.

### Look

| | Tells you |
| Metrics | **that** something is wrong |
| Traces | **where** |
| Logs | **why** |

And look at what people feel: errors, waiting time. Not only CPU.

### Back

If it is bad: **first go back, then think.** Not "I almost have it". Every minute of searching is a minute of outage.

?? One minute after a release, errors rise. What do you do first?
* Roll back
- Read the logs to find the cause
- Add more servers
= Stop the pain first. The logs are still there afterwards.

## The hard case: the database

Code can go back in a minute. A deleted column cannot. You want to rename `name` to `full_name`. During the release, old and new servers run **at the same time**. If you simply rename, the old ones break.

So in steps that each work with both:

1. **Expand:** add `full_name`. Nobody uses it.
2. Write to **both**.
3. **Migrate:** copy the old rows, slowly.
4. Read from the new one.
5. **Contract:** much later, delete `name`.

After each step you can stop, and go back one step.

## How good must we be? The error budget

Our goal (SLO) is 99.9%. So 0.1% may go wrong. In a month of 30 days: 43,200 minutes × 0.001 = 43 minutes.

That is a **budget**. Is there some left? Be brave, release. Is it used up? No new features, only repairs. It ends the eternal quarrel between "faster!" and "safer!" with a number.

## After the accident

Write down what happened: when, what, how found, how repaired. And **without blame**. Not "Ravi deleted the table", but "how could a single command delete the table?" If Ravi is punished, the next one will hide his mistake, and you learn nothing.

One last trap: is your dashboard running on the system it watches? Then both are gone at the same moment. It has happened to very large companies.

## What to remember for interviews

"Small changes behind flags, a canary with automatic comparison, rollback first and analysis later. Database changes as expand, migrate, contract. An error budget decides how brave we are." Five sentences that hardly anybody says, and every interviewer has lived through.
