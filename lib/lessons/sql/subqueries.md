"Who earns more than the average?" You cannot answer that in one go. First you calculate the average, note it on a piece of paper, and then you compare everybody with it. The note is a **subquery**: a question inside a question.

## The simple note

```sql
CREATE TABLE staff (name TEXT, dept TEXT, salary INTEGER);
INSERT INTO staff VALUES
  ('Asha', 'IT', 90), ('Ravi', 'IT', 70),
  ('Meera', 'Sales', 60), ('Kabir', 'Sales', 40), ('Zoya', 'HR', 40);
SELECT name, salary FROM staff
WHERE salary > (SELECT AVG(salary) FROM staff) ORDER BY salary DESC;
```
```out
Asha | 90
Ravi | 70
```

The average is 300 / 5 = 60. The inner query runs **once** and gives one number. Then it is as if you had written `WHERE salary > 60`. Meera has exactly 60, so she is not in.

## A new note for everybody

"Who earns more than the average **of their own department**?" Now the note depends on who we are looking at.

```sql
SELECT s.name, s.dept FROM staff s
WHERE s.salary > (SELECT AVG(x.salary) FROM staff x WHERE x.dept = s.dept)
ORDER BY s.name;
```
```out
Asha | IT
Meera | Sales
```

See `x.dept = s.dept`? The inner query looks at the outer row. This is a **correlated** subquery.

- Asha: IT has the average (90 + 70) / 2 = 80. She has 90. Yes.
- Ravi: 70 is not above 80. No.
- Meera: Sales has (60 + 40) / 2 = 50. She has 60. Yes.
- Zoya: is alone, her average is her own 40. No.

!flow

> Correlated means: in thought, the inner query runs again for each row.

With a million rows this can be slow. Then calculate all averages once and join them.

## The WITH: give the note a name

Nested brackets are hard to read. `WITH` puts the note at the top and gives it a name:

```sql
WITH averages AS (
  SELECT dept, AVG(salary) AS avg_pay FROM staff GROUP BY dept
)
SELECT s.name, s.salary, a.avg_pay
FROM staff s JOIN averages a ON a.dept = s.dept
WHERE s.salary > a.avg_pay ORDER BY s.name;
```
```out
Asha | 90 | 80
Meera | 60 | 50
```

The same result, but you read it from top to bottom like a recipe: first the averages, then the comparison. This is a **CTE** (common table expression).

!diagram

## The second highest salary

The most asked SQL question of all. Think: the second highest is the highest among those **below** the highest.

```sql
SELECT MAX(salary) FROM staff WHERE salary < (SELECT MAX(salary) FROM staff);
```
```out
70
```

And it handles both traps: two people with 90 do not disturb, and if there is no second one, you get NULL and no error.

## EXISTS or IN?

- `IN (list)`: is my value in this list?
- `EXISTS (query)`: is there **at least one** row? Stops at the first hit.

For the positive question both are fine. For the negative one use `NOT EXISTS`, because `NOT IN` breaks as soon as there is a NULL in the list ([[nulls]]).

?? Which query finds customers without any order, safely?
* WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer = c.id)
- WHERE c.id NOT IN (SELECT customer FROM orders)
- WHERE c.id <> (SELECT customer FROM orders)
= If a single order has customer NULL, NOT IN gives nothing at all.

## A CTE that calls itself

Who is the boss of the boss of the boss? You do not know how many steps. A **recursive** CTE begins with the top person and in each round adds those who are directly below, until nobody new comes.

```sql
WITH RECURSIVE count_up(n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM count_up WHERE n < 4
)
SELECT n FROM count_up;
```
```out
1
2
3
4
```

First line: the start. After UNION ALL: how to get from one round to the next. The WHERE is the brake, without it it would never stop.

## What to remember for interviews

- Simple subquery: once. Correlated: for each row.
- WITH makes long queries readable.
- Second highest: MAX of all below MAX.
