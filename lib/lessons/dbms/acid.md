You send 500 rupees to a friend. Two steps: minus 500 from you, plus 500 to them. After the first step the power fails. Your money is gone, theirs has not arrived. This must **never** happen. So we need a bracket around both steps: a **transaction**.

## All or nothing

```sql
CREATE TABLE account (name TEXT PRIMARY KEY, money INTEGER);
INSERT INTO account VALUES ('you', 1000), ('friend', 200);
BEGIN;
UPDATE account SET money = money - 500 WHERE name = 'you';
UPDATE account SET money = money + 500 WHERE name = 'friend';
COMMIT;
SELECT name, money FROM account;
BEGIN;
UPDATE account SET money = money - 500 WHERE name = 'you';
ROLLBACK;
SELECT name, money FROM account;
```
```out
you | 500
friend | 700
you | 500
friend | 700
```

- `BEGIN` opens the bracket.
- `COMMIT` closes it: everything counts now.
- `ROLLBACK` throws it away: as if nothing had happened.

In the second part we took 500 away and then changed our mind. The numbers are the same as before.

## The four letters

| Letter | Promise | With the money |
| **A**tomicity | all or nothing | never only one of the two steps |
| **C**onsistency | the rules hold before and after | no account below 0, if the rule says so |
| **I**solation | the others do not see half-finished things | nobody sees the moment when 500 are missing |
| **D**urability | what is confirmed stays | even if the power fails one second later |

Consistency is a common effort. The database guards the rules you have written (keys, CHECK). But that you give your friend the same amount that you take away, that is **your** job.

?? The app shows "payment done", then the server crashes. After the restart the payment must be there. Which letter?
* D, durability
- A, atomicity
- I, isolation
= Atomicity would be about a half-done payment. This one was finished and confirmed.

## How can it survive a crash?

Writing the real tables is slow, because the rows lie all over the disk. So at COMMIT the database does something smart. It has a diary, the **write-ahead log**.

> First write into the diary what you are going to do. Only then do it.

!flow

1. Write into the log: "you: 1000 to 500", "friend: 200 to 700".
2. Write "COMMIT" and really put it on the disk.
3. Tell the user "done".
4. Change the real tables some time later, in peace.

!diagram

### The crash

After the restart, the database reads its diary:

- There is a COMMIT? Then do it again, if it is missing in the tables. (**redo**, gives D)
- There is no COMMIT? Then take it back. (**undo**, gives A)

Why is the log faster? It is one file, and you only write at the end. No jumping around.

## Isolation in levels

Perfect isolation is slow. So you may choose how much you need. The three things that can go wrong:

- **Dirty read**: you read something that is not confirmed yet, and the other one takes it back.
- **Non-repeatable read**: you read the same row twice and get two values, because somebody changed it in between.
- **Phantom**: you count the orders twice, and the second time there is a new one.

| Level | Dirty read | Non-repeatable | Phantom |
| Read uncommitted | possible | possible | possible |
| Read committed | no | possible | possible |
| Repeatable read | no | no | possible |
| Serializable | no | no | no |

Each step takes one problem away. PostgreSQL uses read committed if you say nothing, MySQL uses repeatable read. How the databases do this comes in [[concurrency]].

## Simply remember

- Transaction: a bracket around steps that belong together.
- ACID: all or nothing, rules hold, not visible half-done, stays for ever.
- First the log, then the tables.
