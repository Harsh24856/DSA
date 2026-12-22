A list of exam results. You want to write the rank next to each name: 1, 2, 3. With GROUP BY you would lose the names, because it squeezes each heap into one row. You want to keep every row and still look at the others. That is a **window function**: look out of the window at your neighbours, but stay where you are.

## Rank next to the name

```sql
CREATE TABLE staff (name TEXT, dept TEXT, salary INTEGER);
INSERT INTO staff VALUES
  ('Asha', 'IT', 90), ('Ravi', 'IT', 70), ('Dev', 'IT', 70), ('Isha', 'IT', 65),
  ('Meera', 'Sales', 60), ('Kabir', 'Sales', 50);
SELECT name, salary, AVG(salary) OVER (PARTITION BY dept) AS dept_avg
FROM staff WHERE dept = 'Sales' ORDER BY salary DESC;
```
```out
Meera | 60 | 55
Kabir | 50 | 55
```

Both rows are still there, and next to each one is the average of the group.

The magic word is `OVER (...)`. In the bracket:

- `PARTITION BY dept`: whom do I look at? Only my department.
- `ORDER BY salary DESC`: in which order?

!flow

> GROUP BY squeezes rows together. A window function keeps them all.

## Three ways to give a rank

What if two have the same salary? Then the three functions differ:

```sql
SELECT name, salary,
       ROW_NUMBER() OVER (ORDER BY salary DESC, name) AS rn,
       RANK()       OVER (ORDER BY salary DESC) AS rk,
       DENSE_RANK() OVER (ORDER BY salary DESC) AS dr
FROM staff WHERE dept = 'IT' ORDER BY rn;
```
```out
Asha | 90 | 1 | 1 | 1
Dev | 70 | 2 | 2 | 2
Ravi | 70 | 3 | 2 | 2
Isha | 65 | 4 | 4 | 3
```

| Function | With equal values | Picture |
| ROW_NUMBER | simply goes on | numbers in a queue |
| RANK | same, then a **gap** | sport: two silver medals, no bronze |
| DENSE_RANK | same, **no** gap | "the third highest salary" |

?? "Find the third highest salary", equal ones count once. Which function?
* DENSE_RANK
- ROW_NUMBER
- RANK
= With 90, 70, 70, 65 the third highest is 65. Only DENSE_RANK gives it the 3.

## The best of each group

The question from [[grouping]] that GROUP BY could not answer: who earns the most in each department?

1. Give everybody a number inside of their department.
2. Keep only number 1.

```sql
WITH ranked AS (
  SELECT name, dept, salary,
         ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn
  FROM staff
)
SELECT dept, name, salary FROM ranked WHERE rn = 1 ORDER BY dept;
```
```out
IT | Asha | 90
Sales | Meera | 60
```

Why the extra step with WITH? Because WHERE runs **before** the window function ([[order]]). At that time the number does not exist yet.

`rn <= 3` gives the top three. This is one of the most useful patterns in SQL. Learn it.

## Compare with the row before

`LAG` looks one row back, `LEAD` one ahead. And a SUM with ORDER BY adds up as it goes:

```sql
CREATE TABLE takings (day INTEGER, amount INTEGER);
INSERT INTO takings VALUES (1, 10), (2, 30), (3, 20);
SELECT day, amount,
       amount - LAG(amount) OVER (ORDER BY day) AS change,
       SUM(amount) OVER (ORDER BY day) AS total
FROM takings;
```
```out
1 | 10 | NULL | 10
2 | 30 | 20 | 40
3 | 20 | -10 | 60
```

Day 1 has nobody before it, so NULL. The last column is a **running total**: 10, then 10 + 30 = 40, then 40 + 20 = 60.

!diagram

## What to remember for interviews

- OVER keeps all rows. PARTITION BY says who belongs together.
- RANK leaves gaps, DENSE_RANK does not.
- Best per group: number inside of the group, then keep 1.
