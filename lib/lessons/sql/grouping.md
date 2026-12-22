A bag full of coins. You want to know how much there is of each kind. You make heaps: all ones, all twos, all fives. Then you count each heap. SQL does it with `GROUP BY`: heaps, and **one number per heap**.

## From rows to heaps

```sql
CREATE TABLE sales (city TEXT, product TEXT, amount INTEGER);
INSERT INTO sales VALUES
  ('Pune', 'pen', 10), ('Pune', 'book', 30),
  ('Delhi', 'pen', 20), ('Delhi', 'pen', 40), ('Delhi', 'book', 60);
SELECT city, COUNT(*), SUM(amount), AVG(amount) FROM sales GROUP BY city ORDER BY city;
```
```out
Delhi | 3 | 120 | 40
Pune | 2 | 40 | 20
```

Five rows went in, two came out. One per city.

Check Delhi: 20 + 40 + 60 = 120, and 120 / 3 = 40.

!flow

The helpers for a heap are the **aggregates**: COUNT, SUM, AVG, MIN, MAX. They turn many values into one.

## Heaps by two columns

`GROUP BY city, product` makes a heap for each **combination**:

```sql
SELECT city, product, SUM(amount) FROM sales GROUP BY city, product ORDER BY city, product;
```
```out
Delhi | book | 60
Delhi | pen | 60
Pune | book | 30
Pune | pen | 10
```

The two pens of Delhi have come together: 20 + 40 = 60.

## The most common mistake

```text
SELECT city, product, MAX(amount) FROM sales GROUP BY city;
```

What is wrong? The heap Delhi has three rows with products pen, pen, book. The result has only **one** row for Delhi. Which product should be there? There is no good answer. Most databases refuse. Some show any one, and that is worse, because it looks right.

> Everything in SELECT must be either in GROUP BY or inside an aggregate.

And if you really want "the product with the highest amount per city"? That is a job for window functions ([[windows]]).

!diagram

## Several counts in one go

"How many small and how many large sales per city?" You do not need two queries. Write a 1 for a hit and a 0 for no hit, and add up:

```sql
SELECT city,
       SUM(CASE WHEN amount < 25 THEN 1 ELSE 0 END) AS small,
       SUM(CASE WHEN amount >= 25 THEN 1 ELSE 0 END) AS large
FROM sales GROUP BY city ORDER BY city;
```
```out
Delhi | 1 | 2
Pune | 1 | 1
```

This trick is worth gold. It is called **conditional aggregation**.

## WHERE and HAVING again

- `WHERE amount > 15`: throw out coins **before** making heaps.
- `HAVING SUM(amount) > 100`: throw out heaps **afterwards**.

?? Cities with at least 3 sales. Which line?
* HAVING COUNT(*) >= 3
- WHERE COUNT(*) >= 3
- GROUP BY COUNT(*) >= 3
= The number belongs to the heap, so we filter after making heaps.

## DISTINCT or GROUP BY?

`SELECT DISTINCT city` and `SELECT city ... GROUP BY city` give the same. Use DISTINCT if you only want "no duplicates", GROUP BY if you also want to calculate something.

## What to remember for interviews

- GROUP BY: one row per heap.
- Each column in SELECT: grouped or aggregated.
- `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` counts several things at once.
