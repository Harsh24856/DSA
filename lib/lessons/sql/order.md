You say to a friend: "Bring me the three cheapest red apples from the shop." You say "bring" first. But your friend must first go to the shop, then look for apples, then sort out the red ones, then compare prices. SQL is the same: it is **written** in one order and **carried out** in another.

## Our little table

```sql
CREATE TABLE staff (name TEXT, dept TEXT, salary INTEGER);
INSERT INTO staff VALUES
  ('Asha', 'IT', 90), ('Ravi', 'IT', 70),
  ('Meera', 'Sales', 60), ('Kabir', 'Sales', 50),
  ('Zoya', 'HR', 40);
SELECT name, salary FROM staff WHERE salary > 60;
```
```out
Asha | 90
Ravi | 70
```

Read it as: from the table staff, keep the rows with more than 60, show name and salary.

## The real order

| Step | Clause | What happens |
| 1 | FROM, JOIN | fetch the tables |
| 2 | WHERE | throw out single rows |
| 3 | GROUP BY | make heaps |
| 4 | HAVING | throw out whole heaps |
| 5 | SELECT | choose and calculate the columns |
| 6 | DISTINCT | remove duplicates |
| 7 | ORDER BY | sort |
| 8 | LIMIT | cut off |

> SELECT is written first and done almost last.

## One query, step by step

```sql
SELECT dept, COUNT(*) AS n, AVG(salary) AS avg_pay
FROM staff
WHERE salary >= 50
GROUP BY dept
HAVING COUNT(*) >= 2
ORDER BY avg_pay DESC;
```
```out
IT | 2 | 80
Sales | 2 | 55
```

1. FROM: five rows.
2. WHERE: Zoya has 40, she goes. Four rows left.
3. GROUP BY: two heaps. IT with 90 and 70, Sales with 60 and 50.
4. HAVING: both have two people. Both stay.
5. SELECT: calculate the averages, 160 / 2 = 80 and 110 / 2 = 55.
6. ORDER BY: the bigger one first.

Play it with other clauses:

!lab

## Now the strange errors make sense

### Why can WHERE not count?

`WHERE COUNT(*) >= 2` gives an error. In step 2 there are no heaps yet. What should it count? Use HAVING, it comes after the heaps.

:::
#### WHERE
Looks at single **rows**, before grouping.
#### HAVING
Looks at whole **groups**, after grouping.
:::

If both would work, take WHERE. Whoever is thrown out early makes no work later.

### Why does WHERE not know my new name?

`SELECT salary * 12 AS yearly ... WHERE yearly > 600`. Error in most databases. The name is born in step 5, WHERE runs in step 2. But ORDER BY runs in step 7 and knows it.

?? You want only departments with an average salary above 60. Where does the condition go?
* HAVING AVG(salary) > 60
- WHERE AVG(salary) > 60
- ORDER BY AVG(salary) > 60
= The average belongs to a heap, and heaps exist only after GROUP BY.

## Three ways to count

```sql
CREATE TABLE calls (person TEXT, phone TEXT);
INSERT INTO calls VALUES ('A', '111'), ('B', '111'), ('C', NULL), ('D', '222');
SELECT COUNT(*), COUNT(phone), COUNT(DISTINCT phone) FROM calls;
```
```out
4 | 3 | 2
```

- `COUNT(*)`: all rows, 4.
- `COUNT(phone)`: rows where phone is not empty, 3.
- `COUNT(DISTINCT phone)`: different phones, 2.

## What to remember for interviews

- FROM, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT.
- WHERE for rows, HAVING for groups.
- An alias from SELECT is known only from ORDER BY on.
