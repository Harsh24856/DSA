A database is like a house. Some commands **build** it: walls, rooms. Others only carry furniture in and out. And others decide who gets a key. SQL has a name for each group, and interviewers like to ask them.

## The four groups

| Group | For | Commands |
| **DDL** (definition) | building | CREATE, ALTER, DROP, TRUNCATE |
| **DML** (manipulation) | furniture | INSERT, UPDATE, DELETE |
| **DCL** (control) | keys | GRANT, REVOKE |
| **TCL** (transaction) | all or nothing | COMMIT, ROLLBACK, SAVEPOINT |

## Building with rules

```sql
CREATE TABLE account (
  id INTEGER PRIMARY KEY,
  owner TEXT NOT NULL,
  email TEXT UNIQUE,
  money INTEGER DEFAULT 0 CHECK (money >= 0)
);
INSERT INTO account (id, owner, email) VALUES (1, 'Asha', 'a@x');
SELECT * FROM account;
```
```out
1 | Asha | a@x | 0
```

Each word at the end of a line is a guard:

- `NOT NULL`: must be filled in.
- `UNIQUE`: no value twice.
- `DEFAULT 0`: if nothing is said, 0.
- `CHECK (money >= 0)`: nonsense is refused.

> A rule in the database holds for everybody. A rule in the app holds only for this app.

## Three ways to delete

:::
#### DELETE
Takes out chosen rows, one by one. Slow with many, but with WHERE, and you can take it back.
#### TRUNCATE
Empties the whole table at once. Fast, no WHERE. The empty table remains.
#### DROP
Tears down the table itself. Content **and** structure are gone.
:::

Furniture out, room empty, room torn down.

And the classic accident: `DELETE FROM account;` with the WHERE forgotten. Everything is gone. So first write a SELECT with the same WHERE and look at what comes. Then turn it into a DELETE.

## Try it out and take it back

```sql
INSERT INTO account VALUES (2, 'Ravi', 'r@x', 100);
BEGIN;
UPDATE account SET money = 500 WHERE id = 1;
SAVEPOINT halfway;
UPDATE account SET money = 0 WHERE id = 2;
ROLLBACK TO halfway;
COMMIT;
SELECT owner, money FROM account ORDER BY id;
```
```out
Asha | 500
Ravi | 100
```

A **savepoint** is like saving in a computer game. We go back to it. The step with Ravi is undone, the one with Asha stays.

!flow

## My query is slow. What now?

Do not guess. Ask in this order:

1. **Look at the plan**: `EXPLAIN` before the query. Does it say "scan" on a big table? Then it reads everything.
2. **Is there an index** on the columns in WHERE and JOIN?
3. **Can the index be used?** `WHERE YEAR(hired) = 2024` hides the column in a function. Better: `hired >= '2024-01-01' AND hired < '2025-01-01'`.
4. **Do I fetch too much?** `SELECT *` brings 40 columns, you need 3.
5. **One query per row?** The program asks 100 times instead of once with a join.

!diagram

A condition that can use an index is called **sargable**. Rule of thumb: the column stands **alone** on its side.

And a **covering index** contains everything the query needs. Then the table is not touched at all.

?? Which condition can use an index on price?
* price > 100 / 2
- price * 2 > 100
- ABS(price) > 50
= Here the column is alone. The right side is calculated once.

## View or materialized view?

- A **view** is a saved question. It stores no data, each time it is asked again. Always fresh.
- A **materialized view** is a saved **answer**. Fast, but it gets old and must be refreshed.

## What to remember for interviews

- DDL builds, DML fills, DCL gives keys, TCL all or nothing.
- DELETE rows, TRUNCATE all rows, DROP the table.
- Slow: EXPLAIN first, then index, then keep the column alone.
