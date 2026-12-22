You have two lists. On one: people and the number of their department. On the other: number and name of the departments. You want "Asha works in IT". So you put a finger on Asha, see number 1, look for number 1 in the other list and read "IT". That is a **join**. Nothing else.

## Two small tables

```sql
CREATE TABLE dept (id INTEGER, name TEXT);
CREATE TABLE emp (name TEXT, dept_id INTEGER);
INSERT INTO dept VALUES (1, 'IT'), (2, 'Sales'), (3, 'HR');
INSERT INTO emp VALUES ('Asha', 1), ('Ravi', 1), ('Meera', 2), ('Kabir', NULL);
SELECT e.name, d.name FROM emp e JOIN dept d ON e.dept_id = d.id ORDER BY e.name;
```
```out
Asha | IT
Meera | Sales
Ravi | IT
```

Look who is missing: Kabir has no department. HR has no people. Both have **no partner**, and so they fall out.

That is an **INNER JOIN**. Only pairs.

## Keep the ones without a partner

"But I want to see **all** employees!" Then a **LEFT JOIN**. The left table stays complete. Where there is no partner, NULL is written.

```sql
SELECT e.name, d.name FROM emp e LEFT JOIN dept d ON e.dept_id = d.id ORDER BY e.name;
```
```out
Asha | IT
Kabir | NULL
Meera | Sales
Ravi | IT
```

| Join | Who stays |
| INNER | only pairs |
| LEFT | all from the left, plus partners |
| RIGHT | all from the right, plus partners |
| FULL | all from both |
| CROSS | everybody with everybody |

!play

!diagram

> INNER asks "who has a partner?". LEFT says "nobody from my side gets lost".

## The classic: count including zero

"How many employees has each department, also the empty ones?" HR should show 0.

```sql
SELECT d.name, COUNT(e.name) AS people
FROM dept d LEFT JOIN emp e ON e.dept_id = d.id
GROUP BY d.name ORDER BY d.name;
```
```out
HR | 0
IT | 2
Sales | 1
```

Two things are important here:

1. The departments are on the **left**, because they must all stay.
2. `COUNT(e.name)`, not `COUNT(*)`. HR has one row, with NULL in it. `COUNT(*)` would count this row and say 1.

## Find the ones without a partner

"Which departments are empty?" Do a LEFT JOIN and keep only those where nothing was found:

```sql
SELECT d.name FROM dept d LEFT JOIN emp e ON e.dept_id = d.id WHERE e.name IS NULL;
```
```out
HR
```

This is called an **anti join**. Interviewers ask it all the time ("customers without orders").

## The trap: ON or WHERE?

With LEFT JOIN there is a big difference where you put a condition:

- In **ON**: decides who may be a partner. The left side still stays complete.
- In **WHERE**: works afterwards. Rows with NULL fall out, and your LEFT JOIN has secretly become an INNER JOIN.

?? `FROM dept d LEFT JOIN emp e ON e.dept_id = d.id WHERE e.name = 'Asha'`. Is HR in the result?
* No, WHERE throws out the row with NULL
- Yes, because of the LEFT JOIN
- Only if HR has an Asha
= HR gets a row with NULL as the name. NULL = 'Asha' is not true, so it goes.

## A table with itself

Employee and boss are both in the same table. No problem: use it twice, with two names. `FROM emp e LEFT JOIN emp boss ON e.manager_id = boss.id`. Imagine you had copied the list and put both copies side by side. This is a **self join**.

## Why do I have more rows than before?

A row with three partners appears three times. A customer with 3 orders is there 3 times. If you now sum up the customer's credit, it is three times too high. So always ask before a join: how many partners can one row have?

## What to remember for interviews

- INNER: only pairs. LEFT: the left side stays complete.
- LEFT JOIN plus IS NULL finds those without a partner.
- Count a column of the right table, not `*`.
