On a form the field "phone" is empty. What does that mean? That the person has no phone? That they forgot it? That they do not want to say? We do not know. In SQL, this "we do not know" has a name: **NULL**. It is not 0, and it is not an empty text.

## Unknown compared with something

Is an unknown number equal to 5? Unknown. Is it different from 5? Also unknown. Are two unknown numbers equal? **Still** unknown!

So SQL has three answers: true, false, **unknown**. And WHERE only keeps the rows with true.

```sql
CREATE TABLE people (name TEXT, city TEXT);
INSERT INTO people VALUES ('Asha', 'Pune'), ('Ravi', 'Delhi'), ('Zoya', NULL);
SELECT name FROM people WHERE city <> 'Pune';
```
```out
Ravi
```

Where is Zoya? Her city is unknown. "Unknown is not Pune" gives unknown, not true. So she is missing. This is the most common NULL mistake.

### How to do it right

```sql
SELECT name FROM people WHERE city <> 'Pune' OR city IS NULL;
```
```out
Ravi
Zoya
```

> Never write `= NULL`. Always `IS NULL` or `IS NOT NULL`.

## AND, OR with unknown

You do not have to learn a table by heart. Just think: "Does it matter what the unknown one is?"

- false AND unknown: false. It does not matter any more.
- true AND unknown: unknown. Now everything depends on it.
- true OR unknown: true. It does not matter.
- false OR unknown: unknown.

!lab

!diagram

## The trap: NOT IN

You look for people whose city is not in a list, and the list contains a NULL:

```sql
SELECT COUNT(*) FROM people WHERE name NOT IN ('Asha', NULL);
```
```out
0
```

Nobody! Why? For Ravi the question is: "Ravi is not Asha **and** Ravi is not unknown". The second half is unknown, so the whole thing is never true.

If the list comes from another table, one single NULL there empties your whole result. Use `NOT EXISTS`, or filter the NULLs out of the list.

?? A table has 10 rows, and 3 have no city. How many does `WHERE city = NULL` return?
* 0
- 3
- 7
= Nothing is ever "equal to unknown". You need IS NULL, then it is 3.

## NULL while calculating

- 5 + NULL is NULL. One unknown makes everything unknown.
- SUM, AVG, MIN and MAX **skip** the NULLs.

```sql
CREATE TABLE marks (points INTEGER);
INSERT INTO marks VALUES (10), (NULL), (20);
SELECT AVG(points), SUM(points), COUNT(*) FROM marks;
```
```out
15 | 30 | 3
```

The average is 30 / 2 = 15, not 30 / 3 = 10. Three rows, but only two known numbers. Is that what you want? If the missing one shall count as 0, say so: `AVG(COALESCE(points, 0))`.

### COALESCE: the replacement

`COALESCE(a, b, c)` takes the first one that is not NULL. For example `COALESCE(mobile, landline, 'no phone')`.

## Two more tools for filtering

- `LIKE 'A%'`: starts with A. `%` is any number of characters, `_` exactly one.
- `CASE WHEN salary > 80 THEN 'high' ELSE 'normal' END`: an if inside of a query.

## What to remember for interviews

- NULL means unknown. A comparison with it is unknown.
- WHERE keeps only true.
- NOT IN with a NULL in the list returns nothing.
- Averages skip NULLs.
